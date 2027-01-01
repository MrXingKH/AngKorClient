App.pages.modpacks = () => {
  const S = App.S, esc = App.esc; let page = 0, timer, req = 0, loading = false, hasMore = true, paused = false;
  const seen = new Set();
  const dropdowns = $$('.mp-controls .cb-dropdown');
  const closeDropdowns = () => dropdowns.forEach(menu => {
    menu.classList.remove('open');
    $('.cb-dropdown-trigger', menu).setAttribute('aria-expanded', 'false');
  });
  const syncDropdown = menu => {
    const select = $(`#${menu.dataset.select}`);
    $(`#${menu.dataset.label}`).textContent = select.selectedOptions[0]?.textContent || '';
    $$('[data-menu-value]', menu).forEach(button => {
      const selected = button.dataset.menuValue === select.value;
      button.classList.toggle('on', selected);
      button.setAttribute('aria-selected', String(selected));
    });
  };
  dropdowns.forEach(syncDropdown);
  $('.mp-controls').addEventListener('click', event => {
    const trigger = event.target.closest('.cb-dropdown-trigger');
    if (trigger) {
      const menu = trigger.closest('.cb-dropdown');
      const shouldOpen = !menu.classList.contains('open');
      closeDropdowns();
      menu.classList.toggle('open', shouldOpen);
      trigger.setAttribute('aria-expanded', String(shouldOpen));
      return;
    }
    const option = event.target.closest('[data-menu-value]');
    if (option) {
      const menu = option.closest('.cb-dropdown');
      const select = $(`#${menu.dataset.select}`);
      select.value = option.dataset.menuValue;
      syncDropdown(menu);
      closeDropdowns();
      load();
      return;
    }
    closeDropdowns();
  });
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('.mp-controls')) closeDropdowns();
  });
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
    App.modal(`<div class="mp-install-head">
        <h3>${esc(h.title)}</h3>
        <button class="mp-install-close" type="button" id="mx" aria-label="Close">${ico('close')}</button>
      </div>
      <div class="mp-install-summary">
        <img src="${esc(h.icon_url || '')}" alt="" onerror="this.style.visibility='hidden'">
        <div><b>Modpack details</b><p>${esc(h.description)}</p></div>
      </div>
      <div class="mp-install-fields">
        <label for="mn">Profile name</label>
        <input type="text" id="mn" value="${esc(h.title)}" maxlength="40" autocomplete="off">
        <label for="mv">Version</label>
        <div class="mp-install-version">
          <select id="mv" class="mp-native-select"><option>Loading versions...</option></select>
          <button type="button" class="mp-install-version-trigger" id="mv-trigger" aria-haspopup="listbox" aria-expanded="false">
            <span id="mv-label">Loading versions...</span><i data-ico="chevD"></i>
          </button>
        </div>
      </div>
      <div class="mp-install-progress" id="mpw" style="display:none"><div class="pbar"><i id="mpb"></i></div><small id="mpt"></small></div>
      <div class="err" id="mer"></div>
      <div class="mp-install-footer">
        <button class="btn" type="button" id="mcn">Cancel</button>
        <button class="btn pri" type="button" id="mi" disabled>${ico('download')} Install</button>
      </div>`, 'wide mp-install-dialog');
    const versionSelect = $('#mv');
    const versionTrigger = $('#mv-trigger');
    const versionMenu = document.createElement('div');
    versionMenu.className = 'mp-install-version-menu';
    versionMenu.hidden = true;
    versionMenu.setAttribute('role', 'listbox');
    document.body.appendChild(versionMenu);
    let busy = false;
    const closeVersionMenu = () => {
      versionMenu.hidden = true;
      versionTrigger.setAttribute('aria-expanded', 'false');
    };
    const close = () => {
      if (busy) return;
      closeVersionMenu();
      versionMenu.remove();
      App.close();
    };
    $('#mx').onclick = $('#mcn').onclick = close;
    const positionVersionMenu = () => {
      if (versionMenu.hidden) return;
      const rect = versionTrigger.getBoundingClientRect();
      const roomBelow = innerHeight - rect.bottom - 12;
      const roomAbove = rect.top - 12;
      const openUp = roomBelow < 220 && roomAbove > roomBelow;
      versionMenu.style.left = `${rect.left}px`;
      versionMenu.style.width = `${rect.width}px`;
      versionMenu.style.maxHeight = `${Math.max(100, Math.min(280, openUp ? roomAbove : roomBelow))}px`;
      versionMenu.style.top = openUp ? 'auto' : `${rect.bottom + 6}px`;
      versionMenu.style.bottom = openUp ? `${innerHeight - rect.top + 6}px` : 'auto';
    };
    const renderVersionMenu = () => {
      const options = [...versionSelect.options];
      versionMenu.innerHTML = options.map((option, index) => `<button type="button" class="${index === versionSelect.selectedIndex ? 'on' : ''}" role="option" aria-selected="${index === versionSelect.selectedIndex}" data-version-index="${index}">${esc(option.textContent)}</button>`).join('');
      $$('[data-version-index]', versionMenu).forEach(button => button.onclick = event => {
        versionSelect.selectedIndex = Number(event.currentTarget.dataset.versionIndex);
        $('#mv-label').textContent = versionSelect.selectedOptions[0]?.textContent || '';
        closeVersionMenu();
        versionTrigger.focus();
      });
    };
    versionTrigger.onclick = () => {
      if (!versionSelect.options.length || versionSelect.options[0].textContent === 'Loading versions...') return;
      if (!versionMenu.hidden) {
        closeVersionMenu();
        return;
      }
      renderVersionMenu();
      versionMenu.hidden = false;
      versionTrigger.setAttribute('aria-expanded', 'true');
      positionVersionMenu();
    };
    document.addEventListener('pointerdown', event => {
      if (!event.target.closest('.mp-install-version') && !event.target.closest('.mp-install-version-menu')) closeVersionMenu();
    });
    window.addEventListener('resize', positionVersionMenu);
    const r = await api.mpVersions(h.project_id);
    if (!$('#mv')) return;
    if (!r.ok || !r.versions.length) { versionSelect.innerHTML = '<option>No versions</option>'; $('#mv-label').textContent = 'No versions'; $('#mer').textContent = r.error || 'No versions available.'; closeVersionMenu(); return; }
    versionSelect.innerHTML = r.versions.map((v, i) => `<option value="${i}">${esc(v.name)} — ${esc(v.mc[v.mc.length - 1] || '')} (${esc(v.loaders.join('/'))})</option>`).join('');
    $('#mv-label').textContent = versionSelect.selectedOptions[0]?.textContent || '';
    renderVersionMenu();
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
      S.sel = S.profiles.length - 1; App.save(); close(); App.toast(`Installed ${name}`); App.go('instance');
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
