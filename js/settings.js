App.pages.settings = async () => {
  const S = App.S;
  Object.assign(S, {
    discordRichPresence: S.discordRichPresence !== false,
    discordSetupName: S.discordSetupName === true,
    discordTimePlayed: S.discordTimePlayed !== false,
    discordWebsite: S.discordWebsite !== false,
    discordJoin: S.discordJoin !== false,
    downloads: S.sockets || 6,
    motionBehavior: S.motionBehavior === 'reduce' ? 'reduce' : 'full'
  });

  const P = await api.paths(S.root);
  let discordElapsedTimer = null;
  let closeLanguageMenu = null;
  const row = (title, description, control, icon = '') =>
    `<div class="settings-row">${icon ? `<div class="settings-row-icon">${ico(icon)}</div>` : ''}<div class="settings-row-copy"><b>${title}</b>${description ? `<small>${description}</small>` : ''}</div><div class="settings-row-control">${control}</div></div>`;
  const toggle = (key, state = S[key]) => `<button type="button" class="settings-toggle${state ? ' on' : ''}" data-setting="${key}" role="switch" aria-checked="${state}"><i></i></button>`;
  const action = (id, label, cls = '') => `<button type="button" class="settings-action ${cls}" id="${id}">${label}</button>`;
  const languageFlag = lang => lang === 'km'
    ? '<svg class="language-flag-icon" viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#032ea1"/><rect y="4" width="24" height="8" fill="#e00025"/><path d="M7 11h10l-1-3h-1V6.5h-1.3V8h-1.4V6h-1V8h-1.4V7H9.5v2H8z" fill="#fff"/></svg>'
    : '<svg class="language-flag-icon" viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#1d3f8f"/><path d="M0 0 24 16M24 0 0 16" stroke="#fff" stroke-width="4"/><path d="M0 0 24 16M24 0 0 16" stroke="#c8102e" stroke-width="1.5"/><path d="M12 0v16M0 8h24" stroke="#fff" stroke-width="5"/><path d="M12 0v16M0 8h24" stroke="#c8102e" stroke-width="2.5"/></svg>';

  $('#sb').innerHTML = `
    <div class="settings-shell">
      <aside class="settings-nav">
        <div class="settings-nav-scroll">
          ${settingsNav('GENERAL', [['launcher','Launcher','rocket'],['language','Language','globe'],['mazer','AngKor Client','sparkles'],['discord','Discord','discord']])}
          ${settingsNav('PERSONALIZATION', [['background','Play background','image']])}
          ${settingsNav('GAME', [['game','Game defaults','cpu'],['java','Java','coffee'],['downloads','Downloads','download']])}
          ${settingsNav('SYSTEM', [['storage','Storage','hdd'],['about','About','file']])}
        </div>
      </aside>
      <section class="settings-main">
        <header class="settings-header"><div class="settings-breadcrumb"><span>Settings</span><i>›</i><h2 id="settings-title">Launcher</h2></div><button type="button" class="settings-back" id="settings-close" title="Close settings" aria-label="Close settings">${ico('close')}</button></header>
        <div class="settings-content" id="settings-content"></div>
      </section>
    </div>`;

  function settingsNav(label, items) {
    return `<div class="settings-nav-group"><span>${label}</span>${items.map(([id,title,icon]) =>
      `<button type="button" class="settings-nav-item${id === 'launcher' ? ' on' : ''}" data-section="${id}" aria-label="${title}">${ico(icon)}<b>${title}</b></button>`
    ).join('')}</div>`;
  }

  const sections = {
    launcher: () => `
      ${row('Automatically hide launcher','Hide the launcher after Minecraft starts. It will return when the game closes.',toggle('hide'))}
      ${row('Animations','Choose whether launcher animations are shown.',
        `<div class="settings-segments" data-choice="motionBehavior"><button data-value="full" class="${S.motionBehavior === 'full' ? 'on' : ''}">ON</button><button data-value="reduce" class="${S.motionBehavior === 'reduce' ? 'on' : ''}">REDUCED</button></div>`)}
      ${row('Start with Windows','Open AngKorClient when you sign in to Windows.',toggle('autostart'))}
      ${row('Accent Color','Change the accent used throughout the launcher interface.',
        `<div class="theme-picker">${Object.entries(App.themes).map(([id,theme]) => `<button type="button" class="settings-theme${S.theme === id ? ' on' : ''}" data-theme="${id}" title="${theme.name}" aria-label="${theme.name}" style="--theme-a:${theme.o1};--theme-b:${theme.o2}"></button>`).join('')}</div>`)}
      ${row('Reset to defaults','Restore the launcher settings shown on this page.',action('settings-reset-launcher','RESET','settings-reset'))}`,
    language: () => `
      ${row('Language','Change the launcher language. Some technical names remain in English.',
        `<div class="language-select-wrap" id="language-picker">
          <button type="button" class="language-select" id="language-select" aria-label="Language" aria-haspopup="listbox" aria-expanded="false" aria-controls="language-options">
            <span class="language-current"><span class="language-option-flag">${languageFlag(S.lang)}</span><span>${S.lang === 'km' ? 'ខ្មែរ' : 'English'}</span></span><span class="language-select-chevron" aria-hidden="true">${ico('chevD')}</span>
          </button>
          <div class="language-select-menu" id="language-options" role="listbox" aria-label="Language" hidden>
            <div class="language-option" role="option" tabindex="-1" data-language="en" aria-selected="${S.lang === 'en'}"><span class="language-option-flag">${languageFlag('en')}</span><span>English</span><span class="language-option-check">${S.lang === 'en' ? ico('check') : ''}</span></div>
            <div class="language-option" role="option" tabindex="-1" data-language="km" aria-selected="${S.lang === 'km'}"><span class="language-option-flag">${languageFlag('km')}</span><span>ខ្មែរ</span><span class="language-option-check">${S.lang === 'km' ? ico('check') : ''}</span></div>
          </div>
        </div>`, 'globe')}`,
    mazer: () => `
      ${row('Application Updates','Check for AngKorClient updates.',
        `<div class="settings-inline"><span id="update-status">Checking update status...</span>${action('check-updates','CHECK FOR UPDATES')}</div>`)}
      ${row('Hide 3D Character','Disable the skin preview on the home screen.',toggle('hide3d'))}
      ${row('CurseForge API Key','Configure API access for modpacks and mods.',
        action('cf-configure','CONFIGURE'))}`,
    discord: () => `
      <div class="discord-settings">
        ${row('Show on Discord','Your Discord profile shows what you are doing in AngKor Client.',toggle('discordRichPresence'))}
        <div class="discord-preview">
          <div class="discord-preview-heading"><b>Playing</b><span aria-hidden="true">•••</span></div>
          <div class="discord-preview-activity">
            <div class="discord-preview-image">
              <img src="build/icon.png" alt="AngKorClient">
            </div>
            <div class="discord-preview-copy">
              <b>AngKorClient</b><small>In the launcher</small>
              ${S.discordTimePlayed ? '<span class="discord-preview-time"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 8.2h9.6a4.2 4.2 0 0 1 4 5.5l-.8 2.5a2.1 2.1 0 0 1-3.5.9l-2-1.9H9.5l-2 1.9a2.1 2.1 0 0 1-3.5-.9l-.8-2.5a4.2 4.2 0 0 1 4-5.5Z"/><path d="M8 10.7v3.2m-1.6-1.6h3.2"/><circle cx="15.8" cy="11.8" r=".7"/><circle cx="18" cy="13.8" r=".7"/></svg><small id="discord-preview-elapsed">0:59</small></span>' : ''}
              <div class="discord-preview-buttons">
                ${S.discordWebsite ? '<button type="button" class="discord-preview-button" id="discord-preview-site">Website</button>' : ''}
                ${S.discordJoin ? '<button type="button" class="discord-preview-button" id="discord-preview-server">Discord Server</button>' : ''}
              </div>
            </div>
          </div>
        </div>
        ${row('Setup name','Anyone who can see your profile can see the setup name.',toggle('discordSetupName'))}
        ${row('Time played','How long the launcher or the game has been open.',toggle('discordTimePlayed'))}
        ${row('Website button','A "Get AngKor Client" button that opens the official site.',toggle('discordWebsite'))}
        ${row('Discord Server button','Show an invite button that opens the AngKorClient Discord server.',toggle('discordJoin'))}
        ${row('Reset to defaults','Restore Discord activity settings to defaults.',action('settings-reset-discord','RESET','settings-reset'))}
      </div>`,
    background: () => {
      const presets = App.playBackgroundPresets || [];
      const presetNames = Object.fromEntries(presets.map(preset => [preset.id, preset.name]));
      const customBackgrounds = Array.isArray(S.playBackgrounds) ? S.playBackgrounds : [];
      const selectedCustom = customBackgrounds.find(background => background.id === S.playBackgroundId);
      const current = S.playBackgroundPreset === 'custom' && selectedCustom
        ? App.esc(selectedCustom.name)
        : (presetNames[S.playBackgroundPreset] || presetNames.angkor);
      return `<div class="background-settings">
        <div class="background-settings-heading"><div><h3>Play screen background</h3><p>Choose a scene for your Play screen.</p></div><span class="background-current">Current: <b>${current}</b></span></div>
        <div class="background-choice-grid">${presets.map(preset => `
          <button type="button" class="background-choice${S.playBackgroundPreset === preset.id ? ' is-selected' : ''}" data-background-preset="${preset.id}" aria-pressed="${S.playBackgroundPreset === preset.id}">
            <span class="background-choice-preview" style="filter:${preset.filter};background-image:linear-gradient(180deg,#0000,#0007),url('${preset.image || 'img/angkor-play.webp'}')"></span>
            <span class="background-choice-label">${preset.name}</span>
            <span class="background-choice-selected">${ico('check')}</span>
          </button>`).join('')}${customBackgrounds.map(background => `
          <div class="background-choice-item">
            <button type="button" class="background-choice${S.playBackgroundPreset === 'custom' && S.playBackgroundId === background.id ? ' is-selected' : ''}" data-background-custom="${App.esc(background.id)}" aria-pressed="${S.playBackgroundPreset === 'custom' && S.playBackgroundId === background.id}">
              <span class="background-choice-preview" data-custom-background-preview="${App.esc(background.id)}"></span>
              <span class="background-choice-label">${App.esc(background.name)}</span>
              <span class="background-choice-selected">${ico('check')}</span>
            </button>
            <button type="button" class="background-choice-delete" data-delete-background="${App.esc(background.id)}" aria-label="Delete ${App.esc(background.name)}" title="Delete background">${ico('trash')}</button>
          </div>`).join('')}
        </div>
        <div class="background-tools">
          <label class="background-tool-card background-upload-card${S.playBackgroundPreset === 'custom' ? ' is-selected' : ''}">${ico('upload')}<b>Custom background</b><input id="settings-background-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif" hidden></label>
          <span class="background-help">Custom images are resized and saved on this device.</span>
        </div>
      </div>`;
    },
    game: () => `
      ${row('Memory','Recommended: 2-6 GB; higher values for modded gameplay.',
        `<div class="settings-range"><div><span id="rv">${(+S.ram).toFixed(1)} GB</span></div><input type="range" id="ram" min="1" max="16" step="0.5" value="${S.ram}"><div class="settings-range-ends"><small>512 MB</small><small>15.9 GB</small></div></div>`)}
      ${row('Java arguments','Extra flags for Java. Memory is set above — no -Xmx needed.',
        `<input type="text" class="settings-text" id="jv" value="${App.esc(S.jvm)}" placeholder="-XX:+UseG1GC">`)}
      ${row('Fullscreen','Open Minecraft in fullscreen on the next launch.',toggle('full'))}
      ${row('Window size','The default Minecraft window size.',
        `<div class="settings-window"><input type="number" class="settings-text" data-n="w" min="320" max="7680" value="${S.w}" aria-label="Window width"><b>×</b><input type="number" class="settings-text" data-n="h" min="240" max="4320" value="${S.h}" aria-label="Window height"></div><div class="settings-presets"><button data-size="1280,720">1280 × 720</button><button data-size="1600,900">1600 × 900</button><button data-size="1920,1080">1920 × 1080</button><button data-size="2560,1440">2560 × 1440</button></div>`)}
      ${row('Reset to defaults','Restore game setup to defaults.',action('settings-reset-game','RESET','settings-reset'))}`,
    java: () => `
      ${row('Java path','Leave empty to use the detected Java runtime.',
        `<input type="text" class="settings-text" id="jp" value="${App.esc(S.java)}" placeholder="C:\\\\Program Files\\\\Java\\\\jdk-21\\\\bin\\\\javaw.exe">`)}
      ${row('Java directory','Open the configured Java directory.',action('open-java','OPEN'))}
      ${row('Test Java Launch','Check that the configured runtime starts correctly.',action('tj','TEST JAVA'))}`,
    downloads: () => `
      ${row('Downloads at once','Lower values are more reliable on slow connections.',
        `<div class="settings-range"><div><span id="sv">${S.downloads}</span></div><input type="range" id="sk" min="1" max="64" value="${S.downloads}"><div class="settings-range-ends"><small>1</small><small>64</small></div></div>`)}
      ${row('Reset to defaults','Put downloads back to 6 at once.',action('settings-reset-downloads','RESET','settings-reset'))}`,
    storage: () => `
      <div class="settings-storage">
        <div class="storage-card">
          <span class="storage-card-icon">${ico('folder')}</span>
          <span class="storage-card-copy"><b>Game data</b><small>Profiles, worlds, and accounts</small><span class="storage-card-path" title="${App.esc(P.game)}">${App.esc(P.game)}</span></span>
          <span class="storage-card-actions"><button class="settings-action" data-open="${App.esc(P.game)}">OPEN</button><button class="settings-action" data-change-root>CHOOSE FOLDER</button></span>
        </div>
        <div class="storage-card">
          <span class="storage-card-icon">${ico('box')}</span>
          <span class="storage-card-copy"><b>Downloaded game files</b><small>Minecraft assets, libraries, versions, and Java runtime. These can be downloaded again.</small><span class="storage-card-path" title="${App.esc(S.root)}">${App.esc(S.root)}</span></span>
          <span class="storage-card-actions">${action('clear-files','CLEAR DOWNLOADS','settings-danger')}</span>
        </div>
        <div class="storage-card">
          <span class="storage-card-icon">${ico('hdd')}</span>
          <span class="storage-card-copy"><b>Application data</b><small>Settings, logs, and local account data</small><span class="storage-card-path" title="${App.esc(P.config)}">${App.esc(P.config)}</span></span>
          <span class="storage-card-actions">${action('open-config','OPEN FOLDER')}</span>
        </div>
        <details class="storage-details">
          <summary><span class="storage-card-icon">${ico('file')}</span><span class="storage-card-copy"><b>Application install directory</b><small>Where AngKorClient is installed</small></span><i>${ico('chevD')}</i></summary>
          <div class="storage-details-content"><span class="storage-card-path" title="${App.esc(P.install)}">${App.esc(P.install)}</span>${action('open-install','OPEN FOLDER')}</div>
        </details>
        <div class="storage-danger-card"><span class="storage-danger-copy"><b>Reset the launcher</b><small>Reset local profiles and accounts and remove downloaded game files. Worlds are preserved.</small></span>${action('cd','REMOVE EVERYTHING','settings-danger')}</div>
      </div>`,
    about: () => `
      ${row('AngKorClient','Minecraft launcher','', 'file')}
      ${row('Diagnostic Report','Copy system information and recent launcher logs.',action('dg','COPY REPORT'))}
      ${row('Console','View instance logs and manage running instances.',action('con','OPEN CONSOLE'))}
      ${row('Test Java Launch','Check that the configured Java runtime starts.',action('tj','TEST JAVA'))}`
  };

  function showSection(id) {
    if (closeLanguageMenu) closeLanguageMenu();
    const names = {launcher:'Launcher',language:'Language',mazer:'AngKor Client',discord:'Discord',background:'Play background',game:'Game defaults',java:'Java',downloads:'Downloads',storage:'Storage',about:'About'};
    $$('.settings-nav-item').forEach(b => b.classList.toggle('on', b.dataset.section === id));
    $('#settings-title').textContent = names[id];
    $('#settings-content').innerHTML = sections[id]();
    bindSection(id);
  }

  function bindSection(id) {
    if (id === 'discord') {
      if (discordElapsedTimer) {
        clearInterval(discordElapsedTimer);
        discordElapsedTimer = null;
      }
      const previewElapsed = $('#discord-preview-elapsed');
      if (previewElapsed) {
        let elapsedSeconds = 59;
        previewElapsed.textContent = '0:59';
        discordElapsedTimer = setInterval(() => {
          elapsedSeconds++;
          const hours = Math.floor(elapsedSeconds / 3600);
          const minutes = Math.floor((elapsedSeconds % 3600) / 60);
          const seconds = elapsedSeconds % 60;
          previewElapsed.textContent = `${hours ? `${hours}:` : ''}${hours ? String(minutes).padStart(2,'0') : minutes}:${String(seconds).padStart(2,'0')}`;
        }, 1000);
      }
      if ($('#discord-preview-site')) $('#discord-preview-site').onclick = () => api.openUrl('https://hosing.angkorclient.workers.dev/');
      if ($('#discord-preview-server')) $('#discord-preview-server').onclick = () => api.openUrl('https://discord.gg/9RewsGrvs7');
    }
    if (id === 'background') {
      const customBackgrounds = Array.isArray(S.playBackgrounds) ? S.playBackgrounds : [];
      $$('[data-custom-background-preview]').forEach(preview => {
        const background = customBackgrounds.find(item => item.id === preview.dataset.customBackgroundPreview);
        if (background) preview.style.backgroundImage = `linear-gradient(180deg,#0000,#0007),url("${background.image}")`;
      });
      $$('[data-background-preset]').forEach(button => button.onclick = () => {
        if (App.setPlayBackground(button.dataset.backgroundPreset)) showSection('background');
      });
      $$('[data-background-custom]').forEach(button => button.onclick = () => {
        if (App.setPlayBackground('custom', button.dataset.backgroundCustom)) showSection('background');
      });
      $$('[data-delete-background]').forEach(button => button.onclick = () => {
        const id = button.dataset.deleteBackground;
        const background = customBackgrounds.find(item => item.id === id);
        if (!background) return;
        App.modal(`<h3>Delete background?</h3><p class="note">Remove “${App.esc(background.name)}” from your saved backgrounds?</p><div class="act" style="justify-content:flex-end;margin-top:16px"><button type="button" class="btn" id="cancel-background-delete">Cancel</button><button type="button" class="btn dg" id="confirm-background-delete">${ico('trash')} Delete</button></div>`);
        $('#cancel-background-delete').onclick = App.close;
        $('#confirm-background-delete').onclick = () => {
          if (!App.removePlayBackground(id)) return;
          App.close();
          showSection('background');
          App.toast('Background deleted');
        };
      });
      if ($('#settings-background-file')) $('#settings-background-file').onchange = event => {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        App.setPlayBackgroundImage(file, () => showSection('background'));
      };
    }

    $$('[data-setting]').forEach(toggleEl => toggleEl.onclick = () => {
      const key = toggleEl.dataset.setting;
      S[key] = !S[key]; toggleEl.classList.toggle('on', S[key]); toggleEl.setAttribute('aria-checked', String(S[key]));
      App.save();
      if (key === 'autostart') api.autostart(S[key]).catch(error => {
        S[key] = !S[key]; toggleEl.classList.toggle('on', S[key]); toggleEl.setAttribute('aria-checked', String(S[key])); App.save();
        App.toast(`Could not update startup setting: ${error.message || error}`);
      });
      if (key.startsWith('discord')) {
        api.discordPresence({
          enabled: S.discordRichPresence,
          setupName: S.discordSetupName,
          timePlayed: S.discordTimePlayed,
          website: S.discordWebsite,
          join: S.discordJoin
        }).catch(error => {
          S[key] = !S[key]; toggleEl.classList.toggle('on', S[key]); toggleEl.setAttribute('aria-checked', String(S[key])); App.save();
          App.toast(`Discord setting failed: ${error.message || error}`);
        });
        if (key !== 'discordRichPresence') showSection('discord');
      }
    });

    $$('.theme-picker [data-theme]').forEach(button => button.onclick = () => {
      S.theme = button.dataset.theme; App.applyTheme(S.theme); App.save();
      $$('.theme-picker [data-theme]').forEach(b => b.classList.toggle('on', b.dataset.theme === S.theme));
      App.toast(`${App.themes[S.theme].name} theme applied`);
    });

    $$('[data-choice]').forEach(group => $$('button', group).forEach(button => button.onclick = () => {
      S[group.dataset.choice] = button.dataset.value; App.save();
      $$('button', group).forEach(b => b.classList.toggle('on', b === button));
      if (group.dataset.choice === 'motionBehavior') App.applyMotion();
    }));

    $$('[data-n]').forEach(input => {
      input.oninput = () => {
        const value = Number(input.value), key = input.dataset.n;
        const min = key === 'w' ? 320 : 240, max = key === 'w' ? 7680 : 4320;
        if (Number.isInteger(value) && value >= min && value <= max) { S[key] = value; App.save(); }
      };
      input.onblur = () => { input.value = S[input.dataset.n]; };
    });
    if ($('#ram')) $('#ram').oninput = e => { S.ram = +e.target.value; $('#rv').textContent = S.ram.toFixed(1) + ' GB'; App.save(); };
    if ($('#sk')) $('#sk').oninput = e => { S.downloads = +e.target.value; S.sockets = S.downloads; $('#sv').textContent = S.downloads; App.save(); };
    if ($('#jv')) $('#jv').oninput = e => { S.jvm = e.target.value; App.save(); };
    if ($('#jp')) $('#jp').oninput = e => { S.java = e.target.value; App.save(); };

    $$('[data-size]').forEach(button => button.onclick = () => {
      const [w,h] = button.dataset.size.split(',').map(Number); S.w = w; S.h = h; App.save();
      $$('.settings-window [data-n]').forEach((input,index) => input.value = index ? h : w);
    });

    if (id === 'language') {
      const picker = $('#language-picker'), trigger = $('#language-select'), menu = $('#language-options');
      const options = $$('.language-option', menu);
      let outsidePointerHandler = null;
      const close = returnFocus => {
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        if (outsidePointerHandler) document.removeEventListener('pointerdown', outsidePointerHandler);
        outsidePointerHandler = null;
        if (closeLanguageMenu === close) closeLanguageMenu = null;
        if (returnFocus && trigger.isConnected) trigger.focus();
      };
      const open = () => {
        menu.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        if (!outsidePointerHandler) {
          outsidePointerHandler = event => {
            if (!picker.contains(event.target)) close(false);
          };
          document.addEventListener('pointerdown', outsidePointerHandler);
        }
        const selected = options.find(option => option.dataset.language === S.lang);
        (selected || options[0]).focus();
      };
      closeLanguageMenu = close;
      trigger.onclick = () => menu.hidden ? open() : close(false);
      trigger.onkeydown = event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          open();
        }
      };
      picker.onfocusout = () => setTimeout(() => {
        if (!picker.contains(document.activeElement)) close(false);
      }, 0);
      options.forEach((option, index) => {
        option.onclick = () => {
          const lang = option.dataset.language;
          if (lang === S.lang) return close(true);
          S.lang = lang;
          App.save();
          close(false);
          App.applyLang();
          showSection('language');
          $('#language-select').focus();
        };
        option.onkeydown = event => {
          let next = index;
          if (event.key === 'ArrowDown') next = (index + 1) % options.length;
          else if (event.key === 'ArrowUp') next = (index + options.length - 1) % options.length;
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = options.length - 1;
          else if (event.key === 'Escape') { event.preventDefault(); close(true); return; }
          else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); option.click(); return; }
          else if (event.key === 'Tab') { close(false); return; }
          else return;
          event.preventDefault();
          options[next].focus();
        };
      });
    }

    bindActions(id);
  }

  function bindActions(id) {
    if ($('#settings-close')) $('#settings-close').onclick = () => {
      if (closeLanguageMenu) closeLanguageMenu();
      App.go('play');
    };
    if ($('#check-updates')) $('#check-updates').onclick = async () => {
      const button = $('#check-updates'); button.disabled = true;
      try {
        const result = await api.checkUpdates();
        if (!result.ok) App.toast(result.error);
      } catch (error) {
        App.toast(`Could not check for updates: ${error.message || error}`);
      } finally {
        button.disabled = false;
      }
    };
    if ($('#update-status')) {
      const updateText = status => {
        const labels = { idle:'Updates are checked automatically.', checking:'Checking...', downloading:'Downloading update...', progress:`Downloading update: ${status.percent}%`, downloaded:'Update ready — restart to install.', latest:'AngKorClient is up to date.', error:status.message || 'Update check failed.' };
        if ($('#update-status')) $('#update-status').textContent = labels[status.state] || labels.idle;
      };
      api.updateState().then(updateText).catch(error => updateText({state:'error', message:error.message}));
      api.onUpdateStatus(updateText);
    }
    if ($('#cf-configure')) $('#cf-configure').onclick = configureCurseForge;
    if ($('#tj')) $('#tj').onclick = testJava;
    if ($('#con')) $('#con').onclick = openConsole;
    if ($('#dg')) $('#dg').onclick = copyDiagnostic;
    if ($('#open-java')) $('#open-java').onclick = () => openFolder(P.java);
    if ($('#open-install')) $('#open-install').onclick = () => openFolder(P.install);
    if ($('#open-config')) $('#open-config').onclick = () => openFolder(P.config);

    $$('[data-open]').forEach(button => button.onclick = () => openFolder(button.dataset.open));
    $$('[data-change-root]').forEach(button => button.onclick = async () => {
      const directory = await api.chooseDir(); if (!directory) return;
      App.modal(`<h3>Change game data folder?</h3><p class="note">Existing game files will not be moved. Choose a folder that already contains your game data, or select an empty folder to start fresh.</p><div class="act" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="cancel-root-change">Cancel</button><button class="btn pri" id="confirm-root-change">Use this folder</button></div>`);
      $('#cancel-root-change').onclick = App.close;
      $('#confirm-root-change').onclick = () => { S.root = directory; App.save(); App.go('settings'); };
    });
    if ($('#clear-files')) $('#clear-files').onclick = clearDownloads;
    if ($('#cd')) $('#cd').onclick = clearAll;

    if ($('#settings-reset-launcher')) $('#settings-reset-launcher').onclick = () => {
      Object.assign(S,{hide:false,motionBehavior:'full',autostart:false,theme:'gold'});
      App.applyTheme('gold'); App.applyMotion();
      api.autostart(false).catch(error => App.toast(`Could not update startup setting: ${error.message || error}`));
      App.save(); showSection('launcher');
    };
    if ($('#settings-reset-game')) $('#settings-reset-game').onclick = () => {
      Object.assign(S,{ram:3,jvm:'',full:false,w:1280,h:720}); App.save(); showSection('game');
    };
    if ($('#settings-reset-downloads')) $('#settings-reset-downloads').onclick = () => { S.downloads=6; S.sockets=6; App.save(); showSection('downloads'); };
    if ($('#settings-reset-discord')) $('#settings-reset-discord').onclick = () => {
      Object.assign(S,{discordRichPresence:true,discordSetupName:false,discordTimePlayed:true,discordWebsite:true,discordJoin:true});
      api.discordPresence({enabled:true,setupName:false,timePlayed:true,website:true,join:true}).catch(error => App.toast(`Discord setting failed: ${error.message || error}`));
      App.save(); showSection('discord');
    };
  }
  async function openFolder(folder) {
    const error = await api.open(folder);
    if (error) App.toast(`Could not open folder: ${error}`);
  }

  async function configureCurseForge() {
    const status = await api.cfKeyStatus();
    if (!status.ok) return App.toast(status.error);
    App.modal(`<h3>CurseForge API key</h3><p class="note">Encrypted on this device when secure storage is available.</p><input id="cf-api-key" type="password" autocomplete="off" placeholder="${status.configured ? 'Enter a replacement key' : 'Paste your API key'}" style="margin-top:12px"><div class="act" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="cf-cancel-key">Cancel</button>${status.configured ? '<button class="btn dg" id="cf-remove-key">Remove</button>' : ''}<button class="btn pri" id="cf-save-key">Save key</button></div>`);
    $('#cf-cancel-key').onclick = App.close;
    $('#cf-save-key').onclick = async () => {
      const result = await api.cfKeySet($('#cf-api-key').value);
      if (!result.ok) return App.toast(result.error);
      App.close(); App.toast('CurseForge API key saved');
    };
    if ($('#cf-remove-key')) $('#cf-remove-key').onclick = async () => {
      await api.cfKeyClear(); App.close(); App.toast('CurseForge API key removed');
    };
  }
  async function testJava() {
    try {
      const result = await api.javaTest(S.java);
      App.modal(`<h3>${result.ok ? 'Java works' : 'Java failed'}</h3><div class="log" style="margin-top:12px;height:120px">${App.esc(result.out)}</div><div class="act" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="jc">OK</button></div>`);
      $('#jc').onclick = App.close;
    } catch (error) {
      App.toast(`Java test failed: ${error.message || error}`);
    }
  }
  function openConsole() {
    App.modal(`<h3>Console</h3><div class="log" id="log" style="margin-top:12px;height:300px"></div><div class="act" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="cc">Close</button></div>`);
    $('#log').textContent = App.logs.join('\n'); $('#cc').onclick = App.close;
  }
  async function copyDiagnostic() {
    await api.copy(`AngKorClient diagnostic\nUA: ${navigator.userAgent}\nRoot: ${S.root}\nJava: ${S.java || 'default'}\nRAM: ${S.ram}\nProfiles: ${S.profiles.length}\n--- logs ---\n${App.logs.slice(-80).join('\n')}`);
    App.toast('Diagnostic report copied');
  }
  function clearAll() {
    App.modal(`<h3>Clear all data?</h3><p class="note">This resets settings, profiles and accounts, and removes downloaded game cache. Your worlds are kept.</p><div class="act" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="n">Cancel</button><button class="btn dg" id="y">Clear everything</button></div>`);
    $('#n').onclick = App.close;
    $('#y').onclick = async () => {
      const button = $('#y'); button.disabled = true;
      try {
        await api.clear(S.root); localStorage.removeItem('angkor'); location.reload();
      } catch (error) {
        button.disabled = false; App.toast(`Could not clear launcher data: ${error.message || error}`);
      }
    };
  }
  function clearDownloads() {
    App.modal(`<h3>Clear downloaded game files?</h3><p class="note">Minecraft assets, libraries, versions, and Java runtime will be removed and downloaded again when needed. Profiles and worlds are kept.</p><div class="act" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="cancel-clear-downloads">Cancel</button><button class="btn dg" id="confirm-clear-downloads">Clear files</button></div>`);
    $('#cancel-clear-downloads').onclick = App.close;
    $('#confirm-clear-downloads').onclick = async () => {
      const button = $('#confirm-clear-downloads'); button.disabled = true;
      try {
        await api.clear(S.root);
        App.close(); App.toast('Downloaded game files cleared');
      } catch (error) {
        button.disabled = false;
        App.toast(`Could not clear game files: ${error.message || error}`);
      }
    };
  }

  $$('.settings-nav-item').forEach(button => button.onclick = () => showSection(button.dataset.section));
  showSection('launcher');
};
