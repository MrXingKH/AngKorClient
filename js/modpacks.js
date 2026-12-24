App.pages.modpacks = () => {
  const S = App.S, esc = App.esc; let page = 0, timer, req = 0, loading = false, hasMore = true, paused = false;
  const seen = new Set();
  $('#mq').value = App.modpackSearch || '';
  App.modpackSearch = '';
  const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : n;
  const showError = (message, append) => {
    const g = $('#mg');
    if (!append) g.innerHTML = '';
    const error = document.createElement('div');
    error.className = 'empty mp-load-error';
    error.innerHTML = `${ico('warn')}<br>${esc(message)}<br><br><button type="button" class="btn" id="mp-retry">Try again</button>`;
    g.appendChild(error);
    $('#mp-retry').onclick = () => {
      paused = false;
      error.remove();
      load(append);
    };
    paused = true;
  };
  const load = async (append = false) => {
    const g = $('#mg');
    if (append && (loading || !hasMore)) return;
    if (!append) {
      page = 0;
      hasMore = true;
      paused = false;
      seen.clear();
      g.scrollTop = 0;
      g.innerHTML = '<div class="empty"><div class="spin"></div>Loading...</div>';
      $('#mp-status').textContent = 'Loading modpacks...';
    }
    const rq = ++req, requestPage = page + 1, lim = +$('#mvw').value;
    loading = true;
    $('#mq').placeholder = 'Search modpacks on Modrinth...';
    let r;
    try {
      r = await api.mrSearch({ q: $('#mq').value, type: 'modpack', sort: $('#mso').value, limit: lim, offset: (requestPage - 1) * lim });
    } catch (error) {
      if (g.isConnected && rq === req) {
        loading = false;
        if (!append) $('#mp-status').textContent = 'Could not load modpacks';
        showError(error.message || error, append);
      }
      return;
    }
    if (!g.isConnected || rq !== req) return;
    if (!r.ok) {
      loading = false;
      if (!append) {
        $('#mp-status').textContent = 'Could not load modpacks';
      }
      showError(r.error, append);
      return;
    }
    const total = Number(r.total) || 0;
    $('#mp-status').textContent = `${total.toLocaleString()} modpacks`;
    const hits = Array.isArray(r.hits) ? r.hits : [];
    const batchHits = hits.filter(hit => {
      const id = String(hit.project_id);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
    if (!append) g.innerHTML = '';
    const batchHasMore = requestPage * lim < total && hits.length > 0;
    const batch = document.createElement('div');
    batch.innerHTML = batchHits.map(h => `<article class="mc mp-card">
      <button type="button" class="mp-main" aria-label="View ${esc(h.title)} details">
        <span class="mp-art">${h.icon_url ? `<img src="${esc(h.icon_url)}" loading="lazy" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span class="mp-placeholder" style="display:none">${ico('box')}</span>` : `<span class="mp-placeholder visible">${ico('box')}</span>`}</span>
        <span class="mp-copy"><b title="${esc(h.title)}">${esc(h.title)}</b><small>${esc(h.author)}</small><small class="mp-downloads">${ico('download')} ${fmt(Number(h.downloads) || 0)} downloads</small></span>
      </button>
      <button type="button" class="btn pri mp-install" aria-label="Choose version and install ${esc(h.title)}">${ico('download')}<span>Install</span></button>
    </article>`).join('');
    if (!batchHits.length && !g.children.length) {
      g.innerHTML = hits.length
        ? `<div class="empty">${batchHasMore ? 'No new modpacks in this batch.' : 'No more modpacks found.'}</div>`
        : '<div class="empty">No modpacks found.</div>';
    }
    $$('.mp-main', batch).forEach((button, i) => button.onclick = () => openPack(batchHits[i]));
    $$('.mp-install', batch).forEach((button, i) => button.onclick = () => openPack(batchHits[i]));
    App.stagger(batch);
    Array.from(batch.children).forEach(card => g.appendChild(card));
    page = requestPage;
    hasMore = batchHasMore;
    loading = false;
    if (batchHits.length && hasMore && g.scrollHeight <= g.clientHeight + 30) load(true);
  };
  const openPack = async h => {
    App.modal(`<div class="eh"><h3>${esc(h.title)}</h3><button class="btn sq" id="mx">${ico('close')}</button></div>
      <div style="display:flex;gap:14px;align-items:center"><img src="${esc(h.icon_url || '')}" style="width:64px;height:64px;border-radius:12px;background:var(--card2)" alt="" onerror="this.style.visibility='hidden'">
        <div style="color:var(--mut);font-size:13px;max-height:84px;overflow:auto">${esc(h.description)}</div></div>
      <label>Profile name</label><input type="text" id="mn" value="${esc(h.title)}" maxlength="40">
      <label>Version</label><select id="mv"><option>Loading versions...</option></select>
      <div id="mpw" style="display:none"><div class="pbar"><i id="mpb"></i></div><small id="mpt" style="color:var(--mut)"></small></div>
      <div class="err" id="mer"></div>
      <div class="ef"><button class="btn" id="mcn">Cancel</button><button class="btn pri" id="mi" disabled>${ico('download')} Install</button></div>`, 'wide');
    let busy = false; const close = () => { if (!busy) App.close(); };
    $('#mx').onclick = $('#mcn').onclick = close;
    const r = await api.mpVersions(h.project_id);
    if (!$('#mv')) return;
    if (!r.ok || !r.versions.length) { $('#mv').innerHTML = '<option>No versions</option>'; $('#mer').textContent = r.error || 'No versions available.'; return; }
    $('#mv').innerHTML = r.versions.map((v, i) => `<option value="${i}">${esc(v.name)} — ${esc(v.mc[v.mc.length - 1] || '')} (${esc(v.loaders.join('/'))})</option>`).join('');
    $('#mi').disabled = false;
    $('#mi').onclick = async () => {
      const v = r.versions[+$('#mv').value], id = Date.now(), name = $('#mn').value.trim() || h.title;
      busy = true; $('#mi').disabled = true; $('#mpw').style.display = ''; $('#mer').textContent = '';
      App.onMp = p => { $('#mpb') && ($('#mpb').style.width = (p.total ? p.done / p.total * 100 : 0) + '%'); $('#mpt') && ($('#mpt').textContent = `${p.done}/${p.total}  ${p.label || ''}`); };
      const x = await api.mpInstall({ versionId: v.id, gameDir: `${S.root}/profiles/${id}`, name, icon: h.icon_url });
      App.onMp = null; busy = false;
      if (!x.ok) { $('#mi').disabled = false; $('#mpw').style.display = 'none'; return $('#mer').textContent = x.error; }
      S.profiles.push({ id, name, version: x.mc || v.mc[v.mc.length - 1], loader: x.loader, loaderVersion: x.loaderVersion, ram: Math.max(S.ram, 4),
        icon: h.icon_url ? { img: h.icon_url } : { c: 0, g: 'box' }, playMs: 0, modpack: { id: h.project_id, versionId: v.id } });
      S.sel = S.profiles.length - 1; App.save(); App.close(); App.toast(`Installed ${name}`); App.go('instance');
    };
  };
  $('#mq').oninput = () => { clearTimeout(timer); timer = setTimeout(() => load(), 400); };
  $('#mso').onchange = $('#mvw').onchange = () => load();
  $('#mg').onscroll = () => {
    const list = $('#mg');
    if (!loading && !paused && hasMore && list.scrollTop + list.clientHeight >= list.scrollHeight - 160) load(true);
  };
  load();
};
