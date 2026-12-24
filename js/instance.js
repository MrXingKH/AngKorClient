/* Instance page: header + Content / Files / Worlds / Logs (Modrinth-app style) */
App.infoCache = App.infoCache || {};
App.pages.instance = async () => {
  const S = App.S, p = S.profiles[S.sel];
  if (!p) return App.go('profiles');
  S.meta = S.meta || {}; S.inst = S.inst || {};
  const base = `${S.root}/profiles/${p.id}`, esc = App.esc;
  let tab = App.instTab || 'content', filter = App.instFilter || 'all', sort = 'az', q = '', items = [], sel = new Set(), loadReq = 0;
  const size = n => n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
  const spin = t => `<div class="empty"><div class="spin"></div>${t}</div>`;

  /* ---------- header ---------- */
  $('#iicon').innerHTML = App.picon(p.icon, 64) + `<span class="instance-icon-edit">${ico('edit')}</span>`;
  $('#iicon').onclick = () => App.openIconEditor(p.icon, icon => { p.icon = icon; App.save(); $('#iicon').innerHTML = App.picon(p.icon, 64) + `<span class="instance-icon-edit">${ico('edit')}</span>`; });
  $('#iname').textContent = p.name;
  $('#imeta').innerHTML = `<span>${ico('box')} ${LOADERS[p.loader || 'vanilla']} ${esc(p.version)}</span><span>${ico('clock')} ${App.fmtDur(p.playMs)}</span><span>${App.fmtAgo(p.lastPlayed)}</span>`;
  $('#iplay').onclick = () => { const g = App.game; if (g.state === 'running' && g.p.id === p.id) return App.stopGame(); if (g.state !== 'idle') return App.toast('A game is already running.'); App.autoLaunch = true; App.go('play'); };
  $('#iset').onclick = () => App.go('instance-settings');
  $('#imore').onclick = e => {
    const m = App.menu(`<div class="it" data-x="open">${ico('folder')} Open Folder</div><div class="it rd" data-x="del">${ico('trash')} Delete</div>`, e.currentTarget, true);
    $$('.it', m).forEach(it => it.onclick = () => { App.hideMenu();
      if (it.dataset.x === 'open') api.open(base);
      else { S.profiles.splice(S.sel, 1); S.sel = 0; App.save(); App.go('profiles'); } });
  };
  const setTab = t => { tab = t; App.instTab = t; $$('#itabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); ({ content, files, worlds, servers, logs })[t](); };
  $$('#itabs button').forEach(b => b.onclick = () => setTab(b.dataset.t));

  /* ---------- Content ---------- */
  async function content() {
    $('#ibody').innerHTML = `
      <div class="ctools"><div class="search"><i data-ico="search"></i><input type="text" id="iq" placeholder="Search projects..."></div>
        <button class="btn" id="iupl"><i data-ico="upload"></i>Upload files</button><button class="btn pri" id="ibr"><i data-ico="search"></i>Browse content</button></div>
      <div class="ctools2"><label class="sel"><span>Sort by:</span><select id="isort"><option value="az">Name (A-Z)</option><option value="za">Name (Z-A)</option><option value="size">Size</option><option value="newest">Recently added</option></select></label>
        <div class="chips" id="ichips"></div><div class="grow"></div><span id="ibulk"></span>
        <button class="btn tl" id="iupall" style="display:none"><i data-ico="download"></i>Update all</button><button class="btn tl" id="iref"><i data-ico="refresh"></i>Refresh</button></div>
      <div class="tbl"><div class="tr th"><div><input type="checkbox" id="iall"></div><div>Project</div><div>Version</div><div class="ra">Actions</div></div><div id="irows">${spin('Loading...')}</div></div>`;
    App.icons($('#ibody'));
    const chips = [['all', 'All'], ['mod', 'Mods'], ['shader', 'Shaders'], ['resourcepack', 'Resource Packs'], ['datapack', 'Data Packs']];
    const drawChips = () => { $('#ichips').innerHTML = chips.map(([k, n]) => `<div class="chip ${filter === k ? 'on' : ''}" data-f="${k}">${n}</div>`).join('');
      $$('#ichips .chip').forEach(c => c.onclick = () => { filter = App.instFilter = c.dataset.f; drawChips(); rows(); }); };
    drawChips();
    $('#iq').oninput = e => { q = e.target.value.toLowerCase(); rows(); };
    $('#isort').onchange = e => { sort = e.target.value; rows(); };
    $('#ibr').onclick = () => { App.contentTab = filter === 'resourcepack' ? 'resourcepacks' : filter === 'shader' ? 'shaders' : filter === 'datapack' ? 'datapacks' : 'mods'; App.go('content'); };
    $('#iupl').onclick = async () => {
      const world = filter === 'datapack' ? await App.pickWorld(`${base}/saves`) : '';
      if (filter === 'datapack' && !world) return;
      const n = await api.instUpload({ base, type: filter === 'all' ? '' : filter, world });
      if (n) { App.toast(`Added ${n} file(s)`); load(); }
    };
    $('#iref').onclick = () => load(true);
    $('#iupall').onclick = async () => {
      const ups = items.filter(i => i.info && i.info.latest); if (!ups.length) return App.toast('Everything is up to date');
      let ok = 0; for (const [n, i] of ups.entries()) { App.toast(`Updating ${n + 1}/${ups.length}: ${i.info.project ? i.info.project.title : i.name}`);
        const r = await api.instUpdate({ dir: `${base}/${i.folder}`, file: i.file, versionId: i.info.latest.id });
        if (r.ok) { moveMeta(i, r.file); delete App.infoCache[infoKey(i)]; ok++; }
        else App.toast(`Could not update ${i.name}: ${r.error}`);
      }
      App.toast(`Updated ${ok} of ${ups.length}`); load(true);
    };
    $('#iall').onchange = e => { visible().forEach(i => e.target.checked ? sel.add(key(i)) : sel.delete(key(i))); rows(); };
    load();
  }
  const key = i => `${i.folder}/${i.name}`;
  const metaKey = i => `${p.id}/${i.folder}/${i.name}`;
  const infoKey = i => `${i.hash}:${p.loader || 'vanilla'}:${p.version}`;
  const clearMeta = i => {
    const meta = S.meta[metaKey(i)];
    delete S.meta[metaKey(i)];
    if (meta && meta.pid) {
      if (i.type === 'datapack') {
        const world = i.folder.match(/^saves\/(.+)\/datapacks$/);
        if (world) delete S.inst[`${meta.src || 'mr'}:${p.id}:datapack:${encodeURIComponent(world[1])}:${meta.pid}`];
      } else if (meta.src === 'cf') delete S.inst[`cf:${p.id}:${i.type}:${meta.pid}`];
      else delete S.inst[`mr:${p.id}:${meta.pid}`];
    }
  };
  const moveMeta = (i, filename) => {
    const oldKey = metaKey(i), nextKey = `${p.id}/${i.folder}/${filename.replace(/\.disabled$/i, '')}`;
    if (oldKey !== nextKey && S.meta[oldKey]) {
      S.meta[nextKey] = S.meta[oldKey];
      delete S.meta[oldKey];
      App.save();
    }
  };
  const visible = () => {
    let v = items.filter(i => {
      const meta = S.meta[metaKey(i)] || {}, project = i.info?.project || {};
      const text = [project.title, project.description, meta.title, meta.author, meta.version, i.info?.version?.number, i.name, i.file]
        .filter(Boolean).join(' ').toLowerCase();
      return (filter === 'all' || i.type === filter) && (!q || text.includes(q));
    });
    const nm = i => ((i.info?.project?.title || S.meta[metaKey(i)]?.title || i.name) + '').toLowerCase();
    v.sort((a, b) => sort === 'size' ? b.size - a.size : sort === 'newest' ? (b.mtime || 0) - (a.mtime || 0) : sort === 'za' ? nm(b).localeCompare(nm(a)) : nm(a).localeCompare(nm(b)));
    return v;
  };
  async function load(force) {
    const request = ++loadReq, box = $('#irows'); if (box) box.innerHTML = spin('Loading...');
    try { items = await api.instScan({ base }); }
    catch (e) {
      if (request === loadReq && box) { box.innerHTML = `<div class="empty">${esc(e.message || e)}</div>`; App.toast('Could not scan profile content.'); }
      return;
    }
    if (request !== loadReq || tab !== 'content') return;
    if (force) items.forEach(i => delete App.infoCache[infoKey(i)]);
    const need = [...new Set(items.filter(i => {
      const source = S.meta[metaKey(i)]?.src;
      return (!source || source === 'mr') && !(infoKey(i) in App.infoCache);
    }).map(i => i.hash))];
    if (need.length) {
      const kinds = {}; items.forEach(i => kinds[i.hash] = i.type);
      const r = await api.instInfo({ hashes: need, kinds, loader: p.loader || 'fabric', mc: p.version });
      if (request !== loadReq || tab !== 'content') return;
      if (r.ok) items.forEach(i => { if (need.includes(i.hash)) App.infoCache[infoKey(i)] = r.info[i.hash] || null; }); else App.toast('Could not reach Modrinth: ' + r.error);
    }
    if (request !== loadReq || tab !== 'content' || !$('#irows')) return;
    items.forEach(i => {
      const source = S.meta[metaKey(i)]?.src;
      i.info = !source || source === 'mr' ? App.infoCache[infoKey(i)] || null : null;
    });
    sel = new Set([...sel].filter(k => items.some(i => key(i) === k)));
    $('#iq').placeholder = `Search ${items.length.toLocaleString()} project${items.length === 1 ? '' : 's'}...`;
    rows();
  }
  function rows() {
    const box = $('#irows'); if (!box) return;
    const v = visible();
    box.innerHTML = v.length ? v.map(i => { const mt = S.meta[metaKey(i)] || {}, isModrinth = !mt.src || mt.src === 'mr', pr = i.info?.project || (mt.title ? { id: isModrinth ? mt.pid : undefined, title: mt.title, icon: mt.icon, author: mt.author } : null), k = key(i);
      const currentVersion = i.info?.version?.number || mt.version || 'Unknown';
    const title = pr?.title || i.name, fallbackAuthor = mt.src === 'cf' ? 'CurseForge' : isModrinth ? 'Modrinth' : 'Uploaded';
    const author = pr?.author || mt.author || (mt.pid ? fallbackAuthor : 'Uploaded');
      const providerLabel = isModrinth ? 'Modrinth' : mt.src === 'cf' ? 'CurseForge' : 'Local file';
      return `<div class="tr ${i.enabled ? '' : 'off'}" data-k="${esc(k)}"><div><input type="checkbox" class="rc" ${sel.has(k) ? 'checked' : ''}></div>
        <div class="pj">${pr && pr.icon ? `<img src="${esc(pr.icon)}" loading="lazy" alt="">` : `<div class="ph">${ico('box')}</div>`}
          <div><b title="${esc(title)}">${esc(title)}</b><small>${esc(author)} · ${providerLabel}</small></div></div>
        <div class="vr"><b>${esc(currentVersion)}</b><small title="${esc(i.name)}">${esc(i.name)}${i.info?.latest ? ` · Update ${esc(i.info.latest.number)} available` : ''}</small></div>
        <div class="ra">${i.info?.latest ? `<button class="btn sq" data-a="upd" title="Update to ${esc(i.info.latest.number)}">${ico('download')}</button>` : ''}
          <div class="tg ${i.enabled ? 'on' : ''}" data-a="tg" title="${i.enabled ? 'Disable' : 'Enable'}"></div>
          <button class="btn sq red" data-a="del" title="Delete">${ico('trash')}</button><button class="btn sq" data-a="more">${ico('dots')}</button></div></div>`; }).join('')
      : `<div class="empty">${items.length ? 'No projects match.' : 'No content yet. Use Browse content or Upload files.'}</div>`;
    const nUp = items.filter(x => x.info && x.info.latest).length, ub = $('#iupall');
    ub.style.display = nUp ? '' : 'none'; ub.innerHTML = `${ico('download')} Update all (${nUp})`;
    const n = sel.size;
    $('#ibulk').innerHTML = n ? `<span style="color:var(--mut)">${n} selected</span> <button class="btn" data-b="on">Enable</button> <button class="btn" data-b="off">Disable</button> <button class="btn red" data-b="del">Delete</button>` : '';
    $$('[data-b]', $('#ibulk')).forEach(b => b.onclick = async () => {
      for (const i of items.filter(x => sel.has(key(x)))) {
        const f = `${base}/${i.folder}/${i.file}`;
        if (b.dataset.b === 'del') { await api.removeFile(f); clearMeta(i); }
        else if ((b.dataset.b === 'on') !== i.enabled) await api.instToggle(f);
      } sel.clear(); App.save(); load();
    });
    $('#iall').checked = v.length && v.every(i => sel.has(key(i)));
    $$('.tr[data-k]', box).forEach(r => {
      const i = items.find(x => key(x) === r.dataset.k), f = `${base}/${i.folder}/${i.file}`;
      $('.rc', r).onchange = e => { e.target.checked ? sel.add(key(i)) : sel.delete(key(i)); rows(); };
      r.onclick = async e => {
        const a = e.target.closest('[data-a]'); if (!a) return;
        if (a.dataset.a === 'tg') { const nf = await api.instToggle(f); i.file = nf; i.enabled = !i.enabled; rows(); }
        if (a.dataset.a === 'del') { await api.removeFile(f); clearMeta(i); items = items.filter(x => x !== i); sel.delete(key(i)); App.save(); rows(); App.toast('Deleted ' + i.name); }
        if (a.dataset.a === 'upd') { a.innerHTML = '<div class="spin" style="width:16px;height:16px;margin:0"></div>';
          const r2 = await api.instUpdate({ dir: `${base}/${i.folder}`, file: i.file, versionId: i.info.latest.id });
          if (r2.ok) { moveMeta(i, r2.file); delete App.infoCache[infoKey(i)]; }
          App.toast(r2.ok ? 'Updated' : r2.error); load(true); }
        if (a.dataset.a === 'more') {
          const meta = S.meta[metaKey(i)] || {}, pr = i.info && i.info.project;
          const isModrinth = !meta.src || meta.src === 'mr', projectId = isModrinth ? meta.pid || pr?.id : meta.pid;
          const cfType = i.type === 'mod' ? 'mc-mods' : i.type === 'datapack' ? 'data-packs' : i.type === 'shader' ? 'shaders' : 'texture-packs';
          const url = isModrinth ? meta.url || (projectId ? `https://modrinth.com/project/${projectId}` : '')
            : meta.src === 'cf' ? meta.url || (projectId ? `https://www.curseforge.com/minecraft/${cfType}/${projectId}` : '') : '';
          const providerName = isModrinth ? 'Modrinth' : 'CurseForge';
          const m = App.menu(`<div class="it" data-x="show">${ico('folder')} Show file</div>${url ? `<div class="it" data-x="web">${ico('globe')} View on ${providerName}</div>` : ''}`, a, true);
          $$('.it', m).forEach(it => it.onclick = () => { App.hideMenu(); it.dataset.x === 'show' ? api.open(`${base}/${i.folder}`) : api.openUrl(url); });
        }
      };
    });
  }

  /* ---------- Files ---------- */
  async function files() {
    $('#ibody').innerHTML = spin('Loading...');
    const e = (await api.listEntries(base)).sort((a, b) => b.dir - a.dir || a.name.localeCompare(b.name));
    $('#ibody').innerHTML = `<div class="ctools"><div class="grow" style="color:var(--mut);align-self:center">${esc(base)}</div><button class="btn pri" id="ofd"><i data-ico="folder"></i>Open folder</button></div>
      <div class="tbl">${e.length ? e.map(x => `<div class="tr fl"><div class="pj"><div class="ph">${ico(x.dir ? 'folder' : 'file')}</div><div><b>${esc(x.name)}</b><small>${x.dir ? 'Folder' : size(x.size)}</small></div></div>
        <div class="ra" style="grid-column:3/5">${x.dir ? `<button class="btn" data-o="${esc(x.name)}">${ico('folder')} Open</button>` : ''}</div></div>`).join('') : '<div class="empty">This profile has no files yet. Launch the game once.</div>'}</div>`;
    App.icons($('#ibody')); $('#ofd').onclick = () => api.open(base);
    $$('[data-o]').forEach(b => b.onclick = () => api.open(`${base}/${b.dataset.o}`));
  }
  /* ---------- Worlds ---------- */
  async function worlds() {
    $('#ibody').innerHTML = spin('Loading...');
    const e = (await api.listEntries(`${base}/saves`)).filter(x => x.dir).sort((a, b) => b.mtime - a.mtime);
    $('#ibody').innerHTML = `<div class="ctools"><div class="grow"></div><button class="btn pri" id="osv"><i data-ico="folder"></i>Open saves folder</button></div>
      <div class="tbl">${e.length ? e.map(x => `<div class="tr fl"><div class="pj"><div class="ph">${ico('globe')}</div><div><b>${esc(x.name)}</b><small>Modified ${new Date(x.mtime).toLocaleString()}</small></div></div>
        <div class="ra" style="grid-column:3/5"><button class="btn" data-o="${esc(x.name)}">${ico('folder')} Open</button></div></div>`).join('') : '<div class="empty">No worlds yet.</div>'}</div>`;
    App.icons($('#ibody')); $('#osv').onclick = () => api.open(`${base}/saves`);
    $$('[data-o]').forEach(b => b.onclick = () => api.open(`${base}/saves/${b.dataset.o}`));
  }
  /* ---------- Saved multiplayer servers ---------- */
  async function servers() {
    $('#ibody').innerHTML = spin('Loading servers...');
    const result = await api.instServers({ root: S.root, profileId: p.id });
    if (!result.ok) {
      $('#ibody').innerHTML = `<div class="empty">${esc(result.error)}</div>`;
      return;
    }
    const entries = result.servers || [];
    $('#ibody').innerHTML = `<div class="ctools"><div class="grow" style="color:var(--mut);align-self:center">Saved in this profile's Minecraft multiplayer list</div>
      <button class="btn" id="sref"><i data-ico="refresh"></i>Refresh</button></div>
      <div class="tbl">${entries.length ? entries.map((server, i) => `<div class="tr fl server-row"><div class="pj">${server.icon
        ? `<img src="${esc(server.icon)}" alt="" loading="lazy">` : `<div class="ph">${ico('users')}</div>`}
        <div><b title="${esc(server.name)}">${esc(server.name)}</b><small>Saved multiplayer server</small></div></div>
        <div class="vr"><b title="${esc(server.ip)}">${esc(server.ip)}</b><small>Server address</small></div>
        <div class="ra"><button class="btn" data-copy="${i}" title="Copy server IP">${ico('copy')}Copy IP</button>
          <button class="btn pri" data-join="${i}">${ico('tri')}Join</button></div></div>`).join('')
        : '<div class="empty">No saved servers. Add a server in Minecraft Multiplayer, close the game, then refresh.</div>'}</div>`;
    App.icons($('#ibody'));
    $('#sref').onclick = servers;
    $$('[data-copy]').forEach(button => button.onclick = async () => {
      await api.copy(entries[+button.dataset.copy].ip);
      App.toast('Server IP copied');
    });
    $$('[data-join]').forEach(button => button.onclick = () => {
      const server = entries[+button.dataset.join];
      App.launchGame(p, server.ip, server.name);
    });
  }
  /* ---------- Logs: live game output + latest.log ---------- */
  async function logs() {
    const live = () => (App.runLog[p.id] || []).join('\n');
    let mode = (App.runLog[p.id] && App.runLog[p.id].length) || App.game.state !== 'idle' ? 'live' : 'file';
    let lines = [], severity = 'all', query = '', request = 0;
    const logFile = `${base}/logs/latest.log`;
    $('#ibody').innerHTML = `<section class="logs-page">
      <div class="logs-tools-row">
        <label class="logs-search"><i data-ico="search"></i><input id="log-search" type="search" placeholder="Search logs..." autocomplete="off"></label>
        <label class="logs-source is-live"><span class="logs-live-dot"></span><select id="log-source" aria-label="Log source"><option value="live">Live Log</option><option value="file">latest.log</option></select><i data-ico="chevD"></i></label>
      </div>
      <div class="logs-toolbar">
        <div class="logs-filters" id="log-filters" role="group" aria-label="Filter logs"></div>
        <div class="logs-actions">
          <button type="button" class="btn logs-action" id="log-delete" disabled><i data-ico="trash"></i><span>Delete</span></button>
          <button type="button" class="btn logs-action" id="log-folder"><i data-ico="folder"></i><span>Show in folder</span></button>
          <button type="button" class="btn logs-action" id="log-copy" disabled><i data-ico="copy"></i><span>Copy log</span></button>
          <button type="button" class="btn logs-action" id="log-expand" disabled><i data-ico="arrowsV"></i><span>Expand</span></button>
          <button type="button" class="btn logs-action logs-refresh" id="log-refresh" aria-label="Refresh logs"><i data-ico="refresh"></i><span>Refresh</span></button>
        </div>
      </div>
      <div class="logs-console">
        <pre class="logs-output" id="llog" hidden></pre>
        <div class="logs-empty" id="logs-empty"><span class="logs-empty-mark" aria-hidden="true">&gt;_</span><strong id="logs-empty-title"></strong><span id="logs-empty-message"></span></div>
      </div>
    </section>`;
    App.icons($('#ibody'));
    const levelOf = line => /\b(ERROR|FATAL|SEVERE|EXCEPTION)\b/i.test(line) ? 'error' : /\b(WARN|WARNING)\b/i.test(line) ? 'warn' : 'info';
    const render = () => {
      const counts = { all: lines.length, error: 0, warn: 0, info: 0 };
      lines.forEach(line => counts[levelOf(line)]++);
      const filters = [['all', 'All'], ['error', 'Error'], ['warn', 'Warn'], ['info', 'Info']];
      $('#log-filters').innerHTML = filters.map(([key, label]) => `<button type="button" class="logs-filter ${severity === key ? 'on' : ''}" data-level="${key}" aria-pressed="${severity === key}">${label}<span>${counts[key]}</span></button>`).join('');
      $$('#log-filters button').forEach(button => button.onclick = () => { severity = button.dataset.level; render(); });
      const needle = query.trim().toLowerCase();
      const shown = lines.filter(line => (severity === 'all' || levelOf(line) === severity) && (!needle || line.toLowerCase().includes(needle)));
      const output = $('#llog'), empty = $('#logs-empty');
      if (!output || !empty) return;
      output.textContent = shown.join('\n');
      output.hidden = shown.length === 0;
      empty.hidden = shown.length > 0;
      $('#logs-empty-title').textContent = lines.length ? 'No matching log lines' : mode === 'live' ? 'No live output yet' : 'No latest.log found';
      $('#logs-empty-message').textContent = lines.length ? 'Try another search or filter.' : mode === 'live' ? 'Start the game to see live output here.' : 'The game has not created a log file yet.';
      $('#log-delete').disabled = mode !== 'file' || lines.length === 0;
      $('#log-copy').disabled = shown.length === 0;
      $('#log-expand').disabled = shown.length === 0;
      output.scrollTop = output.scrollHeight;
    };
    const refresh = async () => {
      const currentRequest = ++request;
      if (mode === 'live') lines = live().split(/\r?\n/).filter(Boolean);
      else {
        try {
          const content = await api.readTail({ file: logFile, lines: 400 });
          if (currentRequest !== request || !$('#llog')) return;
          lines = typeof content === 'string' ? content.split(/\r?\n/).filter(Boolean) : [];
        } catch (error) {
          if (currentRequest !== request) return;
          lines = [];
          App.toast(`Could not read latest.log: ${error.message}`);
        }
      }
      if (currentRequest === request) render();
    };
    $('#log-source').value = mode;
    $('#log-source').closest('.logs-source').classList.toggle('is-live', mode === 'live');
    $('#log-source').onchange = event => {
      mode = event.target.value;
      lines = [];
      $('#log-source').closest('.logs-source').classList.toggle('is-live', mode === 'live');
      render();
      refresh();
    };
    $('#log-search').oninput = event => { query = event.target.value; render(); };
    $('#log-refresh').onclick = refresh;
    $('#log-copy').onclick = async () => {
      const output = $('#llog');
      if (!output || !output.textContent) return;
      try { await api.copy(output.textContent); App.toast('Log copied'); }
      catch (error) { App.toast(`Could not copy log: ${error.message}`); }
    };
    $('#log-folder').onclick = async () => {
      try {
        const error = await api.open(`${base}/logs`);
        if (error) App.toast(`Could not open logs folder: ${error}`);
      } catch (error) { App.toast(`Could not open logs folder: ${error.message}`); }
    };
    $('#log-delete').onclick = () => {
      App.modal(`<h3>Delete latest.log?</h3><p class="note">This permanently deletes this instance's latest.log file.</p><div class="act" style="justify-content:flex-end;margin-top:14px"><button type="button" class="btn" id="cancel-log-delete">Cancel</button><button type="button" class="btn dg" id="confirm-log-delete">${ico('trash')} Delete log</button></div>`);
      $('#cancel-log-delete').onclick = App.close;
      $('#confirm-log-delete').onclick = async () => {
        try {
          await api.removeFile(logFile);
          App.close();
          lines = [];
          render();
          App.toast('latest.log deleted');
        } catch (error) { App.toast(`Could not delete latest.log: ${error.message}`); }
      };
    };
    $('#log-expand').onclick = () => {
      const output = $('#llog');
      if (!output || !output.textContent) return;
      App.modal(`<div class="logs-expanded-heading"><h3>${mode === 'live' ? 'Live output' : 'latest.log'}</h3><button type="button" class="btn sq" id="log-expand-close" aria-label="Close">${ico('close')}</button></div><pre class="logs-expanded-output">${esc(output.textContent)}</pre>`, 'logs-expand-dialog');
      $('#log-expand-close').onclick = App.close;
    };
    render();
    refresh();
  }
  App.icons($('#view'));
  setTab(tab);
};
