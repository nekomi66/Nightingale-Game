/* =========================================================
   《夜莺》桌面版 · Electron 主进程
   ---------------------------------------------------------
   游戏本体是纯静态站点。这里不用 file://，而是注册一个特权协议 app://：
     · fetch() 读取钢琴采样 / 音频时不会被 file:// 的跨源限制拦下；
     · localStorage（存档、设置、引导进度）挂在固定源 app://nightingale 上，
       升级 / 换安装目录都不会丢档。
   不联网、不开 Node 集成，渲染进程与浏览器里完全一致。
   ========================================================= */
const { app, BrowserWindow, protocol, net, shell, Menu } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const SCHEME = 'app';
const HOST = 'nightingale';
const ROOT = path.join(__dirname, 'app');

protocol.registerSchemesAsPrivileged([{
  scheme: SCHEME,
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true }
}]);

/* 单实例：重复双击只把已有窗口拉到前面，避免两个窗口同时写存档 */
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 360,
    minHeight: 560,
    backgroundColor: '#0b1119',
    title: '夜莺 · Nightingale',
    icon: path.join(ROOT, 'icons', 'icon-512.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: true
    }
  });
  Menu.setApplicationMenu(null);

  win.once('ready-to-show', () => win.show());

  /* 外链（GitHub、文档等）交给系统浏览器，不在游戏窗口里跳走 */
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(`${SCHEME}://${HOST}/`)) {
      e.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });

  /* F11 全屏、F12 开发者工具（排查问题用） */
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (input.key === 'F12') { win.webContents.toggleDevTools(); e.preventDefault(); }
  });

  win.loadURL(`${SCHEME}://${HOST}/index.html`);
}

app.on('second-instance', () => {
  if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
});

app.whenReady().then(() => {
  protocol.handle(SCHEME, (request) => {
    const url = new URL(request.url);
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/' || rel === '') rel = '/index.html';
    const target = path.normalize(path.join(ROOT, rel));
    /* 只放行 app/ 目录内的文件，拒绝 ../ 越界 */
    if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
      return new Response('Forbidden', { status: 403 });
    }
    return net.fetch(pathToFileURL(target).toString());
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
