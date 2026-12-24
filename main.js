const { app, BrowserWindow, ipcMain, dialog, shell, clipboard, nativeImage, safeStorage, Menu, Tray } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path'), fs = require('fs');
const { pathToFileURL } = require('url');
const { execFile, spawn } = require('child_process');
const crypto = require('crypto');
const DiscordRPC = require('discord-rpc');
const { readZip, readNbt, safeJoin, neoMc } = require('./lib');
const { SkinServer, offlineUuid } = require('./skinserver');
const { Client, Authenticator } = require('minecraft-launcher-core');
const { Auth } = require('msmc');

let updateStatus = { state: 'idle' }, updateCheckPromise = null, updateCheckStarted = false, updateCheckTimer = null;
autoUpdater.autoInstallOnAppQuit = true;
autoUpdater.logger = console;

function setUpdateStatus(status) {
  updateStatus = status;
  if (win && !win.isDestroyed()) win.webContents.send('update-status', status);
}
function checkForUpdates() {
  if (!app.isPackaged) return Promise.resolve({ ok: false, error: 'Updates are available in installed builds only.' });
  if (updateCheckPromise) return updateCheckPromise;
  updateCheckPromise = autoUpdater.checkForUpdates()
    .then(() => ({ ok: true }))
    .catch(error => {
      console.error('[Updater] Could not check for updates:', error);
      setUpdateStatus({ state: 'error', message: 'Could not check for updates.' });
      return { ok: false, error: 'Could not check for updates. Check your internet connection.' };
    })
    .finally(() => { updateCheckPromise = null; });
  return updateCheckPromise;
}

autoUpdater.on('checking-for-update', () => setUpdateStatus({ state: 'checking' }));
autoUpdater.on('update-available', info => setUpdateStatus({ state: 'downloading', version: info.version }));
autoUpdater.on('download-progress', progress => setUpdateStatus({ state: 'progress', percent: Math.round(progress.percent) }));
autoUpdater.on('update-not-available', () => setUpdateStatus({ state: 'latest' }));
autoUpdater.on('error', error => {
  console.error('[Updater] Update failed:', error);
  setUpdateStatus({ state: 'error', message: 'Update check or download failed.' });
});
autoUpdater.on('update-downloaded', info => {
  setUpdateStatus({ state: 'downloaded', version: info.version });
  dialog.showMessageBox(win, {
    type: 'info',
    title: 'AngKorClient update ready',
    message: `Version ${info.version} has been downloaded.`,
    detail: 'Restart AngKorClient now to install the update.',
    buttons: ['Restart now', 'Later'],
    defaultId: 0,
    cancelId: 1
  }).then(({ response }) => {
    if (response === 0) autoUpdater.quitAndInstall();
  }).catch(error => console.error('[Updater] Could not show restart prompt:', error));
});

const appIcon = path.join(__dirname, 'build', 'icon.ico');
const DISCORD_CLIENT_ID = '1552686373037940887';
const DISCORD_SERVER_URL = 'https://discord.gg/9RewsGrvs7';
app.setPath('userData', path.join(app.getPath('appData'), 'AngKorClient'));
app.setName('AngKorClient');

let win, loadingWin, liveOutputWindow = null, liveOutputWindowReady = false, liveOutputState = null, current = null, tray = null;
let hiddenToTray = false, isQuitting = false;
const msTokens = {};
const defRoot = path.join(app.getPath('appData'), '.angkorclient');

function showLauncher() {
  if (!win || win.isDestroyed()) return;
  hiddenToTray = false;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}
function ensureTray() {
  if (tray) return true;
  try {
    tray = new Tray(appIcon);
    tray.setToolTip('AngKorClient is running in the background');
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: 'Open AngKorClient', click: showLauncher },
      { type: 'separator' },
      { label: 'Quit AngKorClient', click: () => app.quit() }
    ]));
    tray.on('click', showLauncher);
    tray.on('double-click', showLauncher);
    return true;
  } catch (error) {
    tray = null;
    console.error('[Tray] Could not create the system tray icon:', error);
    return false;
  }
}

let rpcClient = null, rpcRetryTimer = null, rpcUnavailableReported = false, rpcEnabled = true;
let rpcOptions = { setupName: false, timePlayed: true, website: true, join: true };
let rpcActivity = {
  details: 'In the launcher',
  startTimestamp: new Date(),
  largeImageKey: 'angkorclient',
  largeImageText: 'AngKorClient'
};
let rpcProfileName = '';
function publishDiscordActivity() {
  if (!rpcClient) return;
  if (!rpcEnabled) {
    rpcClient.clearActivity().catch(e => console.error('[Discord RPC] Could not clear activity:', e));
    return;
  }
  const activity = { ...rpcActivity, instance: false };
  if (!rpcOptions.timePlayed) delete activity.startTimestamp;
  if (rpcOptions.setupName && rpcProfileName) activity.state = rpcProfileName.slice(0, 128);
  else delete activity.state;
  const buttons = [];
  if (rpcOptions.website) buttons.push({ label: 'Website', url: 'https://angkorclient.net/store' });
  if (rpcOptions.join) buttons.push({ label: 'Discord Server', url: DISCORD_SERVER_URL });
  if (buttons.length) activity.buttons = buttons;
  else delete activity.buttons;
  rpcClient.setActivity(activity).catch(e => console.error('[Discord RPC] Could not update activity:', e));
}
function reportDiscordUnavailable() {
  if (rpcUnavailableReported) return;
  rpcUnavailableReported = true;
  console.warn('[Discord RPC] Discord desktop is unavailable; retrying in 15 seconds.');
}
function scheduleDiscordReconnect() {
  if (rpcRetryTimer) return;
  rpcRetryTimer = setTimeout(() => {
    rpcRetryTimer = null;
    connectDiscord();
  }, 15000);
  rpcRetryTimer.unref();
}
function connectDiscord() {
  if (rpcClient) return;
  const client = new DiscordRPC.Client({ transport: 'ipc' });
  rpcClient = client;
  client.on('error', error => console.error('[Discord RPC] Client error:', error));
  client.on('ready', () => {
    rpcUnavailableReported = false;
    publishDiscordActivity();
  });
  client.on('disconnected', () => {
    if (rpcClient !== client) return;
    rpcClient = null;
    reportDiscordUnavailable();
    scheduleDiscordReconnect();
  });
  client.login({ clientId: DISCORD_CLIENT_ID }).catch(error => {
    if (rpcClient !== client) return;
    rpcClient = null;
    console.warn('[Discord RPC] Could not connect:', error);
    client.destroy().catch(e => console.warn('[Discord RPC] Could not close failed connection:', e));
    reportDiscordUnavailable();
    scheduleDiscordReconnect();
  });
}

if (process.platform === 'win32') app.setAppUserModelId('com.angkor.client');
app.whenReady().then(() => {
  connectDiscord();
  loadingWin = new BrowserWindow({
    width: 1180, height: 720, minWidth: 980, minHeight: 620, maximizable: false, fullscreenable: false, frame: false, show: false, backgroundColor: '#08070d',
    icon: appIcon,
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  loadingWin.setMenu(null);
  loadingWin.once('ready-to-show', () => loadingWin && loadingWin.show());
  loadingWin.loadFile(path.join(__dirname, 'loading.html'));
  win = new BrowserWindow({
    width: 1180, height: 720, minWidth: 980, minHeight: 620, maximizable: false, fullscreenable: false, frame: false, show: false, backgroundColor: '#090b10',
    icon: appIcon,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true }
  });
  win.setMenu(null);
  ensureTray();
  win.on('close', event => {
    if (isQuitting || !ensureTray()) return;
    event.preventDefault();
    hiddenToTray = true;
    win.hide();
  });
  win.loadFile('index.html');
});
app.on('window-all-closed', () => app.quit());
app.on('before-quit', () => { isQuitting = true; });
ipcMain.on('app-ready', () => {
  if (loadingWin) { loadingWin.close(); loadingWin = null; }
  if (win) win.show();
  if (!updateCheckStarted) {
    updateCheckStarted = true;
    if (app.isPackaged) {
      checkForUpdates();
      updateCheckTimer = setInterval(() => checkForUpdates(), 4 * 60 * 60 * 1000);
      updateCheckTimer.unref();
    }
  }
});
app.on('will-quit', () => {
  if (updateCheckTimer) clearInterval(updateCheckTimer);
  if (rpcRetryTimer) clearTimeout(rpcRetryTimer);
  if (rpcClient) rpcClient.destroy().catch(e => console.warn('[Discord RPC] Could not close connection:', e));
  rpcClient = null;
  if (tray) { tray.destroy(); tray = null; }
});

ipcMain.on('win', (_, a) => {
  if (a === 'min') win.minimize();
  if (a === 'max') win.isMaximized() ? win.unmaximize() : win.maximize();
  if (a === 'close') win.close();
});
const normalizeLiveOutput = value => {
  const data = value && typeof value === 'object' ? value : {};
  const allowedStatuses = ['starting', 'running', 'stopped'];
  const theme = data.theme && typeof data.theme === 'object' ? data.theme : {};
  const color = (value, fallback) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
  const channels = typeof theme.rgb === 'string' ? theme.rgb.split(',').map(Number) : [];
  const rgb = channels.length === 3 && channels.every(value => Number.isInteger(value) && value >= 0 && value <= 255)
    ? channels.join(',') : '212,175,55';
  return {
    profileId: typeof data.profileId === 'string' ? data.profileId.slice(0, 128) : '',
    title: String(data.title || 'Live output').slice(0, 120),
    subtitle: String(data.subtitle || '').slice(0, 200),
    logsDir: String(data.logsDir || '').slice(0, 2048),
    latestLogPath: String(data.latestLogPath || '').slice(0, 2048),
    status: allowedStatuses.includes(data.status) ? data.status : 'running',
    lines: Array.isArray(data.lines) ? data.lines.slice(-4000).map(line => String(line).slice(0, 8192)) : [],
    theme: {
      accent: color(theme.accent, '#d4af37'),
      secondary: color(theme.secondary, '#b8860b'),
      ink: color(theme.ink, '#17140b'),
      rgb
    }
  };
};
const sendLiveOutputData = data => {
  if (liveOutputWindowReady && liveOutputWindow && !liveOutputWindow.isDestroyed())
    liveOutputWindow.webContents.send('live-output-data', data);
};
ipcMain.handle('open-live-output', async (event, data) => {
  if (!win || event.sender !== win.webContents) return { ok: false, error: 'Could not open live output.' };
  liveOutputState = normalizeLiveOutput(data);
  if (liveOutputWindow && !liveOutputWindow.isDestroyed()) {
    sendLiveOutputData({ type: 'state', state: liveOutputState });
    if (liveOutputWindow.isMinimized()) liveOutputWindow.restore();
    liveOutputWindow.show();
    liveOutputWindow.focus();
    return { ok: true };
  }
  const outputWindow = new BrowserWindow({
    width: 900, height: 640, minWidth: 560, minHeight: 360, show: false,
    title: 'AngKorClient - Live output', backgroundColor: '#101116', icon: appIcon,
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  liveOutputWindow = outputWindow;
  liveOutputWindowReady = false;
  outputWindow.setMenu(null);
  outputWindow.on('closed', () => {
    if (liveOutputWindow === outputWindow) {
      liveOutputWindow = null;
      liveOutputWindowReady = false;
    }
  });
  try {
    await outputWindow.loadFile(path.join(__dirname, 'pages', 'live-output.html'));
    if (outputWindow.isDestroyed()) return { ok: false, error: 'Live output window was closed.' };
    liveOutputWindowReady = true;
    sendLiveOutputData({ type: 'state', state: liveOutputState });
    outputWindow.show();
    outputWindow.focus();
    return { ok: true };
  } catch (error) {
    if (!outputWindow.isDestroyed()) outputWindow.close();
    return { ok: false, error: `Could not open live output: ${error.message}` };
  }
});
ipcMain.on('live-output-update', (event, update) => {
  if (!win || event.sender !== win.webContents || !liveOutputWindow || liveOutputWindow.isDestroyed()
    || !liveOutputState || !update || typeof update !== 'object') return;
  if (update.type === 'state') {
    liveOutputState = normalizeLiveOutput(update);
    sendLiveOutputData({ type: 'state', state: liveOutputState });
    return;
  }
  if (update.type === 'theme') {
    liveOutputState.theme = normalizeLiveOutput({ theme: update.theme }).theme;
    sendLiveOutputData({ type: 'theme', theme: liveOutputState.theme });
    return;
  }
  if (update.profileId !== liveOutputState.profileId) return;
  if (update.type === 'line' && typeof update.line === 'string') {
    const line = update.line.slice(0, 8192);
    liveOutputState.lines.push(line);
    if (liveOutputState.lines.length > 4000) liveOutputState.lines.splice(0, liveOutputState.lines.length - 4000);
    sendLiveOutputData({ type: 'line', line });
  } else if (update.type === 'status' && ['starting', 'running', 'stopped'].includes(update.status)) {
    liveOutputState.status = update.status;
    sendLiveOutputData({ type: 'status', status: update.status });
  }
});
ipcMain.handle('page', (_, n) => fs.readFileSync(path.join(__dirname, 'pages', n + '.html'), 'utf8'));
ipcMain.handle('def-root', () => defRoot);
ipcMain.handle('paths', (_, root) => ({
  game: root, install: path.dirname(process.execPath), config: app.getPath('userData'),
  java: path.join(root, 'runtime'), logs: path.join(app.getPath('userData'), 'logs')
}));
ipcMain.handle('open', async (_, p) => { fs.mkdirSync(p, { recursive: true }); return shell.openPath(p); });
ipcMain.handle('choose-dir', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('autostart', (_, b) => app.setLoginItemSettings({ openAtLogin: !!b }));
ipcMain.handle('discord-presence', (_, enabled) => {
  if (typeof enabled === 'object' && enabled !== null) {
    rpcEnabled = enabled.enabled !== false;
    rpcOptions = {
      setupName: enabled.setupName === true,
      timePlayed: enabled.timePlayed !== false,
      website: enabled.website !== false,
      join: enabled.join === true
    };
  } else {
    rpcEnabled = !!enabled;
  }
  publishDiscordActivity();
  return true;
});
ipcMain.handle('check-updates', () => checkForUpdates());
ipcMain.handle('update-state', () => updateStatus);
ipcMain.handle('copy', (_, t) => clipboard.writeText(t));
function getScreenshotPath(root, id) {
  if (typeof root !== 'string' || !root.trim() || typeof id !== 'string' || !id.trim()) {
    throw new Error('Invalid screenshot location.');
  }
  const base = path.resolve(root);
  const target = path.resolve(base, id);
  const relative = path.relative(base, target);
  if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new Error('Invalid screenshot location.');
  }
  const parts = relative.split(path.sep);
  const valid = (parts.length === 2 && parts[0] === 'screenshots')
    || (parts.length === 4 && parts[0] === 'profiles' && parts[2] === 'screenshots');
  if (!valid || !/\.(png|jpe?g|webp|bmp)$/i.test(parts[parts.length - 1])) {
    throw new Error('Invalid screenshot location.');
  }
  const realBase = fs.realpathSync(base), realTarget = fs.realpathSync(target);
  const realRelative = path.relative(realBase, realTarget);
  if (!fs.lstatSync(target).isFile() || !realRelative || realRelative === '..'
    || realRelative.startsWith(`..${path.sep}`) || path.isAbsolute(realRelative)) {
    throw new Error('Invalid screenshot location.');
  }
  return target;
}
ipcMain.handle('screenshots-list', (_, root) => {
  if (typeof root !== 'string' || !root.trim()) throw new Error('Choose a valid game folder first.');
  const base = path.resolve(root), folders = [path.join(base, 'screenshots')];
  if (!fs.existsSync(base)) return [];
  const realBase = fs.realpathSync(base);
  const profilesDir = path.join(base, 'profiles');
  if (fs.existsSync(profilesDir)) {
    for (const entry of fs.readdirSync(profilesDir, { withFileTypes: true })) {
      if (entry.isDirectory()) folders.push(path.join(profilesDir, entry.name, 'screenshots'));
    }
  }
  const items = [];
  for (const folder of folders) {
    let realFolder;
    try { realFolder = fs.realpathSync(folder); }
    catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    const folderRelative = path.relative(realBase, realFolder);
    if (folderRelative === '..' || folderRelative.startsWith(`..${path.sep}`) || path.isAbsolute(folderRelative)) continue;
    if (!fs.statSync(realFolder).isDirectory()) continue;
    let entries;
    try { entries = fs.readdirSync(folder, { withFileTypes: true }); }
    catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    for (const entry of entries) {
      if (!entry.isFile() || !/\.(png|jpe?g|webp|bmp)$/i.test(entry.name)) continue;
      const file = path.join(folder, entry.name);
      let stat;
      try { stat = fs.lstatSync(file); }
      catch (error) {
        if (error.code === 'ENOENT') continue;
        throw error;
      }
      if (!stat.isFile()) continue;
      items.push({
        id: path.relative(base, file),
        name: entry.name,
        profile: path.basename(path.dirname(path.dirname(folder))) === 'profiles'
          ? path.basename(path.dirname(folder)) : 'Minecraft',
        modifiedAt: stat.mtimeMs,
        size: stat.size,
        url: pathToFileURL(file).href
      });
    }
  }
  return items.sort((a, b) => b.modifiedAt - a.modifiedAt);
});
ipcMain.handle('screenshot-rename', (_, { root, id, name }) => {
  try {
    if (typeof name !== 'string' || !name.trim() || /[<>:"/\\|?*\x00-\x1f]/.test(name) || /[. ]$/.test(name)) {
      throw new Error('Enter a valid filename.');
    }
    const source = getScreenshotPath(root, id), extension = path.extname(source);
    const nextName = `${name.trim()}${extension}`;
    const target = path.join(path.dirname(source), nextName);
    if (fs.existsSync(target) && path.resolve(target) !== path.resolve(source)) throw new Error('A screenshot with that name already exists.');
    fs.renameSync(source, target);
    return { ok: true, id: path.relative(path.resolve(root), target), name: nextName };
  } catch (error) { return { ok: false, error: error.message || 'Could not rename this screenshot.' }; }
});
ipcMain.handle('screenshot-delete', (_, { root, id }) => {
  try {
    fs.rmSync(getScreenshotPath(root, id));
    return { ok: true };
  } catch (error) { return { ok: false, error: error.message || 'Could not delete this screenshot.' }; }
});
ipcMain.handle('screenshot-copy', (_, { root, id }) => {
  try {
    const image = nativeImage.createFromPath(getScreenshotPath(root, id));
    if (image.isEmpty()) throw new Error('This image could not be opened.');
    clipboard.writeImage(image);
    return { ok: true };
  } catch (error) { return { ok: false, error: error.message || 'Could not copy this screenshot.' }; }
});
ipcMain.handle('screenshots-open-folder', async (_, { root, id }) => {
  try {
    if (typeof root !== 'string' || !root.trim()) throw new Error('Choose a valid game folder first.');
    const base = path.resolve(root);
    const folder = id ? path.dirname(getScreenshotPath(root, id)) : path.join(base, 'screenshots');
    fs.mkdirSync(folder, { recursive: true });
    const realBase = fs.realpathSync(base), realFolder = fs.realpathSync(folder);
    const relative = path.relative(realBase, realFolder);
    if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
      throw new Error('Invalid screenshot folder.');
    }
    const error = await shell.openPath(folder);
    return error ? { ok: false, error } : { ok: true };
  } catch (error) { return { ok: false, error: error.message || 'Could not open the screenshot folder.' }; }
});
ipcMain.handle('java-test', (_, j) => new Promise(res => {
  const bin = (j || 'java').replace(/javaw(\.exe)?$/i, 'java$1');
  execFile(bin, ['-version'], { windowsHide: true }, (err, so, se) => res({ ok: !err, out: String(se || so || err).slice(0, 400) }));
}));
ipcMain.handle('clear', (_, root) => {
  for (const d of ['assets', 'libraries', 'versions', 'runtime'])
    fs.rmSync(path.join(root, d), { recursive: true, force: true });
  return true;
});
ipcMain.handle('versions', async () => {
  try {
    const j = await (await fetch('https://launchermeta.mojang.com/mc/game/version_manifest_v2.json', { signal: AbortSignal.timeout(6000) })).json();
    return j.versions.map(v => v.id);
  } catch { return ['1.21.4', '1.21.1', '1.20.4', '1.20.1', '1.19.4', '1.18.2', '1.16.5', '1.12.2', '1.8.9']; }
});
async function ensureFabric(root, mc) {
  const lv = await (await fetch(`https://meta.fabricmc.net/v2/versions/loader/${mc}`)).json();
  if (!lv.length) throw new Error('Fabric is not available for ' + mc);
  const loader = (lv.find(x => x.loader.stable) || lv[0]).loader.version;
  const id = `fabric-loader-${loader}-${mc}`;
  const dir = path.join(root, 'versions', id);
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, id + '.json');
  if (!fs.existsSync(f))
    fs.writeFileSync(f, await (await fetch(`https://meta.fabricmc.net/v2/versions/loader/${mc}/${loader}/profile/json`)).text());
  return id;
}

function applyGameOptions(gameDirectory) {
  const file = path.join(gameDirectory, 'options.txt');
  if (!fs.existsSync(file)) return;
  const desired = new Map([
    ['maxFps', '260'],
    ['enableVsync', 'false'],
    ['toggleCrouch', 'false'],
    ['key_key.sneak', 'key.keyboard.left.shift']
  ]);
  const contents = fs.readFileSync(file, 'utf8');
  const lines = contents ? contents.split(/\r?\n/) : [];
  if (lines[lines.length - 1] === '') lines.pop();
  const found = new Set();
  let changed = false;
  for (let index = 0; index < lines.length; index++) {
    const separator = lines[index].indexOf(':');
    if (separator < 0) continue;
    const key = lines[index].slice(0, separator);
    if (!desired.has(key)) continue;
    found.add(key);
    const line = `${key}:${desired.get(key)}`;
    if (lines[index] !== line) {
      lines[index] = line;
      changed = true;
    }
  }
  desired.forEach((value, key) => {
    if (!found.has(key)) {
      lines.push(`${key}:${value}`);
      changed = true;
    }
  });
  if (changed) fs.writeFileSync(file, `${lines.join('\n')}\n`, 'utf8');
}

ipcMain.handle('play', async (_, o) => {
  const env = {};
  for (const line of String(o.env || '').split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const equals = line.indexOf('='), key = equals < 0 ? '' : line.slice(0, equals).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key))
      return { ok: false, error: 'Invalid environment variable. Use KEY=value on each line.' };
    const value = line.slice(equals + 1);
    if (value.includes('\0')) return { ok: false, error: `Invalid value for environment variable ${key}.` };
    env[key] = value;
  }
  const launcher = new Client();
  if (Object.keys(env).length) {
    launcher.startMinecraft = function (args) {
      const minecraft = spawn(this.options.javaPath || 'java', args, {
        cwd: this.options.overrides.cwd || this.options.root,
        detached: this.options.overrides.detached,
        env: { ...process.env, ...env }
      });
      minecraft.stdout.on('data', data => this.emit('data', data.toString('utf-8')));
      minecraft.stderr.on('data', data => this.emit('data', data.toString('utf-8')));
      minecraft.on('close', code => this.emit('close', code));
      return minecraft;
    };
  }
  let authorization;
  if (o.mode === 'microsoft') {
    authorization = await tokenFor(o.name);
    if (!authorization) return { ok: false, error: 'Please sign in with Microsoft first.' };
  } else {
    if (!/^\w{3,16}$/.test(o.name || '')) return { ok: false, error: 'Username must be 3-16 letters, numbers or _' };
    authorization = Authenticator.getAuth(o.name);
  }
  launcher.on('debug', m => win.webContents.send('log', m));
  launcher.on('data', m => {
    const s = String(m); win.webContents.send('log', s);
    /* a half-downloaded jar makes the game crash with "zip END header not found": remove it so the next launch repairs it */
    if (/zip END header not found|invalid or corrupt jarfile/i.test(s)) {
      const mt = s.match(/error reading (.+?\.jar)/i);
      const fp = mt && path.resolve(mt[1]);
      if (fp && fp.startsWith(path.resolve(o.root) + path.sep) && fs.existsSync(fp)) { fs.rmSync(fp, { force: true }); win.webContents.send('repair', path.basename(fp)); }
    }
  });
  launcher.on('progress', p => win.webContents.send('progress', p));
  launcher.on('close', () => {
    current = null;
    rpcActivity = {
      details: 'In the launcher',
      startTimestamp: new Date(),
      largeImageKey: 'angkorclient',
      largeImageText: 'AngKorClient'
    };
    rpcProfileName = '';
    publishDiscordActivity();
    if (!hiddenToTray) win.show();
    win.webContents.send('closed');
  });
  try {
    const version = { number: o.version, type: 'release' };
    if (o.loader && o.loader !== 'vanilla') version.custom = await ensureLoader(o);
    await ensureGameFiles(o.root, o.version, version.custom);
    const gameDirectory = path.join(o.root, 'profiles', String(o.profileId || 'default'));
    fs.mkdirSync(gameDirectory, { recursive: true });
    try { applyGameOptions(gameDirectory); }
    catch (error) { win.webContents.send('log', `[AngKorClient] Could not apply FPS and hold-to-sneak settings: ${error.message}`); }
    const customArgs = (o.jvm || '').split(/\s+/).filter(Boolean);
    if (o.mode === 'offline') {
      let inj = null;
      if (o.skin && o.skin.data) { try { inj = await setupSkinInjector(o); } catch (e) { win.webContents.send('log', '[AngKorClient] Skin server unavailable: ' + e.message); } }
      if (inj) {                                           // use the local skin server, with a modded-profile fallback below
        authorization.uuid = inj.uuid; customArgs.push(...inj.args);
        if (o.loader && o.loader !== 'vanilla' && o.skinMod !== false) await installLocalSkin(o, gameDirectory);
        else await installLocalSkin({ ...o, skin: null }, gameDirectory);
      } else {                                             // fallback keeps the offline identity and uses CustomSkinLoader when available
        authorization.uuid = offlineUuid(o.name);
        if (o.skinMod !== false) await installLocalSkin(o, gameDirectory);
      }
    } else if (o.skinMod !== false && o.loader && o.loader !== 'vanilla') {
      await installLocalSkin(o, gameDirectory);
    } else if (o.skin && o.skin.data) {
      win.webContents.send('log', '[AngKorClient] Custom skins on Microsoft accounts require a Fabric/Forge/NeoForge/Quilt profile. Your Minecraft account skin was not changed.');
    }
    const opts = {
      authorization, root: o.root, version,
      memory: { max: `${o.ram}G`, min: '1G' },
      javaPath: winJava(o.java),
      customArgs,
      overrides: { gameDirectory, maxSockets: +o.sockets || 6 },
      window: { width: +o.w || 1280, height: +o.h || 720, fullscreen: !!o.full }
    };
    if (o.server) {
      const address = String(o.server).trim();
      const ipv6 = address.match(/^\[([^\]]+)\](?::(\d+))?$/);
      const parts = !ipv6 && address.match(/^([^:]+)(?::(\d+))?$/);
      const host = ipv6 ? ipv6[1] : parts && parts[1];
      const port = ipv6 ? ipv6[2] || '25565' : parts && parts[2] || '25565';
      if (!host || /[\s/\\]/.test(host) || !/^\d+$/.test(port) || +port < 1 || +port > 65535)
        return { ok: false, error: 'Invalid Minecraft server address.' };
      opts.server = { host, port };
    }
    const proc = await launcher.launch(opts);
    if (!proc) return { ok: false, error: 'Launch failed. Check Java and the console.' };
    current = proc;
    rpcActivity = {
      details: 'Playing Minecraft',
      startTimestamp: new Date(),
      largeImageKey: 'minecraft',
      largeImageText: 'Minecraft',
      smallImageKey: 'angkorclient',
      smallImageText: 'AngKorClient'
    };
    rpcProfileName = String(o.name || '').trim();
    publishDiscordActivity();
    if (o.hide) win.hide();
    return { ok: true };
  } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
});

const UA = { 'User-Agent': 'AngKorClient/1.0 (Minecraft launcher)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const netMsg = e => {
  const m = String(e && e.message || e), c = String(e && e.cause && e.cause.code || '');
  if (/ENOTFOUND|EAI_AGAIN/.test(c)) {
    const cause = String(e && e.cause && e.cause.message || ''), host = (cause.match(/(?:ENOTFOUND|EAI_AGAIN)\s+([^\s]+)/) || [])[1];
    return host ? `Cannot resolve server ${host}. Check the proxy URL or DNS.` : 'Cannot resolve the server. Check the proxy URL or DNS.';
  }
  return /ECONNREFUSED|ETIMEDOUT|ECONNRESET/.test(c) || /fetch failed|timeout|aborted/i.test(m)
    ? 'Cannot reach the server. Check the proxy URL or your internet connection.' : m;
};
async function getJson(url, headers = UA, tries = 3) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(15000) });
      if (r.ok) return await r.json();
      last = new Error(`Server returned ${r.status}`);
      if (r.status !== 429 && r.status < 500) break;
    } catch (e) { last = e; }
    await sleep(700 * (i + 1));
  }
  throw new Error(netMsg(last));
}
const isPng = b => b && b.length > 24 && b.readUInt32BE(0) === 0x89504e47 && b.readUInt32BE(4) === 0x0d0a1a0a;
const strip = s => String(s || '').replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
const b64png = s => { const b = Buffer.from(strip(s), 'base64'); if (!isPng(b)) throw new Error('not a PNG'); return 'data:image/png;base64,' + b.toString('base64'); };
const toData = async u => {
  const r = await fetch(u, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error('image ' + r.status);
  const b = Buffer.from(await r.arrayBuffer());
  if (!isPng(b)) throw new Error('not a PNG');            // error pages / HTML must never reach the renderer as a "skin"
  return 'data:image/png;base64,' + b.toString('base64');
};

/* skins: Ashcon -> Mojang -> public mirrors. Mojang's session server allows one request per minute per profile,
   and the game itself needs that request, so it is only the second choice. */
ipcMain.handle('fetch-skin', async (_, name, strict) => {
  try {
    const r = await fetch(`https://api.ashcon.app/mojang/v2/user/${encodeURIComponent(name)}`, { headers: UA, signal: AbortSignal.timeout(10000) });
    if (r.ok) {
      const j = await r.json(), t = j.textures || {};
      if (t.skin && (t.skin.data || t.skin.url)) {
        const data = t.skin.data ? b64png(t.skin.data) : await toData(String(t.skin.url).replace(/^http:/, 'https:'));
        let cape = null;
        if (t.cape && (t.cape.data || t.cape.url)) { try { cape = t.cape.data ? b64png(t.cape.data) : await toData(String(t.cape.url).replace(/^http:/, 'https:')); } catch {} }
        return { id: String(j.uuid || '').replace(/-/g, '') || null, data,
          model: t.skin.metadata && t.skin.metadata.model === 'slim' ? 'slim' : 'classic', cape };
      }
    }
  } catch {}
  try {
    const p = await getJson(`https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(name)}`, {}, 1);
    const s = await getJson(`https://sessionserver.mojang.com/session/minecraft/profile/${p.id}`, {}, 1);
    const t = JSON.parse(Buffer.from(s.properties.find(x => x.name === 'textures').value, 'base64').toString()).textures;
    if (t.SKIN) return { id: p.id, data: await toData(t.SKIN.url),
      model: t.SKIN.metadata && t.SKIN.metadata.model === 'slim' ? 'slim' : 'classic', cape: t.CAPE ? await toData(t.CAPE.url) : null };
  } catch {}
  if (strict) return null;
  for (const u of [`https://mc-heads.net/skin/${encodeURIComponent(name)}`, `https://minotar.net/skin/${encodeURIComponent(name)}`])
    try { return { id: null, data: await toData(u), model: 'auto', cape: null }; } catch {}
  return null;
});
ipcMain.handle('account-skin', async (_, name) => {
  const t = await tokenFor(name); if (!t) return null;
  try {
    const j = await getJson('https://api.minecraftservices.com/minecraft/profile', { Authorization: 'Bearer ' + t.access_token }, 2);
    const sk = (j.skins || []).find(s => s.state === 'ACTIVE'); if (!sk) return null;
    const cp = (j.capes || []).find(c => c.state === 'ACTIVE');
    return { data: await toData(sk.url), model: sk.variant === 'SLIM' ? 'slim' : 'classic',
      cape: cp ? { id: cp.id, data: await toData(cp.url), owned: true } : null };
  } catch { return null; }
});
/* ---- Modrinth ---- */
ipcMain.handle('mr-tags', async () => {
  try {
    const [categories, loaders, versions] = await Promise.all([
      getJson('https://api.modrinth.com/v2/tag/category'),
      getJson('https://api.modrinth.com/v2/tag/loader'),
      getJson('https://api.modrinth.com/v2/tag/game_version')
    ]);
    return { ok: true, categories, loaders: loaders.map(loader => loader.name), versions: versions
      .filter(v => v.version_type === 'release')
      .map(v => v.version)
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' })) };
  } catch (e) { return { ok: false, error: e.message }; }
});
ipcMain.handle('mr-search', async (_, { q, type, loader, loaders, categories, clientSide, serverSide, version, sort, limit, offset }) => {
  const f = [[type === 'datapack' ? 'all_project_types:datapack' : `project_type:${type}`]];
  if (version) f.push([`versions:${version}`]);
  const selectedLoaders = Array.isArray(loaders) ? loaders : (loader && loader !== 'vanilla' ? [loader] : []);
  const selectedCategories = Array.isArray(categories) ? categories : [];
  if (selectedCategories.length) f.push([...new Set(selectedCategories)].map(category => `categories:${category}`));
  if (type === 'mod' && selectedLoaders.length) f.push([...new Set(selectedLoaders)].map(value => `categories:${value}`));
  if (clientSide) f.push([`client_side:${clientSide}`]);
  if (serverSide) f.push([`server_side:${serverSide}`]);
  const url = `https://api.modrinth.com/v2/search?query=${encodeURIComponent(q || '')}&limit=${limit || 20}&offset=${offset || 0}&index=${sort || 'relevance'}&facets=${encodeURIComponent(JSON.stringify(f))}`;
  try { const j = await getJson(url); return { ok: true, hits: j.hits || [], total: j.total_hits || 0 }; }
  catch (e) { return { ok: false, error: e.message }; }
});
let downloadSequence = 0;
const sendDownloadEvent = event => {
  if (win && !win.isDestroyed()) win.webContents.send('download-event', event);
};
async function fetchDownload(file, dest, label, timeout = 120000, meta = {}) {
  const id = `download-${Date.now()}-${++downloadSequence}`;
  const name = label || file.filename || path.basename(new URL(file.url).pathname) || 'Download';
  const base = { id, name, category: meta.category || 'Downloads', detail: meta.detail || '', icon: meta.icon || '' };
  const report = (state, extra = {}) => { if (!meta.silent) sendDownloadEvent({ ...base, ...extra, state }); };
  report('start', { received: 0, total: 0 });
  let last;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(file.url, { headers: UA, signal: AbortSignal.timeout(timeout) });
      if (!r.ok) throw new Error('Download failed (' + r.status + ')');
      const total = Number(r.headers.get('content-length')) || 0;
      const chunks = dest ? null : [], hashers = {};
      if (file.hashes && file.hashes.sha1) hashers.sha1 = crypto.createHash('sha1');
      if (file.hashes && file.hashes.sha256) hashers.sha256 = crypto.createHash('sha256');
      let received = 0, lastSent = 0, fd = null;
      try {
        if (dest) { fs.mkdirSync(path.dirname(dest), { recursive: true }); fd = fs.openSync(dest + '.part', 'w'); }
        const saveChunk = chunk => {
          if (fd !== null) {
            let offset = 0;
            while (offset < chunk.length) offset += fs.writeSync(fd, chunk, offset, chunk.length - offset);
          } else chunks.push(chunk);
          Object.values(hashers).forEach(hash => hash.update(chunk));
          received += chunk.length;
          const now = Date.now();
          if (now - lastSent >= 100 || (total && received >= total)) {
            report('progress', { received, total });
            lastSent = now;
          }
        };
        if (r.body && r.body.getReader) {
          const reader = r.body.getReader();
          while (true) {
            const part = await reader.read();
            if (part.done) break;
            saveChunk(Buffer.from(part.value));
          }
        } else saveChunk(Buffer.from(await r.arrayBuffer()));
        if (fd !== null) { const current = fd; fd = null; fs.closeSync(current); }
        const buf = chunks ? Buffer.concat(chunks) : null;
        if (hashers.sha1 && hashers.sha1.digest('hex') !== file.hashes.sha1) throw new Error('Checksum mismatch');
        if (hashers.sha256 && hashers.sha256.digest('hex') !== String(file.hashes.sha256).toLowerCase()) throw new Error('Checksum mismatch');
        if (dest) fs.renameSync(dest + '.part', dest);
        report('done', { received, total: total || received });
        return buf;
      } catch (e) {
        if (fd !== null) { const current = fd; fd = null; fs.closeSync(current); }
        if (dest) fs.rmSync(dest + '.part', { force: true });
        throw e;
      }
    } catch (e) {
      last = e;
      report('progress', { received: 0, total: 0, detail: 'Retrying download...' });
      await sleep(800);
    }
  }
  const error = netMsg(last);
  report('error', { error });
  throw new Error(error);
}
async function download(file, dest, label, meta) { await fetchDownload(file, dest, label, 120000, meta); }
async function mrInstall(id, type, loader, version, dir, seen, depth, meta = {}) {
  if (seen.has(id)) return []; seen.add(id);
  const qs = new URLSearchParams();
  if (type === 'mod') qs.set('loaders', JSON.stringify([loader]));
  qs.set('game_versions', JSON.stringify([version]));
  const vs = await getJson(`https://api.modrinth.com/v2/project/${id}/version?${qs}`);
  if (!Array.isArray(vs) || !vs.length) throw new Error('No compatible version found for Minecraft ' + version);
  const v = vs.find(x => x.version_type === 'release') || vs[0];
  const file = v.files.find(f => f.primary) || v.files[0];
  if (!file) throw new Error('This version has no downloadable file');
  fs.mkdirSync(dir, { recursive: true });
  const name = path.basename(file.filename), dest = path.join(dir, name);
  if (!fs.existsSync(dest)) await download(file, dest, depth === 0 && meta.name ? meta.name : file.filename, meta);
  const done = [name];
  if (depth < 2) for (const d of v.dependencies || []) {
    if (d.dependency_type !== 'required') continue;
    try {
      let pid = d.project_id;
      if (!pid && d.version_id) pid = (await getJson(`https://api.modrinth.com/v2/version/${d.version_id}`)).project_id;
      if (pid) done.push(...await mrInstall(pid, type, loader, version, dir, seen, depth + 1, meta));
    } catch {}
  }
  return done;
}
ipcMain.handle('mr-install', async (_, o) => {
  const meta = { name: o.name, category: o.category, detail: o.detail, icon: o.icon };
  try { return { ok: true, files: await mrInstall(o.id, o.type, o.loader, o.version, o.dir, new Set(), 0, meta) }; }
  catch (e) { return { ok: false, error: e.message }; }
});
const CF_CLASSES = { mods: 6, resourcepacks: 12, worldmaps: 17, shaders: 6552, datapacks: 6945 };
const CF_LOADERS = { forge: 1, fabric: 4, quilt: 5, neoforge: 6 };
ipcMain.handle('cf-search', async (_, { q, type, version, loader, sort, limit, offset }) => {
  try {
    const key = await readCfKey();
    if (!key) return { ok: false, error: 'Add a CurseForge API key in Settings to browse CurseForge.' };
    const classId = CF_CLASSES[type];
    if (!classId) return { ok: false, error: 'This content type is not available on CurseForge.' };
    const fields = { downloads: 2, newest: 11, updated: 3, follows: 2, relevance: 1 };
    const params = new URLSearchParams({
      gameId: '432', classId: String(classId), gameVersion: version || '', searchFilter: q || '',
      sortField: String(fields[sort] || 2), sortOrder: 'desc',
      pageSize: String(Math.max(1, Math.min(50, Number(limit) || 20))),
      index: String(Math.max(0, Number(offset) || 0))
    });
    if (type === 'mods' && CF_LOADERS[loader]) params.set('modLoaderType', String(CF_LOADERS[loader]));
    const result = await getJson(`https://api.curseforge.com/v1/mods/search?${params}`, { ...UA, 'x-api-key': key });
    return {
      ok: true, total: result.pagination && result.pagination.totalCount || 0,
      hits: (result.data || []).map(hit => ({
        project_id: String(hit.id), title: hit.name, description: hit.summary || '',
        author: (hit.authors || []).map(author => author.name).filter(Boolean).join(', '),
        downloads: hit.downloadCount || 0, date_modified: hit.dateModified || '',
        icon_url: hit.logo && hit.logo.url || '', url: hit.links && hit.links.websiteUrl || ''
      }))
    };
  } catch (e) {
    const message = netMsg(e);
    return { ok: false, error: /returned 401|returned 403/.test(message)
      ? 'CurseForge rejected the API key. Check it in Settings.' : message };
  }
});
ipcMain.handle('cf-install', async (_, { id, type, version, loader, profileDir, world, name, icon, author, url }) => {
  const categories = { mods: 'Mods', resourcepacks: 'Resource Packs', shaders: 'Shaders', datapacks: 'Data Packs', worldmaps: 'World Maps' };
  const meta = { name: name || categories[type] || 'CurseForge content', category: categories[type] || 'CurseForge', detail: version || '', icon: icon || '' };
  try {
    const key = await readCfKey();
    if (!key) throw new Error('Add a CurseForge API key in Settings to install CurseForge content.');
    if (!CF_CLASSES[type]) throw new Error('This content type is not available on CurseForge.');
    const params = new URLSearchParams({ gameVersion: version || '', pageSize: '50', sortOrder: 'desc' });
    if (type === 'mods' && CF_LOADERS[loader]) params.set('modLoaderType', String(CF_LOADERS[loader]));
    const result = await getJson(`https://api.curseforge.com/v1/mods/${encodeURIComponent(id)}/files?${params}`, { ...UA, 'x-api-key': key });
    const extension = type === 'mods' ? /\.jar$/i : /\.zip$/i;
    const file = (result.data || []).filter(item => extension.test(item.fileName || ''))
      .sort((a, b) => new Date(b.fileDate || 0) - new Date(a.fileDate || 0))[0];
    if (!file) throw new Error(`No compatible ${type === 'mods' ? 'JAR' : 'ZIP'} file is available for Minecraft ${version}.`);
    if (type === 'worldmaps' && file.fileLength > 512 * 1024 * 1024) throw new Error('This world map archive is larger than 512 MB.');
    let downloadUrl = file.downloadUrl;
    if (!downloadUrl) {
      const link = await getJson(`https://api.curseforge.com/v1/mods/${encodeURIComponent(id)}/files/${encodeURIComponent(file.id)}/download-url`, { ...UA, 'x-api-key': key });
      downloadUrl = link.data;
    }
    if (!/^https:\/\//i.test(String(downloadUrl || ''))) throw new Error('CurseForge did not provide a secure download link.');
    if (type === 'worldmaps') {
      const archive = await fetchDownload({ url: downloadUrl, filename: file.fileName }, null, name || file.fileName, 180000, meta);
      if (archive.length > 512 * 1024 * 1024) throw new Error('This world map archive is larger than 512 MB.');
      const zip = readZip(archive);
      if (zip.names.length > 20000) throw new Error('This world map contains too many files.');
      const level = zip.names.map(entry => entry.replace(/\\/g, '/'))
        .filter(entry => !entry.endsWith('/') && /(?:^|\/)level\.dat$/i.test(entry))
        .sort((a, b) => a.length - b.length)[0];
      if (!level) throw new Error('The downloaded archive does not contain a Minecraft world (level.dat).');
      const root = level.slice(0, level.lastIndexOf('/') + 1);
      const entries = zip.names.filter(entry => {
        const normalized = entry.replace(/\\/g, '/');
        return normalized.startsWith(root) && !normalized.endsWith('/');
      });
      const totalBytes = entries.reduce((sum, entry) => sum + (zip.size(entry) || 0), 0);
      if (totalBytes > 1024 * 1024 * 1024 || entries.some(entry => (zip.size(entry) || 0) > 256 * 1024 * 1024))
        throw new Error('This world map expands to an unsafe size.');

      const savesDir = path.join(profileDir, 'saves');
      fs.mkdirSync(savesDir, { recursive: true });
      const baseName = String(name || file.fileName.replace(/\.zip$/i, ''))
        .replace(/[<>:"/\\|?*\x00-\x1f]/g, '').replace(/[. ]+$/g, '').trim();
      if (!baseName || baseName === '.' || baseName === '..') throw new Error('This map has an invalid name.');
      let worldName = baseName, suffix = 2;
      while (fs.existsSync(path.join(savesDir, worldName))) worldName = `${baseName} (${suffix++})`;
      const stage = path.join(savesDir, `.angkor-world-${Date.now()}-${++downloadSequence}`);
      fs.mkdirSync(stage);
      try {
        for (const entry of entries) {
          const normalized = entry.replace(/\\/g, '/');
          const destination = safeJoin(stage, normalized.slice(root.length));
          fs.mkdirSync(path.dirname(destination), { recursive: true });
          fs.writeFileSync(destination, zip.get(entry));
        }
        fs.renameSync(stage, path.join(savesDir, worldName));
      } catch (error) {
        fs.rmSync(stage, { recursive: true, force: true });
        throw error;
      }
      return { ok: true, worldName };
    }

    let destDir;
    if (type === 'mods') destDir = path.join(profileDir, 'mods');
    else if (type === 'resourcepacks') destDir = path.join(profileDir, 'resourcepacks');
    else if (type === 'shaders') destDir = path.join(profileDir, 'shaderpacks');
    else {
      const worldName = String(world || '');
      const savesDir = path.join(profileDir, 'saves');
      if (!worldName || path.basename(worldName) !== worldName || ['.', '..'].includes(worldName)
        || !fs.existsSync(path.join(savesDir, worldName)) || !fs.statSync(path.join(savesDir, worldName)).isDirectory())
        throw new Error('Choose a valid world before installing a datapack.');
      destDir = path.join(savesDir, worldName, 'datapacks');
    }
    const filename = path.basename(file.fileName);
    fs.mkdirSync(destDir, { recursive: true });
    const dest = safeJoin(destDir, filename);
    if (fs.existsSync(dest)) throw new Error('That file is already installed.');
    await download({ url: downloadUrl, filename }, dest, name || filename, meta);
    return { ok: true, file: filename };
  } catch (e) { return { ok: false, error: netMsg(e) }; }
});
ipcMain.handle('list-dir', (_, d) => { try { return fs.readdirSync(d).filter(f => !f.endsWith('.part') && fs.statSync(path.join(d, f)).isFile()); } catch { return []; } });
ipcMain.handle('remove-file', (_, f) => { fs.rmSync(f, { force: true }); return true; });
ipcMain.handle('capes', async (_, name) => {
  const t = await tokenFor(name); if (!t) return [];
  try {
    const j = await (await fetch('https://api.minecraftservices.com/minecraft/profile', { headers: { Authorization: 'Bearer ' + t.access_token } })).json();
    const out = [];
    for (const c of j.capes || []) {
      const b = Buffer.from(await (await fetch(c.url)).arrayBuffer()).toString('base64');
      out.push({ id: c.id, alias: c.alias, state: c.state, data: 'data:image/png;base64,' + b });
    }
    return out;
  } catch { return []; }
});
ipcMain.handle('set-cape', async (_, { name, capeId }) => {
  const t = await tokenFor(name); if (!t) return { ok: false, error: 'Sign in with Microsoft first.' };
  try {
    const r = await fetch('https://api.minecraftservices.com/minecraft/profile/capes/active', {
      method: capeId ? 'PUT' : 'DELETE',
      headers: { Authorization: 'Bearer ' + t.access_token, 'Content-Type': 'application/json' },
      body: capeId ? JSON.stringify({ capeId }) : undefined });
    return r.ok ? { ok: true } : { ok: false, error: (await r.text()).slice(0, 160) };
  } catch (e) { return { ok: false, error: String(e.message || e) }; }
});

/* open links in the real browser (Google Chrome if installed, otherwise the default browser) */
ipcMain.handle('open-url', (_, url) => {
  if (!/^https?:\/\//i.test(String(url))) return false;
  if (process.platform === 'win32') {
    const chrome = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
      .map(b => path.join(b, 'Google', 'Chrome', 'Application', 'chrome.exe')).find(p => fs.existsSync(p));
    if (chrome) { try { spawn(chrome, [url], { detached: true, stdio: 'ignore' }).unref(); return true; } catch {} }
  }
  shell.openExternal(url); return true;
});

/* ================= loaders (Fabric / Quilt / Forge / NeoForge) ================= */
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
async function mavenVersions(url) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error('Version list unavailable (' + r.status + ')');
  return [...(await r.text()).matchAll(/<version>([^<]+)<\/version>/g)].map(x => x[1]);
}
const META = { fabric: 'https://meta.fabricmc.net/v2', quilt: 'https://meta.quiltmc.org/v3' };
ipcMain.handle('loader-info', async (_, { loader, mc }) => {
  try {
    if (META[loader]) {
      if (!mc) return { ok: true, games: (await getJson(`${META[loader]}/versions/game`)).filter(x => x.stable).map(x => x.version) };
      const l = await getJson(`${META[loader]}/versions/loader/${mc}`);
      return { ok: true, versions: l.map(x => ({ v: x.loader.version, stable: !!x.loader.stable })) };
    }
    if (loader === 'forge') {
      const promos = (await getJson('https://files.minecraftforge.net/net/minecraftforge/forge/promotions_slim.json')).promos || {};
      if (!mc) return { ok: true, games: [...new Set(Object.keys(promos).map(k => k.replace(/-(latest|recommended)$/, '')))] };
      const rec = promos[`${mc}-recommended`];
      const all = (await mavenVersions('https://maven.minecraftforge.net/net/minecraftforge/forge/maven-metadata.xml'))
        .filter(v => v.startsWith(mc + '-')).map(v => v.slice(mc.length + 1)).reverse();
      return { ok: true, versions: all.map(v => ({ v, stable: v === rec })) };
    }
    if (loader === 'neoforge') {
      const all = await mavenVersions('https://maven.neoforged.net/releases/net/neoforged/neoforge/maven-metadata.xml');
      if (!mc) return { ok: true, games: [...new Set(all.map(neoMc))].reverse() };
      return { ok: true, versions: all.filter(v => neoMc(v) === mc).reverse().map(v => ({ v, stable: !/alpha|beta|rc/i.test(v) })) };
    }
    return { ok: true, games: null, versions: [] };
  } catch (e) { return { ok: false, error: netMsg(e) }; }
});

async function ensureLoader(o) {
  const { root, loader, version: mc } = o; let lv = o.loaderVersion || '';
  if (META[loader]) {
    if (!lv) {
      const l = await getJson(`${META[loader]}/versions/loader/${mc}`);
      if (!l.length) throw new Error(`${cap(loader)} is not available for ${mc}`);
      lv = (l.find(x => x.loader.stable) || l[0]).loader.version;
    }
    const id = `${loader}-loader-${lv}-${mc}`, dir = path.join(root, 'versions', id), f = path.join(dir, id + '.json');
    if (!fs.existsSync(f)) {
      fs.mkdirSync(dir, { recursive: true });
      const r = await fetch(`${META[loader]}/versions/loader/${mc}/${lv}/profile/json`, { headers: UA, signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw new Error(`${cap(loader)} ${lv} is not available for ${mc}`);
      fs.writeFileSync(f, await r.text());
    }
    return id;
  }
  /* Forge / NeoForge: run the official installer once (needs Java) */
  const neo = loader === 'neoforge';
  if (!lv) throw new Error('Open the profile settings and pick a ' + cap(loader) + ' version.');
  const id = neo ? `neoforge-${lv}` : `${mc}-forge-${lv}`, vdir = path.join(root, 'versions');
  const has = () => fs.existsSync(path.join(vdir, id, id + '.json'));
  if (has()) return id;
  const full = neo ? lv : `${mc}-${lv}`;
  const url = neo ? `https://maven.neoforged.net/releases/net/neoforged/neoforge/${lv}/neoforge-${lv}-installer.jar`
                  : `https://maven.minecraftforge.net/net/minecraftforge/forge/${full}/forge-${full}-installer.jar`;
  const jar = path.join(root, 'installers', path.basename(url));
  fs.mkdirSync(path.dirname(jar), { recursive: true });
  win.webContents.send('log', `[AngKorClient] Downloading ${cap(loader)} installer ${lv}...`);
  await download({ url }, jar);
  fs.mkdirSync(root, { recursive: true });
  const lp = path.join(root, 'launcher_profiles.json');
  if (!fs.existsSync(lp)) fs.writeFileSync(lp, JSON.stringify({ profiles: {}, version: 3 }));
  const java = (o.java || 'java').replace(/javaw(\.exe)?$/i, 'java$1');
  win.webContents.send('log', `[AngKorClient] Installing ${cap(loader)} (this can take a few minutes)...`);
  await new Promise((res, rej) => {
    const p = execFile(java, ['-jar', jar, neo ? '--install-client' : '--installClient', root], { maxBuffer: 1 << 26, timeout: 15 * 60 * 1000, windowsHide: true },
      (err, so, se) => err ? rej(new Error('Loader installer failed. Is Java installed? ' + String(se || err.message).slice(-160))) : res());
    p.stdout && p.stdout.on('data', d => win.webContents.send('log', String(d)));
  });
  if (!has()) {
    const d = fs.existsSync(vdir) && fs.readdirSync(vdir).find(x => x.includes(neo ? 'neoforge' : 'forge') && x.includes(lv));
    if (d) return d;
    throw new Error(cap(loader) + ' installation finished but the version was not found.');
  }
  return id;
}

/* ================= instance content (installed mods / packs) ================= */
const hashCache = new Map();
const resolveInstanceFolder = (root, id) => {
  if (typeof root !== 'string' || !root || typeof id !== 'string' || !id.trim() || path.basename(id) !== id)
    throw new Error('Invalid instance path.');
  const profilesRoot = path.resolve(root, 'profiles'), folder = path.resolve(profilesRoot, id);
  if (folder === profilesRoot || !folder.startsWith(profilesRoot + path.sep))
    throw new Error('Invalid instance path.');
  return folder;
};
ipcMain.handle('instance-duplicate', async (_, { root, profileId, newId }) => {
  try {
    const source = resolveInstanceFolder(root, profileId), destination = resolveInstanceFolder(root, newId);
    if (fs.existsSync(destination)) throw new Error('An instance with that folder name already exists.');
    if (fs.existsSync(source)) {
      const stat = fs.lstatSync(source);
      if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('The source instance folder is invalid.');
      await fs.promises.cp(source, destination, { recursive: true, errorOnExist: true, force: false, dereference: false });
    } else fs.mkdirSync(destination, { recursive: true });
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error && error.message || error) };
  }
});
ipcMain.handle('instance-delete', async (_, { root, profileId }) => {
  try {
    const folder = resolveInstanceFolder(root, profileId);
    if (fs.existsSync(folder)) {
      const stat = fs.lstatSync(folder);
      if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('The instance folder is invalid.');
      await fs.promises.rm(folder, { recursive: true, force: false });
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error && error.message || error) };
  }
});
ipcMain.handle('repair-instance', async (_, { root, version, loader, loaderVersion }) => {
  try {
    if (typeof root !== 'string' || !root || typeof version !== 'string' || !version)
      throw new Error('Invalid installation information.');
    const options = { root, version, loader, loaderVersion };
    const custom = loader && loader !== 'vanilla' ? await ensureLoader(options) : undefined;
    await ensureGameFiles(root, version, custom);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: String(error && error.message || error) };
  }
});
ipcMain.handle('inst-servers', (_, { root, profileId }) => {
  try {
    const profilesRoot = path.resolve(root, 'profiles');
    const profileDir = path.resolve(profilesRoot, String(profileId || 'default'));
    if (profileDir === profilesRoot || !profileDir.startsWith(profilesRoot + path.sep))
      throw new Error('Invalid profile path');
    const file = path.join(profileDir, 'servers.dat');
    if (!fs.existsSync(file)) return { ok: true, servers: [] };
    const stat = fs.statSync(file);
    if (!stat.isFile() || stat.size > 2 * 1024 * 1024) throw new Error('Invalid server list file');
    const data = readNbt(fs.readFileSync(file));
    const servers = Array.isArray(data.servers) ? data.servers
      .filter(server => server && typeof server.ip === 'string' && server.ip.trim())
      .map(server => {
        const rawIcon = typeof server.icon === 'string' ? server.icon.replace(/^data:image\/png;base64,/, '') : '';
        const iconBytes = /^[A-Za-z0-9+/]+={0,2}$/.test(rawIcon) ? Buffer.from(rawIcon, 'base64') : Buffer.alloc(0);
        const isPng = iconBytes.length >= 8 && iconBytes.length <= 64 * 1024
          && iconBytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
        return {
          name: typeof server.name === 'string' && server.name.trim() ? server.name : server.ip,
          ip: server.ip.trim(),
          icon: isPng ? `data:image/png;base64,${iconBytes.toString('base64')}` : ''
        };
      }) : [];
    return { ok: true, servers };
  } catch (error) {
    console.error('[Servers] Could not read the profile server list:', error);
    return { ok: false, error: 'Could not read the saved Minecraft server list.' };
  }
});
ipcMain.handle('inst-scan', async (_, { base }) => {
  const out = [];
  for (const [type, folder] of [['mod', 'mods'], ['resourcepack', 'resourcepacks'], ['shader', 'shaderpacks']]) {
    const dir = path.join(base, folder); let files = [];
    try { files = fs.readdirSync(dir); } catch {}
    for (const f of files) {
      const p = path.join(dir, f); let st;
      try { st = fs.statSync(p); } catch { continue; }
      const enabled = !f.endsWith('.disabled'), name = enabled ? f : f.slice(0, -9);
      if (!st.isFile() || !/\.(jar|zip)$/i.test(name)) continue;
      const key = p + '|' + st.size + '|' + st.mtimeMs; let h = hashCache.get(key);
      if (!h) { h = crypto.createHash('sha1').update(await fs.promises.readFile(p)).digest('hex'); hashCache.set(key, h); }
      out.push({ type, folder, file: f, name, enabled, size: st.size, mtime: st.mtimeMs, hash: h });
    }
  }
  let worlds = [];
  try { worlds = fs.readdirSync(path.join(base, 'saves'), { withFileTypes: true }).filter(entry => entry.isDirectory()); } catch {}
  for (const world of worlds) {
    const dir = path.join(base, 'saves', world.name, 'datapacks'), folder = path.relative(base, dir).split(path.sep).join('/');
    let files = [];
    try { files = fs.readdirSync(dir); } catch {}
    for (const f of files) {
      const p = path.join(dir, f); let st;
      try { st = fs.statSync(p); } catch { continue; }
      const enabled = !f.endsWith('.disabled'), name = enabled ? f : f.slice(0, -9);
      if (!st.isFile() || !/\.zip$/i.test(name)) continue;
      const key = p + '|' + st.size + '|' + st.mtimeMs; let h = hashCache.get(key);
      if (!h) { h = crypto.createHash('sha1').update(await fs.promises.readFile(p)).digest('hex'); hashCache.set(key, h); }
      out.push({ type: 'datapack', folder, file: f, name, enabled, size: st.size, mtime: st.mtimeMs, hash: h });
    }
  }
  return out;
});
const postJson = async (url, body) => {
  const r = await fetch(url, { method: 'POST', headers: { ...UA, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`Modrinth returned ${r.status}`);
  return r.json();
};
ipcMain.handle('inst-info', async (_, { hashes, kinds, loader, mc }) => {
  try {
    if (!hashes.length) return { ok: true, info: {} };
    const vers = await postJson('https://api.modrinth.com/v2/version_files', { hashes, algorithm: 'sha1' });
    const found = Object.keys(vers), ids = [...new Set(found.map(h => vers[h].project_id))];
    const pm = {};
    if (ids.length) {
      const projects = await getJson(`https://api.modrinth.com/v2/projects?ids=${encodeURIComponent(JSON.stringify(ids))}`);
      let teams = []; try { teams = await getJson(`https://api.modrinth.com/v2/teams?ids=${encodeURIComponent(JSON.stringify(projects.map(p => p.team)))}`); } catch {}
      const tm = {}; for (const arr of teams) if (arr && arr[0]) tm[arr[0].team_id] = arr;
      for (const p of projects) { const t = tm[p.team] || [], ow = t.find(m => m.role === 'Owner') || t[0];
        pm[p.id] = { id: p.id, slug: p.slug, title: p.title, icon: p.icon_url, author: ow && ow.user ? ow.user.username : '' }; }
    }
    const mods = found.filter(h => kinds[h] === 'mod'), other = found.filter(h => kinds[h] !== 'mod');
    const upd = {};
    if (mods.length) Object.assign(upd, await postJson('https://api.modrinth.com/v2/version_files/update', { hashes: mods, algorithm: 'sha1', loaders: [loader], game_versions: [mc] }));
    if (other.length) Object.assign(upd, await postJson('https://api.modrinth.com/v2/version_files/update', { hashes: other, algorithm: 'sha1', game_versions: [mc] }));
    const info = {};
    for (const h of found) { const v = vers[h], u = upd[h];
      info[h] = { project: pm[v.project_id] || null, version: { id: v.id, number: v.version_number },
        latest: u && u.id && u.id !== v.id ? { id: u.id, number: u.version_number } : null }; }
    return { ok: true, info };
  } catch (e) { return { ok: false, error: netMsg(e) }; }
});
ipcMain.handle('inst-toggle', (_, p) => {
  const np = p.endsWith('.disabled') ? p.slice(0, -9) : p + '.disabled';
  fs.renameSync(p, np); return path.basename(np);
});
ipcMain.handle('inst-update', async (_, { dir, file, versionId }) => {
  try {
    const v = await getJson(`https://api.modrinth.com/v2/version/${versionId}`);
    const f = v.files.find(x => x.primary) || v.files[0], off = file.endsWith('.disabled');
    const dest = path.join(dir, path.basename(f.filename) + (off ? '.disabled' : ''));
    await download(f, dest);
    if (path.join(dir, file) !== dest) fs.rmSync(path.join(dir, file), { force: true });
    return { ok: true, file: path.basename(dest) };
  } catch (e) { return { ok: false, error: netMsg(e) }; }
});
ipcMain.handle('inst-upload', async (_, { base, type, world }) => {
  const datapack = type === 'datapack';
  const r = await dialog.showOpenDialog(win, { properties: ['openFile', 'multiSelections'], filters: [{ name: datapack ? 'Data packs' : 'Mods, resource packs, shaders', extensions: datapack ? ['zip'] : ['jar', 'zip'] }] });
  if (r.canceled) return 0;
  let datapackDir = '';
  if (datapack) {
    const savesDir = path.join(base, 'saves');
    let isWorld = false;
    try { isWorld = !!world && fs.statSync(path.join(savesDir, String(world))).isDirectory()
      && path.basename(String(world || '')) === String(world || '') && !['.', '..'].includes(String(world || '')); } catch {}
    if (!isWorld) throw new Error('Choose a valid world before adding a datapack.');
    datapackDir = path.join(savesDir, world, 'datapacks');
  }
  let n = 0;
  for (const f of r.filePaths) {
    const folder = datapackDir || path.join(base, type === 'shader' ? 'shaderpacks' : type === 'resourcepack' ? 'resourcepacks' : type === 'mod' ? 'mods' : (/\.jar$/i.test(f) ? 'mods' : 'resourcepacks'));
    fs.mkdirSync(folder, { recursive: true });
    fs.copyFileSync(f, path.join(folder, path.basename(f))); n++;
  }
  return n;
});
ipcMain.handle('list-entries', (_, dir) => {
  try { return fs.readdirSync(dir).map(n => { const s = fs.statSync(path.join(dir, n)); return { name: n, dir: s.isDirectory(), size: s.size, mtime: s.mtimeMs }; }); }
  catch { return []; }
});
ipcMain.handle('read-tail', (_, { file, lines }) => {
  try { return fs.readFileSync(file, 'utf8').split(/\r?\n/).slice(-(lines || 300)).join('\n'); } catch { return null; }
});

/* ================= Modrinth modpacks (.mrpack) ================= */
ipcMain.handle('mp-versions', async (_, id) => {
  try {
    const vs = await getJson(`https://api.modrinth.com/v2/project/${id}/version`);
    return { ok: true, versions: vs.slice(0, 40).map(v => ({ id: v.id, name: v.name, number: v.version_number, mc: v.game_versions, loaders: v.loaders, type: v.version_type })) };
  } catch (e) { return { ok: false, error: netMsg(e) }; }
});
ipcMain.handle('mp-install', async (_, { versionId, gameDir, name, icon }) => {
  const meta = { id: `modpack-${Date.now()}-${++downloadSequence}`, name: name || 'Modpack', category: 'Modpacks', detail: 'New instance', icon: icon || '' };
  const prog = (done, total, label, extra = {}) => win.webContents.send('mp-progress', { done, total, label, ...meta, ...extra });
  try {
    const v = await getJson(`https://api.modrinth.com/v2/version/${versionId}`);
    const f = v.files.find(x => /\.mrpack$/i.test(x.filename)) || v.files.find(x => x.primary) || v.files[0];
    prog(0, 1, 'Downloading modpack...');
    const pack = await fetchDownload(f, null, name || f.filename || 'Modpack archive', 180000, { ...meta, silent: true });
    const zip = readZip(pack);
    if (!zip.names.includes('modrinth.index.json')) throw new Error('This is not a Modrinth modpack (.mrpack).');
    const idx = JSON.parse(zip.get('modrinth.index.json').toString('utf8'));
    const files = (idx.files || []).filter(x => !(x.env && x.env.client === 'unsupported'));
    fs.mkdirSync(gameDir, { recursive: true });
    const total = files.length + 1; let done = 0; const queue = [...files];
    const worker = async () => {
      for (let x; (x = queue.shift());) {
        const dest = safeJoin(gameDir, x.path), url = (x.downloads || [])[0];
        if (!url) throw new Error('No download link for ' + x.path);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        if (!fs.existsSync(dest)) await download({ url, hashes: x.hashes }, dest, x.path, { ...meta, silent: true });
        prog(++done, total, path.basename(x.path));
      }
    };
    await Promise.all([worker(), worker(), worker(), worker(), worker()]);
    for (const pre of ['overrides/', 'client-overrides/'])
      for (const n of zip.names) if (n.startsWith(pre) && !n.endsWith('/')) {
        const dest = safeJoin(gameDir, n.slice(pre.length));
        fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, zip.get(n));
      }
    prog(total, total, 'Done');
    const d = idx.dependencies || {};
    const loader = d['fabric-loader'] ? 'fabric' : d['quilt-loader'] ? 'quilt' : d.neoforge ? 'neoforge' : d.forge ? 'forge' : 'vanilla';
    return { ok: true, name: idx.name || 'Modpack', mc: d.minecraft, loader, loaderVersion: d['fabric-loader'] || d['quilt-loader'] || d.neoforge || d.forge || '' };
  } catch (e) { prog(0, 1, 'Failed', { state: 'error', error: netMsg(e) }); return { ok: false, error: netMsg(e) }; }
});

/* ================= game file integrity + no console window ================= */
/* javaw.exe has no console, so no black terminal window appears when the game starts */
const winJava = j => process.platform !== 'win32' ? (j || undefined) : (j ? j.replace(/javaw?(\.exe)?$/i, 'javaw$1') : 'javaw');
async function zipOk(f) {
  try {
    const st = await fs.promises.stat(f); if (st.size < 22) return false;
    const fh = await fs.promises.open(f, 'r');
    try {
      const n = Math.min(st.size, 65557), buf = Buffer.alloc(n);
      await fh.read(buf, 0, n, st.size - n);
      for (let i = n - 22; i >= 0; i--) if (buf.readUInt32LE(i) === 0x06054b50) {
        const off = buf.readUInt32LE(i + 16), len = buf.readUInt32LE(i + 12);
        return off === 0xffffffff || off + len <= st.size;
      }
      return false;
    } finally { await fh.close(); }
  } catch { return false; }
}
async function ensureGameFiles(root, mc, custom) {
  const log = t => win && win.webContents.send('log', '[AngKorClient] ' + t);
  /* 1) the client jar(s): MCLC trusts any existing file, so verify them ourselves */
  let want = null;
  const getWant = async () => {
    if (want) return want;
    let j; try { j = JSON.parse(fs.readFileSync(path.join(root, 'versions', mc, mc + '.json'), 'utf8')); } catch {}
    if (!j || !j.downloads) {
      const man = await getJson('https://launchermeta.mojang.com/mc/game/version_manifest_v2.json');
      const e = man.versions.find(v => v.id === mc); if (!e) throw new Error('Unknown Minecraft version ' + mc);
      j = await getJson(e.url);
    }
    return want = j.downloads.client;
  };
  for (const id of custom && custom !== mc ? [mc, custom] : [mc]) {
    const f = path.join(root, 'versions', id, id + '.jar');
    if (await zipOk(f)) continue;
    try {
      const c = await getWant();
      fs.mkdirSync(path.dirname(f), { recursive: true }); fs.rmSync(f, { force: true });
      log(`Downloading ${id}.jar...`); await download({ url: c.url, hashes: { sha1: c.sha1 } }, f);
    } catch (e) { throw new Error('Could not prepare the game files: ' + netMsg(e)); }
  }
  /* 2) libraries: delete damaged jars so they are downloaded again */
  const bad = []; const walk = d => { let es = []; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch {}
    return es.flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.jar$/i.test(e.name) ? [path.join(d, e.name)] : []); };
  const jars = walk(path.join(root, 'libraries'));
  for (let i = 0; i < jars.length; i += 32)
    await Promise.all(jars.slice(i, i + 32).map(async f => { if (!(await zipOk(f))) { fs.rmSync(f, { force: true }); bad.push(f); } }));
  if (bad.length) log(`Removed ${bad.length} damaged library file(s); they will be downloaded again.`);
}

/* stop the running game (kills the whole process tree on Windows) */
ipcMain.handle('stop', () => {
  if (!current) return false;
  const pid = current.pid;
  if (process.platform === 'win32') execFile('taskkill', ['/pid', String(pid), '/T', '/F'], { windowsHide: true }, () => {});
  else { try { current.kill('SIGTERM'); } catch {} }
  return true;
});

/* ================= Microsoft sign-in: remembered, refreshed silently ================= */
const MS = { client: '00000000402b5328', redirect: 'https://login.live.com/oauth20_desktop.srf', scope: 'service::user.auth.xboxlive.com::MBI_SSL' };
const sessFile = () => path.join(app.getPath('userData'), 'ms-session.json');
const readSess = () => { try { return JSON.parse(fs.readFileSync(sessFile(), 'utf8')); } catch { return {}; } };
const writeSess = o => { fs.mkdirSync(path.dirname(sessFile()), { recursive: true }); fs.writeFileSync(sessFile(), JSON.stringify(o)); };
const seal = async s => {
  if (!safeStorage) return 'p:' + s;
  const asyncAvailable = typeof safeStorage.isAsyncEncryptionAvailable === 'function'
    ? await safeStorage.isAsyncEncryptionAvailable()
    : false;
  if (!asyncAvailable) return 'p:' + s;
  const encrypted = await safeStorage.encryptStringAsync(s);
  return 'e:' + encrypted.toString('base64');
};
const unseal = async v => {
  if (!v.startsWith('e:')) return v.slice(2);
  if (!safeStorage) throw new Error('Secure storage is unavailable.');
  let encrypted = Buffer.from(v.slice(2), 'base64');
  let decrypted = await safeStorage.decryptStringAsync(encrypted);
  if (decrypted.shouldReEncrypt) decrypted = await safeStorage.decryptStringAsync(encrypted);
  return decrypted.result;
};
const cfKeyFile = () => path.join(app.getPath('userData'), 'curseforge-key.json');
async function readCfKey() {
  if (!fs.existsSync(cfKeyFile())) return '';
  const saved = JSON.parse(fs.readFileSync(cfKeyFile(), 'utf8'));
  return saved.key ? await unseal(saved.key) : '';
}
ipcMain.handle('cf-key-status', async () => {
  try { return { ok: true, configured: !!(await readCfKey()) }; }
  catch (e) { return { ok: false, error: 'Could not read the saved CurseForge API key: ' + e.message }; }
});
ipcMain.handle('cf-key-set', async (_, value) => {
  const key = String(value || '').trim();
  if (!key || key.length > 4096) return { ok: false, error: 'Enter a valid CurseForge API key.' };
  try {
    fs.mkdirSync(path.dirname(cfKeyFile()), { recursive: true });
    fs.writeFileSync(cfKeyFile(), JSON.stringify({ key: await seal(key) }));
    return { ok: true };
  } catch (e) { return { ok: false, error: 'Could not save the CurseForge API key: ' + e.message }; }
});
ipcMain.handle('cf-key-clear', () => {
  try { fs.rmSync(cfKeyFile(), { force: true }); return { ok: true }; }
  catch (e) { return { ok: false, error: 'Could not remove the CurseForge API key: ' + e.message }; }
});
const remember = async (name, rt) => { const o = readSess(); o[String(name).toLowerCase()] = await seal(rt); writeSess(o); };
const recall = async name => { try { const v = readSess()[String(name).toLowerCase()]; return v ? await unseal(v) : null; } catch { return null; } };
const forget = name => { const o = readSess(); delete o[String(name).toLowerCase()]; writeSess(o); };
const msExp = {};

async function postForm(url, data) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body: new URLSearchParams(data).toString(), signal: AbortSignal.timeout(20000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error_description || j.error || 'HTTP ' + r.status), { status: r.status, body: j });
  return j;
}
async function postJ(url, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.errorMessage || j.error || 'HTTP ' + r.status), { status: r.status, body: j });
  return j;
}
const XERR = { 2148916233: 'This Microsoft account has no Xbox profile. Sign in once at minecraft.net, then try again.', 2148916235: 'Xbox Live is not available in your country.',
  2148916236: 'This account needs adult verification on Xbox.', 2148916237: 'This account needs adult verification on Xbox.', 2148916238: 'This is a child account. Add it to a Microsoft Family first.' };
const accountErr = msg => Object.assign(new Error(msg), { account: true });
async function msChain(msAccess) {
  const XBL = 'https://user.auth.xboxlive.com/user/authenticate';
  const body = t => ({ Properties: { AuthMethod: 'RPS', SiteName: 'user.auth.xboxlive.com', RpsTicket: t }, RelyingParty: 'http://auth.xboxlive.com', TokenType: 'JWT' });
  let xbl; try { xbl = await postJ(XBL, body(msAccess)); } catch { xbl = await postJ(XBL, body('d=' + msAccess)); }
  let xsts;
  try { xsts = await postJ('https://xsts.auth.xboxlive.com/xsts/authorize', { Properties: { SandboxId: 'RETAIL', UserTokens: [xbl.Token] }, RelyingParty: 'rp://api.minecraftservices.com/', TokenType: 'JWT' }); }
  catch (e) { const c = e.body && e.body.XErr; if (c) throw accountErr(XERR[c] || 'Xbox sign-in failed (' + c + ').'); throw e; }
  const mc = await postJ('https://api.minecraftservices.com/authentication/login_with_xbox', { identityToken: `XBL3.0 x=${xsts.DisplayClaims.xui[0].uhs};${xsts.Token}` });
  let prof;
  try { prof = await getJson('https://api.minecraftservices.com/minecraft/profile', { Authorization: 'Bearer ' + mc.access_token }, 1); }
  catch { throw accountErr('This Microsoft account does not own Minecraft: Java Edition.'); }
  return { mc, prof };
}
function adopt(mc, prof, ttl) {
  msTokens[prof.name] = { access_token: mc.access_token, client_token: crypto.randomUUID(), uuid: prof.id, name: prof.name, user_properties: '{}', meta: { type: 'msa', demo: false } };
  msExp[prof.name] = Date.now() + (ttl || Math.max(600, (mc.expires_in || 86400) - 300) * 1000);
}
/* silent login from the saved refresh token: no window at all */
const authUrl = prompt => 'https://login.live.com/oauth20_authorize.srf?' + new URLSearchParams({ client_id: MS.client, response_type: 'code', redirect_uri: MS.redirect, scope: MS.scope, prompt });
/* invisible window: if the app already has a Microsoft session (cookies from an earlier sign-in) this returns a code with no UI at all */
function msHidden(ms = 12000) {
  return new Promise(resolve => {
    const w = new BrowserWindow({ show: false, width: 500, height: 600, icon: appIcon, webPreferences: { nodeIntegration: false, contextIsolation: true } });
    let done = false, timer;
    const finish = code => { if (done) return; done = true; clearTimeout(timer); try { w.destroy(); } catch {} resolve(code); };
    const check = (e, u) => { if (!String(u).startsWith(MS.redirect)) return; if (e && e.preventDefault) e.preventDefault(); finish(new URL(u).searchParams.get('code') || null); };
    w.webContents.on('will-redirect', check); w.webContents.on('will-navigate', check); w.webContents.on('did-navigate', (e, u) => check(null, u));
    w.webContents.on('did-fail-load', (e, c, d, u, main) => { if (main !== false) finish(null); });
    w.on('closed', () => finish(null)); timer = setTimeout(() => finish(null), ms);
    w.loadURL(authUrl('none'));
  });
}
const inflight = {};
async function doSilent(name) {
  const log = t => win && win.webContents.send('log', '[AngKorClient] Silent sign-in: ' + t);
  const rt = await recall(name);
  if (rt) {                                                   // 1) saved refresh token
    try {
      const t = await postForm('https://login.live.com/oauth20_token.srf', { client_id: MS.client, refresh_token: rt, grant_type: 'refresh_token', redirect_uri: MS.redirect, scope: MS.scope });
      const { mc, prof } = await msChain(t.access_token);
      adopt(mc, prof); if (t.refresh_token) await remember(prof.name, t.refresh_token);
      return true;
    } catch (e) {
      log('refresh token failed (' + e.message + ')');
      if (e.status === 400 && /invalid_grant|expired|revoked/i.test(String(e.message) + JSON.stringify(e.body || {}))) forget(name);
    }
  } else log('no saved login for ' + name);
  try {                                                       // 2) cookies of an earlier sign-in inside this app
    const code = await msHidden();
    if (!code) { log('no saved Microsoft session in the app'); return false; }
    const t = await postForm('https://login.live.com/oauth20_token.srf', { client_id: MS.client, code, grant_type: 'authorization_code', redirect_uri: MS.redirect, scope: MS.scope });
    const { mc, prof } = await msChain(t.access_token);
    if (prof.name.toLowerCase() !== String(name).toLowerCase()) { log('the saved session belongs to another account (' + prof.name + ')'); return false; }
    adopt(mc, prof); if (t.refresh_token) await remember(prof.name, t.refresh_token);
    return true;
  } catch (e) { log('session check failed (' + e.message + ')'); return false; }
}
function silentLogin(name) { return inflight[name] || (inflight[name] = doSilent(name).finally(() => { delete inflight[name]; })); }
async function tokenFor(name) {
  const findName = () => Object.keys(msTokens).find(key => key.toLowerCase() === String(name).toLowerCase());
  let key = findName();
  if (!key || (msExp[key] || 0) < Date.now() + 120000) {
    await silentLogin(name);
    key = findName();
  }
  return key ? msTokens[key] : undefined;
}
function msPopup() {
  return new Promise((resolve, reject) => {
    const url = authUrl('select_account');
    const w = new BrowserWindow({ width: 520, height: 680, parent: win, modal: true, title: 'Sign in to Minecraft', autoHideMenuBar: true, icon: appIcon,
      webPreferences: { nodeIntegration: false, contextIsolation: true } });
    let done = false;
    const finish = (err, code) => { if (done) return; done = true; try { w.destroy(); } catch {} err ? reject(err) : resolve(code); };
    const check = (e, u) => {
      if (!String(u).startsWith(MS.redirect)) return;
      if (e && e.preventDefault) e.preventDefault();
      const q = new URL(u).searchParams;
      q.get('code') ? finish(null, q.get('code')) : finish(Object.assign(new Error(q.get('error_description') || 'Sign-in failed'), { cancelled: q.get('error') === 'access_denied' }));
    };
    w.webContents.on('will-redirect', check); w.webContents.on('will-navigate', check); w.webContents.on('did-navigate', (e, u) => check(null, u));
    w.on('closed', () => finish(Object.assign(new Error('Sign-in was cancelled.'), { cancelled: true })));
    w.setMenu && w.setMenu(null); w.loadURL(url);
  });
}
async function loginViaMsmc() {            // old flow, only used if the direct flow fails for a technical reason
  const mc = await (await new Auth('select_account').launch('electron')).getMinecraft();
  msTokens[mc.profile.name] = mc.mclc(); msExp[mc.profile.name] = Date.now() + 12 * 3600e3;
  return { ok: true, name: mc.profile.name };
}
ipcMain.handle('login-ms', async () => {
  try {
    const code = await msPopup();
    const t = await postForm('https://login.live.com/oauth20_token.srf', { client_id: MS.client, code, grant_type: 'authorization_code', redirect_uri: MS.redirect, scope: MS.scope });
    const { mc, prof } = await msChain(t.access_token);
    adopt(mc, prof); if (t.refresh_token) await remember(prof.name, t.refresh_token);
    return { ok: true, name: prof.name };
  } catch (e) {
    if (e.cancelled || e.account) return { ok: false, error: e.message };
    try { return await loginViaMsmc(); } catch (e2) { return { ok: false, error: String((e2 && e2.message) || e.message) }; }
  }
});
ipcMain.handle('ms-silent', (_, name) => silentLogin(name));
ipcMain.handle('ms-forget', (_, name) => { try { forget(name); } catch {} delete msTokens[name]; delete msExp[name]; return true; });

/* ================= local skin overrides for modded Minecraft profiles ================= */
async function installLocalSkin(o, gameDir) {
  const log = t => win && win.webContents.send('log', '[AngKorClient] ' + t);
  const root = path.join(gameDir, 'CustomSkinLoader'), dir = path.join(root, 'LocalSkin'), marker = path.join(root, '.angkor');
  const extraList = path.join(root, 'ExtraList'), priorityProfile = path.join(extraList, '00_AngKorClient.json');
  const file = sub => path.join(dir, sub, o.name + '.png'), b64 = s => Buffer.from(String(s).replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, ''), 'base64');
  try {
    if (o.skin && o.skin.data) {
      fs.mkdirSync(path.join(dir, 'skins'), { recursive: true }); fs.writeFileSync(file('skins'), b64(o.skin.data));
      if (o.skin.cape) { fs.mkdirSync(path.join(dir, 'capes'), { recursive: true }); fs.writeFileSync(file('capes'), b64(o.skin.cape)); } else fs.rmSync(file('capes'), { force: true });
      fs.writeFileSync(marker, o.name);
      fs.mkdirSync(extraList, { recursive: true });
      fs.writeFileSync(priorityProfile, JSON.stringify({
        name: 'AngKorClientLocalSkin', type: 'Legacy',
        skin: 'LocalSkin/skins/{USERNAME}.png', cape: 'LocalSkin/capes/{USERNAME}.png', model: 'auto'
      }));
    } else {
      if (fs.existsSync(marker)) { fs.rmSync(file('skins'), { force: true }); fs.rmSync(file('capes'), { force: true }); }
      fs.rmSync(priorityProfile, { force: true });
    }
  } catch (e) { log('Could not save your skin: ' + e.message); return; }
  if (!o.skin || !o.skin.data) return;
  if (!o.loader || o.loader === 'vanilla') { log('Your skin shows in the launcher only. Use a Fabric/Forge/NeoForge/Quilt profile to see it in game.'); return; }
  const mods = path.join(gameDir, 'mods');
  const modFiles = fs.existsSync(mods) ? fs.readdirSync(mods) : [];
  const has = modFiles.some(x => /^customskinloader.*\.jar$/i.test(x));
  const disabled = modFiles.find(x => /^customskinloader.*\.jar\.disabled$/i.test(x));
  if (has) return;
  if (disabled) {
    try {
      fs.renameSync(path.join(mods, disabled), path.join(mods, disabled.slice(0, -'.disabled'.length)));
      log('Enabled CustomSkinLoader for this profile.');
      return;
    } catch (e) {
      log('Could not enable CustomSkinLoader: ' + e.message);
      return;
    }
  }
  try { log('Installing the skin mod (CustomSkinLoader)...'); await mrInstall('customskinloader', 'mod', o.loader, o.version, mods, new Set(), 0); }
  catch (e) { log('Could not install the skin mod (' + e.message + '). Your skin will only show in the launcher.'); }
}

function readCfg() {
  const out = {};
  for (const f of [path.join(__dirname, 'config.json'), path.join(app.getPath('userData'), 'config.json')]) { try { Object.assign(out, JSON.parse(fs.readFileSync(f, 'utf8'))); } catch {} }
  return out;
}

/* ================= offline skins through authlib-injector + the local skin server ================= */
let skinSrv = null;
async function ensureInjector(root) {
  const dir = path.join(root, 'authlib'); fs.mkdirSync(dir, { recursive: true });
  let have = null;
  for (const e of fs.readdirSync(dir).filter(f => /^authlib-injector-.*\.jar$/.test(f)).map(f => ({ f, t: fs.statSync(path.join(dir, f)).mtimeMs })).sort((a, b) => b.t - a.t))
    if (await zipOk(path.join(dir, e.f))) { have = path.join(dir, e.f); break; }
  const stamp = path.join(dir, '.checked');
  if (have && fs.existsSync(stamp) && Date.now() - fs.statSync(stamp).mtimeMs < 14 * 864e5) return have;     // look for a newer build every 2 weeks
  for (const src of ['https://authlib-injector.yushi.moe/artifact/latest.json', 'https://bmclapi2.bangbang93.com/mirrors/authlib-injector/artifact/latest.json']) {
    try {
      const j = await getJson(src, UA, 1); if (!j.download_url) continue;
      const f = path.join(dir, `authlib-injector-${j.version || j.build_number}.jar`);
      if (!(await zipOk(f))) { win && win.webContents.send('log', '[AngKorClient] Downloading the skin helper (authlib-injector)...'); await download({ url: j.download_url, hashes: { sha256: j.checksums && j.checksums.sha256 } }, f); }
      fs.writeFileSync(stamp, String(Date.now())); return f;
    } catch {}
  }
  return have;                                             // offline: keep using the copy we already have
}
async function setupSkinInjector(o) {
  if (readCfg().offlineSkinServer === false) return null;
  const jar = await ensureInjector(o.root); if (!jar) return null;
  if (!skinSrv) skinSrv = new SkinServer(app.getPath('userData'), t => win && win.webContents.send('log', '[skin server] ' + t));
  const root = await skinSrv.start(), strip = s => String(s).replace(/^data:image\/\w+;base64,/, '');
  const uuid = skinSrv.register({ name: o.name, skin: strip(o.skin.data), model: o.skin.model, cape: o.skin.cape ? strip(o.skin.cape) : null });
  const meta = Buffer.from(JSON.stringify(skinSrv.metadata())).toString('base64');
  win && win.webContents.send('log', '[AngKorClient] Skin server ready for ' + o.name + '.');
  return { uuid, args: [`-javaagent:${jar}=${root}`, '-Dauthlibinjector.noShowServerName=true', `-Dauthlibinjector.yggdrasil.prefetched=${meta}`] };
}

