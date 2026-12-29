const { contextBridge, ipcRenderer: r } = require('electron');
const inv = n => (...a) => r.invoke(n, ...a);
contextBridge.exposeInMainWorld('api', {
  page: inv('page'), versions: inv('versions'), loginMS: inv('login-ms'), play: inv('play'),
  defRoot: inv('def-root'), paths: inv('paths'), open: inv('open'), chooseDir: inv('choose-dir'),
  autostart: inv('autostart'), discordPresence: inv('discord-presence'), checkUpdates: inv('check-updates'), updateState: inv('update-state'), installUpdate: inv('install-update'),
  copy: inv('copy'), javaTest: inv('java-test'), clear: inv('clear'), cfKeyStatus: inv('cf-key-status'), cfKeySet: inv('cf-key-set'), cfKeyClear: inv('cf-key-clear'),
  screenshotsList: inv('screenshots-list'), screenshotRename: inv('screenshot-rename'), screenshotDelete: inv('screenshot-delete'),
  screenshotCopy: inv('screenshot-copy'), screenshotsOpenFolder: inv('screenshots-open-folder'),
  fetchSkin: inv('fetch-skin'), mrTags: inv('mr-tags'), mrSearch: inv('mr-search'), mrInstall: inv('mr-install'),
  cfSearch: inv('cf-search'), cfInstall: inv('cf-install'),
  openUrl: inv('open-url'), capes: inv('capes'), accountSkin: inv('account-skin'), setCape: inv('set-cape'),
  loaderInfo: inv('loader-info'), instScan: inv('inst-scan'), instInfo: inv('inst-info'), instToggle: inv('inst-toggle'), instUpdate: inv('inst-update'),
  instanceDuplicate: inv('instance-duplicate'), instanceDelete: inv('instance-delete'), repairInstance: inv('repair-instance'),
  instUpload: inv('inst-upload'), instServers: inv('inst-servers'), listEntries: inv('list-entries'), readTail: inv('read-tail'), mpVersions: inv('mp-versions'), mpInstall: inv('mp-install'),
  stop: inv('stop'), silentMS: inv('ms-silent'), forgetMS: inv('ms-forget'), onRepair: cb => r.on('repair', (_, f) => cb(f)),
  appReady: () => r.send('app-ready'),
  onUpdateStatus: cb => r.on('update-status', (_, status) => cb(status)),
  onDownloadEvent: cb => r.on('download-event', (_, event) => cb(event)),
  onMpProgress: cb => r.on('mp-progress', (_, p) => cb(p)),
  listDir: inv('list-dir'), removeFile: inv('remove-file'),
  win: a => r.send('win', a),
  openLiveOutput: inv('open-live-output'),
  updateLiveOutput: data => r.send('live-output-update', data),
  onLiveOutputData: cb => r.on('live-output-data', (_, data) => cb(data)),
  onLog: cb => r.on('log', (_, m) => cb(m)),
  onProgress: cb => r.on('progress', (_, p) => cb(p)),
  onClosed: cb => r.on('closed', () => cb())
});
