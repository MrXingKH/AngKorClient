App.pages.skins = () => {
  const S = App.S; S.capes = S.capes || [];
  const esc = App.esc, acc = App.acct();
  const accountId = acc ? acc.id : null;
  const currentSkins = () => S.skins.filter(x => x.accountId === accountId);
  const override = S.skinOverrides && S.skinOverrides[S.skinSel];
  if (S.skinSel !== 'account' &&
      !App.DEFAULTS.some(x => x.id === S.skinSel) &&
      !currentSkins().some(x => x.id === S.skinSel) &&
      !(override && override.accountId === accountId)) {
    App.setSkinSelection('account');
    App.save();
  }
  const nameOf = id => id === 'account' ? (acc ? acc.name : 'You') : (currentSkins().find(x => x.id === id) || {}).name || (App.DEFAULTS.find(x => x.id === id) || {}).name || '';
  const refreshNameTag = () => { $('#stag').textContent = nameOf(S.skinSel) || App.userName() || 'Player'; };
  const tile = (id, del) => `<div class="sk-t ${S.skinSel === id ? 'on' : ''}" data-id="${esc(id)}" role="button" tabindex="0" aria-pressed="${S.skinSel === id}" aria-label="Select ${esc(nameOf(id))} skin"><div class="s3d st3 tt"></div><i class="ck">${ico('check')}</i>${del ? `<button type="button" class="del" data-del="${esc(id)}" title="Remove ${esc(nameOf(id))}" aria-label="Remove ${esc(nameOf(id))}">${ico('close')}</button>` : ''}<span class="sk-n">${esc(nameOf(id))}</span></div>`;
  const fill = async (el, id) => {
    const r = await App.skinById(id);
    if (r && el.isConnected) App.skin3d($('.tt', el), r.data, r.model, { scale: 5.9, angle: -30, static: true, cape: r.cape && r.cape.data });
  };
  const preview = async () => {
    const sk = await App.activeSkin(), h = $('#sp3d');
    if (sk && h && h.isConnected) App.skin3d(h, sk.data, sk.model, { fit: true, idle: true, life: true, walk: true, offsetY: 28, cape: sk.cape && sk.cape.data });
  };
  const select = async id => {
    App.setSkinSelection(id); App.save(); draw(); preview(); App.renderAcct();
  };
  const draw = () => {
    refreshNameTag();
    $('#saved').innerHTML = `<div class="sk-t sk-add" id="sadd" role="button" tabindex="0" aria-label="Upload a skin PNG"><div>${ico('plus')}<b>Add skin</b><small>Browse or drag and drop</small></div></div>` + (acc ? tile('account') : '') + currentSkins().map(s => tile(s.id, true)).join('');
    $('#defs').innerHTML = App.DEFAULTS.map(d => tile(d.id)).join('');
    $$('.sk-t[data-id]').forEach(el => {
      fill(el, el.dataset.id);
      el.onclick = e => { if (e.target.closest('[data-del]')) return; select(el.dataset.id); };
      el.onkeydown = e => {
        if (e.target.closest('[data-del]')) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(el.dataset.id); }
      };
    });
    $$('[data-del]').forEach(b => b.onclick = e => { e.stopPropagation(); const id = b.dataset.del; S.skins = S.skins.filter(x => x.id !== id || x.accountId !== accountId); if (S.skinSel === id) App.setSkinSelection('account'); App.save(); draw(); preview(); App.renderAcct(); });
    const add = $('#sadd');
    add.onclick = () => $('#sf').click();
    add.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#sf').click(); } };
    add.ondragover = e => { e.preventDefault(); add.classList.add('over'); };
    add.ondragleave = () => add.classList.remove('over');
    add.ondrop = e => { e.preventDefault(); add.classList.remove('over'); addFile(e.dataTransfer.files[0]); };
    App.stagger($('#view'));
  };
  const readPng = (f, okSize, cb) => {
    if (!f || (!/^image\/png$/i.test(f.type || '') && !/\.png$/i.test(f.name || ''))) return App.toast('Please use a .png file');
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => okSize(im) ? cb(r.result) : App.toast('Wrong image size'); im.onerror = () => App.toast('Could not read that PNG image.'); im.src = r.result; };
    r.onerror = () => App.toast('Could not read that PNG file.');
    r.readAsDataURL(f);
  };
  const skinOk = im => im.width === 64 && [32, 64].includes(im.height);
  const addFile = f => readPng(f, skinOk, async data => {
    try {
      const sk = { id: 's' + Date.now(), accountId, name: (f.name || 'skin').replace(/\.png$/i, ''), data, model: await App.detect(data), cape: null };
      S.skins.push(sk);
      if (App.S.acc === accountId) select(sk.id);
      else {
        if (accountId) S.skinSelByAccount[accountId] = sk.id;
        App.save();
      }
    } catch (err) {
      console.error('Could not add skin:', err);
      App.toast('Could not process that skin image.');
    }
  });
  $('#sf').onchange = e => { addFile(e.target.files[0]); e.target.value = ''; };

  /* ---------- search a player and add their skin ---------- */
  const goAdd = async () => {
    const n = $('#sname').value.trim();
    if (!/^\w{3,16}$/.test(n)) return App.toast('Enter a Minecraft name (3-16 letters, numbers or _).');
    const button = $('#sgo'), status = $('#skinStatus');
    button.disabled = true; button.setAttribute('aria-busy', 'true');
    button.innerHTML = `${ico('refresh')}Searching...`;
    status.textContent = `Looking up ${n}...`; status.classList.add('loading');
    try {
      const r = await App.fetchSkin(n, true);
      if (App.S.acc !== accountId) return App.toast('The active account changed. Please search again.');
      if (!r) {
        status.textContent = `No skin found for "${n}". Check the username and try again.`;
        status.classList.remove('loading');
        return;
      }
      const id = 'u:' + n.toLowerCase();
      let sk = currentSkins().find(x => x.id === id);
      if (!sk) { sk = { id, accountId, name: n }; S.skins.push(sk); }
      Object.assign(sk, { data: r.data, model: r.model === 'auto' ? await App.detect(r.data) : r.model, cape: r.cape, uuid: r.uuid });
      $('#sname').value = '';
      status.textContent = `Added ${n}'s skin to Saved skins.`;
      status.classList.remove('loading');
      App.save(); select(id);
    } catch (err) {
      console.error('Could not search player skin:', err);
      status.textContent = 'Could not reach the skin service. Please try again.';
      status.classList.remove('loading');
    } finally {
      button.disabled = false; button.removeAttribute('aria-busy');
      button.innerHTML = `${ico('search')}Find skin`;
      status.classList.remove('loading');
    }
  };
  $('#sgo').onclick = goAdd; $('#sname').onkeydown = e => { if (e.key === 'Enter') goAdd(); };

  /* ---------- Editing skin dialog: edits the skin you have, it never makes a second copy ---------- */
  $('#sedit').onclick = async () => {
    const sk = currentSkins().find(x => x.id === S.skinSel);
    const cur = sk || await App.activeSkin(); if (!cur) return;
    const draft = { data: cur.data, model: cur.model === 'auto' ? await App.detect(cur.data) : cur.model, cape: cur.cape || null };
    const orig = JSON.stringify([draft.data, draft.model, draft.cape && draft.cape.id]);
    let owned = [];
    App.modal(`<div class="eh"><h3>Editing skin</h3><button class="btn sq" id="ex">${ico('close')}</button></div>
      <div class="eb"><div class="el"><div class="s3d" id="ep"></div><div class="hint">${ico('arrowsH')} Drag to rotate</div></div>
      <div class="er"><h4>Texture</h4><button class="btn" id="etx">${ico('upload')} Replace texture</button>
      <h4>Arm style</h4><div class="radios"><label class="rd" data-m="classic"><input type="radio" name="arm"> Wide</label><label class="rd" data-m="slim"><input type="radio" name="arm"> Slim</label></div>
      <h4>Cape</h4><div class="capes" id="ecapes"></div></div></div>
      <div class="ef"><button class="btn" id="ec">${ico('close')} Cancel</button><button class="btn pri" id="es">${ico('check')} Save skin</button></div>
      <input type="file" id="ef1" accept="image/png" style="display:none"><input type="file" id="ef2" accept="image/png" style="display:none">`, 'wide skin-editor');
    const prev = () => App.skin3d($('#ep'), draft.data, draft.model, { scale: 8, idle: true, life: true, walk: true, cape: draft.cape && draft.cape.data, angle: -28 });
    const capeFront = (data, cb) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 10; c.height = 16; const g = c.getContext('2d'); const k = i.width / 64; g.drawImage(i, k, k, 10 * k, 16 * k, 0, 0, 10, 16); cb(c.toDataURL()); }; i.src = data; };
    const drawCapes = () => {
      $$('.rd').forEach(r => { r.classList.toggle('on', r.dataset.m === draft.model); $('input', r).checked = r.dataset.m === draft.model; });
      const all = [...owned.map(c => ({ ...c, owned: true })), ...S.capes];
      $('#ecapes').innerHTML = `<div class="cp2 ${!draft.cape ? 'on' : ''}" data-c="none">${ico('close')}<br>None</div>` +
        all.map((c, i) => `<div class="cp2 ${draft.cape && draft.cape.id === c.id ? 'on' : ''}" data-c="${i}"><img alt=""></div>`).join('') +
        `<div class="cp2" data-c="add">${ico('plus')}<br>Add cape</div>`;
      $$('.cp2[data-c]', $('#ecapes')).forEach(el => {
        const k = el.dataset.c;
        if (!isNaN(k)) capeFront(all[k].data, u => $('img', el).src = u);
        el.onclick = () => { if (k === 'add') return $('#ef2').click(); draft.cape = k === 'none' ? null : { id: all[k].id, data: all[k].data, owned: !!all[k].owned }; drawCapes(); prev(); };
      });
    };
    $$('.rd').forEach(r => r.onclick = () => { draft.model = r.dataset.m; drawCapes(); prev(); });
    $('#etx').onclick = () => $('#ef1').click();
    $('#ef1').onchange = e => readPng(e.target.files[0], skinOk, async data => { draft.data = data; draft.model = await App.detect(data); drawCapes(); prev(); });
    $('#ef2').onchange = e => readPng(e.target.files[0], im => im.width / im.height === 2, data => {
      const c = { id: 'c' + Date.now(), data }; S.capes.push(c); draft.cape = { ...c, owned: false }; App.save(); drawCapes(); prev(); });
    $('#ex').onclick = $('#ec').onclick = App.close;
    $('#es').onclick = () => {
      if (JSON.stringify([draft.data, draft.model, draft.cape && draft.cape.id]) === orig) return App.close();      // nothing changed -> nothing saved
      if (sk) {
        Object.assign(sk, { data: draft.data, model: draft.model, cape: draft.cape, uuid: null });
      } else {
        if (!S.skinOverrides || typeof S.skinOverrides !== 'object' || Array.isArray(S.skinOverrides)) S.skinOverrides = {};
        S.skinOverrides[S.skinSel] = { accountId, data: draft.data, model: draft.model, cape: draft.cape, uuid: null };
        S.skins = S.skins.filter(x => x.id !== 'mine' || x.accountId !== accountId);
      }
      App.save(); App.close(); draw(); preview(); App.renderAcct();
    };
    drawCapes(); prev();
    const a = App.acct(); if (a?.type === 'microsoft') api.capes(a.name).then(c => { owned = c; if ($('#ecapes')) drawCapes(); });
  };
  draw(); preview();
};
