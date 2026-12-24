App.pages.screenshot = async () => {
  const S = App.S;
  const content = $('#screenshots-content');
  const search = $('#screenshot-search');
  const summary = $('#screenshots-summary');
  const sort = $('#screenshots-sort');
  const grouping = $('#screenshots-grouping');
  const layout = $('#screenshots-layout');
  const selectionBar = $('#screenshots-selection');
  const selectedCount = $('#screenshots-selected-count');
  const selected = new Set();
  const collapsed = new Set();
  let items = [];
  let loading = false;

  if (!Array.isArray(S.screenshotGroups)) S.screenshotGroups = [];
  if (!S.screenshotAssignments || typeof S.screenshotAssignments !== 'object') S.screenshotAssignments = {};

  const groupName = id => S.screenshotGroups.find(group => group.id === id)?.name || '';
  const formatDate = timestamp => new Date(timestamp).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  });
  const sizeLabel = bytes => bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  const dayName = timestamp => {
    const date = new Date(timestamp), now = new Date();
    const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;
    return dateKey === todayKey ? 'Today' : dateKey === yesterdayKey ? 'Yesterday'
      : date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  };
  const persist = () => {
    try { App.save(); return true; }
    catch (error) {
      console.error('Could not save screenshot organization:', error);
      App.toast('Could not save your screenshot groups. Check available storage.');
      return false;
    }
  };
  const announceResult = result => {
    if (!result || !result.ok) {
      App.toast(result?.error || 'The screenshot action could not be completed.');
      return false;
    }
    return true;
  };
  const sortItems = list => [...list].sort((a, b) => {
    if (sort.value === 'name') return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    return sort.value === 'oldest' ? a.modifiedAt - b.modifiedAt : b.modifiedAt - a.modifiedAt;
  });
  const matches = item => {
    const query = search.value.trim().toLowerCase();
    return !query || `${item.name} ${item.profile} ${groupName(S.screenshotAssignments[item.id])}`.toLowerCase().includes(query);
  };
  const optionMarkup = item => `<option value="">No group</option>${S.screenshotGroups.map(group =>
    `<option value="${App.esc(group.id)}"${S.screenshotAssignments[item.id] === group.id ? ' selected' : ''}>${App.esc(group.name)}</option>`
  ).join('')}`;
  const cardMarkup = item => {
    const isSelected = selected.has(item.id);
    const profile = S.profiles.find(entry => String(entry.id) === String(item.profile));
    const gameLabel = profile
      ? `${({ fabric: 'Fabric', forge: 'Forge', neoforge: 'NeoForge', quilt: 'Quilt', vanilla: 'Vanilla' })[profile.loader || 'vanilla']} ${profile.version || ''}`.trim()
      : 'Minecraft';
    return `<article class="screenshot-card${isSelected ? ' is-selected' : ''}" data-screenshot-id="${App.esc(item.id)}">
      <button class="screenshot-image" type="button" data-action="preview" aria-label="Preview ${App.esc(item.name)}">
        <img src="${App.esc(item.url)}" alt="" loading="lazy">
        <span class="screenshot-image-shade"></span>
      </button>
      <button class="screenshot-check${isSelected ? ' is-checked' : ''}" type="button" data-action="select" title="${isSelected ? 'Deselect screenshot' : 'Select screenshot'}" aria-label="${isSelected ? 'Deselect' : 'Select'} ${App.esc(item.name)}" aria-pressed="${isSelected}">${isSelected ? ico('check') : ''}</button>
      <div class="screenshot-image-overlay">
        <div class="screenshot-card-copy">
          <b title="${App.esc(item.name)}">${App.esc(item.name)}</b>
          <small>${App.esc(gameLabel)}</small>
        </div>
        <div class="screenshot-card-actions">
          <button type="button" data-action="rename" title="Rename screenshot" aria-label="Rename screenshot">${ico('edit')}</button>
          <button type="button" data-action="copy" title="Copy image" aria-label="Copy image">${ico('copy')}</button>
          <button type="button" data-action="more" title="More actions" aria-label="More actions" aria-expanded="false">${ico('dots')}</button>
        </div>
      </div>
      <div class="screenshot-more-menu" hidden>
        <button type="button" data-action="folder">${ico('folder')}<span>Show in folder</span></button>
        ${profile ? `<button type="button" data-action="instance"><span class="screenshot-menu-profile">${App.picon(profile.icon, 18)}</span><span>Go to instance</span></button>` : ''}
        <div class="screenshot-menu-divider"></div>
        <button class="screenshot-menu-delete" type="button" data-action="delete">${ico('trash')}<span>Delete</span></button>
      </div>
    </article>`;
  };

  const render = () => {
    const queryResults = sortItems(items.filter(matches));
    summary.textContent = `${items.length} screenshot${items.length === 1 ? '' : 's'} · ${items.length ? 'Saved in your Minecraft game folders' : 'Your Minecraft screenshots will appear here'}`;
    selectionBar.hidden = selected.size === 0;
    selectedCount.textContent = `${selected.size} selected`;
    if (loading) {
      content.innerHTML = `<div class="screenshots-state"><span class="screenshots-spinner"></span><b>Loading screenshots</b><small>Checking your Minecraft folders…</small></div>`;
      return;
    }
    if (!items.length) {
      content.innerHTML = `<div class="screenshots-state"><span class="screenshots-state-icon">${ico('image')}</span><h3>No screenshots yet</h3><p>Take a screenshot in Minecraft with <kbd>F2</kbd>. AngKorClient will find it in your game folder.</p><button class="screenshots-empty-action" type="button" data-empty-action="folder">${ico('folder')} Open screenshots folder</button></div>`;
      return;
    }
    if (!queryResults.length) {
      content.innerHTML = `<div class="screenshots-state"><span class="screenshots-state-icon">${ico('search')}</span><h3>No matching screenshots</h3><p>Try a different search or clear the search field.</p><button class="screenshots-empty-action" type="button" data-empty-action="clear">Clear search</button></div>`;
      return;
    }

    const groups = new Map();
    queryResults.forEach(item => {
      const customGroup = grouping.value === 'group' ? groupName(S.screenshotAssignments[item.id]) : '';
      const label = grouping.value === 'group' ? (customGroup || 'Ungrouped') : dayName(item.modifiedAt);
      const key = grouping.value === 'group' ? (customGroup ? `group:${S.screenshotAssignments[item.id]}` : 'ungrouped') : `date:${label}`;
      if (!groups.has(key)) groups.set(key, { key, label, entries: [] });
      groups.get(key).entries.push(item);
    });
    content.innerHTML = [...groups.values()].map(group => {
      const isCollapsed = collapsed.has(group.key);
      const groupId = group.key.startsWith('group:') ? group.key.slice(6) : '';
      const groupActions = groupId ? `<span class="screenshots-group-actions">
        <button type="button" data-group-action="rename" data-group-id="${App.esc(groupId)}" title="Rename group" aria-label="Rename group">${ico('edit')}</button>
        <button type="button" data-group-action="remove" data-group-id="${App.esc(groupId)}" title="Remove group" aria-label="Remove group">${ico('trash')}</button>
      </span>` : '';
      return `<section class="screenshots-section">
        <header class="screenshots-section-head">
          <button type="button" class="screenshots-section-toggle" data-toggle-section="${App.esc(group.key)}" aria-expanded="${!isCollapsed}">
            <i data-ico="chevD"></i><b>${App.esc(group.label)}</b><span>${group.entries.length}</span>
          </button>${groupActions}
        </header>
        <div class="screenshots-grid${layout.getAttribute('aria-pressed') === 'true' ? ' list-layout' : ''}"${isCollapsed ? ' hidden' : ''}>
          ${group.entries.map(cardMarkup).join('')}
        </div>
      </section>`;
    }).join('');
    App.icons(content);
  };

  const refresh = async () => {
    loading = true;
    render();
    try {
      const result = await api.screenshotsList(S.root);
      if (!Array.isArray(result)) throw new Error('The screenshot list response was invalid.');
      items = result;
      const validIds = new Set(items.map(item => item.id));
      Object.keys(S.screenshotAssignments).forEach(id => {
        if (!validIds.has(id) || !groupName(S.screenshotAssignments[id])) delete S.screenshotAssignments[id];
      });
      selected.forEach(id => { if (!validIds.has(id)) selected.delete(id); });
      persist();
      loading = false;
      render();
    } catch (error) {
      loading = false;
      summary.textContent = 'Could not load screenshots';
      content.innerHTML = `<div class="screenshots-state screenshots-state-error"><span class="screenshots-state-icon">${ico('warn')}</span><h3>Could not load screenshots</h3><p>${App.esc(error.message || error)}</p><button class="screenshots-empty-action" type="button" data-empty-action="refresh">${ico('refresh')} Try again</button></div>`;
      App.icons(content);
    }
  };

  const confirm = (title, message, actionLabel, action) => {
    App.modal(`<div class="screenshot-dialog-head"><h3>${App.esc(title)}</h3><button class="btn sq" type="button" id="screenshot-dialog-close" aria-label="Close">${ico('close')}</button></div>
      <p class="screenshot-dialog-copy">${App.esc(message)}</p>
      <div class="act screenshot-dialog-actions"><button type="button" class="btn" id="screenshot-dialog-cancel">Cancel</button><button type="button" class="btn dg" id="screenshot-dialog-confirm">${ico('trash')}${App.esc(actionLabel)}</button></div>`, 'screenshot-dialog');
    $('#screenshot-dialog-close').onclick = App.close;
    $('#screenshot-dialog-cancel').onclick = App.close;
    $('#screenshot-dialog-confirm').onclick = async () => { App.close(); await action(); };
  };

  const editName = (title, value, saveLabel, onSave) => {
    App.modal(`<div class="screenshot-dialog-head"><h3>${App.esc(title)}</h3><button class="btn sq" type="button" id="screenshot-dialog-close" aria-label="Close">${ico('close')}</button></div>
      <label class="screenshot-dialog-label" for="screenshot-dialog-name">Name</label><input id="screenshot-dialog-name" type="text" maxlength="80" value="${App.esc(value)}" autocomplete="off">
      <div class="act screenshot-dialog-actions"><button type="button" class="btn" id="screenshot-dialog-cancel">Cancel</button><button type="button" class="btn pri" id="screenshot-dialog-save">${App.esc(saveLabel)}</button></div>`, 'screenshot-dialog');
    $('#screenshot-dialog-close').onclick = App.close;
    $('#screenshot-dialog-cancel').onclick = App.close;
    const input = $('#screenshot-dialog-name');
    const saveButton = $('#screenshot-dialog-save');
    const save = async () => {
      const name = input.value.trim();
      if (!name) { input.focus(); return; }
      App.close();
      await onSave(name);
    };
    saveButton.onclick = save;
    input.addEventListener('keydown', event => { if (event.key === 'Enter') save(); });
    input.focus();
    input.select();
  };

  const createGroup = name => {
    const clean = name.trim();
    if (S.screenshotGroups.some(group => group.name.toLowerCase() === clean.toLowerCase())) {
      App.toast('A screenshot group with that name already exists.');
      return;
    }
    S.screenshotGroups.push({ id: `group-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, name: clean });
    if (persist()) { grouping.value = 'group'; render(); }
  };

  const renameItem = item => editName('Rename screenshot', item.name.replace(/\.[^.]+$/, ''), 'Save name', async name => {
    const result = await api.screenshotRename({ root: S.root, id: item.id, name });
    if (!announceResult(result)) return;
    if (S.screenshotAssignments[item.id]) {
      S.screenshotAssignments[result.id] = S.screenshotAssignments[item.id];
      delete S.screenshotAssignments[item.id];
    }
    selected.delete(item.id);
    persist();
    await refresh();
  });

  const removeItems = async targetItems => {
    const failed = [];
    for (const item of targetItems) {
      const result = await api.screenshotDelete({ root: S.root, id: item.id });
      if (!result?.ok) failed.push(`${item.name}: ${result?.error || 'Could not delete'}`);
      else {
        delete S.screenshotAssignments[item.id];
        selected.delete(item.id);
      }
    }
    persist();
    await refresh();
    if (failed.length) App.toast(failed.slice(0, 2).join(' · '));
    else App.toast(targetItems.length === 1 ? 'Screenshot deleted.' : `${targetItems.length} screenshots deleted.`);
  };

  const preview = item => {
    const profile = S.profiles.find(entry => String(entry.id) === String(item.profile));
    const loaderName = profile
      ? ({ fabric: 'Fabric', forge: 'Forge', neoforge: 'NeoForge', quilt: 'Quilt', vanilla: 'Vanilla' })[profile.loader || 'vanilla']
      : 'Minecraft';
    const gameLabel = profile ? `${loaderName} ${profile.version || ''}`.trim() : loaderName;
    const dateLabel = new Date(item.modifiedAt).toLocaleString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit'
    });
    App.modal(`<div class="screenshot-viewer">
      <header class="screenshot-viewer-header">
        <div class="screenshot-viewer-info"><b>${App.esc(item.name)}</b><small>${App.esc(gameLabel)} · ${App.esc(dateLabel)}</small></div>
        <label class="screenshot-viewer-group"><span>Group</span><select id="screenshot-preview-group">${optionMarkup(item)}</select></label>
      </header>
      <div class="screenshot-viewer-stage"><img id="screenshot-viewer-image" src="${App.esc(item.url)}" alt="${App.esc(item.name)}"></div>
      <div class="screenshot-viewer-toolbar" role="toolbar" aria-label="Screenshot controls">
        <button type="button" id="screenshot-zoom-out" title="Zoom out" aria-label="Zoom out">${ico('minus')}</button>
        <button type="button" id="screenshot-zoom-value" title="Reset zoom">100%</button>
        <button type="button" id="screenshot-zoom-in" title="Zoom in" aria-label="Zoom in">${ico('plus')}</button>
        <span class="screenshot-viewer-divider"></span>
        <button type="button" id="screenshot-preview-rename" title="Rename" aria-label="Rename">${ico('edit')}</button>
        <button type="button" id="screenshot-preview-copy" title="Copy image" aria-label="Copy image">${ico('copy')}</button>
        <button type="button" id="screenshot-preview-folder" title="Show in folder" aria-label="Show in folder">${ico('folder')}</button>
        <button class="is-danger" type="button" id="screenshot-preview-delete" title="Delete" aria-label="Delete">${ico('trash')}</button>
        <span class="screenshot-viewer-divider"></span>
        <button type="button" id="screenshot-preview-close" title="Close" aria-label="Close">${ico('close')}</button>
      </div>
    </div>`, 'screenshot-preview-dialog');
    let zoom = 100;
    const image = $('#screenshot-viewer-image');
    const zoomLabel = $('#screenshot-zoom-value');
    const updateZoom = () => {
      image.style.transform = `scale(${zoom / 100})`;
      zoomLabel.textContent = `${zoom}%`;
      $('#screenshot-zoom-out').disabled = zoom <= 25;
      $('#screenshot-zoom-in').disabled = zoom >= 200;
    };
    const closeViewer = () => {
      document.removeEventListener('keydown', onViewerKeydown);
      App.close();
    };
    const onViewerKeydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); closeViewer(); }
      else if (event.key === '+' || event.key === '=') { zoom = Math.min(200, zoom + 25); updateZoom(); }
      else if (event.key === '-') { zoom = Math.max(25, zoom - 25); updateZoom(); }
    };
    document.addEventListener('keydown', onViewerKeydown);
    $('#screenshot-zoom-out').onclick = () => { zoom = Math.max(25, zoom - 25); updateZoom(); };
    $('#screenshot-zoom-in').onclick = () => { zoom = Math.min(200, zoom + 25); updateZoom(); };
    zoomLabel.onclick = () => { zoom = 100; updateZoom(); };
    $('#screenshot-preview-close').onclick = closeViewer;
    $('#screenshot-preview-group').onchange = event => {
      if (event.target.value) S.screenshotAssignments[item.id] = event.target.value;
      else delete S.screenshotAssignments[item.id];
      if (persist()) render();
    };
    $('#screenshot-preview-folder').onclick = async () => { closeViewer(); announceResult(await api.screenshotsOpenFolder({ root: S.root, id: item.id })); };
    $('#screenshot-preview-copy').onclick = async () => { const result = await api.screenshotCopy({ root: S.root, id: item.id }); if (announceResult(result)) App.toast('Image copied to clipboard.'); };
    $('#screenshot-preview-rename').onclick = () => { closeViewer(); renameItem(item); };
    $('#screenshot-preview-delete').onclick = () => {
      closeViewer();
      confirm('Delete screenshot?', `“${item.name}” will be permanently deleted from this device.`, 'Delete screenshot', () => removeItems([item]));
    };
  };

  $('#screenshots-new-group').onclick = () => editName('Create screenshot group', '', 'Create group', createGroup);
  $('#screenshots-refresh').onclick = refresh;
  $('#screenshots-folder').onclick = async () => announceResult(await api.screenshotsOpenFolder({ root: S.root }));
  $('#screenshots-sort').onchange = render;
  $('#screenshots-grouping').onchange = render;
  $('#screenshots-layout').onclick = () => {
    const list = layout.getAttribute('aria-pressed') !== 'true';
    layout.setAttribute('aria-pressed', String(list));
    layout.querySelector('span').textContent = list ? 'Grid view' : 'List view';
    layout.querySelector('i').innerHTML = ico(list ? 'grid' : 'rows');
    render();
  };
  search.oninput = render;
  $('#screenshots-delete-selected').onclick = () => {
    const targets = items.filter(item => selected.has(item.id));
    if (!targets.length) return;
    confirm('Delete selected screenshots?', `${targets.length} screenshot${targets.length === 1 ? '' : 's'} will be permanently deleted.`, 'Delete selected', () => removeItems(targets));
  };

  content.addEventListener('click', async event => {
    const emptyAction = event.target.closest('[data-empty-action]');
    if (emptyAction) {
      if (emptyAction.dataset.emptyAction === 'folder') announceResult(await api.screenshotsOpenFolder({ root: S.root }));
      if (emptyAction.dataset.emptyAction === 'clear') { search.value = ''; render(); search.focus(); }
      if (emptyAction.dataset.emptyAction === 'refresh') refresh();
      return;
    }
    const toggle = event.target.closest('[data-toggle-section]');
    if (toggle) {
      const key = toggle.dataset.toggleSection;
      collapsed.has(key) ? collapsed.delete(key) : collapsed.add(key);
      render();
      return;
    }
    const groupAction = event.target.closest('[data-group-action]');
    if (groupAction) {
      const group = S.screenshotGroups.find(item => item.id === groupAction.dataset.groupId);
      if (!group) return;
      if (groupAction.dataset.groupAction === 'rename') {
        editName('Rename screenshot group', group.name, 'Save group', name => {
          if (S.screenshotGroups.some(item => item.id !== group.id && item.name.toLowerCase() === name.toLowerCase())) {
            App.toast('A screenshot group with that name already exists.');
            return;
          }
          group.name = name;
          if (persist()) render();
        });
      } else {
        confirm('Remove screenshot group?', `“${group.name}” will be removed. Its screenshots will remain in your library.`, 'Remove group', () => {
          S.screenshotGroups = S.screenshotGroups.filter(item => item.id !== group.id);
          Object.keys(S.screenshotAssignments).forEach(id => {
            if (S.screenshotAssignments[id] === group.id) delete S.screenshotAssignments[id];
          });
          persist();
          render();
        });
      }
      return;
    }
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const card = button.closest('[data-screenshot-id]');
    const item = items.find(entry => entry.id === card?.dataset.screenshotId);
    if (!item) return;
    if (button.closest('.screenshot-more-menu')) {
      button.closest('.screenshot-more-menu').hidden = true;
      const moreButton = $('[data-action="more"]', card);
      if (moreButton) moreButton.setAttribute('aria-expanded', 'false');
    }
    switch (button.dataset.action) {
      case 'preview': preview(item); break;
      case 'more': {
        const menu = $('.screenshot-more-menu', card);
        const isOpen = menu && !menu.hidden;
        if (menu) menu.hidden = isOpen;
        button.setAttribute('aria-expanded', String(!isOpen));
        break;
      }
      case 'select':
        selected.has(item.id) ? selected.delete(item.id) : selected.add(item.id);
        render();
        break;
      case 'rename': renameItem(item); break;
      case 'copy': {
        const result = await api.screenshotCopy({ root: S.root, id: item.id });
        if (announceResult(result)) App.toast('Image copied to clipboard.');
        break;
      }
      case 'folder': announceResult(await api.screenshotsOpenFolder({ root: S.root, id: item.id })); break;
      case 'instance': {
        const index = S.profiles.findIndex(profile => String(profile.id) === String(item.profile));
        if (index < 0) { App.toast('This screenshot is not linked to an AngKorClient instance.'); break; }
        S.sel = index;
        App.save();
        App.go('instance');
        break;
      }
      case 'delete':
        confirm('Delete screenshot?', `“${item.name}” will be permanently deleted from this device.`, 'Delete screenshot', () => removeItems([item]));
        break;
    }
  });

  content.addEventListener('pointerout', event => {
    if (event.pointerType !== 'mouse') return;
    const card = event.target.closest('.screenshot-card');
    if (!card || card.contains(event.relatedTarget)) return;
    const menu = $('.screenshot-more-menu', card);
    if (menu) menu.hidden = true;
    const moreButton = $('[data-action="more"]', card);
    if (moreButton) moreButton.setAttribute('aria-expanded', 'false');
  });

  content.addEventListener('change', event => {
    const select = event.target.closest('[data-action="assign"]');
    if (!select) return;
    const card = select.closest('[data-screenshot-id]');
    const id = card?.dataset.screenshotId;
    if (!id) return;
    if (select.value) S.screenshotAssignments[id] = select.value;
    else delete S.screenshotAssignments[id];
    if (persist()) render();
  });

  await refresh();
};
