// Городская Песочница — настольная версия (Electron)
const { app, BrowserWindow, shell, Menu, net, protocol, ipcMain, dialog, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
// режим разработчика: отладочный канал и DevTools. В сборке для партнёров выключен; включается переменной GP_DEBUG=1 или файлом debug/ENABLE рядом с программой
const DEV = !app.isPackaged || process.env.GP_DEBUG === '1' || fs.existsSync(path.join(__dirname, 'debug', 'ENABLE'));

// База рисованных машин (вид сверху/сбоку/спереди/сзади × лето/осень/зима).
// Если картинок нет в установке, они один раз докачиваются при первом запуске.
// Переносная установка: все картинки лежат в папке программы (app/vehicles) — её можно заархивировать целиком
// и отдать партнёрам. Профиль пользователя (%APPDATA%) — только запасной вариант, если папка программы защищена от записи;
// картинки, скачанные туда прежними версиями, один раз копируются в папку программы.
const APP_VEH = path.join(__dirname, 'app', 'vehicles');
const USER_VEH = path.join(app.getPath('userData'), 'vehicles');
const canWrite = (d) => { try { fs.mkdirSync(d, { recursive: true }); const t = path.join(d, '.write-test'); fs.writeFileSync(t, '1'); fs.unlinkSync(t); return true; } catch (e) { return false; } };
const VEH_DIR = canWrite(APP_VEH) ? APP_VEH : USER_VEH;
const VEH_ZIP = 'https://d2ol7oe51mr4n9.cloudfront.net/user_37yJ6NK6wFDF5EH2JMroRUoC3eS/aa4e03cb-f5fd-43b2-962a-f154d133b1f0.zip';
const VEH_PROBE0 = path.join(VEH_DIR, 'camry70_summer_top.webp'), VEH_PROBE1 = path.join(VEH_DIR, 'Toyota', 'Camry XV70', 'camry70_summer_top.webp');
const hasVehicles = () => fs.existsSync(VEH_PROBE0) || fs.existsSync(VEH_PROBE1);
// картинки из профиля пользователя (их туда качали версии 0.3.2) — копируются в папку программы, недостающие и обновлённые;
// в профиле ничего не удаляется. Возвращает число скопированных файлов
async function importUserVehicles() {
  if (VEH_DIR !== APP_VEH || !fs.existsSync(USER_VEH)) return 0; let n = 0;
  const walk = async (rel) => { let list = []; try { list = await fs.promises.readdir(path.join(USER_VEH, rel), { withFileTypes: true }); } catch (e) { return; }
    for (const d of list) { const r = path.join(rel, d.name), a = path.join(USER_VEH, r), b = path.join(APP_VEH, r);
      if (d.isDirectory()) { await walk(r); continue; } if (!d.isFile() || (!rel && (d.name === 'manifest.js' || d.name === 'packs.json'))) continue;
      try { const sa = await fs.promises.stat(a); let sb = null; try { sb = await fs.promises.stat(b); } catch (e) { }
        if (sb && sb.size === sa.size && sb.mtimeMs >= sa.mtimeMs - 2000) continue; await fs.promises.mkdir(path.dirname(b), { recursive: true }); await fs.promises.copyFile(a, b); try { await fs.promises.utimes(b, sa.atime, sa.mtime); } catch (e) { } n++; } catch (e) { } } };
  await walk(''); return n;
}

// раскладка картинок по папкам: vehicles/<автопром>/<модель>/<ключ>_<сезон>_<вид>.webp, HD — с суффиксом _hd
function vehDirs() {
  try { const t = fs.readFileSync(path.join(APP_VEH, 'manifest.js'), 'utf8'); const j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); const o = {}; Object.keys(j.cars).forEach((k) => { if (j.cars[k].dir) o[k] = j.cars[k].dir; }); return o; } catch (e) { return {}; }
}
function organize() {
  const dirs = vehDirs(), keys = Object.keys(dirs).sort((a, b) => b.length - a.length); let n = 0;
  const keyOf = (f) => keys.find((k) => f.startsWith(k + '_') && /^_(summer|autumn|winter)_/.test(f.slice(k.length)));
  [['', ''], ['hd', '_hd']].forEach(([sub, suf]) => {
    const src = path.join(VEH_DIR, sub); let list = []; try { list = fs.readdirSync(src); } catch (e) { return; }
    list.filter((f) => f.endsWith('.webp')).forEach((f) => { const k = keyOf(f); if (!k) return;
      const dd = path.join(VEH_DIR, ...dirs[k].split('/').filter(Boolean)); try { fs.mkdirSync(dd, { recursive: true }); fs.renameSync(path.join(src, f), path.join(dd, f.replace(/\.webp$/, suf + '.webp'))); n++; } catch (e) { } });
    if (sub) { try { fs.readdirSync(src).filter((f) => f.startsWith('.pack-')).forEach((f) => fs.renameSync(path.join(src, f), path.join(VEH_DIR, f))); if (!fs.readdirSync(src).some((f) => f.endsWith('.webp'))) fs.rmSync(src, { recursive: true, force: true }); } catch (e) { } }
  });
  return n;
}

async function ensureVehicles() {
  if (hasVehicles()) return 'есть';
  const tmp = path.join(app.getPath('temp'), 'gp-vehicles-v2.zip');
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15 * 60000);
  try {
    const r = await net.fetch(VEH_ZIP, { signal: ctl.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    fs.writeFileSync(tmp, Buffer.from(await r.arrayBuffer()));
    fs.mkdirSync(VEH_DIR, { recursive: true });
    await new Promise((res, rej) => execFile('tar', ['-xf', tmp, '-C', VEH_DIR], (e) => (e ? rej(e) : res())));
    try { fs.unlinkSync(tmp); } catch (e) { }
    organize(); return hasVehicles() ? 'скачано' : 'не распаковалось';
  } catch (e) { return 'нет: ' + e.message; } finally { clearTimeout(t); }
}

// ---------- пакеты ресурсов: vehicles/packs.json — [{ id, url, dir, probe }] ----------
// докачиваются в фоне при запуске и когда packs.json меняется; по готовности страница предлагает «обновить»
const PACKS = path.join(APP_VEH, 'packs.json'); let packBusy = false, packWin = null;
async function ensurePacks() {
  if (packBusy) return; packBusy = true;
  try {
    let list = []; try { list = JSON.parse(fs.readFileSync(PACKS, 'utf8')); } catch (e) { return; }
    for (const pk of list) {
      if (!pk || !pk.url || !pk.dir || !/^[\w-]+$/.test(pk.dir)) continue;
      const dir = path.join(VEH_DIR, pk.dir), mark = path.join(VEH_DIR, '.pack-' + (pk.id || 'v1'));
      if (fs.existsSync(mark)) continue;
      const tmp = path.join(app.getPath('temp'), 'gp-pack-' + pk.dir + '.zip');
      try {
        const r = await net.fetch(pk.url); if (!r.ok) throw new Error('HTTP ' + r.status);
        fs.writeFileSync(tmp, Buffer.from(await r.arrayBuffer())); fs.mkdirSync(dir, { recursive: true });
        await new Promise((res, rej) => execFile('tar', ['-xf', tmp, '-C', dir], (e) => (e ? rej(e) : res())));
        fs.writeFileSync(mark, new Date().toISOString()); try { fs.unlinkSync(tmp); } catch (e) { } organize();
        if (packWin && !packWin.isDestroyed()) packWin.webContents.send('gp:changed', { pack: pk.dir, index: mtime(INDEX), main: Math.max(mtime(MAIN), mtime(PRELOAD)), start: START });
      } catch (e) { console.error('pack', pk.dir, e.message); }
    }
  } finally { packBusy = false; }
}
fs.watchFile(PACKS, { interval: 2000 }, (c, p) => { if (c.mtimeMs !== p.mtimeMs) ensurePacks(); });

// ---------- архив для партнёров: вся папка программы (с машинками) одним zip в «Загрузки» ----------
// Без отладочной папки debug (у партнёров режим разработчика выключен) и без деинсталлятора. Упаковывает встроенный в Windows tar.
const ROOT = path.resolve(__dirname, '..', '..'); let zipBusy = false;
function partnerReadme(ver) { const d = new Date(), dd = String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
  return ['ГОРОДСКАЯ ПЕСОЧНИЦА ' + ver, 'Редактор профилей улиц и симуляция трафика (Алматы)', 'Сборка от ' + dd + ' · Windows 10/11, 64 бит', '',
    'КАК ЗАПУСТИТЬ', '  1. Распакуйте архив в любое место (например, на рабочий стол или в D:\\Программы).', '  2. Запустите GorodskayaPesochnitsa\\GorodskayaPesochnitsa.exe. Установка не нужна.',
    '  3. Windows SmartScreen может предупредить, что издатель неизвестен (программа не подписана).', '     Нажмите «Подробнее» → «Выполнить в любом случае».', '',
    'ЧТО ВНУТРИ', '  Всё уже в архиве: программа, примеры и вся графика транспорта, людей и деревьев', '  (папка resources\\app\\app\\vehicles). Ничего докачивать не нужно.',
    '  Из интернета грузится только подложка карты (спутник, схема).', '',
    'С ЧЕГО НАЧАТЬ', '  При запуске открывается приветствие с примерами. Свой проект: «Новый» → инструмент D (полоса)', '  или U (улица по профилю). Сохранение: Ctrl+S. Открыть: Ctrl+O. Отмена: Ctrl+Z. Справка: F1.', '',
    'ТРЕБОВАНИЯ', '  Windows 10 или 11 (x64), 8 ГБ ОЗУ (рекомендуется 16), видеокарта с поддержкой WebGL 2, около 1 ГБ на диске.', ''].join('\r\n'); }
async function buildPartnerZip() {
  if (zipBusy) return { ok: false, err: 'архив уже собирается' }; zipBusy = true; const t0 = Date.now();
  try { const ver = app.getVersion(), name = 'GorodskayaPesochnitsa-' + ver + '-partners.zip', out = path.join(app.getPath('downloads'), name), tmp = path.join(app.getPath('temp'), 'gp-partner-' + ver);
    fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); fs.writeFileSync(path.join(tmp, 'README_RU.txt'), '\ufeff' + partnerReadme(ver), 'utf8'); try { fs.unlinkSync(out); } catch (e) { }
    const top = path.basename(ROOT), args = ['-a', '-c', '-f', out, '--exclude', top + '/resources/app/debug', '--exclude', top + '/resources/app/debug/*', '--exclude', top + '/Uninstall.exe', '--exclude', '*.write-test', '-C', path.dirname(ROOT), top, '-C', tmp, 'README_RU.txt'];
    await new Promise((res, rej) => execFile('tar', args, { maxBuffer: 1 << 24, windowsHide: true }, (e, so, se) => (e ? rej(new Error(String(se || e.message).slice(0, 400))) : res())));
    const st = fs.statSync(out); fs.rmSync(tmp, { recursive: true, force: true }); return { ok: true, file: out, mb: Math.round(st.size / 1048576), sec: Math.round((Date.now() - t0) / 1000) };
  } catch (e) { return { ok: false, err: e.message }; } finally { zipBusy = false; } }
ipcMain.handle('gp:partnerzip', async () => { const r = await buildPartnerZip(); if (r.ok) shell.showItemInFolder(r.file); return r; });

function splash(msg) {
  const w = new BrowserWindow({ width: 460, height: 150, frame: false, resizable: false, backgroundColor: '#1d2229', show: true });
  w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent('<body style="margin:0;display:flex;align-items:center;justify-content:center;height:100vh;font:15px Segoe UI,Arial;color:#e8edf2;background:#1d2229"><div style="text-align:center"><b>Городская Песочница</b><br><br>' + (msg || 'Первый запуск: загружаю базу машин (5 МБ)…') + '</div></body>'));
  return w;
}

let allowQuit = false;
app.on('before-quit', () => { allowQuit = true; });
ipcMain.on('gp:quit', () => { allowQuit = true; app.quit(); });
// сохранить проект в файл (окно выбора файла Windows)
ipcMain.handle('gp:savefile', async (e, name, text) => { try { const w = BrowserWindow.fromWebContents(e.sender); const r = await dialog.showSaveDialog(w, { title: 'Сохранить проект', defaultPath: path.join(app.getPath('documents'), String(name || 'проект') + '.json'), filters: [{ name: 'Проект Городской Песочницы', extensions: ['json'] }] });
  if (r.canceled || !r.filePath) return null; fs.writeFileSync(r.filePath, String(text), 'utf8'); return r.filePath; } catch (err) { return null; } });
// примеры: app/examples/*.json (+ examples/index.json с подписями)
const EX_DIR = path.join(__dirname, 'app', 'examples');
// очередь экспорта: папка выбирается один раз, файлы пишутся туда без диалогов
// Галерея транспорта: правки огней машин — в файл программы vehicles/lamps-user.json (его читает программа и автор)
ipcMain.handle('gp:vehfix-save', (e, txt) => { try { if (typeof txt !== 'string' || txt.length > 2e6) throw new Error('bad'); JSON.parse(txt); fs.mkdirSync(VEH_DIR, { recursive: true }); const f = path.join(VEH_DIR, 'lamps-user.json'); fs.writeFileSync(f, txt, 'utf8'); return f; } catch (err) { return null; } });
ipcMain.handle('gp:pickdir', async (e) => { try { const w = BrowserWindow.fromWebContents(e.sender); const r = await dialog.showOpenDialog(w, { title: 'Папка для экспорта', defaultPath: app.getPath('pictures'), properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? null : r.filePaths[0]; } catch (err) { return null; } });
ipcMain.handle('gp:writeout', (e, dir, name, b64) => { try { if (typeof dir !== 'string' || !path.isAbsolute(dir) || typeof name !== 'string' || /[\\/:*?"<>|]/.test(name) || name.startsWith('.')) throw new Error('bad name'); fs.mkdirSync(dir, { recursive: true }); const f = path.join(dir, name); fs.writeFileSync(f, Buffer.from(b64, 'base64')); return f; } catch (err) { return null; } });
ipcMain.on('gp:opendir', (e, dir) => { if (typeof dir === 'string' && path.isAbsolute(dir)) shell.openPath(dir); });
ipcMain.handle('gp:examples', () => { try { return JSON.parse(fs.readFileSync(path.join(EX_DIR, 'index.json'), 'utf8')); } catch (e) { return []; } });
ipcMain.handle('gp:example', (e, f) => { try { if (!/^[\w.-]+\.json$/.test(f)) return null; return fs.readFileSync(path.join(EX_DIR, f), 'utf8'); } catch (err) { return null; } });
// запись видео: сохранить готовый файл (webm / mp4) через окно выбора
ipcMain.handle('gp:savevideo', async (e, name, b64, ext) => { try { const w = BrowserWindow.fromWebContents(e.sender); const r = await dialog.showSaveDialog(w, { title: 'Сохранить видео', defaultPath: path.join(app.getPath('videos'), String(name || 'trafik') + '.' + (ext || 'webm')), filters: [{ name: 'Видео', extensions: [ext || 'webm'] }] });
  if (r.canceled || !r.filePath) return null; fs.writeFileSync(r.filePath, Buffer.from(b64, 'base64')); return r.filePath; } catch (err) { return null; } });
function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 1000, minWidth: 1000, minHeight: 650, show: false,
    title: 'Городская Песочница', backgroundColor: '#1d2229', autoHideMenuBar: true,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, spellcheck: false, preload: path.join(__dirname, 'preload.js') },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  // внешние ссылки — в обычном браузере
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) { shell.openExternal(url); return { action: 'deny' }; } return { action: 'allow' }; });
  // отладка: F5 / Ctrl+R — перечитать страницу, Ctrl+Shift+R — перезапустить программу, F12 — инструменты разработчика
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F5' || (i.control && !i.shift && i.key.toLowerCase() === 'r')) { e.preventDefault(); win.webContents.reloadIgnoringCache(); }
    else if (i.control && i.shift && i.key.toLowerCase() === 'r') { e.preventDefault(); allowQuit = true; app.relaunch(); app.quit(); }
    else if (i.key === 'F12') { e.preventDefault(); win.webContents.toggleDevTools(); }
  });
  watchUpdates(win); packWin = win; ensurePacks(); if (DEV) dbgAttach(win); /* отладочный канал debug/cmd.json — только в режиме разработчика */
  // выход: страница показывает окно «сохранить / выйти без сохранения / поддержать автора» с отсчётом; если страница не ответила за 2 с — закрываем
  win.on('close', (e) => { if (allowQuit) return; e.preventDefault(); let acked = false; ipcMain.once('gp:close-ack', () => { acked = true; }); win.webContents.send('gp:close-req');
    setTimeout(() => { if (!acked && !allowQuit) { allowQuit = true; app.quit(); } }, 2000); });
  win.webContents.on('will-navigate', (e, url) => { if (/^https?:/i.test(url)) { e.preventDefault(); shell.openExternal(url); } });
  return win;
}

// gpv://veh/<файл> — картинки машин для Студии профилей (fetch → data:URL, чтобы машины попадали в экспорт)
protocol.registerSchemesAsPrivileged([{ scheme: 'gpv', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);
function serveVehicles() {
  protocol.handle('gpv', (req) => {
    try {
      // gpv://veh/<автопром>/<модель>/<файл> — только внутри папки vehicles
      const rel = decodeURIComponent(new URL(req.url).pathname).split('/').filter(Boolean), name = rel[rel.length - 1] || '';
      if (rel.some((q) => q === '..')) return new Response('not found', { status: 404, headers: { 'access-control-allow-origin': '*' } });
      let f = path.resolve(VEH_DIR, ...rel); if (!fs.existsSync(f)) f = path.resolve(APP_VEH, ...rel); if (!fs.existsSync(f)) f = path.resolve(USER_VEH, ...rel); /* пока идёт перенос — из профиля */
      const okDir = [VEH_DIR, APP_VEH, USER_VEH].some((d) => f.startsWith(path.resolve(d) + path.sep));
      if (!okDir || !fs.existsSync(f)) return new Response('not found', { status: 404, headers: { 'access-control-allow-origin': '*' } });
      const type = name.endsWith('.webp') ? 'image/webp' : name.endsWith('.js') ? 'text/javascript' : name.endsWith('.json') ? 'application/json' : 'application/octet-stream';
      return new Response(fs.readFileSync(f), { headers: { 'content-type': type, 'access-control-allow-origin': '*' } });
    } catch (e) { return new Response('error', { status: 500 }); }
  });
}

// ---------- отладочное обновление: следим за файлами программы ----------
const INDEX = path.join(__dirname, 'app', 'index.html'), MAIN = path.join(__dirname, 'main.js'), PRELOAD = path.join(__dirname, 'preload.js');
const mtime = (f) => { try { return fs.statSync(f).mtimeMs; } catch (e) { return 0; } };
const START = { index: mtime(INDEX), main: Math.max(mtime(MAIN), mtime(PRELOAD)) };
function watchUpdates(win) {
  let t = 0;
  const fire = () => { clearTimeout(t); t = setTimeout(() => { if (win.isDestroyed()) return;
    win.webContents.send('gp:changed', { index: mtime(INDEX), main: Math.max(mtime(MAIN), mtime(PRELOAD)), start: START }); }, 700); };
  [INDEX, MAIN, PRELOAD, path.join(APP_VEH, 'manifest.js')].forEach((f) => fs.watchFile(f, { interval: 1500 }, (c, p) => { if (c.mtimeMs !== p.mtimeMs) fire(); }));
}
ipcMain.handle('gp:info', () => ({ version: app.getVersion(), electron: process.versions.electron, index: mtime(INDEX), main: Math.max(mtime(MAIN), mtime(PRELOAD)), start: START, dir: __dirname,
  veh: (() => { try { return fs.readdirSync(VEH_DIR).filter((f) => f.endsWith('.webp')).length; } catch (e) { return 0; } })() }));
ipcMain.on('gp:reload', (e) => e.sender.reloadIgnoringCache());
ipcMain.on('gp:relaunch', () => { allowQuit = true; app.relaunch(); app.quit(); });
ipcMain.on('gp:devtools', (e) => e.sender.toggleDevTools());
ipcMain.on('gp:folder', () => shell.openPath(__dirname));
// ---------- мост к локальному InvokeAI (галерея фонов): запросы без ограничений браузера, только к 127.0.0.1:9090 ----------
ipcMain.handle('gp:invoke', async (e, p, kind) => { try { if (typeof p !== 'string' || !p.startsWith('/api/')) throw new Error('bad path'); const r = await net.fetch('http://127.0.0.1:9090' + p); if (!r.ok) return { ok: false, status: r.status };
  if (kind === 'json') return { ok: true, json: await r.json() }; const b = Buffer.from(await r.arrayBuffer()); return { ok: true, type: r.headers.get('content-type') || 'image/png', b64: b.toString('base64') }; } catch (err) { return { ok: false, err: String((err && err.message) || err) }; } });
// фоны, сохранённые в программу: app/bg/<файл> + index.json
const BG_DIR = path.join(__dirname, 'app', 'bg');
ipcMain.handle('gp:bgsave', (e, name, b64) => { try { if (!/^[\w.-]+$/.test(name)) throw new Error('bad name'); fs.mkdirSync(BG_DIR, { recursive: true }); fs.writeFileSync(path.join(BG_DIR, name), Buffer.from(b64, 'base64')); return true; } catch (err) { return false; } });
ipcMain.handle('gp:bgread', (e, name) => { try { if (!/^[\w.-]+$/.test(name)) return null; return fs.readFileSync(path.join(BG_DIR, name)).toString('base64'); } catch (err) { return null; } });

// ---------- отладочный канал: debug/cmd.json → действия, debug/out-<id>.json и shot-<id>.png — результат ----------
// действия: reload, relaunch, shot (снимок окна), js (выполнить код на странице, результат — в out), wait (мс)
const DBG = path.join(__dirname, 'debug'), DBG_CMD = path.join(DBG, 'cmd.json'); let dbgWin = null, dbgLast = '', dbgLog = [];
async function dbgRun() {
  let c; try { c = JSON.parse(fs.readFileSync(DBG_CMD, 'utf8')); } catch (e) { return; }
  if (!c || !c.id || c.id === dbgLast || !dbgWin || dbgWin.isDestroyed()) return; dbgLast = c.id;
  const out = { id: c.id, at: new Date().toISOString(), results: [] }, wc = dbgWin.webContents, put = () => { try { fs.writeFileSync(path.join(DBG, 'out-' + c.id + '.json'), JSON.stringify(Object.assign(out, { console: dbgLog.slice(-80) }), null, 1)); } catch (e) { } };
  for (const a of c.actions || []) {
    try {
      if (a.do === 'wait') await new Promise((r) => setTimeout(r, Math.min(60000, a.ms || 1000)));
      else if (a.do === 'reload') { wc.reloadIgnoringCache(); await new Promise((r) => wc.once('did-finish-load', r)); await new Promise((r) => setTimeout(r, a.ms || 3000)); out.results.push('reloaded'); }
      else if (a.do === 'relaunch') { out.results.push('relaunching'); put(); allowQuit = true; app.relaunch(); app.quit(); return; }
      else if (a.do === 'shot') { const img = await wc.capturePage(); const f = path.join(DBG, 'shot-' + c.id + (a.name ? '-' + a.name : '') + '.png'); fs.writeFileSync(f, a.scale ? img.resize({ width: Math.round(img.getSize().width * a.scale) }).toPNG() : img.toPNG()); out.results.push(path.basename(f)); }
      else if (a.do === 'partnerzip') { out.results.push(await buildPartnerZip()); }
      else if (a.do === 'js') { out.results.push(await wc.executeJavaScript(String(a.code), true)); }
      else if (a.do === 'profile') { // профиль процессора страницы: топ функций по собственному и полному времени
        const dbg = wc.debugger; try { dbg.attach('1.3'); } catch (e) { }
        await dbg.sendCommand('Profiler.enable'); await dbg.sendCommand('Profiler.setSamplingInterval', { interval: 200 }); await dbg.sendCommand('Profiler.start');
        await new Promise((r) => setTimeout(r, Math.min(30000, a.ms || 5000))); const { profile } = await dbg.sendCommand('Profiler.stop'); try { dbg.detach(); } catch (e) { }
        const byId = new Map(); profile.nodes.forEach((n) => byId.set(n.id, n)); const dt = (profile.endTime - profile.startTime) / 1000 / Math.max(1, profile.samples.length), self = new Map(), tot = new Map();
        const key = (n) => (n.callFrame.functionName || '(anon)') + ' @' + (n.callFrame.url || '').split('/').pop() + ':' + (n.callFrame.lineNumber + 1);
        const parent = new Map(); profile.nodes.forEach((n) => (n.children || []).forEach((c) => parent.set(c, n.id)));
        const cnt = new Map(); profile.samples.forEach((id) => cnt.set(id, (cnt.get(id) || 0) + 1));
        cnt.forEach((c, id) => { const n = byId.get(id); self.set(key(n), (self.get(key(n)) || 0) + c * dt); const seen = new Set(); let x = id; while (x !== undefined) { const k = key(byId.get(x)); if (!seen.has(k)) { seen.add(k); tot.set(k, (tot.get(k) || 0) + c * dt); } x = parent.get(x); } });
        const top = (m) => Array.from(m.entries()).sort((p, q) => q[1] - p[1]).slice(0, a.n || 40).map(([k, v]) => [k, Math.round(v)]);
        out.results.push({ ms: Math.round((profile.endTime - profile.startTime) / 1000), self: top(self), total: top(tot) }); }
      else if (a.do === 'size') { if (dbgWin.isMaximized()) dbgWin.unmaximize(); dbgWin.setSize(a.w || 1600, a.h || 1000); out.results.push('size'); }
    } catch (e) { out.results.push('ERR ' + e.message); }
    put();
  }
  put();
}
function dbgAttach(win) {
  dbgWin = win;
  win.webContents.on('console-message', (e, level, message, line, src) => { dbgLog.push([level, String(message).slice(0, 400), (src || '').split('/').pop() + ':' + line]); if (dbgLog.length > 300) dbgLog.shift(); });
  try { fs.mkdirSync(DBG, { recursive: true }); } catch (e) { }
  fs.watchFile(DBG_CMD, { interval: 1000 }, (cur, prev) => { if (cur.mtimeMs !== prev.mtimeMs) dbgRun(); });
  try { const c = JSON.parse(fs.readFileSync(DBG_CMD, 'utf8')); dbgLast = c.id || ''; } catch (e) { }
}

// одна копия программы: вторая копия не получит доступ к сохранённым данным (localStorage), поэтому просто показываем первую
if (!app.requestSingleInstanceLock()) { app.quit(); } else app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });

Menu.setApplicationMenu(null);
app.whenReady().then(async () => {
  /* планы osmanov.kz (генплан, ПДП Алматы): сервер не отдаёт CORS-заголовок — добавляем его, чтобы тайлы и каталог читались картой */
  try { session.defaultSession.webRequest.onHeadersReceived({ urls: ['https://osmanov.kz/*'] }, (d, cb) => { const h = d.responseHeaders || {}; Object.keys(h).forEach((k) => { if (/^access-control-allow-origin$/i.test(k)) delete h[k]; }); h['Access-Control-Allow-Origin'] = ['*']; cb({ responseHeaders: h }); }); } catch (e) { }
  serveVehicles();
  let sp = null;
  /* картинки из профиля пользователя → папка программы: если своих картинок ещё нет — ждём копирования, иначе докопируем в фоне */
  const imp = importUserVehicles().catch(() => 0);
  if (!hasVehicles() && fs.existsSync(USER_VEH)) { sp = splash('Переношу базу машин в папку программы…'); await imp; }
  try { organize(); } catch (e) { }
  if (!hasVehicles() && !sp) sp = splash();
  // базовый набор машин: ждём не дольше 20 с, дальше окно открывается, а загрузка продолжается в фоне
  const dl = ensureVehicles(); await Promise.race([dl, new Promise((r) => setTimeout(r, 20000))]);
  const win = createWindow();
  if (sp) win.once('ready-to-show', () => sp.destroy());
  imp.then((n) => { if (n > 0 && !win.isDestroyed()) win.webContents.send('gp:changed', { pack: 'import', index: mtime(INDEX), main: Math.max(mtime(MAIN), mtime(PRELOAD)), start: START }); });
  dl.then((r) => { if (r === 'скачано' && !win.isDestroyed()) win.webContents.send('gp:changed', { pack: 'base', index: mtime(INDEX), main: Math.max(mtime(MAIN), mtime(PRELOAD)), start: START }); });
});
app.on('window-all-closed', () => app.quit());
