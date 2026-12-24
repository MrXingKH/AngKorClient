AngKorClient
============
1. Install Node.js LTS + Java 17/21
2. npm.cmd install
3. npm.cmd start        (test)
4. npm.cmd run build    -> dist\AngKorClient Setup 1.0.2.exe

Auto-updates
------------
Launcher source is maintained on the launcher branch; main contains the
AngKorClient website. Releases are published to
https://github.com/MrXingKH/AngKorClient/releases. GitHub Actions builds and
publishes a Windows release when a matching version tag is pushed.

To publish an update:
1. Increase the version in package.json.
2. Push the changes to the launcher branch.
3. Create and push a matching tag, for example:
     git tag v1.0.3
     git push origin v1.0.3
4. Wait for the "Publish Windows release" workflow to finish in GitHub Actions.

The workflow publishes the installer and update metadata needed by
electron-updater. Installed builds check for updates at startup, every four
hours while open, and from Settings. New versions download automatically;
restart the launcher to install them. You do not need to download the installer
again. For local builds, run npm run build; the installer is written to dist.

