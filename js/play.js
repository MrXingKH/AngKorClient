App.pages.play = async () => {
  const S = App.S, n = App.userName();
  if (App._setupNavResize) {
    window.removeEventListener('resize', App._setupNavResize);
    App._setupNavResize = null;
  }
  const tag = $('#tag');
  tag.textContent = n || App.t('signin');
  const stage = $('#player-stage');
  const host = $('#skin3d');
  stage.style.display = S.hide3d ? 'none' : '';

  /* ---------- Fullscreen ---------- */
  // Uses the Electron bridge if it exists (api.isFullscreen / api.setFullscreen),
  // otherwise falls back to the browser Fullscreen API.
  const fs = {
    async is() {
      if (typeof api.isFullscreen === 'function') {
        try { return !!(await api.isFullscreen()); } catch (e) { /* fall through */ }
      }
      return !!document.fullscreenElement;
    },
    async set(on) {
      try {
        if (typeof api.setFullscreen === 'function') {
          await api.setFullscreen(on);
        } else if (on) {
          await document.documentElement.requestFullscreen();
        } else if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch (e) {
        console.warn('Fullscreen change failed:', e);
      }
      await fs.sync();
    },
    async toggle() { return fs.set(!(await fs.is())); },
    async sync() {
      const on = await fs.is();
      document.body.classList.toggle('is-fullscreen', on);
      const btn = $('#fullscreen');
      if (btn) {
        btn.setAttribute('aria-pressed', String(on));
        btn.title = on ? 'Exit fullscreen (F11)' : 'Fullscreen (F11)';
      }
      positionTag();
    }
  };

  // Replace any handlers left by a previous visit to this page
  if (App._fsKey) document.removeEventListener('keydown', App._fsKey);
  if (App._fsChange) document.removeEventListener('fullscreenchange', App._fsChange);
  if (App._fsResize) window.removeEventListener('resize', App._fsResize);
  App._fsKey = e => {
    if (!$('#player-stage') || !$('#player-stage').isConnected) return;
    if (e.key === 'F11') { e.preventDefault(); fs.toggle(); }
    else if (e.key === 'Escape' && document.fullscreenElement) fs.set(false);
  };
  App._fsChange = () => fs.sync();
  App._fsResize = () => positionTag();
  document.addEventListener('keydown', App._fsKey);
  document.addEventListener('fullscreenchange', App._fsChange);
  window.addEventListener('resize', App._fsResize);
  const fsButton = $('#fullscreen');
  if (fsButton) fsButton.onclick = () => fs.toggle();

  /* ---------- Name tag + 3D skin ---------- */
  const SKIN_TOP = 74;
  let skinScale = 17;
  const hero = $('.play-scene');
  const backgroundPresets = [
    { id: 'angkor', name: 'Scene', filter: 'none', position: 'center center', image: 'img/angkor-play.webp' },
    { id: 'castle-spire', name: 'Castle spire', filter: 'none', position: 'center center', image: 'img/backgrounds/arcania/11.webp' },
    { id: 'page-screenshot', name: 'Desert pyramid', filter: 'none', position: 'center center', image: 'img/backgrounds/arcania/13.webp' },
    { id: 'golden', name: 'Castle courtyard', filter: 'none', position: 'center center', image: 'img/backgrounds/arcania/20.webp' },
    { id: 'night', name: 'Grand arena', filter: 'none', position: 'center center', image: 'img/backgrounds/arcania/01.webp' },
    { id: 'emerald', name: 'Cherry blossom castle', filter: 'none', position: 'center center', image: 'img/backgrounds/arcania/02.webp' },
    { id: 'dawn', name: 'Campfire', filter: 'none', position: 'center center', image: 'img/backgrounds/arcania/04.webp' },
    { id: 'starlit', name: 'Windmill village', filter: 'none', position: 'center center', image: 'img/backgrounds/arcania/10.webp' }
  ];
  const isSavedBackgroundImage = image => typeof image === 'string'
    && /^data:image\/(webp|jpeg);base64,/i.test(image);
  if (!Array.isArray(S.playBackgrounds)) S.playBackgrounds = [];
  S.playBackgrounds = S.playBackgrounds.filter(background => background
    && typeof background.id === 'string'
    && typeof background.name === 'string'
    && isSavedBackgroundImage(background.image));
  if (isSavedBackgroundImage(S.playBackgroundImage)
    && !S.playBackgrounds.some(background => background.image === S.playBackgroundImage)) {
    const id = S.playBackgrounds.some(background => background.id === 'legacy-custom')
      ? `legacy-custom-${Date.now().toString(36)}`
      : 'legacy-custom';
    S.playBackgrounds.push({ id, name: 'Custom background', image: S.playBackgroundImage });
  }
  if (!S.playBackgrounds.some(background => background.id === S.playBackgroundId)) {
    S.playBackgroundId = S.playBackgroundPreset === 'custom' && S.playBackgrounds.length
      ? S.playBackgrounds[S.playBackgrounds.length - 1].id
      : '';
  }
  if (S.playBackgroundPreset === 'custom' && !S.playBackgroundId) S.playBackgroundPreset = 'angkor';
  delete S.playBackgroundImage;
  if (S.playBackgroundPreset !== 'custom' && !backgroundPresets.some(preset => preset.id === S.playBackgroundPreset)) {
    S.playBackgroundPreset = 'angkor';
  }

  function applyPlayBackground() {
    const backdrop = $('#scene-backdrop');
    if (!backdrop) return;
    const customBackground = S.playBackgrounds.find(background => background.id === S.playBackgroundId);
    const custom = S.playBackgroundPreset === 'custom' && customBackground;
    const preset = backgroundPresets.find(item => item.id === S.playBackgroundPreset) || backgroundPresets[0];
    const presetImage = preset.image || 'img/angkor-play.webp';
    backdrop.style.backgroundImage = custom
      ? `linear-gradient(180deg,#10111720 0%,transparent 46%,#10111772 100%),linear-gradient(90deg,#0d1016d9 0%,#0d10168c 36%,#0d10161c 73%,#0d101633 100%),url("${customBackground.image}")`
      : `linear-gradient(180deg,#10111720 0%,transparent 46%,#10111772 100%),linear-gradient(90deg,#0d1016d9 0%,#0d10168c 36%,#0d10161c 73%,#0d101633 100%),url("${presetImage}")`;
    backdrop.style.backgroundPosition = custom ? 'center, center, center' : `center, center, ${preset.position}`;
    backdrop.style.filter = custom ? 'none' : preset.filter;
  }

  function savePlayBackground(preset, customId) {
    const previousPreset = S.playBackgroundPreset;
    const previousId = S.playBackgroundId;
    if (preset === 'custom' && !S.playBackgrounds.some(background => background.id === customId)) return false;
    S.playBackgroundPreset = preset;
    if (preset === 'custom') S.playBackgroundId = customId;
    try {
      App.save();
    } catch (error) {
      S.playBackgroundPreset = previousPreset;
      S.playBackgroundId = previousId;
      console.warn('Could not save play background:', error);
      App.toast('Could not save this background. Free up some saved data or try a smaller image.');
      return false;
    }
    applyPlayBackground();
    return true;
  }

  function removePlayBackground(customId) {
    const index = S.playBackgrounds.findIndex(background => background.id === customId);
    if (index < 0) return false;
    const previousBackgrounds = S.playBackgrounds;
    const previousPreset = S.playBackgroundPreset;
    const previousId = S.playBackgroundId;
    S.playBackgrounds = S.playBackgrounds.filter(background => background.id !== customId);
    if (previousPreset === 'custom' && previousId === customId) {
      const replacement = S.playBackgrounds[S.playBackgrounds.length - 1];
      S.playBackgroundPreset = replacement ? 'custom' : 'angkor';
      S.playBackgroundId = replacement ? replacement.id : '';
    }
    try {
      App.save();
    } catch (error) {
      S.playBackgrounds = previousBackgrounds;
      S.playBackgroundPreset = previousPreset;
      S.playBackgroundId = previousId;
      console.warn('Could not delete play background:', error);
      App.toast('Could not delete this background. Please try again.');
      return false;
    }
    applyPlayBackground();
    return true;
  }

  function addPlayBackground(image, name, onSaved) {
    const previousBackgrounds = S.playBackgrounds;
    const previousPreset = S.playBackgroundPreset;
    const previousId = S.playBackgroundId;
    let id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    while (S.playBackgrounds.some(background => background.id === id)) {
      id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    }
    S.playBackgrounds = [...S.playBackgrounds, { id, name: name || 'Custom background', image }];
    S.playBackgroundPreset = 'custom';
    S.playBackgroundId = id;
    try {
      App.save();
    } catch (error) {
      S.playBackgrounds = previousBackgrounds;
      S.playBackgroundPreset = previousPreset;
      S.playBackgroundId = previousId;
      console.warn('Could not save play background:', error);
      App.toast('Could not save this background. Free up some saved data or try a smaller image.');
      return false;
    }
    applyPlayBackground();
    if (typeof onSaved === 'function') onSaved();
    return true;
  }

  function processPlayBackgroundFile(file, onSaved) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif|bmp|avif)$/i.test(file.type)) {
      App.toast('Choose a supported image file.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      App.toast('Choose an image smaller than 12 MB.');
      return;
    }
    const source = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(source);
      if (image.width > 12000 || image.height > 12000 || image.width * image.height > 80000000) {
        App.toast('This image is too large to process.');
        return;
      }
      try {
        const scale = Math.min(1, 1920 / image.width, 1080 / image.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        let resized = canvas.toDataURL('image/webp', 0.86);
        if (!resized.startsWith('data:image/webp')) resized = canvas.toDataURL('image/jpeg', 0.84);
        addPlayBackground(resized, file.name, onSaved);
      } catch (error) {
        console.warn('Could not process play background image:', error);
        App.toast('Could not process this image. Try another file.');
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(source);
      App.toast('Could not open this image. Try another file.');
    };
    image.src = source;
  }

  function openBackgroundPicker(onChange) {
    const closePicker = () => {
      App.close();
      if (typeof onChange === 'function') onChange();
    };
    const selectedCustom = S.playBackgrounds.find(background => background.id === S.playBackgroundId);
    const options = backgroundPresets.map(preset => `
      <button class="scene-option${S.playBackgroundPreset === preset.id ? ' is-selected' : ''}" type="button" data-scene="${preset.id}" aria-pressed="${S.playBackgroundPreset === preset.id}">
        <span class="scene-option-preview" data-scene-preview="${preset.id}"></span>
        <span class="scene-option-copy"><b>${preset.name}</b><small>Built-in style</small></span>
        <i class="scene-option-check" data-ico="check"></i>
      </button>`).join('');
    App.modal(`<div class="scene-picker">
      <div class="scene-picker-head"><div><h3>Background library</h3><p>Choose a look for your Play screen.</p></div><button class="btn sq" id="scene-picker-close" type="button" aria-label="Close">${ico('close')}</button></div>
      <div class="scene-options">${options}</div>
      <div class="scene-upload${S.playBackgroundPreset === 'custom' ? ' is-selected' : ''}">
        <span class="scene-upload-preview" id="scene-upload-preview">${selectedCustom ? '' : ico('image')}</span>
        <span class="scene-upload-copy"><b>${selectedCustom ? App.esc(selectedCustom.name) : 'Custom background'}</b><small>Choose a JPG, PNG, WebP, GIF, BMP, or AVIF image</small></span>
        <button class="btn" id="scene-custom" type="button">${ico('upload')} Choose image</button>
        <input id="play-background-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif" hidden>
      </div>
      <div class="scene-picker-footer"><span>Images are resized and saved on this device.</span><button class="btn ghost" id="scene-reset" type="button">Reset to default</button></div>
    </div>`, 'wide scene-picker-dialog');
    backgroundPresets.forEach(preset => {
      const preview = $(`[data-scene-preview="${preset.id}"]`);
      preview.style.filter = preset.filter;
      preview.style.backgroundImage = `linear-gradient(180deg,#0000,#0008),url("${preset.image || 'img/angkor-play.webp'}")`;
    });
    if (selectedCustom) {
      $('#scene-upload-preview').style.backgroundImage = `url("${selectedCustom.image}")`;
    }

    $$('[data-scene]').forEach(button => button.onclick = () => {
      const preset = button.dataset.scene;
      if (savePlayBackground(preset)) closePicker();
    });
    $('#scene-picker-close').onclick = () => App.close();
    $('#scene-custom').onclick = () => $('#play-background-file').click();
    $('#scene-reset').onclick = () => {
      if (savePlayBackground('angkor')) closePicker();
    };
    $('#play-background-file').onchange = event => {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      processPlayBackgroundFile(file, closePicker);
    };
  }
  App.openPlayBackgroundPicker = openBackgroundPicker;
  App.playBackgroundPresets = backgroundPresets;
  App.setPlayBackground = (preset, customId) => (preset === 'custom'
    ? S.playBackgrounds.some(background => background.id === customId)
    : backgroundPresets.some(item => item.id === preset))
    && savePlayBackground(preset, customId);
  App.removePlayBackground = removePlayBackground;
  App.setPlayBackgroundImage = processPlayBackgroundFile;
  applyPlayBackground();

  // The stage is designed for a 390px-tall hero; scale it with the hero so fullscreen looks identical
  function fitStage() {
    if (!hero || !hero.isConnected) return;
    const k = Math.max(0.6, Math.min(2.4, hero.clientHeight / 390));
    stage.style.setProperty('--k', k.toFixed(3));
  }
  if (hero && window.ResizeObserver) new ResizeObserver(positionTag).observe(hero);
  function positionTag() {
    fitStage();
    if (S.hide3d || !tag.isConnected || !hero || !stage.isConnected) return;
    const stageTop = stage.getBoundingClientRect().top - hero.getBoundingClientRect().top;
    tag.style.top = `${Math.round(4 - stageTop)}px`;
  }
  positionTag();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(positionTag);

  if (!S.hide3d) {
    App.activeSkin().then(sk => {
      if (sk && host.isConnected) App.skin3d(host, sk.data, sk.model, {
        scale: skinScale, anchorTop: SKIN_TOP, angle: 18, spring: true,
        onScale: scale => { skinScale = scale; positionTag(); },
        pose: { hy: 10, hx: 3, ra: -9, la: 11, rl: 5, ll: -5 },
        cape: sk.cape && sk.cape.data
      });
    }).catch(err => {
      console.warn('Could not load skin:', err);
      positionTag();
    });
  }

  /* ---------- Profiles ---------- */
  const prof = () => S.profiles[S.sel];
  const sub = () => App.refreshGame();

  const errText = e => App.esc((e && e.message) || e || 'Unknown error');

  function selectProfile(index) {
    if (!Number.isInteger(index) || !S.profiles[index]) return;
    const list = $('#jumpin-list');
    const focused = list && list.contains(document.activeElement) ? document.activeElement : null;
    const focusAction = focused?.classList.contains('jumpin-play')
      ? 'play'
      : focused?.classList.contains('jumpin-profile') ? 'select' : null;
    S.sel = index;
    App.save();
    drawActiveProfile();
    if (focusAction) $(`[data-profile-${focusAction}="${index}"]`, list)?.focus({ preventScroll: true });
    sub();
  }

  /* ---------- Saved servers ---------- */
  let playedRequest = 0;
  async function drawPlayed() {
    const content = $('#played-content'), request = ++playedRequest, selected = prof();
    if (!selected) {
      content.innerHTML = '<div class="played-empty">Select a setup to see its saved servers.</div>';
      return;
    }
    content.innerHTML = '<div class="played-empty">Loading...</div>';
    const [serverResult] = await Promise.allSettled([
      api.instServers({ root: S.root, profileId: selected.id })
    ]);
    if (request !== playedRequest || !content.isConnected) return;

    let servers = [];
    if (serverResult.status === 'fulfilled') {
      const result = serverResult.value;
      if (result && result.ok) {
        servers = result.servers || [];
        content.innerHTML = servers.length ? servers.map((server, index) =>
          `<button class="played-entry played-server-entry" type="button" data-play-server="${index}">
            <span class="played-entry-icon">${server.icon ? `<img src="${App.esc(server.icon)}" alt="">` : ico('users')}</span>
            <span class="played-entry-copy"><b>${App.esc(server.name)}</b><small>Server · ${App.esc(server.ip)}</small></span>
            <span class="played-join">PLAY</span>
          </button>`
        ).join('') : `<div class="played-empty played-empty-state">
          <span class="played-empty-icon">${ico('globe')}</span>
          <b>No saved servers yet</b>
          <small>Add a server to join directly from your launcher.</small>
          <button type="button" class="played-empty-action" id="played-add-server">${ico('plus')} Add a server</button>
        </div>`;
      } else {
        content.innerHTML = `<div class="played-empty">Could not load saved servers: ${errText(result && result.error)}</div>`;
      }
    } else {
      content.innerHTML = `<div class="played-empty">Could not load saved servers: ${errText(serverResult.reason)}</div>`;
    }

    $$('.played-server-entry', content).forEach(button => button.onclick = () => {
      const server = servers[+button.dataset.playServer];
      if (server) App.launchGame(selected, server.ip, server.name);
    });
    const addServer = $('#played-add-server', content);
    if (addServer) addServer.onclick = () => $('#manage-servers').click();
  }

  /* ---------- Jump In ---------- */
  function drawJumpIn() {
    const list = $('#jumpin-list');
    const count = $('#jumpin-count');
    const recent = S.profiles
      .map((profile, index) => ({ profile, index }))
      .sort((a, b) =>
        ((Number(b.profile.lastPlayed) || 0) - (Number(a.profile.lastPlayed) || 0)) ||
        (a.index - b.index)
      )
      .slice(0, 4);

    count.textContent = S.profiles.length
      ? `${recent.length} OF ${S.profiles.length} PROFILES`
      : '';
    if (!S.profiles.length) {
      list.innerHTML = `<div class="jumpin-empty">
        <span class="jumpin-empty-icon">${ico('tri')}</span>
        <span class="jumpin-empty-copy"><b>Nothing to jump into yet</b><small>Create a profile to get started.</small></span>
        <button class="jumpin-create" id="jumpin-create" type="button">${ico('plus')} Create profile</button>
      </div>`;
      $('#jumpin-create').onclick = () => {
        App.editIdx = -1;
        App.createBack = 'play';
        App.go('create');
      };
      return;
    }

    list.innerHTML = recent.map(({ profile, index }) => {
      const loader = LOADERS[profile.loader || 'vanilla'] || LOADERS.vanilla;
      const selected = index === S.sel;
      return `<div class="jumpin-entry${selected ? ' is-selected' : ''}">
        <button class="jumpin-profile" type="button" data-profile-select="${index}" aria-pressed="${selected}" aria-label="Select ${App.esc(profile.name)} · ${App.esc(loader)} ${App.esc(profile.version)}">
          <span class="jumpin-art">${App.picon(profile.icon, 140)}${selected ? `<span class="jumpin-selected">${ico('check')}</span>` : ''}</span>
        </button>
      </div>`;
    }).join('');

    $$('.jumpin-profile', list).forEach(button => button.onclick = () => {
      selectProfile(Number(button.dataset.profileSelect));
    });
  }

  const drawActiveProfile = () => {
    const selected = prof();
    $('#hero-title').textContent = selected ? selected.name : 'My Setup';
    $('#hero-build').textContent = selected ? `${LOADERS[selected.loader || 'vanilla']} ${selected.version}` : 'No profile selected';
    drawJumpIn();
    drawPlayed();
  };

  /* ---------- Account badge ---------- */
  const account = App.acct();
  const avatar = $('#acctImg');
  const homeImg = $('#home-account-img');
  $('#home-account-name').textContent = account ? account.name : App.t('signin');
  $('#home-account-type').textContent = account
    ? (account.type === 'microsoft' ? 'Microsoft account' : 'Local account')
    : 'Click to sign in';
  const syncAvatar = () => {
    if (avatar && avatar.src && avatar.complete && avatar.naturalWidth) homeImg.src = avatar.src;
  };
  homeImg.onerror = () => { homeImg.onerror = null; homeImg.src = 'img/logo.png'; };
  homeImg.src = 'img/logo.png';
  if (account && avatar) {
    syncAvatar();
    avatar.addEventListener('load', syncAvatar); // pick up the avatar once it finishes loading
  }
  $('#home-account').onclick = () => {
    if (!S.accounts.length) App.addAccount();
    else App.accMenu($('#home-account'));
  };
  $('#manage-servers').onclick = () => {
    App.instTab = 'servers';
    App.go('instance');
  };
  $('#jumpin-browse').onclick = () => App.go('profiles');
  drawActiveProfile();

  /* ---------- News ---------- */
  $('#news-show').onclick = $('#news-banner').onclick = () => api.openUrl('https://hosing.angkorclient.workers.dev/');

  /* ---------- Launch ---------- */
  function launchProfile(profile) {
    const game = App.game;
    if (game.state === 'running') return App.stopGame();
    if (game.state !== 'idle') return App.toast('A game is already running.');
    App.launchGame(profile);
  }

  $('#launch').onclick = () => {
    const selected = prof();
    if (!selected) { App.editIdx = -1; App.createBack = 'play'; return App.go('create'); }
    launchProfile(selected);
  };

  if (App.autoLaunch) {
    App.autoLaunch = false;
    if (prof()) App.launchGame(prof());
  }

  fs.sync();
};