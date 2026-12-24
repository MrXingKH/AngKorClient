App.pages.create = async () => {
  const S = App.S, ei = App.editIdx ?? -1, ex = S.profiles[ei];
  const back = () => { cleanupVersionPicker(); App.go(App.createBack === 'play' ? 'play' : ex && App.createBack === 'instance' ? 'instance' : 'profiles'); };
  const st = { loader: ex ? (ex.loader || 'vanilla') : 'fabric', version: ex ? ex.version : App.versions[0], mode: 'stable', list: [], lv: ex ? ex.loaderVersion || '' : '',
    icon: ex?.icon || App.randomIcon(), auto: !ex, gamesCache: {}, req: 0 };
  $('#ct').textContent = ex ? 'Profile settings' : 'Create instance';
  const versionSelect = $('#cv'), versionTrigger = $('#cv-trigger');
  const versionMenu = document.createElement('div');
  versionMenu.className = 'lc-version-menu';
  versionMenu.hidden = true;
  const versionSearch = document.createElement('input');
  versionSearch.type = 'search';
  versionSearch.className = 'lc-version-filter';
  versionSearch.placeholder = 'Search versions...';
  versionSearch.setAttribute('aria-label', 'Search Minecraft versions');
  const versionOptions = document.createElement('div');
  versionOptions.className = 'lc-version-options';
  versionOptions.id = 'lc-version-options';
  versionOptions.setAttribute('role', 'listbox');
  versionOptions.setAttribute('aria-label', 'Minecraft versions');
  versionMenu.append(versionSearch, versionOptions);
  document.body.appendChild(versionMenu);
  const cleanupVersionPicker = () => {
    document.removeEventListener('pointerdown', onVersionPointerDown);
    document.removeEventListener('pointerup', onOutsidePointerRelease);
    document.removeEventListener('pointercancel', onOutsidePointerRelease);
    document.removeEventListener('keydown', onVersionKeyDown);
    window.removeEventListener('resize', positionVersionMenu);
    window.removeEventListener('scroll', closePickersOnPageScroll, true);
    versionMenu.remove();
  };
  const positionPopup = (trigger, menu) => {
    if (menu.hidden || !trigger.isConnected) return;
    const rect = trigger.getBoundingClientRect(), gap = 6;
    const roomBelow = Math.max(0, innerHeight - rect.bottom - gap - 12);
    const roomAbove = Math.max(0, rect.top - gap - 12);
    const openUp = roomBelow < 220 && roomAbove > roomBelow;
    const height = Math.max(100, Math.min(280, openUp ? roomAbove : roomBelow));
    menu.style.left = `${Math.max(8, Math.min(rect.left, innerWidth - rect.width - 8))}px`;
    menu.style.width = `${Math.min(rect.width, innerWidth - 16)}px`;
    menu.style.maxHeight = `${height}px`;
    menu.style.top = openUp ? 'auto' : `${rect.bottom + gap}px`;
    menu.style.bottom = openUp ? `${innerHeight - rect.top + gap}px` : 'auto';
  };
  const positionVersionMenu = () => positionPopup(versionTrigger, versionMenu);
  const closeVersionMenu = () => {
    if (!versionMenu) return;
    versionMenu.hidden = true;
    versionTrigger.setAttribute('aria-expanded', 'false');
  };
  const closePickersOnPageScroll = event => {
    if (event.target === document || event.target === document.documentElement || event.target === document.body) closeVersionMenu();
  };
  const chooseVersion = version => {
    if (!version) return;
    versionSelect.value = version;
    versionSelect.dispatchEvent(new Event('change', { bubbles: true }));
    closeVersionMenu();
    versionTrigger.focus();
  };
  const renderVersionMenu = () => {
    if (!versionMenu) return;
    const query = versionSearch.value.trim().toLowerCase();
    const options = [...versionSelect.options].filter(option => option.value.toLowerCase().includes(query));
    versionOptions.innerHTML = options.length ? options.map(option => `<button type="button" class="lc-version-option${option.value === versionSelect.value ? ' selected' : ''}" role="option" aria-selected="${option.value === versionSelect.value}" data-version="${App.esc(option.value)}">${App.esc(option.textContent)}</button>`).join('') : '<div class="lc-version-empty">No matching versions.</div>';
    $$('.lc-version-option', versionOptions).forEach(option => option.onclick = () => chooseVersion(option.dataset.version));
  };
  const openVersionMenu = () => {
    if (!versionSelect.options.length) return;
    versionSearch.value = '';
    renderVersionMenu();
    versionMenu.hidden = false;
    versionTrigger.setAttribute('aria-expanded', 'true');
    positionVersionMenu();
    const selected = $('.lc-version-option.selected', versionMenu);
    if (selected) versionOptions.scrollTop = Math.max(0, selected.offsetTop - versionOptions.clientHeight / 2);
  };
  versionSearch.oninput = renderVersionMenu;
  versionTrigger.onclick = () => {
    if (versionMenu.hidden) openVersionMenu();
    else closeVersionMenu();
  };
  versionTrigger.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openVersionMenu();
      $('.lc-version-option.selected', versionMenu)?.focus();
    }
  };
  const onVersionPointerDown = e => {
    if (!versionTrigger.isConnected) {
      cleanupVersionPicker();
      return;
    }
    if (!versionTrigger.contains(e.target) && !versionMenu.contains(e.target)) closeVersionMenu();
  };
  const onVersionKeyDown = e => {
    if (!versionTrigger.isConnected) {
      cleanupVersionPicker();
      return;
    }
    if (e.key === 'Escape' && versionMenu && !versionMenu.hidden) {
      closeVersionMenu();
      versionTrigger.focus();
    }
  };
  const onOutsidePointerRelease = e => {
    if (!versionTrigger.isConnected) {
      cleanupVersionPicker();
      return;
    }
    if (!versionMenu.hidden && !versionTrigger.contains(e.target) && !versionMenu.contains(e.target)) closeVersionMenu();
  };
  const handleMenuKeydown = (menu, onEnter) => e => {
    const options = $$('.lc-version-option', menu);
    const current = options.indexOf(document.activeElement);
    let next = current;
    if (e.key === 'ArrowDown') next = Math.min(options.length - 1, current + 1);
    else if (e.key === 'ArrowUp') next = Math.max(0, current < 0 ? 0 : current - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = options.length - 1;
    else if (e.key === 'Enter' && current >= 0) {
      e.preventDefault();
      onEnter(options[current]);
      return;
    } else return;
    e.preventDefault();
    options[next]?.focus();
    options[next]?.scrollIntoView({ block: 'nearest' });
  };
  versionMenu.onkeydown = handleMenuKeydown(versionMenu, option => chooseVersion(option.dataset.version));
  document.addEventListener('pointerdown', onVersionPointerDown);
  document.addEventListener('pointerup', onOutsidePointerRelease);
  document.addEventListener('pointercancel', onOutsidePointerRelease);
  document.addEventListener('keydown', onVersionKeyDown);
  window.addEventListener('resize', positionVersionMenu);
  window.addEventListener('scroll', closePickersOnPageScroll, true);
  const autoName = () => {
    const base = `${LOADERS[st.loader]} ${st.version}`; let n = base, i = 1;
    while (S.profiles.some((p, k) => k !== ei && p.name === n)) n = `${base} (${i++})`;
    return n;
  };
  const drawIcon = () => $('#pic').innerHTML = App.picon(st.icon, 76) + `<span class="lc-icon-edit">${ico('edit')}</span>`;
  const drawChips = () => {
    $('#cl').innerHTML = Object.keys(LOADERS).map(k => `<button type="button" class="chip ${st.loader === k ? 'on' : ''}" data-l="${k}" aria-pressed="${st.loader === k}">${st.loader === k ? ico('check') : ''}${LOADERS[k]}</button>`).join('');
    $$('#cl .chip').forEach(c => c.onclick = () => { if (st.loader === c.dataset.l) return; st.loader = c.dataset.l; st.lv = ''; st.mode = 'stable'; drawChips(); loadGames(); });
  };
  const fillVersions = games => {
    const use = App.versions.length ? App.versions : [];
    $('#cv').innerHTML = use.map(v => `<option>${v}</option>`).join('');
    if (!use.includes(st.version)) st.version = use[0];
    $('#cv').value = st.version;
    $('#cv-selected').textContent = st.version || 'No versions available';
    renderVersionMenu();
  };
  const loadGames = async () => {
    if (st.loader === 'vanilla') { fillVersions(null); return afterVersion(); }
    if (!st.gamesCache[st.loader]) { $('#cv').innerHTML = '<option>Loading...</option>'; const r = await api.loaderInfo({ loader: st.loader }); st.gamesCache[st.loader] = r.ok ? r.games : null; }
    fillVersions(st.gamesCache[st.loader]); afterVersion();
  };
  const afterVersion = () => { if (st.auto) $('#cn').value = autoName(); loadLV(); };
  const chooseLV = () => {
    const l = st.list; if (!l.length) { st.lv = ''; return; }
    st.lv = st.mode === 'stable' ? (l.find(x => x.stable) || l[0]).v : st.mode === 'latest' ? l[0].v : ($('#lvo').value || l[0].v);
  };
  const drawLV = () => {
    $('#lvbox').style.display = st.loader === 'vanilla' ? 'none' : '';
    $('#lvc').innerHTML = ['stable', 'latest', 'other'].map(m => `<button type="button" class="chip ${st.mode === m ? 'on' : ''}" data-m="${m}" aria-pressed="${st.mode === m}">${st.mode === m ? ico('check') : ''}${m[0].toUpperCase() + m.slice(1)}</button>`).join('');
    $('#lvo').style.display = st.mode === 'other' ? '' : 'none';
    $$('#lvc .chip').forEach(c => c.onclick = () => { st.mode = c.dataset.m; chooseLV(); drawLV(); });
    $('#lvn').textContent = st.list.length ? `${LOADERS[st.loader]} ${st.lv}` : (st.loader === 'vanilla' ? '' : 'Could not load loader versions. Stable will be chosen automatically at launch (Fabric/Quilt).');
  };
  const loadLV = async () => {
    const req = ++st.req; if (st.loader === 'vanilla') { st.list = []; st.lv = ''; return drawLV(); }
    $('#lvn').textContent = 'Loading versions...';
    const r = await api.loaderInfo({ loader: st.loader, mc: st.version });
    if (req !== st.req || !$('#lvo')) return;
    st.list = r.ok ? r.versions : [];
    $('#lvo').innerHTML = st.list.map(x => `<option>${x.v}</option>`).join('');
    if (ex && ex.loader === st.loader && ex.version === st.version && ex.loaderVersion && st.list.some(x => x.v === ex.loaderVersion)) { st.mode = 'other'; $('#lvo').value = ex.loaderVersion; }
    chooseLV(); drawLV();
  };
  $('#lvo').onchange = () => { chooseLV(); drawLV(); };
  $('#cv').onchange = () => { st.version = $('#cv').value; $('#cv-selected').textContent = st.version; renderVersionMenu(); st.mode = 'stable'; afterVersion(); };
  $('#cn').value = ex ? ex.name : autoName();
  $('#cn').oninput = () => st.auto = false;
  $('#cm').value = ex ? (ex.ram || S.ram) : S.ram;
  const mem = () => $('#cmv').textContent = (+$('#cm').value).toFixed(1) + ' GB'; $('#cm').oninput = mem; mem();
  $('#cs').innerHTML = `${ico(ex ? 'check' : 'plus')} ${ex ? 'Save' : 'Create instance'}`;
  drawIcon();
  const editIcon = upload => {
    closeVersionMenu();
    App.openIconEditor(st.icon, icon => { st.icon = icon; drawIcon(); });
    if (upload) $('#icon-upload').click();
  };
  $('#pic').onclick = () => editIcon(false);
  $('#pcu').onclick = () => editIcon(false);
  $('#pup').onclick = () => editIcon(true);
  $('#prn').onclick = () => {
    st.icon = App.randomIcon();
    drawIcon();
  };
  $('#lc-close').onclick = back;
  $('#cx').onclick = back;
  $('#cs').onclick = () => {
    const name = $('#cn').value.trim() || autoName();
    const folderBase = name.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/[. ]+$/g, '') || 'Profile';
    const safeFolderBase = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(folderBase) ? `_${folderBase}` : folderBase;
    const usedFolders = new Set(S.profiles.filter((_, index) => index !== ei).map(profile => String(profile.id).toLowerCase()));
    let id = ex ? ex.id : safeFolderBase;
    for (let suffix = 2; !ex && usedFolders.has(String(id).toLowerCase()); suffix++) id = `${safeFolderBase} (${suffix})`;
    const np = Object.assign(ex || { playMs: 0 }, { id, name, version: st.version, loader: st.loader,
      loaderVersion: st.lv, ram: +$('#cm').value, icon: st.icon });
    if (!ex) { S.profiles.push(np); S.sel = S.profiles.length - 1; }
    const dest = App.createBack === 'play' ? 'play' : ex && App.createBack === 'instance' ? 'instance' : 'profiles';
    cleanupVersionPicker(); App.save(); App.editIdx = -1; App.createBack = 'profiles'; App.go(dest);
  };
  drawChips(); st.gamesCache = {}; await loadGames();
};
