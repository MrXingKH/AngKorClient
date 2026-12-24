App.pages['instance-settings'] = async () => {
  const S = App.S, p = S.profiles[S.sel];
  if (!p) return App.go('profiles');
  if (!p.instanceSettings || typeof p.instanceSettings !== 'object' || Array.isArray(p.instanceSettings)) p.instanceSettings = {};
  const settings = p.instanceSettings, panel = $('#is-panel');
  let section = 'general';
  const esc = App.esc;
  const save = () => App.save();
  const title = (name, description) => `<h2>${name}</h2><p class="is-description">${description}</p>`;
  const line = (name, detail, action) => `<div class="is-line"><div class="is-line-copy"><b>${name}</b><small>${detail}</small></div><div class="is-line-action">${action}</div></div>`;
  const refreshInstance = () => {
    $('#is-name').textContent = p.name;
    $('#is-icon').innerHTML = App.picon(p.icon, 26);
    App.icons($('#is-icon'));
  };
  const render = () => {
    $$('.is-nav [data-section]').forEach(button => button.classList.toggle('on', button.dataset.section === section));
    if (section === 'general') panel.innerHTML = `<section class="is-section">
      ${title('General', 'Manage the name, icon, and files belonging to this instance.')}
      <div class="is-card is-general-card">
        <div class="is-field"><label for="is-instance-name">Name</label><input id="is-instance-name" type="text" maxlength="40" value="${esc(p.name)}"></div>
        <div class="is-icon-setting"><div><b>Icon</b><small>Personalize this instance.</small></div><button type="button" class="is-icon-button" id="is-edit-icon" aria-label="Edit instance icon">${App.picon(p.icon, 64)}</button></div>
      </div>
      <div class="is-card">
        ${line('Duplicate instance', 'Creates a copy of this instance, including its worlds and installed content.', `<button type="button" class="btn" id="is-duplicate">${ico('copy')} Duplicate</button>`)}
        ${line('Update channel', 'Channel selection is saved as a preference; channel-based updates are not available yet.',
          `<div class="is-pill-row">${['release', 'beta', 'alpha'].map(value => `<button type="button" class="is-pill ${(p.updateChannel || 'release') === value ? 'on' : ''}" data-channel="${value}">${value[0].toUpperCase() + value.slice(1)}</button>`).join('')}</div>`)}
      </div>
      <div class="is-card is-danger-card">${line('Delete instance', 'Permanently deletes this instance and its worlds, settings, and installed content.', `<button type="button" class="btn danger" id="is-delete">${ico('trash')} Delete instance</button>`)}</div>
    </section>`;
    else if (section === 'installation') panel.innerHTML = `<section class="is-section">
      ${title('Installation', 'View or change the Minecraft version and mod loader used by this instance.')}
      <h3>Installation info</h3>
      <div class="is-info-list">
        <div class="is-info-row"><span>Platform</span><b>${esc(LOADERS[p.loader || 'vanilla'] || p.loader || 'Vanilla')}</b></div>
        <div class="is-info-row"><span>Game version</span><b>${esc(p.version)}</b></div>
        ${p.loader && p.loader !== 'vanilla' ? `<div class="is-info-row"><span>${esc(LOADERS[p.loader] || p.loader)} version</span><b>${esc(p.loaderVersion || 'Automatic')}</b></div>` : ''}
      </div>
      <div class="is-actions"><button type="button" class="btn pri" id="is-edit-install">${ico('edit')} Edit installation</button></div>
      <div class="is-warning">${ico('warn')} Changing loader or version after installing content may make some mods incompatible.</div>
      <div class="is-card">
        ${line('Repair instance', 'Checks Minecraft files and replaces missing or corrupted game dependencies.', `<button type="button" class="btn" id="is-repair">${ico('refresh')} Repair</button>`)}
        ${line('Instance folder', 'Open this instance’s local files.', `<button type="button" class="btn" id="is-open-folder">${ico('folder')} Open folder</button>`)}
      </div>
    </section>`;
    else if (section === 'java') panel.innerHTML = `<section class="is-section">
      <div class="is-toolbar"><span>Your instance uses default Java settings unless you override them here.</span><button type="button" class="btn" id="is-default-settings">${ico('gear')} Manage default settings</button></div>
      <div class="is-field">
        <label for="is-memory">Memory allocation</label>
        <div class="is-range"><span>1 GB</span><input id="is-memory" type="range" min="1" max="16" step="0.5" value="${p.ram || S.ram}"><output id="is-memory-value">${(+((p.ram || S.ram))).toFixed(1)} GB</output><button type="button" class="is-reset" id="is-memory-reset" title="Use default memory">${ico('refresh')}</button></div>
      </div>
      <div class="is-field">
        <label for="is-java">Java installation</label>
        <div class="is-inline"><input id="is-java" type="text" value="${esc(settings.java || '')}" placeholder="${esc(S.java || 'Use system Java')}"><button type="button" class="btn" id="is-java-detect">${ico('search')} Test Java</button><button type="button" class="is-reset" id="is-java-reset" title="Use default Java">${ico('refresh')}</button></div>
        <small>${settings.java ? 'This instance uses its Java override.' : `Using launcher default${S.java ? `: ${esc(S.java)}` : ' (system Java)'}.`}</small>
      </div>
      <div class="is-field">
        <label for="is-jvm">Java arguments</label>
        <div class="is-inline"><input id="is-jvm" type="text" value="${esc(settings.jvm || '')}" placeholder="${esc(S.jvm || 'Use launcher default arguments')}"><button type="button" class="is-reset" id="is-jvm-reset" title="Use default arguments">${ico('refresh')}</button></div>
      </div>
      <div class="is-field">
        <label for="is-env">Environment variables</label>
        <textarea id="is-env" spellcheck="false" placeholder="KEY=value&#10;ANOTHER_KEY=value">${esc(settings.env || '')}</textarea>
        <small>Enter one KEY=value pair per line. These values apply only when this instance starts.</small>
      </div>
    </section>`;
    else if (section === 'window') {
      const fullscreenValue = typeof settings.full === 'boolean' ? String(settings.full) : '';
      const fullscreenLabel = fullscreenValue ? settings.full ? 'On' : 'Off' : `Use default (${S.full ? 'On' : 'Off'})`;
      panel.innerHTML = `<section class="is-section">
      <div class="is-toolbar"><span>Your instance uses the default window settings unless you override them here.</span><button type="button" class="btn" id="is-window-default">${ico('gear')} Manage default settings</button></div>
      <div class="is-card">
        <div class="is-line"><div class="is-line-copy"><b>Fullscreen</b><small>Start the game in fullscreen mode.</small></div>
          <div class="is-line-action"><details class="is-select" id="is-full-select"><summary>${fullscreenLabel}</summary><div class="is-select-menu" role="listbox" aria-label="Fullscreen mode">
            <button type="button" role="option" data-full-value="" aria-selected="${fullscreenValue === ''}">Use default (${S.full ? 'On' : 'Off'})</button>
            <button type="button" role="option" data-full-value="true" aria-selected="${fullscreenValue === 'true'}">On</button>
            <button type="button" role="option" data-full-value="false" aria-selected="${fullscreenValue === 'false'}">Off</button>
          </div></details><button type="button" class="is-reset" id="is-full-reset" title="Use default">${ico('refresh')}</button></div></div>
        <div class="is-line"><div class="is-line-copy"><b>Width</b><small>Window width in pixels.</small></div><div class="is-line-action"><div class="is-number-control"><input type="number" id="is-width" min="320" max="7680" step="1" value="${settings.w || ''}" placeholder="${S.w}"><div class="is-number-stepper"><button type="button" data-target="is-width" data-step="up" aria-label="Increase width">${ico('chevU')}</button><button type="button" data-target="is-width" data-step="down" aria-label="Decrease width">${ico('chevD')}</button></div></div><button type="button" class="is-reset" id="is-width-reset" title="Use default">${ico('refresh')}</button></div></div>
        <div class="is-line"><div class="is-line-copy"><b>Height</b><small>Window height in pixels.</small></div><div class="is-line-action"><div class="is-number-control"><input type="number" id="is-height" min="240" max="4320" step="1" value="${settings.h || ''}" placeholder="${S.h}"><div class="is-number-stepper"><button type="button" data-target="is-height" data-step="up" aria-label="Increase height">${ico('chevU')}</button><button type="button" data-target="is-height" data-step="down" aria-label="Decrease height">${ico('chevD')}</button></div></div><button type="button" class="is-reset" id="is-height-reset" title="Use default">${ico('refresh')}</button></div></div>
      </div>
    </section>`;
    }
    else if (section === 'hooks') panel.innerHTML = `<section class="is-section">
      ${title('Launch hooks', 'Run custom actions before or after Minecraft starts.')}
      <div class="is-notice">${ico('terminal')}<span>Pre-launch commands, wrapper commands, and post-exit actions are not supported by AngKorClient yet.</span></div>
    </section>`;
    else panel.innerHTML = `<section class="is-section">
      ${title('Syncing', 'Choose which settings should stay separate from a synced copy.')}
      <div class="is-toolbar"><span>Instance settings are stored locally on this device.</span><button type="button" class="btn" id="is-sync-help" disabled>${ico('refresh')} Manage synced settings</button></div>
      <div class="is-notice">${ico('globe')}<span>Cloud syncing is not configured in AngKorClient, so syncing overrides are unavailable.</span></div>
    </section>`;
    App.icons(panel);
    bindSection();
  };
  const bindSection = () => {
    if (section === 'general') {
      $('#is-instance-name').onchange = e => {
        const value = e.target.value.trim();
        if (!value) { e.target.value = p.name; return App.toast('Instance name cannot be empty.'); }
        p.name = value; save(); refreshInstance();
      };
      $('#is-edit-icon').onclick = () => App.openIconEditor(p.icon, icon => { p.icon = icon; save(); refreshInstance(); });
      $('#is-duplicate').onclick = duplicate;
      $('#is-delete').onclick = confirmDelete;
      $$('[data-channel]').forEach(button => button.onclick = () => {
        p.updateChannel = button.dataset.channel; save(); render();
      });
    } else if (section === 'installation') {
      $('#is-edit-install').onclick = () => {
        App.editIdx = S.sel; App.createBack = 'instance'; App.go('create');
      };
      $('#is-open-folder').onclick = () => api.open(`${S.root}/profiles/${p.id}`);
      $('#is-repair').onclick = repair;
    } else if (section === 'java') {
      const memory = $('#is-memory');
      memory.oninput = () => { p.ram = +memory.value; $('#is-memory-value').value = `${(+memory.value).toFixed(1)} GB`; save(); };
      $('#is-memory-reset').onclick = () => { p.ram = S.ram; save(); render(); };
      const java = $('#is-java');
      java.onchange = () => { settings.java = java.value.trim(); save(); render(); };
      $('#is-java-reset').onclick = () => { settings.java = ''; save(); render(); };
      $('#is-java-detect').onclick = async () => {
        try {
          const result = await api.javaTest(java.value.trim() || S.java);
          App.modal(`<h3>${result.ok ? 'Java works' : 'Java check failed'}</h3><div class="log" style="margin-top:12px">${esc(result.out || result.error || '')}</div><div class="act" style="justify-content:flex-end;margin-top:14px"><button type="button" class="btn" id="is-java-result-close">Close</button></div>`);
          $('#is-java-result-close').onclick = App.close;
        } catch (error) {
          console.error('Could not test the instance Java runtime:', error);
          App.toast('Could not test Java: ' + String(error.message || error));
        }
      };
      const jvm = $('#is-jvm');
      jvm.onchange = () => { settings.jvm = jvm.value.trim(); save(); };
      $('#is-jvm-reset').onclick = () => { settings.jvm = ''; save(); render(); };
      const env = $('#is-env');
      env.onchange = () => {
        const invalid = env.value.split(/\r?\n/).find(line => line.trim() && !/^\s*[A-Za-z_][A-Za-z0-9_]*=.*/.test(line));
        if (invalid) { env.value = settings.env || ''; return App.toast('Use KEY=value on each environment variable line.'); }
        settings.env = env.value; save();
      };
    } else if (section === 'window') {
      const fullscreen = $('#is-full-select');
      fullscreen.onfocusout = e => { if (!fullscreen.contains(e.relatedTarget)) fullscreen.open = false; };
      fullscreen.onkeydown = e => {
        if (e.key === 'Escape') {
          fullscreen.open = false;
          $('summary', fullscreen).focus();
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          const options = Array.from(fullscreen.querySelectorAll('[data-full-value]'));
          const current = options.indexOf(document.activeElement);
          const direction = e.key === 'ArrowDown' ? 1 : -1;
          const next = current < 0 ? (direction > 0 ? 0 : options.length - 1) : (current + direction + options.length) % options.length;
          e.preventDefault();
          fullscreen.open = true;
          options[next].focus();
        }
      };
      $$('[data-full-value]', fullscreen).forEach(option => option.onclick = () => {
        const value = option.dataset.fullValue;
        settings.full = value === '' ? null : value === 'true';
        save(); render();
      });
      $('#is-full-reset').onclick = () => { settings.full = null; save(); render(); };
      $$('.is-number-stepper button', panel).forEach(button => button.onclick = () => {
        const input = $('#' + button.dataset.target);
        const min = Number(input.min), max = Number(input.max), step = Number(input.step) || 1;
        const current = input.value === '' ? Number(input.placeholder || input.min) : Number(input.value);
        const next = Math.min(max, Math.max(min, current + (button.dataset.step === 'up' ? step : -step)));
        input.value = String(next);
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      const setDimension = (selector, property, min, max) => {
        const input = $(selector), raw = input.value.trim();
        if (!raw) { settings[property] = null; save(); return; }
        const value = Number(raw);
        if (!Number.isInteger(value) || value < min || value > max) {
          input.value = settings[property] || '';
          return App.toast(`Enter a value between ${min} and ${max}.`);
        }
        settings[property] = value; save();
      };
      $('#is-width').onchange = () => setDimension('#is-width', 'w', 320, 7680);
      $('#is-height').onchange = () => setDimension('#is-height', 'h', 240, 4320);
      $('#is-width-reset').onclick = () => { settings.w = null; save(); render(); };
      $('#is-height-reset').onclick = () => { settings.h = null; save(); render(); };
      $('#is-window-default').onclick = () => App.go('settings');
    }
    const defaults = $('#is-default-settings');
    if (defaults) defaults.onclick = () => App.go('settings');
  };
  const duplicate = async () => {
    const button = $('#is-duplicate'); button.disabled = true;
    const id = `${p.id}-copy-${Date.now()}`.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/[. ]+$/g, '');
    let result;
    try { result = await api.instanceDuplicate({ root: S.root, profileId: p.id, newId: id }); }
    catch (error) {
      console.error('Could not duplicate the instance:', error);
      button.disabled = false;
      return App.toast('Could not duplicate this instance: ' + String(error.message || error));
    }
    button.disabled = false;
    if (!result.ok) return App.toast(result.error || 'Could not duplicate this instance.');
    const names = new Set(S.profiles.map(profile => profile.name.toLowerCase()));
    const stem = `${p.name} copy`; let name = stem, index = 2;
    while (names.has(name.toLowerCase())) name = `${stem} ${index++}`;
    const copy = JSON.parse(JSON.stringify(p));
    Object.assign(copy, { id, name, playMs: 0, lastPlayed: 0 });
    S.profiles.push(copy); S.sel = S.profiles.length - 1; save(); App.go('profiles');
  };
  const confirmDelete = () => {
    App.modal(`<h3>Delete this instance?</h3><p class="note">This permanently deletes “${esc(p.name)}”, including its worlds and installed files. This cannot be undone.</p>
      <div class="act" style="justify-content:flex-end;margin-top:16px"><button type="button" class="btn" id="is-delete-cancel">Cancel</button><button type="button" class="btn dg" id="is-delete-confirm">${ico('trash')} Delete instance</button></div>`);
    $('#is-delete-cancel').onclick = App.close;
    $('#is-delete-confirm').onclick = async e => {
      const button = e.currentTarget; button.disabled = true; button.textContent = 'Deleting...';
      let result;
      try { result = await api.instanceDelete({ root: S.root, profileId: p.id }); }
      catch (error) {
        console.error('Could not delete the instance:', error);
        button.disabled = false; button.textContent = 'Delete instance';
        return App.toast('Could not delete the instance: ' + String(error.message || error));
      }
      if (!result.ok) { button.disabled = false; button.textContent = 'Delete instance'; return App.toast(result.error || 'Could not delete the instance.'); }
      const index = S.profiles.indexOf(p);
      if (index >= 0) S.profiles.splice(index, 1);
      Object.keys(S.meta || {}).forEach(key => { if (key.startsWith(`${p.id}/`)) delete S.meta[key]; });
      [`mr:${p.id}:`, `cf:${p.id}:`, `cfmap:${p.id}:`].forEach(prefix => Object.keys(S.inst || {}).forEach(key => { if (key.startsWith(prefix)) delete S.inst[key]; }));
      S.sel = Math.max(0, Math.min(S.sel, S.profiles.length - 1));
      save(); App.close(); App.go('profiles');
    };
  };
  const repair = async () => {
    const button = $('#is-repair'); button.disabled = true; button.innerHTML = `${ico('refresh')} Repairing...`;
    let result;
    try { result = await api.repairInstance({ root: S.root, version: p.version, loader: p.loader, loaderVersion: p.loaderVersion }); }
    catch (error) {
      console.error('Could not repair the instance:', error);
      button.disabled = false; button.innerHTML = `${ico('refresh')} Repair`;
      return App.toast('Repair failed: ' + String(error.message || error));
    }
    button.disabled = false; button.innerHTML = `${ico('refresh')} Repair`;
    if (!result.ok) return App.toast(`Repair failed: ${result.error || 'Unknown error'}`);
    App.toast('Instance files checked and repaired.');
  };
  refreshInstance();
  $('#is-close').onclick = () => App.go('instance');
  $$('.is-nav [data-section]').forEach(button => button.onclick = () => { section = button.dataset.section; render(); });
  render();
};
