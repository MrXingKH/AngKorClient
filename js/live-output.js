(() => {
  const $ = selector => document.querySelector(selector);
  const output = $('#liveLog');
  const empty = $('#live-log-empty');
  const message = $('#live-log-message');
  const search = $('#log-search');
  const source = $('#log-source');
  const filters = $('#log-filters');
  const consolePanel = $('#log-console');
  const expandButton = $('#log-expand');
  const collapseButton = $('#log-collapse');
  const copyButton = $('#log-copy');
  const deleteButton = $('#log-delete');
  const folderButton = $('#log-folder');
  const openFileButton = $('#open-latest-log');
  let liveLines = [], fileLines = [], mode = 'live', level = 'all', query = '';
  let filePath = '', logsDir = '', statusValue = 'starting', fileError = '', readRequest = 0;

  const levelOf = line => /\b(ERROR|FATAL|SEVERE|EXCEPTION)\b/i.test(line) ? 'error'
    : /\b(WARN|WARNING)\b/i.test(line) ? 'warn' : 'info';
  const currentLines = () => mode === 'live' ? liveLines : fileLines;
  const currentVisibleLines = () => {
    const needle = query.trim().toLowerCase();
    return currentLines().filter(line => (level === 'all' || levelOf(line) === level)
      && (!needle || line.toLowerCase().includes(needle)));
  };
  const showStatus = value => {
    statusValue = ['starting', 'running', 'stopped'].includes(value) ? value : 'running';
  };
  const applyTheme = theme => {
    if (!theme) return;
    document.documentElement.style.setProperty('--o1', theme.accent);
    document.documentElement.style.setProperty('--o2', theme.secondary);
    document.documentElement.style.setProperty('--accent-rgb', theme.rgb);
    document.documentElement.style.setProperty('--line', `rgba(${theme.rgb},.16)`);
    document.documentElement.style.setProperty('--accent-ink', theme.ink);
  };
  const render = () => {
    const allLines = currentLines(), shown = currentVisibleLines();
    const wasAtBottom = output.scrollHeight - output.scrollTop - output.clientHeight < 40;
    output.hidden = shown.length === 0;
    empty.hidden = shown.length > 0;
    output.textContent = shown.length ? `${shown.join('\n')}\n` : '';
    if (wasAtBottom || mode === 'live') output.scrollTop = output.scrollHeight;
    if (fileError) message.textContent = fileError;
    else if (allLines.length && !shown.length) message.textContent = 'No log lines match the selected search or filter.';
    else if (allLines.length) message.textContent = '';
    else if (mode === 'file') message.textContent = 'No latest.log file found.';
    else message.textContent = statusValue === 'stopped'
      ? 'Press PLAY to start receiving live logs!' : 'Waiting for live output...';
    openFileButton.hidden = mode === 'file' || !filePath;
    deleteButton.disabled = mode !== 'file' || !fileLines.length || !filePath;
    folderButton.disabled = !logsDir;
    copyButton.disabled = shown.length === 0;
    expandButton.disabled = shown.length === 0;
    source.value = mode;
    source.closest('.live-log-source').classList.toggle('is-live', mode === 'live');
    filters.querySelectorAll('button').forEach(button => {
      const selected = button.dataset.level === level;
      button.classList.toggle('on', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  };
  const loadFile = async () => {
    const currentRequest = ++readRequest;
    fileLines = [];
    fileError = 'Loading latest.log...';
    render();
    if (!filePath) {
      fileError = 'The latest.log path is not available.';
      render();
      return;
    }
    try {
      const content = await api.readTail({ file: filePath, lines: 4000 });
      if (currentRequest !== readRequest) return;
      fileLines = typeof content === 'string' ? content.split(/\r?\n/).filter(Boolean) : [];
      fileError = '';
    } catch (error) {
      if (currentRequest !== readRequest) return;
      fileLines = [];
      fileError = `Could not read latest.log: ${error.message}`;
    }
    render();
  };
  const setMode = value => {
    mode = value === 'file' ? 'file' : 'live';
    if (mode === 'file') loadFile();
    else { fileError = ''; render(); }
  };
  const receive = data => {
    if (!data || typeof data !== 'object') return;
    if (data.type === 'state' && data.state) {
      filePath = typeof data.state.latestLogPath === 'string' ? data.state.latestLogPath : '';
      logsDir = typeof data.state.logsDir === 'string' ? data.state.logsDir : '';
      liveLines = Array.isArray(data.state.lines) ? data.state.lines.slice(-4000).map(String) : [];
      fileLines = [];
      mode = 'live';
      level = 'all';
      query = '';
      search.value = '';
      showStatus(data.state.status);
      applyTheme(data.state.theme);
      render();
    } else if (data.type === 'line' && typeof data.line === 'string') {
      liveLines.push(data.line);
      if (liveLines.length > 4000) liveLines.splice(0, liveLines.length - 4000);
      if (mode === 'live') render();
    } else if (data.type === 'status') {
      showStatus(data.status);
      if (mode === 'live' && !liveLines.length) render();
    } else if (data.type === 'theme') applyTheme(data.theme);
  };

  source.addEventListener('change', () => setMode(source.value));
  search.addEventListener('input', () => { query = search.value; render(); });
  filters.addEventListener('click', event => {
    const button = event.target.closest('button[data-level]');
    if (!button) return;
    level = button.dataset.level;
    render();
  });
  openFileButton.addEventListener('click', () => setMode('file'));
  folderButton.addEventListener('click', async () => {
    if (!logsDir) return;
    try {
      const error = await api.open(logsDir);
      if (error) window.alert(`Could not open logs folder: ${error}`);
    } catch (error) { window.alert(`Could not open logs folder: ${error.message}`); }
  });
  deleteButton.addEventListener('click', async () => {
    if (mode !== 'file' || !fileLines.length || !filePath) return;
    if (!window.confirm("Delete this instance's latest.log file?")) return;
    try {
      await api.removeFile(filePath);
      fileLines = [];
      fileError = '';
      render();
    } catch (error) { window.alert(`Could not delete latest.log: ${error.message}`); }
  });
  copyButton.addEventListener('click', async () => {
    const text = currentVisibleLines().join('\n');
    if (!text) return;
    try {
      await api.copy(text);
      copyButton.classList.add('copied');
      setTimeout(() => { if (copyButton.isConnected) copyButton.classList.remove('copied'); }, 1200);
    } catch (error) { window.alert(`Could not copy log: ${error.message}`); }
  });
  const setExpanded = expanded => {
    consolePanel.classList.toggle('expanded', expanded);
    collapseButton.hidden = !expanded;
    expandButton.querySelector('span').textContent = expanded ? 'Collapse' : 'Expand';
    expandButton.setAttribute('aria-expanded', String(expanded));
  };
  expandButton.addEventListener('click', () => setExpanded(!consolePanel.classList.contains('expanded')));
  collapseButton.addEventListener('click', () => setExpanded(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && consolePanel.classList.contains('expanded')) setExpanded(false);
  });

  api.onLiveOutputData(receive);
  render();
})();
