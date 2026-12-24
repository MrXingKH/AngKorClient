App.addAccount = function() {
  let mode = 'select';
  let editingId = null;
  App.modal(`<div class="account-screen">
    <div class="account-screen-head"><div class="account-heading"><span class="account-heading-icon">${ico('users')}</span><h2>${App.t('accounts') || 'ACCOUNTS'}</h2></div><button class="account-close" id="accClose" aria-label="Close">${ico('close')}</button></div>
    <div class="account-content">
      <div class="account-list" id="accountList"></div>
      <section class="account-panel">
        <div id="ab" class="account-body"></div>
        <div class="err account-error" id="aerr"></div>
        <div class="account-panel-footer" id="accountFooter"></div>
      </section>
      <div class="account-types">
        <button class="account-choice" type="button" data-m="microsoft" aria-pressed="false">
          <span class="account-ms-logo" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <span class="account-choice-label">${App.t('ms')}</span>
        </button>
        <button class="account-choice on" type="button" data-m="offline" aria-pressed="true">
          <span class="account-choice-icon">${ico('user')}</span>
          <span class="account-choice-label">${App.t('local')}</span>
        </button>
      </div>
    </div>
  </div>`, 'account-dlg');

  const add = account => {
    account.id = 'a' + Date.now();
    App.S.accounts.push(account);
    App.S.skinSelByAccount[account.id] = 'account';
    App.selectAccount(account.id);
    App.save();
    App.close();
    App.renderAcct();
    App.go(App.cur);
  };
  const showError = message => {
    const error = $('#aerr');
    if (error) error.textContent = message;
  };
  let microsoftLoginInProgress = false;
  const loginMicrosoft = async submit => {
    if (microsoftLoginInProgress || !submit) return;
    microsoftLoginInProgress = true;
    showError('');
    submit.disabled = true;
    const choices = $$('.account-choice', $('#modal'));
    choices.forEach(choice => { choice.disabled = true; });
    try {
      const result = await api.loginMS();
      if (!result.ok) {
        if (!/cancel/i.test(result.error || '')) showError(result.error || 'Microsoft sign-in failed.');
        return;
      }
      const existing = (App.S.accounts || []).find(account => account.type === 'microsoft' && account.name === result.name);
      if (existing) {
        App.selectAccount(existing.id);
        App.save();
        App.close();
        App.renderAcct();
        App.go(App.cur);
      } else {
        add({ type: 'microsoft', name: result.name });
      }
    } catch (error) {
      const message = error.message || String(error);
      if (!/cancel/i.test(message)) showError(message);
    } finally {
      microsoftLoginInProgress = false;
      choices.forEach(choice => { if (choice.isConnected) choice.disabled = false; });
      if (submit.isConnected) submit.disabled = false;
    }
  };
  const draw = () => {
    $('.account-screen').classList.toggle('is-account-editor', mode !== 'select');
    $('#accountList').innerHTML = (App.S.accounts || []).map(account => `
      <div class="account-row ${account.id === App.S.acc ? 'on' : ''}" data-account-id="${App.esc(account.id)}">
        <img src="https://mc-heads.net/avatar/${encodeURIComponent(account.name)}/48" alt="">
        <div class="account-row-copy"><b>${App.esc(account.name)}</b><small>${account.type === 'microsoft' ? App.t('ms') : App.t('local')}</small></div>
        <button class="account-row-action" type="button" data-edit-account="${App.esc(account.id)}" aria-label="Edit account">${ico('edit')}</button>
        <button class="account-row-action account-row-remove" type="button" data-remove-account="${App.esc(account.id)}" aria-label="Remove account">${ico('trash')}</button>
      </div>`).join('');
    $$('[data-account-id]', $('#modal')).forEach(row => row.onclick = event => {
      if (event.target.closest('button')) return;
      App.selectAccount(row.dataset.accountId);
      App.save();
      App.renderAcct();
      draw();
    });
    $$('[data-remove-account]', $('#modal')).forEach(button => button.onclick = event => {
      event.stopPropagation();
      const id = button.dataset.removeAccount;
      const account = (App.S.accounts || []).find(item => item.id === id);
      if (account && account.type === 'microsoft') api.forgetMS(account.name);
      App.S.accounts = (App.S.accounts || []).filter(item => item.id !== id);
      if (App.S.acc === id) App.selectAccount(App.S.accounts[0]?.id);
      App.save();
      App.renderAcct();
      draw();
    });
    $$('[data-edit-account]', $('#modal')).forEach(button => button.onclick = event => {
      event.stopPropagation();
      const account = (App.S.accounts || []).find(item => item.id === button.dataset.editAccount);
      if (!account) return;
      mode = account.type === 'microsoft' ? 'microsoft' : 'offline';
      editingId = account.type === 'microsoft' ? null : account.id;
      if (account.type === 'microsoft') {
        mode = 'select';
        loginMicrosoft(button);
        return;
      }
      draw();
      const input = $('#aname');
      input.value = account.name;
      input.focus();
      input.select();
    });
    $$('.account-choice', $('#modal')).forEach(choice => {
      const selected = choice.dataset.m === mode;
      choice.classList.toggle('on', selected);
      choice.setAttribute('aria-pressed', String(selected));
    });
    $('#aerr').textContent = '';
    if (mode === 'select') {
      $('#ab').innerHTML = '';
      $('#accountFooter').innerHTML = '';
    } else if (mode === 'offline') {
      $('#ab').innerHTML = `<label for="aname">${App.t('username')}</label>
      <div class="account-local-form">
        <input type="text" id="aname" maxlength="16" placeholder="${App.t('enterUsername')}" autocomplete="off">
        <button class="account-local-submit" id="ago" type="button" disabled aria-label="${App.t('addLocal')}">${ico('check')}</button>
        <button class="account-local-cancel" id="cancelLocal" type="button" aria-label="Cancel">${ico('close')}</button>
      </div>
      <small class="account-paid-note">Minecraft: Java Edition is a paid game. Buy it at Minecraft.net.</small>`;
      $('#accountFooter').innerHTML = '';
      const input = $('#aname'), submit = $('#ago');
      const validate = () => {
        const name = input.value.trim(), valid = /^\w{3,16}$/.test(name);
          const duplicate = valid && (App.S.accounts || []).some(account => account.id !== editingId && String(account.name || '').toLowerCase() === name.toLowerCase());
        submit.disabled = !valid || duplicate;
        showError(duplicate ? App.t('usernameTaken') : '');
      };
      input.addEventListener('input', validate);
      $('#cancelLocal').onclick = () => { mode = 'select'; editingId = null; draw(); };
    }
    const submit = $('#ago');
    if (!submit) return;
    submit.onclick = () => {
      const name = $('#aname').value.trim();
      if (!/^\w{3,16}$/.test(name)) return $('#aerr').textContent = App.t('usernameInvalid');
      if ((App.S.accounts || []).some(account => account.id !== editingId && String(account.name || '').toLowerCase() === name.toLowerCase()))
        return $('#aerr').textContent = App.t('usernameTaken');
      if (editingId) {
        const account = App.S.accounts.find(item => item.id === editingId);
        if (account) account.name = name;
        App.save();
        App.close();
        App.renderAcct();
        App.go(App.cur);
      } else {
        add({ type: 'offline', name });
      }
    };
  };
  $$('.account-choice', $('#modal')).forEach(choice => choice.onclick = () => {
    if (choice.dataset.m === 'microsoft') {
      loginMicrosoft(choice);
      return;
    }
    mode = 'offline';
    editingId = null;
    draw();
    $('#aname').focus();
  });
  $('#accClose').onclick = App.close;
  draw();
};
