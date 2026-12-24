App.pages.profiles = () => {
  const S = App.S; let asc = true;
  const openCreateDialog = () => {
    App.modal(`<div class="create-instance-dialog" role="dialog" aria-modal="true" aria-labelledby="create-instance-title">
      <header class="create-instance-head"><h2 id="create-instance-title">Create instance</h2><button type="button" id="create-instance-close" aria-label="Close">${ico('close')}</button></header>
      <div class="create-instance-body">
        <label class="create-instance-search-label" for="create-instance-search">Already know what you want to play?</label>
        <div class="create-instance-search-wrap">
          <div class="create-instance-search"><i>${ico('search')}</i><input id="create-instance-search" type="text" placeholder="Search modpacks on Modrinth…" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="create-instance-suggestions"></div>
          <div class="create-instance-suggestions" id="create-instance-suggestions" role="listbox" aria-label="Modrinth modpack suggestions" hidden></div>
        </div>
        <div class="create-instance-or"><span>or</span></div>
        <b class="create-instance-section-label">Choose instance type</b>
        <div class="create-instance-options">
          <button type="button" class="create-instance-option" data-create-choice="custom"><i>${ico('box')}</i><span><b>Custom setup</b><small>Start from scratch by picking a loader and game version.</small></span></button>
          <button type="button" class="create-instance-option" data-create-choice="modpacks"><i>${ico('compass')}</i><span><b>Start from a mod or modpack</b><small>Browse community modpacks and install a version.</small></span></button>
          <button type="button" class="create-instance-option is-coming-soon" title="Modpack upload is not available yet" disabled><i>${ico('upload')}</i><span><b>Upload a modpack</b><small>Install a local .mrpack file from your device.</small></span><em>Coming soon</em></button>
          <button type="button" class="create-instance-option is-coming-soon" title="Instance import is not available yet" disabled><i>${ico('folder')}</i><span><b>Import instance</b><small>Import an instance from Prism, CurseForge, or similar.</small></span><em>Coming soon</em></button>
        </div>
      </div>
    </div>`, 'create-instance-dialog-shell');
    let searchTimer, searchRequest = 0;
    const searchInput = $('#create-instance-search');
    const suggestions = $('#create-instance-suggestions');
    const setSuggestionsVisible = visible => {
      suggestions.hidden = !visible;
      searchInput.setAttribute('aria-expanded', String(visible));
    };
    const searchModpacks = async request => {
      const query = searchInput.value.trim();
      if (!query) {
        suggestions.innerHTML = '';
        setSuggestionsVisible(false);
        return;
      }

      setSuggestionsVisible(true);
      suggestions.innerHTML = '<div class="create-instance-suggestion-status" role="status">Searching Modrinth...</div>';
      try {
        const result = await api.mrSearch({ q: query, type: 'modpack', sort: 'relevance', limit: 6, offset: 0 });
        if (!suggestions.isConnected || request !== searchRequest) return;
        if (!result.ok) {
          suggestions.innerHTML = `<div class="create-instance-suggestion-status" role="status">Could not load suggestions: ${App.esc(result.error)}</div>`;
          return;
        }
        if (!result.hits.length) {
          suggestions.innerHTML = '<div class="create-instance-suggestion-status" role="status">No modpacks found.</div>';
          return;
        }
        suggestions.innerHTML = result.hits.map(hit => `
          <button type="button" class="create-instance-suggestion" role="option" aria-selected="false" data-suggestion-query="${App.esc(hit.title)}">
            ${hit.icon_url ? `<img src="${App.esc(hit.icon_url)}" alt="" loading="lazy" onerror="this.style.display='none'">` : `<span class="create-instance-suggestion-icon">${ico('box')}</span>`}
            <span class="create-instance-suggestion-copy"><b>${App.esc(hit.title)}</b><small>${App.esc(hit.author || 'Unknown author')}</small></span>
          </button>`).join('');
      } catch (error) {
        if (!suggestions.isConnected || request !== searchRequest) return;
        suggestions.innerHTML = `<div class="create-instance-suggestion-status" role="status">Could not load suggestions: ${App.esc(error.message || String(error))}</div>`;
      }
    };
    const onDialogKeydown = event => {
      if (event.key === 'Escape') close();
    };
    const close = () => {
      clearTimeout(searchTimer);
      searchRequest++;
      document.removeEventListener('keydown', onDialogKeydown);
      App.close();
    };
    const openModpacks = () => {
      App.modpackSearch = $('#create-instance-search').value.trim();
      close();
      App.go('modpacks');
    };
    $('#create-instance-close').onclick = close;
    searchInput.oninput = () => {
      clearTimeout(searchTimer);
      const request = ++searchRequest;
      if (!searchInput.value.trim()) {
        suggestions.innerHTML = '';
        setSuggestionsVisible(false);
        return;
      }
      setSuggestionsVisible(true);
      suggestions.innerHTML = '<div class="create-instance-suggestion-status" role="status">Searching Modrinth...</div>';
      searchTimer = setTimeout(() => searchModpacks(request), 280);
    };
    searchInput.addEventListener('keydown', event => {
      if (event.key === 'Enter') { event.preventDefault(); openModpacks(); }
      if (event.key === 'ArrowDown' && !suggestions.hidden) {
        const firstSuggestion = $('.create-instance-suggestion', suggestions);
        if (firstSuggestion) { event.preventDefault(); firstSuggestion.focus(); }
      }
      if (event.key === 'Escape' && !suggestions.hidden) {
        event.stopPropagation();
        searchRequest++;
        setSuggestionsVisible(false);
      }
    });
    suggestions.onclick = event => {
      const suggestion = event.target.closest('[data-suggestion-query]');
      if (!suggestion) return;
      searchInput.value = suggestion.dataset.suggestionQuery;
      openModpacks();
    };
    $('[data-create-choice="custom"]').onclick = () => {
      close();
      App.editIdx = -1;
      App.createBack = 'profiles';
      App.go('create');
    };
    $('[data-create-choice="modpacks"]').onclick = () => {
      App.modpackSearch = '';
      close();
      App.go('modpacks');
    };
    document.addEventListener('keydown', onDialogKeydown);
    $('#create-instance-search').focus();
  };
  const draw = () => {
    const q = $('#q').value.toLowerCase();
    const items = S.profiles.map((p, i) => ({ p, i })).filter(x => x.p.name.toLowerCase().includes(q))
      .sort((a, b) => (asc ? 1 : -1) * App.sortedVer(a.p.version, b.p.version));
    $('#plist').innerHTML = items.map(({ p, i }) => `
      <div class="pcard ${i === S.sel ? 'on' : ''}" data-i="${i}">
        ${i === S.sel ? '<div class="chk">' + ico('check') + '</div>' : ''}
        <button type="button" class="top" data-a="open" aria-label="Open profile ${App.esc(p.name)}" aria-pressed="${i === S.sel}">${App.picon(p.icon, 48)}<div><b style="font-size:17px">${App.esc(p.name)}</b><br><small>${LOADERS[p.loader || 'vanilla']} ${App.esc(p.version)}</small></div></button>
        <div class="btns"><button class="btn" data-a="play">${ico('tri')} Play</button><button class="btn" data-a="mods">${ico('puzzle')} Mods</button>
        <button class="btn" data-a="rp">${ico('image')} Resource Packs</button><button class="btn s" data-a="more">${ico('dots')}</button></div></div>`).join('')
      + `<div class="newp" id="np"><div><i>${ico('plus')}</i>CREATE PROFILE</div></div>`;
    $('#np').onclick = openCreateDialog;
    $$('.pcard').forEach(c => {
      const i = +c.dataset.i, p = S.profiles[i];
      c.onclick = e => {
        const b = e.target.closest('[data-a]'), a = b?.dataset.a;
        S.sel = i; App.save();
        if (!a) return draw();
        if (a === 'open') { App.instFilter = 'all'; App.instTab = 'content'; App.go('instance'); }
        if (a === 'play') { const g = App.game; if (g.state === 'running' && g.p.id === p.id) return App.stopGame(); if (g.state !== 'idle') return App.toast('A game is already running.'); App.autoLaunch = true; App.go('play'); }
        if (a === 'mods') { App.instFilter = 'mod'; App.instTab = 'content'; App.go('instance'); }
        if (a === 'rp') { App.instFilter = 'resourcepack'; App.instTab = 'content'; App.go('instance'); }
        if (a === 'more') {
          const m = App.menu(`<div class="it" data-x="set">${ico('gear')} Profile settings</div><div class="it" data-x="open">${ico('folder')} Open Folder</div><div class="it rd" data-x="del">${ico('trash')} Delete</div>`, b);
          $$('.it', m).forEach(it => it.onclick = () => {
            App.hideMenu(); const x = it.dataset.x;
            if (x === 'set') { App.editIdx = i; App.createBack = 'profiles'; App.go('create'); }
            if (x === 'open') api.open(`${S.root}/profiles/${p.id}`);
            if (x === 'del') { S.profiles.splice(i, 1); S.sel = 0; App.save(); draw(); }
          });
        }
      };
    });
  };
  $('#q').oninput = draw;
  const sl = () => {
    const button = $('#srt'), direction = asc ? 'ascending' : 'descending';
    button.innerHTML = `${ico(asc ? 'chevU' : 'chevD')} Version`;
    button.title = `Sort by version, ${direction}`;
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-pressed', String(!asc));
  }; sl();
  $('#srt').onclick = () => { asc = !asc; sl(); draw(); };
  draw();
};
