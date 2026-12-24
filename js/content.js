/* Browse + install game content from Modrinth and CurseForge */
App.pages.content = async () => {
  const S = App.S, p = S.profiles[S.sel], esc = App.esc;
  if (!p) return App.go('profiles');
  S.meta = S.meta || {}; S.inst = S.inst || {};
  const TYPES = { mods: ['mod', 'mods'], resourcepacks: ['resourcepack', 'resourcepacks'], shaders: ['shader', 'shaderpacks'], datapacks: ['datapack', 'datapacks'] };
  const labels = { mods: 'mods', resourcepacks: 'resource packs', shaders: 'shaders', datapacks: 'data packs', worldmaps: 'world maps' };
  let tab = App.contentTab || 'mods', page = 0, timer, req = 0, browseMode = 'browse', installedCache = null, hideInstalled = false;
  let loading = false, hasMore = true, paused = false, seenProjectIds = new Set();
  let source = App.contentSource === 'curseforge' ? 'curseforge' : 'modrinth';
  if (!TYPES[tab] && tab !== 'worldmaps') tab = App.contentTab = 'mods';
  let tagData = { categories: [], loaders: [], versions: [] }, selectedCategories = new Set(), selectedVersion = 'all';
  let selectedLoaders = new Set(), environment = { client: false, server: false }, showAllCategories = false, showAllVersions = false;
  const renderFilters = () => {
    const provider = tab === 'worldmaps' ? 'curseforge' : source;
    const categoryIcons = { adventure: 'rocket', cursed: 'warn', decoration: 'image', economy: 'cart', equipment: 'gear', food: 'gold', library: 'file', magic: 'sparkles', optimization: 'cpu', technology: 'cpu', transportation: 'arrowsH', utility: 'gear', worldgen: 'globe' };
    const categories = tagData.categories.filter(item => provider === 'modrinth' && TYPES[tab] && item.project_type === TYPES[tab][0]);
    categories.sort((a, b) => a.name.localeCompare(b.name));
    const visibleCategories = showAllCategories ? categories : categories.slice(0, 6);
    $('#cb-categories').innerHTML = visibleCategories.map(item => `<button type="button" class="${selectedCategories.has(item.name) ? 'on' : ''}" data-category="${esc(item.name)}" aria-pressed="${selectedCategories.has(item.name)}">${ico(categoryIcons[item.name] || 'box')}<span>${esc(item.name.replace(/-/g, ' '))}</span></button>`).join('') || '<small class="cb-filter-note">No categories available.</small>';
    $('#cb-category-more').hidden = categories.length <= 6;
    $('#cb-category-more').textContent = showAllCategories ? 'Show less' : `View ${categories.length - 6} more`;
    $('#cb-category-more').setAttribute('aria-expanded', String(showAllCategories));
    const loaders = tagData.loaders;
    const loaderIcons = { fabric: 'box', forge: 'gear', neoforge: 'sparkles', quilt: 'image' };
    $('#cb-loaders').innerHTML = loaders.map(loader => `<button type="button" class="${selectedLoaders.has(loader) ? 'on' : ''}" data-loader="${esc(loader)}" aria-pressed="${selectedLoaders.has(loader)}">${ico(loaderIcons[loader] || 'box')}<span>${esc(loader[0].toUpperCase() + loader.slice(1))}</span></button>`).join('');
    $$('.cb-environments [data-environment]').forEach(button => {
      const selected = environment[button.dataset.environment];
      button.classList.toggle('on', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const versions = [...new Set(tagData.versions)].sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' }));
    const visibleVersions = showAllVersions ? versions : versions.slice(0, 12);
    $('#cb-versions').innerHTML = visibleVersions.map(version => `<button type="button" class="${selectedVersion === version ? 'on' : ''}" data-version="${esc(version)}" aria-pressed="${selectedVersion === version}">${esc(version)}</button>`).join('');
    $('#cb-version-more').hidden = versions.length <= 12;
    $('#cb-version-more').textContent = showAllVersions ? 'Show less' : `View ${versions.length - 12} more`;
    $('#cb-version-more').setAttribute('aria-expanded', String(showAllVersions));
    $('#vf').innerHTML = `<option value="all">All versions</option>${versions.map(version => `<option value="${esc(version)}">${esc(version)}</option>`).join('')}`;
    $('#vf').value = selectedVersion;
    $('#cb-category-section').style.display = provider === 'curseforge' ? 'none' : '';
    $('#cb-environment-section').style.display = tab === 'mods' && provider === 'modrinth' ? '' : 'none';
    $('#cb-loader-section').style.display = tab === 'mods' && provider === 'modrinth' ? '' : 'none';
    $('#cb-provider-label').textContent = provider === 'curseforge' ? 'CurseForge' : 'Modrinth';
    $('#cb-provider').value = provider;
    $('#cb-provider-icon').className = `cb-provider-icon ${provider === 'curseforge' ? 'cb-curseforge-icon' : 'cb-modrinth-icon'}`;
    $('#cb-provider-icon').innerHTML = `<img src="img/${provider === 'curseforge' ? 'curseforge' : 'modrinth'}.svg" alt="">`;
    $$('#cb-source-switch [data-source]').forEach(button => {
      const selected = button.dataset.source === provider;
      button.classList.toggle('on', selected);
      button.setAttribute('aria-pressed', String(selected));
      button.setAttribute('aria-selected', String(selected));
      button.disabled = tab === 'worldmaps' && button.dataset.source === 'modrinth';
    });
  };
  const tags = App.modrinthTagsCache || await api.mrTags();
  if (tags.ok) {
    App.modrinthTagsCache = tags;
    tagData = {
      categories: tags.categories || [],
      loaders: ['fabric', 'forge', 'neoforge', 'quilt'].filter(loader => (tags.loaders || []).includes(loader)),
      versions: tags.versions || []
    };
    $('#cb-filter-error').textContent = '';
  } else {
    $('#cb-filter-error').textContent = `Could not load Modrinth filters: ${tags.error}`;
    tagData.loaders = ['fabric', 'forge', 'neoforge', 'quilt'];
    tagData.versions = [p.version];
  }
  renderFilters();
  $('#cb-profile-icon').innerHTML = App.picon(p.icon, 32);
  App.icons($('#cb-profile-icon'));
  $('#cb-profile-name').textContent = p.name;
  $('#cb-profile-meta').textContent = `${p.version} · ${LOADERS[p.loader || 'vanilla']}`;
  const dir = () => `${S.root}/profiles/${p.id}/${TYPES[tab][1]}`;
  const fmt = n => n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(n || 0);
  const instKey = id => `mr:${p.id}:${id}`;
  const datapackKey = (id, world) => `mr:${p.id}:datapack:${encodeURIComponent(world)}:${id}`;
  const cfKey = (id, type, world) => type === 'datapacks'
    ? `cf:${p.id}:datapack:${encodeURIComponent(world)}:${id}` : `cf:${p.id}:${type}:${id}`;
  const mapKey = id => `cfmap:${p.id}:${id}`;
  const projectCard = (hit, installed) => `<article class="mc cb-project-card" data-i="${esc(hit.project_id)}">
      ${hit.icon_url ? `<img src="${esc(hit.icon_url)}" loading="lazy" alt="">` : `<div class="ph">${ico('box')}</div>`}
      <div class="mc-info">
        <button type="button" class="mc-view cb-project-title" data-id="${esc(hit.project_id)}" ${hit.local && !hit.url ? 'disabled' : ''} title="${esc(hit.title)}">${esc(hit.title)}</button>
        <small class="mc-author">${esc(hit.author || 'Unknown author')}</small>
        <small class="mc-stat">${ico('download')} ${hit.local ? 'Installed' : fmt(hit.downloads)}</small>
      </div>
      <button type="button" class="btn pri mc-install" data-id="${esc(hit.project_id)}" ${installed ? 'disabled' : ''}>${installed ? ico('check') + ' Installed' : ico('download') + ' Install'}</button>
    </article>`;
  const showLoadError = (error, append) => {
    const g = $('#cg'), previous = $('.cb-load-error', g);
    if (previous) previous.remove();
    if (!append) g.innerHTML = '';
    const notice = document.createElement('div');
    notice.className = 'empty cb-list-notice cb-load-error';
    notice.innerHTML = `${ico('warn')}<br>${esc(error.message || error)}<br><br><button type="button" class="btn" id="cb-load-retry">Try again</button>`;
    g.appendChild(notice);
    $('#cb-load-retry').onclick = () => {
      paused = false;
      notice.remove();
      load(append);
    };
    paused = true;
  };

  const load = async (append = false) => {
    const provider = tab === 'worldmaps' ? 'curseforge' : source;
    $('#cq').placeholder = `Search ${labels[tab]}...`;
    const g = $('#cg');
    if (append && (loading || !hasMore)) return;
    if (!append) {
      req++;
      loading = false;
      page = 0;
      hasMore = true;
      paused = false;
      seenProjectIds.clear();
      g.scrollTop = 0;
      g.innerHTML = '<div class="empty"><div class="spin"></div>Loading...</div>';
      $('#pg').innerHTML = '';
    }
    const rq = ++req, requestPage = page + 1, lim = +$('#vw').value;
    loading = true;

    if (tab === 'mods' && (p.loader || 'vanilla') === 'vanilla') {
      loading = false;
      hasMore = false;
      g.innerHTML = '<div class="empty">This profile has no mod loader. Edit the profile and choose Fabric to use mods.</div>';
      return;
    }
    if (browseMode === 'installed') {
      try {
        const items = installedCache || await api.instScan({ base: `${S.root}/profiles/${p.id}` });
        if (!g.isConnected || rq !== req) return;
        installedCache = items;
        const type = TYPES[tab] && TYPES[tab][0];
        const query = $('#cq').value.trim().toLocaleLowerCase();
        const hits = items.filter(item => type && item.type === type).map(item => {
          const meta = S.meta[`${p.id}/${item.folder}/${item.name}`] || {};
          const info = App.infoCache[`${item.hash}:${p.loader || 'vanilla'}:${p.version}`];
          const project = info && info.project || {};
          return {
            project_id: meta.pid || project.id || `local-${item.hash}`,
            title: meta.title || project.title || item.name,
            author: meta.author || project.author || '',
            icon_url: meta.icon || project.icon || '',
            url: meta.url || (project.slug ? `https://modrinth.com/${type}/${encodeURIComponent(project.slug)}` : ''),
            downloads: 0,
            local: true,
            provider: meta.src || 'mr'
          };
        }).filter(hit => {
          if (provider === 'curseforge' ? hit.provider !== 'cf' : hit.provider === 'cf') return false;
          return !query || `${hit.title} ${hit.author}`.toLocaleLowerCase().includes(query);
        });
        const visible = hits.slice((requestPage - 1) * lim, requestPage * lim);
        const notice = $('.cb-list-notice', g);
        if (notice) notice.remove();
        if (!append) g.innerHTML = '';
        const batch = document.createElement('div');
        batch.innerHTML = visible.map(hit => projectCard(hit, true)).join('');
        $$('.mc-view', batch).forEach(button => button.onclick = () => {
          const hit = visible.find(item => item.project_id === button.dataset.id);
          if (hit && hit.url) api.openUrl(hit.url);
        });
        App.stagger(batch);
        Array.from(batch.children).forEach(card => g.appendChild(card));
        page = requestPage;
        hasMore = page * lim < hits.length;
        loading = false;
        if (!visible.length && !g.children.length) g.innerHTML = `<div class="empty cb-list-notice">No installed ${labels[tab]} found.</div>`;
        if (visible.length && hasMore && g.scrollHeight <= g.clientHeight + 30) load(true);
      } catch (error) {
        if (g.isConnected && rq === req) {
          loading = false;
          showLoadError(error, append);
        }
      }
      return;
    }
    const args = {
      q: $('#cq').value, type: tab === 'worldmaps' ? 'worldmaps' : provider === 'curseforge' ? tab : TYPES[tab] && TYPES[tab][0],
      loader: [...selectedLoaders][0] || p.loader,
      loaders: [...selectedLoaders], categories: [...selectedCategories],
      clientSide: tab === 'mods' && environment.client ? 'required' : '',
      serverSide: tab === 'mods' && environment.server ? 'required' : '',
      version: selectedVersion === 'all' ? (tab === 'worldmaps' ? p.version : '') : selectedVersion,
      sort: $('#so').value, limit: lim, offset: (requestPage - 1) * lim
    };
    if (provider === 'curseforge' && tab === 'worldmaps') {
      const saves = `${S.root}/profiles/${p.id}/saves`;
      let entries;
      try { entries = await api.listEntries(saves); }
      catch (error) {
        if (g.isConnected && rq === req) {
          loading = false;
          showLoadError(error, append);
        }
        return;
      }
      const worlds = new Set(entries.filter(item => item.dir).map(item => item.name));
      const prefix = `cfmap:${p.id}:`;
      let stale = false;
      Object.keys(S.inst).forEach(key => {
        if (key.startsWith(prefix) && S.inst[key] && !worlds.has(S.inst[key])) { delete S.inst[key]; stale = true; }
      });
      if (stale) App.save();
    }
    let r;
    try { r = provider === 'curseforge' ? await api.cfSearch(args) : await api.mrSearch(args); }
    catch (error) {
      if (g.isConnected && rq === req) {
        loading = false;
        showLoadError(error, append);
      }
      return;
    }
    if (!g.isConnected || rq !== req) return;
    if (!r.ok) {
      loading = false;
      if (provider === 'curseforge' && /API key/i.test(r.error)) {
        if (!append) {
          g.innerHTML = `<div class="nocfkey">${ico('globe')}<b>Configure CurseForge</b><span>${esc(r.error)}</span><div class="act"><button class="btn" id="cf-help">Get an API key</button><button class="btn pri" id="cf-settings">Open Settings</button></div></div>`;
          $('#cf-help').onclick = () => api.openUrl('https://console.curseforge.com/');
          $('#cf-settings').onclick = () => App.go('settings');
        }
        hasMore = false;
      } else {
        showLoadError(r.error, append);
      }
      return;
    }
    const isInstalled = id => {
      if (tab === 'worldmaps') return !!S.inst[mapKey(id)];
      if (tab === 'datapacks') {
        const prefix = `${provider === 'curseforge' ? 'cf' : 'mr'}:${p.id}:datapack:`;
        return Object.keys(S.inst).some(key => key.startsWith(prefix) && key.endsWith(`:${id}`));
      }
      return !!S.inst[provider === 'curseforge' ? cfKey(id, tab) : instKey(id)];
    };
    let hiddenInstalled = false;
    const pageHits = r.hits.filter(hit => {
      const id = String(hit.project_id);
      const duplicate = seenProjectIds.has(id);
      seenProjectIds.add(id);
      const installed = hideInstalled && isInstalled(hit.project_id);
      if (!duplicate && installed) hiddenInstalled = true;
      return !duplicate && !installed;
    });
    const batchHasMore = requestPage * lim < r.total && r.hits.length > 0;
    const notice = $('.cb-list-notice', g);
    if (notice) notice.remove();
    if (!append) g.innerHTML = '';
    const batch = document.createElement('div');
    batch.innerHTML = pageHits.map(hit => projectCard(hit, isInstalled(hit.project_id))).join('');
    if (!pageHits.length && !g.children.length) {
      g.innerHTML = hiddenInstalled
        ? `<div class="empty cb-list-notice">${batchHasMore ? 'All projects in this batch are already installed.' : 'All matching projects are already installed.'}</div>`
        : r.hits.length
          ? `<div class="empty cb-list-notice">${batchHasMore ? 'No new projects in this batch.' : 'No additional projects found.'}</div>`
        : '<div class="empty cb-list-notice">No results. Try another search or choose "All versions".</div>';
    }
    $$('.mc-view', batch).forEach(button => button.onclick = () => {
      const hit = r.hits.find(item => item.project_id === button.dataset.id);
      if (!hit) return;
      if (provider === 'curseforge') {
        const type = tab === 'worldmaps' ? 'worlds' : tab === 'mods' ? 'mc-mods' : tab === 'datapacks' ? 'data-packs' : tab === 'resourcepacks' ? 'texture-packs' : 'shaders';
        api.openUrl(hit.url || `https://www.curseforge.com/minecraft/${type}/${encodeURIComponent(hit.project_id)}`);
      }
      else {
        const projectType = tab === 'mods' ? 'mod' : tab === 'shaders' ? 'shader' : tab === 'datapacks' ? 'datapack' : 'resourcepack';
        api.openUrl(hit.url || `https://modrinth.com/${projectType}/${encodeURIComponent(hit.slug || hit.project_id)}`);
      }
    });
    $$('.mc-install', batch).forEach(button => button.onclick = async () => {
      const h = r.hits.find(item => item.project_id === button.dataset.id); if (!h || button.disabled || button.dataset.busy) return;
      button.dataset.busy = '1'; button.disabled = true; button.textContent = 'Installing...';
      let x, targetWorld = '';
      if (provider === 'curseforge') {
        if (tab === 'datapacks') {
          targetWorld = await App.pickWorld(`${S.root}/profiles/${p.id}/saves`);
          if (!targetWorld) { delete button.dataset.busy; button.disabled = false; button.innerHTML = ico('download') + ' Install'; return; }
        }
        const installKey = tab === 'worldmaps' ? mapKey(h.project_id) : cfKey(h.project_id, tab, targetWorld);
        if (tab !== 'worldmaps' && S.inst[installKey]) {
          delete button.dataset.busy; button.disabled = true; button.innerHTML = ico('check') + ' Installed';
          App.toast(tab === 'datapacks' ? `Already installed in ${targetWorld}` : 'Already installed in this profile'); return;
        }
        x = await api.cfInstall({ id: h.project_id, type: tab, version: p.version, loader: p.loader,
          profileDir: `${S.root}/profiles/${p.id}`, world: targetWorld, name: h.title, icon: h.icon_url });
        if (x.ok) {
          if (tab === 'worldmaps') S.inst[installKey] = x.worldName;
          else {
            S.inst[installKey] = 1;
            const folder = tab === 'datapacks' ? `saves/${targetWorld}/datapacks` : TYPES[tab][1];
            S.meta[`${p.id}/${folder}/${x.file}`] = { title: h.title, icon: h.icon_url, author: h.author, pid: h.project_id, src: 'cf', url: h.url || '' };
          }
          App.save();
        }
      } else {
        let targetDir = dir(), installKey = instKey(h.project_id);
        if (tab === 'datapacks') {
          targetWorld = await App.pickWorld(`${S.root}/profiles/${p.id}/saves`);
          if (!targetWorld) { delete button.dataset.busy; button.disabled = false; button.innerHTML = ico('download') + ' Install'; return; }
          installKey = datapackKey(h.project_id, targetWorld);
          if (S.inst[installKey]) {
            delete button.dataset.busy; button.disabled = true; button.innerHTML = ico('check') + ' Installed';
            App.toast(`Already installed in ${targetWorld}`); return;
          }
          targetDir = `${S.root}/profiles/${p.id}/saves/${targetWorld}/datapacks`;
        }
        const o = { id: h.project_id, type: TYPES[tab][0], loader: p.loader, version: p.version, dir: targetDir,
          name: h.title, category: tab === 'mods' ? 'Mods' : tab === 'shaders' ? 'Shaders' : tab === 'datapacks' ? 'Data Packs' : 'Resource packs',
          detail: tab === 'datapacks' ? `${p.version} · ${targetWorld}` : `${p.loader || 'Vanilla'} ${p.version}`, icon: h.icon_url };
        x = await api.mrInstall(o);
        if (x.ok) {
          const metaFolder = tab === 'datapacks' ? `saves/${targetWorld}/datapacks` : TYPES[tab][1];
          S.meta[`${p.id}/${metaFolder}/${x.files[0]}`] = { title: h.title, icon: h.icon_url, author: h.author, pid: h.project_id, src: 'mr', url: h.url || '' };
          S.inst[installKey] = 1; App.save();
        }
      }
      delete button.dataset.busy;
      if (x.ok) installedCache = null;
      button.disabled = x.ok;
      button.innerHTML = x.ok ? ico('check') + ' Installed' : ico('download') + ' Install';
      App.toast(x.ok ? tab === 'worldmaps' ? `Installed world: ${x.worldName}` : `Installed ${provider === 'curseforge' ? x.file : x.files.length + ' file(s)'}` : x.error);
      if (x.ok && hideInstalled) {
        const card = button.closest('.cb-project-card');
        if (card) card.remove();
      }
    });
    App.stagger(batch);
    Array.from(batch.children).forEach(card => g.appendChild(card));
    page = requestPage;
    hasMore = batchHasMore;
    loading = false;
    if (pageHits.length && hasMore && g.scrollHeight <= g.clientHeight + 30) load(true);
  };
  const pageRoot = $('.ct'), dropdowns = $$('.cb-dropdown', pageRoot);
  const closeDropdowns = () => dropdowns.forEach(menu => {
    menu.classList.remove('open');
    $('.cb-dropdown-trigger', menu).setAttribute('aria-expanded', 'false');
  });
  const syncDropdown = menu => {
    const select = $(`#${menu.dataset.select}`);
    const option = select.selectedOptions[0];
    $(`#${menu.dataset.label}`).textContent = option.textContent;
    $$('[data-menu-value]', menu).forEach(button => {
      const selected = button.dataset.menuValue === select.value;
      button.classList.toggle('on', selected);
      button.setAttribute('aria-selected', String(selected));
    });
  };
  $('#cb-type').value = tab;
  dropdowns.forEach(syncDropdown);
  pageRoot.addEventListener('click', event => {
    const sourceButton = event.target.closest('[data-source]');
    if (sourceButton) {
      if (sourceButton.disabled || tab === 'worldmaps') return;
      source = App.contentSource = sourceButton.dataset.source;
      selectedCategories.clear();
      selectedLoaders.clear();
      environment = { client: false, server: false };
      closeDropdowns();
      page = 1;
      renderFilters();
      load();
      return;
    }
    const modeButton = event.target.closest('[data-mode]');
    if (modeButton) {
      browseMode = modeButton.dataset.mode;
      $('#cb-hide-installed').disabled = browseMode === 'installed';
      $$('#cb-mode-switch [data-mode]').forEach(button => {
        const selected = button === modeButton;
        button.classList.toggle('on', selected);
        button.setAttribute('aria-selected', String(selected));
      });
      page = 1;
      load();
      return;
    }
    const hideButton = event.target.closest('#cb-hide-installed');
    if (hideButton) {
      if (browseMode === 'installed') return;
      hideInstalled = !hideInstalled;
      hideButton.classList.toggle('on', hideInstalled);
      hideButton.setAttribute('aria-pressed', String(hideInstalled));
      $('span', hideButton).textContent = hideInstalled ? 'Show installed' : 'Hide installed';
      page = 1;
      load();
      return;
    }
    const trigger = event.target.closest('.cb-dropdown-trigger');
    if (trigger) {
      const menu = trigger.closest('.cb-dropdown'), shouldOpen = !menu.classList.contains('open');
      closeDropdowns();
      menu.classList.toggle('open', shouldOpen);
      trigger.setAttribute('aria-expanded', String(shouldOpen));
      return;
    }
    const option = event.target.closest('[data-menu-value]');
    if (option) {
      const menu = option.closest('.cb-dropdown'), select = $(`#${menu.dataset.select}`);
      select.value = option.dataset.menuValue;
      syncDropdown(menu);
      closeDropdowns();
      if (select.id === 'cb-type') {
        tab = App.contentTab = select.value;
        selectedCategories.clear();
        renderFilters();
      }
      page = 1;
      load();
      return;
    }
    closeDropdowns();
  });
  pageRoot.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const openMenu = dropdowns.find(menu => menu.classList.contains('open'));
      closeDropdowns();
      if (openMenu) $('.cb-dropdown-trigger', openMenu).focus();
    }
  });
  $('#cc').onclick = () => App.go('instance');
  $('#cb-refresh').onclick = () => { installedCache = null; load(); };
  $('#cg').onscroll = () => {
    const list = $('#cg');
    if (!loading && !paused && hasMore && list.scrollTop + list.clientHeight >= list.scrollHeight - 160) load(true);
  };
  $('#vf').onchange = () => { selectedVersion = $('#vf').value; page = 1; renderFilters(); load(); };
  $('#vw').onchange = () => { page = 1; load(); };
  $('#cq').oninput = () => { clearTimeout(timer); timer = setTimeout(() => { page = 1; load(); }, 400); };
  $('#cb-categories').onclick = event => {
    const button = event.target.closest('[data-category]'); if (!button) return;
    selectedCategories.has(button.dataset.category) ? selectedCategories.delete(button.dataset.category) : selectedCategories.add(button.dataset.category);
    page = 1; renderFilters(); load();
  };
  $('#cb-loaders').onclick = event => {
    const button = event.target.closest('[data-loader]'); if (!button) return;
    selectedLoaders.has(button.dataset.loader) ? selectedLoaders.delete(button.dataset.loader) : selectedLoaders.add(button.dataset.loader);
    page = 1; renderFilters(); load();
  };
  $('.cb-environments').onclick = event => {
    const button = event.target.closest('[data-environment]'); if (!button) return;
    const key = button.dataset.environment; environment[key] = !environment[key];
    page = 1; renderFilters(); load();
  };
  $('#cb-category-more').onclick = () => { showAllCategories = !showAllCategories; renderFilters(); };
  $('#cb-version-more').onclick = () => { showAllVersions = !showAllVersions; renderFilters(); };
  $('#cb-versions').onclick = event => {
    const button = event.target.closest('[data-version]'); if (!button) return;
    selectedVersion = selectedVersion === button.dataset.version ? 'all' : button.dataset.version;
    page = 1; renderFilters(); load();
  };
  $('#cb-clear').onclick = () => {
    selectedCategories.clear(); selectedLoaders.clear(); environment = { client: false, server: false }; selectedVersion = 'all';
    $('#cq').value = ''; $('#so').value = 'relevance'; syncDropdown($('.cb-sort', pageRoot)); page = 1; renderFilters(); load();
  };
  load();
};
