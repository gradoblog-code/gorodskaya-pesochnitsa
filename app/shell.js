/* Городская Песочница — оболочка программы:
   приветствие с примерами, окно выхода с отсчётом, справка по инструментам,
   группы инструментов слева, единый экспорт «кадра» (изображение, PDF, DXF, GeoJSON, видео). */
(function () {
  'use strict';
  const VERSION = '0.3.2';
  const $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const core = () => window.gpCore || {};
  const toast = (m) => { try { core().toast(m); } catch (e) { } };
  const LS = { get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };

  /* ---------- стили ---------- */
  const css = `
.gps-ov{position:fixed;inset:0;z-index:9000;background:rgba(6,9,14,.62);display:flex;align-items:center;justify-content:center;padding:24px;backdrop-filter:blur(3px)}
.gps-box{position:relative;background:#11171f;border:1px solid rgba(255,255,255,.09);border-radius:16px;box-shadow:0 30px 80px rgba(0,0,0,.55);color:#dbe2ec;font:14px/1.45 Inter,Segoe UI,Roboto,Arial,sans-serif;max-height:calc(100vh - 48px);display:flex;flex-direction:column;overflow:hidden}
.gps-box h2{margin:0;font:700 20px/1.25 Inter,Segoe UI,sans-serif;color:#f2f5f9}.gps-box h3{margin:18px 0 8px;font:700 13px/1.2 Inter,sans-serif;color:#8d99aa;text-transform:uppercase;letter-spacing:.06em}
.gps-x{position:absolute;top:12px;right:12px;width:32px;height:32px;border:0;border-radius:8px;background:rgba(255,255,255,.06);color:#c9d2de;font-size:16px;cursor:pointer;z-index:2}.gps-x:hover{background:rgba(255,255,255,.14)}
.gps-btn{border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#e4eaf2;border-radius:10px;padding:9px 14px;font:600 13px/1 Inter,sans-serif;cursor:pointer;white-space:nowrap}
.gps-btn:hover{background:rgba(255,255,255,.12)}.gps-btn.pri{background:#2fd3a0;border-color:#2fd3a0;color:#06241b}.gps-btn.pri:hover{filter:brightness(1.08)}
.gps-btn.love{border-color:#f0505a;background:rgba(240,80,90,.12);color:#ff8f96}.gps-btn.love:hover{background:#f0505a;color:#fff}
.gps-btn.ghost{background:transparent}
/* приветствие */
.gps-wel{width:min(1120px,96vw);position:relative}
.gps-hero{position:relative;height:250px;flex-shrink:0;background:#0d1218;overflow:hidden}
.gps-hero img,.gps-hero svg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.gps-hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(17,23,31,0) 35%,rgba(17,23,31,.96))}
.gps-hero .t{position:absolute;left:28px;bottom:20px;z-index:1}.gps-hero .t b{display:block;font:800 30px/1.1 Inter,Segoe UI,sans-serif;color:#fff;letter-spacing:-.01em}
.gps-hero .t span{color:#aab6c6;font-size:14px}.gps-hero .ver{display:inline-block;margin-left:10px;padding:3px 8px;border-radius:20px;background:rgba(47,211,160,.16);color:#5ee0b5;font:700 12px/1 Inter,sans-serif;vertical-align:middle}
.gps-wb{padding:6px 28px 22px;overflow:auto}
.gps-cols{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:22px;align-items:start}
.gps-rec{display:flex;flex-direction:column;gap:6px}.gps-ri{display:grid;grid-template-columns:96px 1fr auto;gap:12px;align-items:center;text-align:left;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03);border-radius:12px;padding:6px 10px 6px 6px;cursor:pointer;color:inherit;font:inherit}
.gps-ri:hover{border-color:#2fd3a0;background:rgba(47,211,160,.07)}.gps-ri .th{width:96px;height:60px;border-radius:8px;background:#1a2028 center/cover no-repeat;border:1px solid rgba(255,255,255,.08)}.gps-ri b{display:block;color:#f2f5f9;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gps-ri small{color:#8d99aa;font-size:12px}
.gps-ri .del{border:0;background:transparent;color:#6c7889;font-size:14px;cursor:pointer;padding:6px;border-radius:6px}.gps-ri .del:hover{color:#ff8f96;background:rgba(255,255,255,.06)}
.gps-empty{color:#7d8899;font-size:13px;padding:10px 2px}
.gps-feat{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.gps-fc{border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;transition:border-color .15s,transform .15s}.gps-fc:hover{border-color:#2fd3a0;transform:translateY(-2px)}
.gps-fc .im{height:150px;background:#1a2028 center/cover no-repeat;border-bottom:1px solid rgba(255,255,255,.06)}
.gps-fc .tx{padding:10px 12px 12px;display:flex;flex-direction:column;gap:6px;flex:1}.gps-fc b{color:#f2f5f9;font-size:14px}.gps-fc span{color:#9aa6b6;font-size:12.5px;line-height:1.4;flex:1}.gps-fc .gps-btn{align-self:flex-start;padding:7px 12px;font-size:12.5px}
.gps-aside{display:flex;flex-direction:column;gap:14px;position:sticky;top:0}
.gps-love{border-radius:16px;padding:16px;background:linear-gradient(160deg,rgba(240,80,90,.22),rgba(240,80,90,.06));border:1.5px solid rgba(240,80,90,.55);box-shadow:0 10px 30px rgba(240,80,90,.15)}
.gps-love h4{margin:0 0 6px;font:800 17px/1.2 Inter,sans-serif;color:#fff}.gps-love p{margin:0 0 10px;color:#d6dbe2;font-size:13px}.gps-love .qr{background:#fff;border-radius:12px;padding:8px;width:170px;margin:0 auto 12px}.gps-love .qr svg{width:100%;height:auto;display:block}
.gps-love a{display:block;text-align:center;text-decoration:none;padding:11px 14px;border-radius:11px;background:#f14635;color:#fff;font:800 14px/1 Inter,sans-serif}.gps-love a:hover{background:#d93a2b}.gps-love .who{margin-top:10px;color:#ffb3b8;font-size:12px;text-align:center}
.gps-spon{border-radius:16px;padding:14px;border:1.5px dashed rgba(255,210,31,.5);background:rgba(255,210,31,.05)}.gps-spon h4{margin:0 0 4px;font:800 13px/1.2 Inter,sans-serif;color:#ffd21f;text-transform:uppercase;letter-spacing:.06em}
.gps-spon .slot{margin-top:8px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);height:64px;display:flex;align-items:center;justify-content:center;color:#8d99aa;font-size:12.5px;text-align:center;padding:0 10px}
.gps-spon p{margin:8px 0 0;color:#b8c2cf;font-size:12.5px}
@media (max-width:860px){.gps-cols{grid-template-columns:1fr}}
.gps-acts{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 4px}
.gps-tabs{display:flex;gap:4px;margin:18px 0 10px;background:rgba(255,255,255,.04);border-radius:10px;padding:3px;width:max-content}
.gps-tabs button{border:0;background:transparent;color:#9aa6b6;font:600 13px/1 Inter,sans-serif;padding:8px 14px;border-radius:8px;cursor:pointer}.gps-tabs button.on{background:#2fd3a0;color:#06241b}
.gps-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
.gps-card{text-align:left;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03);border-radius:12px;padding:12px 14px;cursor:pointer;color:inherit;font:inherit;display:flex;flex-direction:column;gap:6px;min-height:92px}
.gps-card:hover{border-color:#2fd3a0;background:rgba(47,211,160,.07)}.gps-card b{font:700 14px/1.3 Inter,sans-serif;color:#f0f4f8}.gps-card small{color:#8c98a8;font-size:12.5px;line-height:1.4}
.gps-card .bar{display:flex;height:10px;border-radius:3px;overflow:hidden;margin-top:auto}.gps-card .bar i{display:block;height:100%}
.gps-foot{display:flex;align-items:center;gap:14px;justify-content:space-between;padding:12px 28px;border-top:1px solid rgba(255,255,255,.06);color:#8592a3;font-size:12.5px;flex-shrink:0}
.gps-foot label{display:flex;gap:8px;align-items:center;cursor:pointer}
/* выход */
.gps-exit{width:520px;position:relative;padding:24px}
.gps-exit p{margin:8px 0 0;color:#a9b4c3}.gps-exit .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.gps-cd{display:flex;align-items:center;gap:12px;margin-top:18px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.04);color:#a9b4c3;font-size:13px}
.gps-cd .ring{position:relative;width:40px;height:40px;flex-shrink:0}.gps-cd .ring svg{position:absolute;inset:0;transform:rotate(-90deg)}.gps-cd .ring b{position:absolute;inset:0;display:grid;place-items:center;font:800 17px/1 Inter,sans-serif;color:#fff}
.gps-sup{display:grid;grid-template-columns:150px 1fr;gap:18px;align-items:center;margin-top:14px}.gps-sup .qr{background:#fff;border-radius:10px;padding:8px}.gps-sup .qr svg{width:100%;height:auto;display:block}
/* справка */
.gps-help{width:min(1180px,96vw);height:min(860px,92vh);position:relative}
.gps-hl{display:grid;grid-template-columns:270px 1fr;min-height:0;flex:1}
.gps-hnav{border-right:1px solid rgba(255,255,255,.06);overflow:auto;padding:14px 10px}
.gps-hnav .g{font:700 11px/1.2 Inter,sans-serif;color:#7d8899;text-transform:uppercase;letter-spacing:.06em;margin:14px 8px 6px}
.gps-hnav button{display:flex;gap:8px;align-items:center;width:100%;text-align:left;border:0;background:transparent;color:#c3ccd8;padding:7px 8px;border-radius:8px;cursor:pointer;font:13px/1.25 Inter,sans-serif}
.gps-hnav button:hover{background:rgba(255,255,255,.05)}.gps-hnav button.on{background:rgba(47,211,160,.12);color:#5ee0b5}
.gps-hnav kbd,.gps-hc kbd{display:inline-block;min-width:18px;padding:2px 5px;border-radius:5px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);font:600 11px/1.2 Consolas,monospace;color:#e9eef5;text-align:center}
.gps-hnav .ico{width:20px;height:20px;flex-shrink:0;opacity:.85}.gps-hnav .ico svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.gps-hc{overflow:auto;padding:22px 30px 40px}.gps-hc h2{display:flex;gap:10px;align-items:center}.gps-hc p{color:#b8c2cf;max-width:780px}
.gps-hc ol,.gps-hc ul{color:#c9d2dd;max-width:780px;padding-left:22px}.gps-hc li{margin:5px 0}
.gps-hc .tip{border-left:3px solid #2fd3a0;background:rgba(47,211,160,.06);padding:8px 12px;border-radius:0 8px 8px 0;color:#bfe9da;max-width:760px;margin:12px 0}
.gps-hc .warn{border-left:3px solid #ffb454;background:rgba(255,180,84,.06);padding:8px 12px;border-radius:0 8px 8px 0;color:#f3d6ad;max-width:760px;margin:12px 0}
.gps-hsearch{margin:0 4px 6px;width:calc(100% - 8px);box-sizing:border-box;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:8px;color:#e4eaf2;padding:8px 10px;font:13px Inter,sans-serif}
.gps-hh{display:flex;align-items:center;gap:14px;padding:16px 60px 14px 22px;border-bottom:1px solid rgba(255,255,255,.06);flex-shrink:0}
/* группы инструментов */
#dock{width:auto}
#dock .tool{width:38px;height:38px}
#dock .gps-grp{display:grid;grid-template-columns:38px 38px;gap:3px 4px;justify-items:center;position:relative;padding:3px 0 5px 5px;margin:0}
#dock .gps-grp+.gps-grp{border-top:1px solid rgba(255,255,255,.08);padding-top:4px}
#dock .gps-gl{grid-column:1/-1;justify-self:start;font:700 9px/1.1 Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#8592a3;user-select:none;white-space:normal;max-width:84px;pointer-events:none;margin:1px 0 1px 2px}
#dock .gps-grp::before{content:"";position:absolute;left:0;top:5px;bottom:7px;width:2px;border-radius:2px;background:var(--gc,#2fd3a0);opacity:.6}
#dock>.sep{display:none}
#ctx{left:calc(14px + var(--dockw, 58px) + 8px)!important}
/* рамка кадра */
#gps-frame{position:absolute;z-index:6;pointer-events:none;display:none;box-shadow:0 0 0 9999px rgba(0,0,0,.38);border:1.5px solid #2fd3a0}
#gps-frame .sf{position:absolute;border:1px dashed rgba(255,255,255,.55)}#gps-frame .sf.t{border-color:rgba(255,209,102,.7)}
#gps-frame .soc{position:absolute;left:0;right:0;background:repeating-linear-gradient(45deg,rgba(240,80,90,.18) 0 6px,rgba(240,80,90,.06) 6px 12px)}
#gps-frame .lbl{position:absolute;left:6px;top:-22px;font:700 11px/1 Inter,sans-serif;color:#06241b;background:#2fd3a0;padding:4px 6px;border-radius:5px;white-space:nowrap}
#gps-frame .rec{position:absolute;right:6px;top:-22px;font:700 11px/1 Inter,sans-serif;color:#fff;background:#e5484d;padding:4px 7px;border-radius:5px;display:none}
#gps-frame.recording .rec{display:block}#gps-frame.recording{border-color:#e5484d}
.gps-xp .seg{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0 8px}.gps-xp .seg button{border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#c6cfdb;border-radius:8px;padding:6px 9px;font:600 12px/1 Inter,sans-serif;cursor:pointer}
.gps-xp .seg button.on{border-color:#2fd3a0;background:rgba(47,211,160,.14);color:#5ee0b5}
.gps-vw .vw{display:flex;gap:8px;padding:7px;border:1px solid rgba(255,255,255,.08);border-radius:10px;margin-top:6px;background:rgba(255,255,255,.025)}
.gps-vw .vw img{width:96px;height:64px;object-fit:cover;border-radius:7px;background:#0c2038;cursor:pointer;flex:none}
.gps-vw .vb{flex:1;min-width:0}
.gps-vw .vn{width:100%;background:transparent;border:0;border-bottom:1px dashed rgba(255,255,255,.15);color:#e9eef4;font:600 13px Inter,sans-serif;padding:1px 0}
.gps-vw .vm{font-size:10.5px;color:#8d99aa;margin:3px 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gps-vw .vo{display:flex;flex-wrap:wrap;gap:3px}
.gps-vw .vo button,.gps-vw .va button{border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#aeb9c7;border-radius:6px;padding:2px 6px;font:600 10.5px Inter,sans-serif;cursor:pointer}
.gps-vw .vo button.on{border-color:#2fd3a0;background:rgba(47,211,160,.14);color:#5ee0b5}
.gps-vw .va{display:flex;flex-wrap:wrap;gap:3px;margin-top:5px}
.gps-vw .va button:hover,.gps-vw .vo button:hover{color:#fff;border-color:rgba(255,255,255,.3)}
.gps-q .qj{display:flex;align-items:center;gap:7px;padding:5px 6px;border-radius:7px;font-size:12.5px;color:#cfd7e1}
.gps-q .qj.run{background:rgba(47,211,160,.1)}.gps-q .qj.ok{color:#7f8a99}.gps-q .qj.err{color:#ef7b6f}
.gps-q .qs{width:14px;text-align:center;color:#2fd3a0}.gps-q .qn{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gps-q .qo i{font-style:normal;font-size:10px;margin-left:3px;padding:1px 4px;border-radius:4px;background:rgba(255,255,255,.06);color:#9aa6b6}.gps-q .qo i.d{background:rgba(47,211,160,.2);color:#5ee0b5}
.gps-q .qj button{border:0;background:none;color:#8d99aa;cursor:pointer}
.gps-xp .lab{font:600 12px/1.2 Inter,sans-serif;color:#8d99aa;margin-top:6px}
.gps-xp .outs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
.gps-xp .outs button{text-align:left;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#e3e9f1;border-radius:9px;padding:8px 10px;cursor:pointer;font:inherit}
.gps-xp .outs button:hover{border-color:#2fd3a0}.gps-xp .outs button b{display:block;font:700 12.5px/1.2 Inter,sans-serif}.gps-xp .outs button small{display:block;color:#8a96a6;font-size:11.5px;margin-top:2px}
.gps-xp .outs button.rec{grid-column:1/-1;border-color:#e5484d;background:rgba(229,72,77,.1)}.gps-xp .outs button.rec.on{background:#e5484d;color:#fff}
`;
  const st = document.createElement('style'); st.textContent = css + `
/* компактное окно: левая колонка по высоте правой (поддержка + спонсоры), без полос прокрутки */
.gps-wel .gps-hero{height:150px}.gps-wel .gps-hero .t b{font-size:26px}
.gps-wel .gps-wb{overflow:hidden;padding:4px 24px 16px}
.gps-wel .gps-cols{align-items:stretch;gap:20px}
.gps-left{position:relative;min-height:0}.gps-li{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden}
.gps-wel .gps-acts{margin:10px 0 2px}.gps-wel h3{margin:12px 0 6px}
.gps-wel .gps-rec{flex:0 0 auto;max-height:142px;overflow:hidden}.gps-wel .gps-ri{padding:4px 8px 4px 4px}.gps-wel .gps-ri .th{width:80px;height:46px}
.gps-wel .gps-tabs{margin:12px 0 8px;flex:0 0 auto}
.gps-wel .gps-feat{flex:1 1 0;min-height:0;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:1fr 1fr;gap:10px}
.gps-wel .gps-fc{min-height:0}.gps-wel .gps-fc .im{flex:1 1 0;min-height:40px;height:auto}.gps-wel .gps-fc .tx{flex:0 0 auto;padding:7px 10px 9px;gap:4px}
.gps-wel .gps-fc b{font-size:13px}.gps-wel .gps-fc span{font-size:11.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;flex:0 0 auto}.gps-wel .gps-fc .gps-btn{padding:5px 10px;font-size:12px}
.gps-wel .gps-grid{flex:1 1 0;min-height:0;overflow:auto;scrollbar-width:none}.gps-wel .gps-grid::-webkit-scrollbar{display:none}
.gps-wel .gps-love{padding:14px}.gps-wel .gps-love .qr{width:128px;margin-bottom:10px}.gps-wel .gps-love p{font-size:12.5px}
.gps-wel .gps-spon{padding:12px}.gps-wel .gps-spon .slot{height:52px}
.gps-wel .gps-foot{padding:10px 24px}
`; document.head.appendChild(st);

  function overlay(html, cls, opts) {
    opts = opts || {}; const ov = document.createElement('div'); ov.className = 'gps-ov'; ov.innerHTML = '<div class="gps-box ' + (cls || '') + '">' + (opts.noX ? '' : '<button class="gps-x" title="Закрыть (Esc)">✕</button>') + html + '</div>';
    document.body.appendChild(ov); const close = () => { ov.remove(); document.removeEventListener('keydown', onK, true); if (opts.onClose) opts.onClose(); };
    const onK = (e) => { if (e.key === 'Escape' && !opts.noEsc) { e.stopPropagation(); close(); } }; document.addEventListener('keydown', onK, true);
    ov.addEventListener('mousedown', (e) => { if (e.target === ov && !opts.noBackdrop) close(); });
    const x = ov.querySelector('.gps-x'); if (x) x.onclick = close; ov.close = close; return ov;
  }

  /* ---------- поддержать автора ---------- */
  function support() {
    const K = window.gpKaspi || { url: 'https://pay.kaspi.kz/pay/7h3vy9af', qr: '' };
    overlay('<div style="padding:24px;width:560px"><h2>Поддержать автора</h2><div class="gps-sup"><div class="qr">' + K.qr + '</div><div><p style="margin:0;color:#b8c2cf">«Городская Песочница» делается в свободное время. Если программа помогает в работе — поддержите проект.</p>'
      + '<p style="color:#8592a3;font-size:13px">Для граждан Республики Казахстан — через Kaspi.kz: отсканируйте QR-код камерой телефона или откройте ссылку.</p><a class="gps-btn love" href="' + K.url + '" target="_blank" rel="noopener" style="display:inline-block;text-decoration:none">❤ Открыть Kaspi Pay</a></div></div></div>', '');
  }
  window.gpSupportAuthor = support;

  /* ---------- иллюстрация по умолчанию (если нет картинки приветствия) ---------- */
  const HERO_SVG = (() => { let g = ''; const rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
    // вид сверху: проспект с ЛРТ, тротуары, деревья, переход
    g += '<rect width="1200" height="300" fill="#2c3a2e"/>';
    g += '<rect y="60" width="1200" height="180" fill="#3a3f47"/>'; // проезжая
    g += '<rect y="40" width="1200" height="22" fill="#cfc6b3"/><rect y="238" width="1200" height="22" fill="#cfc6b3"/>';
    g += '<rect y="62" width="1200" height="12" fill="#2f9d63"/><rect y="226" width="1200" height="12" fill="#2f9d63"/>';
    g += '<rect y="132" width="1200" height="36" fill="#6f9a52"/><rect y="138" width="1200" height="3" fill="#8b5cf6"/><rect y="159" width="1200" height="3" fill="#8b5cf6"/>';
    for (let x = 0; x < 1200; x += 46) { g += '<rect x="' + x + '" y="99" width="22" height="2" fill="#e8e8e8" opacity=".8"/><rect x="' + x + '" y="199" width="22" height="2" fill="#e8e8e8" opacity=".8"/>'; }
    for (let k = 0; k < 9; k++) g += '<rect x="' + (560 + k * 12) + '" y="62" width="7" height="176" fill="#f4f6f8" opacity=".9"/>';
    for (let i = 0; i < 26; i++) { const x = i * 48 + rnd(i) * 10; [26, 274].forEach((y, j) => { const r = 15 + rnd(i * 3 + j) * 6; g += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#3f7a35"/><circle cx="' + (x - 4) + '" cy="' + (y - 4) + '" r="' + r * 0.6 + '" fill="#55923f"/>'; }); }
    const car = (x, y, c, d) => '<rect x="' + x + '" y="' + y + '" width="30" height="13" rx="3" fill="' + c + '"/><rect x="' + (x + (d > 0 ? 18 : 4)) + '" y="' + (y + 2) + '" width="8" height="9" rx="2" fill="#1d2430" opacity=".6"/>';
    const cols = ['#e9ecef', '#b8c2cf', '#c0392b', '#2f6fb3', '#1d2430', '#d4a017', '#7a8a99'];
    for (let i = 0; i < 18; i++) { const x = rnd(i + 40) * 1150, ln = i % 4; if (Math.abs(x - 600) < 70) continue; g += car(x, [78, 110, 176, 208][ln], cols[i % cols.length], ln < 2 ? -1 : 1); }
    g += '<rect x="260" y="140" width="120" height="20" rx="4" fill="#e74c3c"/><rect x="384" y="140" width="120" height="20" rx="4" fill="#e74c3c"/>';
    for (let i = 0; i < 40; i++) { const x = rnd(i + 90) * 1200, y = rnd(i + 190) > 0.5 ? 46 + rnd(i) * 10 : 244 + rnd(i) * 10; g += '<circle cx="' + x + '" cy="' + y + '" r="3" fill="' + ['#f2c94c', '#e76f51', '#2a9d8f', '#e9ecef', '#264653'][i % 5] + '"/>'; }
    return '<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' + g + '</svg>'; })();

  /* ---------- приветствие ---------- */
  const EL_COL = { car: '#5a606b', turn: '#6b707a', twltl: '#6b707a', parking: '#7d8592', parking90: '#7d8592', parking45: '#7d8592', loading: '#7d8592', bus: '#c0392b', trolley: '#c0392b', brt: '#e74c3c', tram: '#8b5cf6', lrt: '#8b5cf6', metro: '#8b5cf6', bike1: '#2f9d63', bike2: '#2f9d63', scooter: '#3fbf6e', sidewalk: '#d9d4c7', techwalk: '#c3beb2', plaza: '#e3dccb', shared: '#d0c7b5', green: '#6f9a52', median: '#6f9a52', furniture: '#b9ad95', raingarden: '#4f8a5a', buffer: '#9aa0a8', kerb: '#8a8f97', busstop: '#d9cfb8' };
  /* витрина возможностей: снимок, что умеет, кнопка — сразу попробовать */
  const FEAT = [
    ['sim', 'Живая симуляция трафика', 'Машины, автобусы, трамваи, пешеходы и велосипедисты по ПДД: светофоры и кнопки, перестроения, парковка, аварии, сирены спецслужб.', 'Запустить трафик'],
    ['ana', 'Статистика и уровень обслуживания', 'Сколько машин проехало, задержки и очереди по подходам, LOS от A до F, ожидание пешеходов, тепловые карты и сравнение вариантов.', 'Открыть анализ'],
    ['trip', 'Поездка А → Б', 'Красная машина проезжает от точки до точки: путь заранее, где стояла и сколько секунд, перепробеги и где не хватает соединения.', 'Попробовать'],
    ['studio', 'Студия профилей', 'Поперечный разрез с людьми, деревьями и транспортом: ширины, ярусы, пропускная способность в людях в час, экспорт.', 'Открыть студию'],
    ['note', 'Замечания и облака ревизии', 'Облако, как в AutoCAD, или выноска: важность, авторы, обсуждение. Замечания хранятся в файле — их увидит каждый, кто его откроет.', 'Оставить замечание'],
    ['help', 'Справка по каждому инструменту', 'Что делает каждый инструмент, горячие клавиши и короткие рецепты: улица, перекрёсток, переход, мультипрофиль, экспорт.', 'Открыть справку']];
  async function welcome(force) {
    if (!force && LS.get('gp-welcome-show', true) === false) return;
    if ($('.gps-wel')) return;
    let ex = []; try { ex = window.gpApp ? await gpApp.examples() : await fetch('examples/index.json').then((r) => r.json()); } catch (e) { ex = []; }
    let ver = VERSION; try { if (window.gpApp) { const i = await gpApp.info(); if (i && i.version) ver = i.version; } } catch (e) { }
    const hasProj = (() => { try { return (core().count && core().count()) > 0; } catch (e) { return false; } })();
    const card = (q) => { let bar = '';
      if (q.kind === 'profile' && q.P) { const els = (q.P.layers.find((L) => L.kind === 'ground') || q.P.layers[0]).els, W = els.reduce((a, e) => a + e.width, 0); bar = '<span class="bar">' + els.map((e) => '<i style="width:' + (e.width / W * 100).toFixed(2) + '%;background:' + (EL_COL[e.type] || '#888') + '"></i>').join('') + '</span>'; q.sub = q.sub || (Math.round(W * 10) / 10 + ' м · ' + els.length + ' элементов'); }
      return '<button class="gps-card" data-ex="' + esc(q.file) + '"><b>' + esc(q.name) + '</b><small>' + esc(q.sub || q.desc || '') + '</small>' + bar + '</button>'; };
    const prof = ex.filter((q) => q.kind === 'profile'), strt = ex.filter((q) => q.kind === 'street');
    // профили — подгружаем, чтобы нарисовать полоски состава
    await Promise.all(prof.map(async (q) => { try { const t = window.gpApp ? await gpApp.example(q.file) : await fetch('examples/' + q.file).then((r) => r.text()); q.P = JSON.parse(t); } catch (e) { } }));
    const hero = '<img src="welcome.jpg" onerror="this.remove()" alt="">', K = window.gpKaspi || { url: 'https://pay.kaspi.kz/pay/7h3vy9af', qr: '' };
    let rec = []; try { if (window.gpRecent) rec = await gpRecent.list(); } catch (e) { rec = []; }
    const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'только что'; if (m < 60) return m + ' мин назад'; const h = Math.round(m / 60); if (h < 24) return h + ' ч назад'; const d = new Date(t); return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }); };
    const ov = overlay('<div class="gps-hero">' + HERO_SVG + hero + '<div class="t"><b>Городская Песочница<span class="ver">v' + esc(ver) + '</span></b><span>Профили улиц, узлы и симуляция трафика · Алматы</span></div></div>'
      + '<div class="gps-wb"><div class="gps-cols"><div class="gps-left"><div class="gps-li">'
      + '<div class="gps-acts">' + (hasProj ? '<button class="gps-btn pri" data-w="cont">Продолжить работу</button>' : '') + '<button class="gps-btn' + (hasProj ? '' : ' pri') + '" data-w="new">Новый проект</button><button class="gps-btn" data-w="open">Открыть файл…</button><button class="gps-btn" data-w="studio">Студия профилей</button><button class="gps-btn" data-w="help">Справка</button></div>'
      + '<h3>Недавние проекты</h3><div class="gps-rec">' + (rec.length ? rec.map((r) => '<div class="gps-ri" data-rec="' + esc(r.id) + '" title="Открыть «' + esc(r.name) + '»"><span class="th"' + (r.thumb ? ' style="background-image:url(' + r.thumb + ')"' : '') + '></span><span style="min-width:0"><b>' + esc(r.name) + '</b><small>' + ago(r.at) + ' · ' + (r.n || 0) + ' сегм., ' + (r.nl || 0) + ' связей · ' + (r.kb || 0) + ' КБ</small></span><button class="del" data-recdel="' + esc(r.id) + '" title="Убрать из списка">✕</button></div>').join('') : '<div class="gps-empty">Здесь появятся проекты, которые вы открывали и сохраняли, — со снимком карты на момент открытия.</div>') + '</div>'
      + '<div class="gps-tabs"><button class="on" data-t="feat">Возможности программы</button><button data-t="street">Примеры проектов · ' + strt.length + '</button><button data-t="profile">Профили улиц · ' + prof.length + '</button></div>'
      + '<div class="gps-feat" data-p="feat">' + FEAT.map((f) => '<div class="gps-fc"><div class="im" style="background-image:url(features/' + f[0] + '.jpg)"></div><div class="tx"><b>' + f[1] + '</b><span>' + f[2] + '</span><button class="gps-btn" data-fa="' + f[0] + '">' + f[3] + ' →</button></div></div>').join('') + '</div>'
      + '<div class="gps-grid" data-p="street" style="display:none">' + strt.map(card).join('') + '</div><div class="gps-grid" data-p="profile" style="display:none">' + prof.map(card).join('') + '</div></div></div>'
      + '<aside class="gps-aside"><div class="gps-love"><h4>❤ Поддержите автора</h4><p>«Городская Песочница» делается в свободное время. Если программа помогает в работе — поддержите проект: это ускоряет выход обновлений.</p>' + (K.qr ? '<div class="qr">' + K.qr + '</div>' : '') + '<a href="' + esc(K.url) + '" target="_blank" rel="noopener">Поддержать через Kaspi</a><div class="who">Для граждан РК — QR камерой телефона или по кнопке</div></div>'
      + '<div class="gps-spon"><h4>Спонсоры проекта</h4><div class="slot">Здесь может быть ваш логотип</div><p>Хотите поддержать развитие и разместить здесь свою компанию? Станьте спонсором «Городской Песочницы» — напишите автору.</p></div></aside></div></div>'
      + '<div class="gps-foot"><label><input type="checkbox" data-w="show"' + (LS.get('gp-welcome-show', true) !== false ? ' checked' : '') + '> Показывать при запуске</label><span>Это окно — в меню «?» → «Приветствие и примеры». Примеры открываются вместо текущего проекта; текущий можно сначала сохранить.</span></div>', 'gps-wel');
    ov.addEventListener('change', (e) => { if (e.target.dataset.w === 'show') LS.set('gp-welcome-show', e.target.checked); });
    ov.addEventListener('click', async (e) => {
      const fa = e.target.closest('[data-fa]'); if (fa) { const k = fa.dataset.fa; ov.close(); const q = (sel) => document.querySelector(sel);
        if (k === 'sim') { const b = q('#rail [data-r="sim"]'); if (b && !b.classList.contains('open')) b.click(); const go = q('#simbar [data-s="go"]'); if (go) go.click(); }
        else if (k === 'trip') { const b = q('#rail [data-r="trip"]'); if (b && !b.classList.contains('open')) b.click(); }
        else if (k === 'ana') { const b = q('[data-tab="ana"]'); if (b) b.click(); }
        else if (k === 'studio') { const b = q('#brand .modesw [data-mode="studio"]'); if (b) b.click(); }
        else if (k === 'note') { const b = q('[data-tool="note"]'); if (b) b.click(); }
        else if (k === 'help') help(); return; }
      const t = e.target.closest('[data-t]'); if (t) { $$('.gps-tabs button', ov).forEach((b) => b.classList.toggle('on', b === t)); $$('[data-p]', ov).forEach((p) => { p.style.display = p.dataset.p === t.dataset.t ? '' : 'none'; }); return; }
      const w = e.target.closest('[data-w]'); if (w) { const k = w.dataset.w;
        if (k === 'cont') ov.close(); else if (k === 'new') { if (!hasProj || confirm('Начать новый проект? Текущий останется во внутреннем автосохранении только до первой правки — при необходимости сначала сохраните его в файл.')) { core().newProject(); ov.close(); toast('Новый проект'); } }
        else if (k === 'open') { ov.close(); core().openFile(); } else if (k === 'studio') { ov.close(); const b = document.querySelector('#brand .modesw [data-mode="studio"]'); if (b) b.click(); }
        else if (k === 'help') { ov.close(); help(); } else if (k === 'sup') support(); return; }
      const rd = e.target.closest('[data-recdel]'); if (rd) { e.stopPropagation(); try { await gpRecent.del(rd.dataset.recdel); } catch (er) { } const row = rd.closest('.gps-ri'); if (row) row.remove(); return; }
      const rr = e.target.closest('[data-rec]'); if (rr) { if (hasProj && !confirm('Открыть «' + rr.dataset.rec + '» вместо текущего проекта?')) return; ov.close(); try { await gpRecent.open(rr.dataset.rec); } catch (er) { toast('Не удалось открыть проект'); } return; }
      const c = e.target.closest('[data-ex]'); if (!c) return; const q = ex.find((z) => z.file === c.dataset.ex); if (!q) return;
      if (q.kind === 'profile') { if (q.P) { core().openProfile(JSON.parse(JSON.stringify(q.P))); ov.close(); toast('Профиль открыт в студии: ' + q.name); } return; }
      if (hasProj && !confirm('Открыть пример «' + q.name + '» вместо текущего проекта?')) return;
      let txt = null; try { txt = window.gpApp ? await gpApp.example(q.file) : await fetch('examples/' + q.file).then((r) => r.text()); } catch (er) { }
      if (!txt) { toast('Пример не найден'); return; } const bm = document.querySelector('#brand .modesw [data-mode="globe"]'); if (bm && !bm.classList.contains('on')) bm.click();
      if (core().openText(txt, q.name)) ov.close(); });
  }
  window.gpWelcome = welcome;

  /* ---------- выход: сохранить / выйти без сохранения / поддержать; отсчёт 5 с ---------- */
  let exiting = false;
  function exitDialog() {
    if (exiting) return; exiting = true; let left = 5, paused = false, tm = 0;
    const R = 16, L = 2 * Math.PI * R;
    const ov = overlay('<div class="gps-exit"><h2>Выйти из программы?</h2><p>Сохраните проект в файл, чтобы открыть его на другом компьютере или поделиться. Внутреннее автосохранение программы сохранится в любом случае.</p>'
      + '<div class="row"><button class="gps-btn pri" data-e="save">Сохранить и выйти</button><button class="gps-btn" data-e="quit">Выйти без сохранения</button><button class="gps-btn ghost" data-e="cancel">Остаться</button></div>'
      + '<div class="gps-cd"><span class="ring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="' + R + '" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="4"/><circle class="arc" cx="20" cy="20" r="' + R + '" fill="none" stroke="#2fd3a0" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + L + '" stroke-dashoffset="0"/></svg><b>5</b></span><span class="cdt">Окно закроется через 5 с — программа выйдет без сохранения в файл. Наведите мышь, чтобы остановить отсчёт.</span></div>'
      + '<div class="row" style="margin-top:14px;align-items:center"><button class="gps-btn love" data-e="sup">❤ Поддержать автора</button><small style="color:#7d8899">Kaspi.kz, для граждан Республики Казахстан</small></div></div>', '', { noBackdrop: true, noX: true, onClose: () => { clearInterval(tm); exiting = false; } });
    const box = ov.querySelector('.gps-exit'), arc = ov.querySelector('.arc'), num = ov.querySelector('.gps-cd b'), cdt = ov.querySelector('.cdt');
    const quit = () => { clearInterval(tm); if (window.gpApp) gpApp.quit(); else ov.close(); };
    const t0 = performance.now(); let used = 0, last = t0;
    tm = setInterval(() => { const now = performance.now(); if (!paused) used += now - last; last = now; const rem = Math.max(0, 5000 - used); left = Math.ceil(rem / 1000); num.textContent = left; arc.setAttribute('stroke-dashoffset', String(L * (1 - rem / 5000)));
      if (!paused) cdt.textContent = 'Окно закроется через ' + left + ' с — программа выйдет без сохранения в файл. Наведите мышь, чтобы остановить отсчёт.'; if (rem <= 0) quit(); }, 100);
    box.addEventListener('mouseenter', () => { paused = true; cdt.textContent = 'Отсчёт остановлен — выберите действие.'; arc.setAttribute('stroke', '#ffb454'); });
    box.addEventListener('mouseleave', () => { paused = false; arc.setAttribute('stroke', '#2fd3a0'); });
    box.addEventListener('click', async (e) => { const b = e.target.closest('[data-e]'); if (!b) return; paused = true; const k = b.dataset.e;
      if (k === 'cancel') ov.close(); else if (k === 'quit') quit(); else if (k === 'sup') support();
      else if (k === 'save') { const p = window.gpSaveProject ? await window.gpSaveProject() : null; if (p) quit(); else { cdt.textContent = 'Файл не сохранён — выберите действие.'; } } });
  }
  if (window.gpApp && gpApp.onCloseReq) gpApp.onCloseReq(exitDialog);
  window.gpExitDialog = exitDialog;

  /* ---------- группы инструментов ---------- */
  const GROUPS = [
    { id: 'sel', n: 'Выбор', c: '#7aa2ff', tools: ['select'] },
    { id: 'axis', n: 'Улицы', c: '#2fd3a0', tools: ['street', 'draw', 'ring', 'split', 'area'] },
    { id: 'node', n: 'Узлы', c: '#ffb454', tools: ['link', 'curb', 'xing', 'junction', 'drive', 'uturn', 'vlink'] },
    { id: 'ped', n: 'Переходы, разметка', c: '#f2c94c', tools: ['crosswalk', 'stopline', 'arrows', 'mark', 'mline', 'mcut', 'sign'] },
    { id: 'place', n: 'Остановки, карманы', c: '#ff8f6b', tools: ['tstop', 'pocket'] },
    { id: 'aux', n: 'Вспомогат.', c: '#22d3ee', tools: ['measure', 'cut', 'guide'] },
  ];
  function groupTools() {
    const dock = $('#dock'); if (!dock || dock.dataset.grouped) return; const btn = (t) => dock.querySelector('.tool[data-tool="' + t + '"]'); if (!btn('select')) return;
    dock.dataset.grouped = '1'; const gs = [];
    GROUPS.forEach((G) => { const g = document.createElement('div'); gs.push(g); g.className = 'gps-grp'; g.style.setProperty('--gc', G.c); g.title = G.n; g.innerHTML = '<span class="gps-gl">' + G.n + '</span>';
      G.tools.forEach((t) => { const b = btn(t); if (b) g.appendChild(b); }); }); dock.prepend(...gs);
    // остальные (если появятся новые) — во «Вспомогательные»; правка (отмена, повтор, привязки, справка) — отдельной группой внизу
    $$('.tool[data-tool]', dock).forEach((b) => { if (!b.closest('.gps-grp')) gs[gs.length - 1].appendChild(b); });
    const ed = document.createElement('div'); ed.className = 'gps-grp'; ed.style.setProperty('--gc', '#6f7b8b'); ed.innerHTML = '<span class="gps-gl">Правка</span>'; ['#b-undo', '#b-redo', '#b-snap', '#b-help'].forEach((q) => { const b = $(q); if (b) ed.appendChild(b); }); dock.appendChild(ed);
    const setW = () => document.documentElement.style.setProperty('--dockw', dock.offsetWidth + 'px'); setW(); setTimeout(setW, 500); window.addEventListener('resize', setW);
    // «?» — справка
    const h = $('#b-help'); if (h) { const tip = h.querySelector('.tip'); if (tip) tip.textContent = 'Справка по инструментам (F1), горячие клавиши (?)'; h.addEventListener('click', (e) => { e.stopImmediatePropagation(); e.preventDefault(); help(); }, true); }
  }
  window.gpToolGroups = GROUPS;

  /* ---------- справка ---------- */
  const H = window.GP_HELP || [];
  function help(id) {
    if ($('.gps-help')) return; const items = H; if (!items.length) { toast('Справка недоступна'); return; }
    const toolIco = (t) => { const b = document.querySelector('#dock .tool[data-tool="' + t + '"] svg'); return b ? '<span class="ico">' + b.outerHTML + '</span>' : '<span class="ico"></span>'; };
    let cur = id || items[0].id;
    const nav = () => { let g = '', h = ''; items.forEach((q) => { if (q.g !== g) { g = q.g; h += '<div class="g">' + esc(g) + '</div>'; } h += '<button data-h="' + q.id + '" class="' + (q.id === cur ? 'on' : '') + '" data-s="' + esc((q.t + ' ' + (q.k || '') + ' ' + q.body.replace(/<[^>]+>/g, ' ')).toLowerCase()) + '">' + (q.tool ? toolIco(q.tool) : '<span class="ico" style="display:grid;place-items:center">' + (q.ico || '•') + '</span>') + '<span style="flex:1">' + esc(q.t) + '</span>' + (q.k ? '<kbd>' + esc(q.k) + '</kbd>' : '') + '</button>'; }); return h; };
    const page = () => { const q = items.find((z) => z.id === cur) || items[0]; return '<h2>' + (q.tool ? toolIco(q.tool) : '') + esc(q.t) + (q.k ? ' <kbd>' + esc(q.k) + '</kbd>' : '') + '</h2>' + q.body + (q.tool ? '<p style="margin-top:22px"><button class="gps-btn pri" data-try="' + q.tool + '">Взять инструмент</button></p>' : ''); };
    const ov = overlay('<div class="gps-hh"><h2 style="margin:0">Справка</h2><span style="color:#7d8899">Городская Песочница v' + VERSION + ' · как работать с каждым инструментом</span><span style="flex:1"></span><button class="gps-btn" data-w="wel">Приветствие и примеры</button><button class="gps-btn love" data-w="sup">❤ Поддержать</button></div><div class="gps-hl"><div class="gps-hnav"><input class="gps-hsearch" placeholder="Поиск по справке…">' + nav() + '</div><div class="gps-hc">' + page() + '</div></div>', 'gps-help');
    const hc = ov.querySelector('.gps-hc'), hn = ov.querySelector('.gps-hnav');
    ov.addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (b) { cur = b.dataset.h; $$('[data-h]', hn).forEach((x) => x.classList.toggle('on', x === b)); hc.innerHTML = page(); hc.scrollTop = 0; return; }
      const tr = e.target.closest('[data-try]'); if (tr) { const tb = document.querySelector('#dock .tool[data-tool="' + tr.dataset.try + '"]'); ov.close(); if (tb) tb.click(); return; }
      const w = e.target.closest('[data-w]'); if (w) { if (w.dataset.w === 'sup') support(); else { ov.close(); welcome(true); } }
      const l = e.target.closest('[data-goto]'); if (l) { cur = l.dataset.goto; $$('[data-h]', hn).forEach((x) => x.classList.toggle('on', x.dataset.h === cur)); hc.innerHTML = page(); hc.scrollTop = 0; } });
    ov.querySelector('.gps-hsearch').addEventListener('input', (e) => { const q = e.target.value.trim().toLowerCase(); $$('[data-h]', hn).forEach((b) => { b.style.display = !q || b.dataset.s.includes(q) ? '' : 'none'; }); });
  }
  window.gpHelp = help;
  document.addEventListener('keydown', (e) => { if (e.key === 'F1') { e.preventDefault(); help(); } }, true);

  /* ---------- кадр: единый для изображения, PDF, чертежа, ГИС и видео ---------- */
  const FR = Object.assign({ asp: '16:9', res: 1080, fps: 30, safe: true, social: false, dur: 20, codec: 'auto', pdf: 'A3', dpi: 200, open: false }, LS.get('gp-frame', {}));
  const saveFR = () => LS.set('gp-frame', FR);
  const ASP = { '16:9': [16, 9], '9:16': [9, 16], '1:1': [1, 1], '4:5': [4, 5], '3:2': [3, 2], 'A-гор': [1.4142, 1], 'A-верт': [1, 1.4142] };
  const RES = [720, 1080, 1440, 2160];
  function frameRect() { // прямоугольник кадра в видимой части карты (без правой панели), CSS px
    const m = core().map && core().map(); if (!m) return null; const cv = m.getCanvas(), W = cv.clientWidth, Hh = cv.clientHeight; const pan = $('#panel'), pr = pan && pan.offsetParent ? pan.getBoundingClientRect() : null;
    const right = pr && pr.left > W * 0.5 ? pr.left - 16 : W - 16, left = 70, top = 70, bottom = Hh - 60, aw = right - left, ah = bottom - top, [a, b] = ASP[FR.asp] || [16, 9];
    let w = aw, h = aw * b / a; if (h > ah) { h = ah; w = ah * a / b; } return { x: left + (aw - w) / 2, y: top + (ah - h) / 2, w, h }; }
  function outSize() { const [a, b] = ASP[FR.asp] || [16, 9], s = FR.res; let w, h; if (a >= b) { h = s; w = Math.round(s * a / b); } else { w = s; h = Math.round(s * b / a); } return [w - (w % 2), h - (h % 2)]; }
  let frEl = null;
  function drawFrame() {
    if (!frEl) { frEl = document.createElement('div'); frEl.id = 'gps-frame'; const host = core().map && core().map() ? core().map().getContainer() : document.body; host.appendChild(frEl); }
    const r = frameRect(); if (!r || !FR.open) { frEl.style.display = 'none'; return; }
    Object.assign(frEl.style, { display: 'block', left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); const [ow, oh] = outSize();
    let h = '<span class="lbl">Кадр ' + FR.asp.replace('A-гор', 'A, горизонт.').replace('A-верт', 'A, вертик.') + ' · ' + ow + '×' + oh + '</span><span class="rec">● REC</span>';
    if (FR.safe) { h += '<div class="sf" style="left:5%;top:5%;right:5%;bottom:5%" title="Безопасная зона действия, 90 %"></div><div class="sf t" style="left:10%;top:10%;right:10%;bottom:10%" title="Безопасная зона титров, 80 %"></div>'; }
    if (FR.social && ASP[FR.asp][1] > ASP[FR.asp][0]) h += '<div class="soc" style="top:0;height:12%" title="Интерфейс соцсети сверху"></div><div class="soc" style="bottom:0;height:20%" title="Подписи и кнопки соцсети снизу"></div>';
    frEl.innerHTML = h; frEl.classList.toggle('recording', !!REC); }
  window.addEventListener('resize', drawFrame);

  // захват кадра карты в нужном разрешении: временно поднимаем плотность пикселей
  async function grab(scaleTo) {
    const m = core().map(); const r = frameRect(); const [ow, oh] = scaleTo || outSize(); const dpr0 = m.getPixelRatio ? m.getPixelRatio() : (window.devicePixelRatio || 1);
    const need = Math.min(4, Math.max(1, ow / r.w)); if (m.setPixelRatio) m.setPixelRatio(need); const XP = window.gpXP; if (XP) XP.ui(false);
    await new Promise((res) => { let done = false; const fin = () => { if (!done) { done = true; res(); } }; m.once('idle', fin); m.triggerRepaint(); setTimeout(fin, 6000); });
    const out = document.createElement('canvas'); out.width = ow; out.height = oh; const x = out.getContext('2d');
    const V = window.gpView, MS = V ? V.maps() : [m]; await new Promise((res) => { let n = MS.length; MS.forEach((mm) => mm.once('render', () => { if (--n === 0) { if (V) V.draw(x, r, ow, oh); else { const cv = m.getCanvas(), k = cv.width / cv.clientWidth; x.drawImage(cv, r.x * k, r.y * k, r.w * k, r.h * k, 0, 0, ow, oh); } res(); } })); m.triggerRepaint(); setTimeout(res, 3000); });
    if (m.setPixelRatio) m.setPixelRatio(dpr0); if (XP) XP.ui(true); return out; }
  const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return (core().fileName ? core().fileName() : 'gorodskaya-pesochnitsa') + '_' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()); };
  const dl = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); };
  function caption(cv) { const x = cv.getContext('2d'), s = Math.max(1, cv.height / 1080); x.font = '600 ' + Math.round(15 * s) + 'px Inter, Segoe UI, Arial'; const t = 'Городская Песочница · ' + new Date().toLocaleDateString('ru-RU'); const w = x.measureText(t).width; x.fillStyle = 'rgba(10,14,20,.62)'; x.fillRect(cv.width - w - 28 * s, cv.height - 34 * s, w + 20 * s, 26 * s); x.fillStyle = '#fff'; x.fillText(t, cv.width - w - 18 * s, cv.height - 16 * s); }

  const toBlob = (cv, k) => new Promise((r) => cv.toBlob(r, k === 'jpg' ? 'image/jpeg' : 'image/png', 0.92));
  async function imgBlob(k) { const cv = await grab(); caption(cv); return { blob: await toBlob(cv, k), ext: k === 'jpg' ? 'jpg' : 'png' }; }
  // иллюстрация: белый лист вместо подложки, без служебного, с масштабной линейкой и легендой типов
  async function illBlob() { const XP = window.gpXP; const prev = XP ? XP.basemap('blank') : null; try { const r = frameRect(), [ow] = outSize(), k = ow / r.w; const cv = await grab(); if (XP) XP.decorate(cv.getContext('2d'), cv.width, cv.height, { k: Math.max(1, cv.height / 1080), scale: true, legend: true, ppm: XP.ppm() * k }); caption(cv); return { blob: await toBlob(cv, 'png'), ext: 'png', tag: 'illustration' }; } finally { if (XP && prev) XP.basemap(prev); } }
  async function exportPNG(fmt) { toast('Готовлю изображение ' + outSize().join('×') + '…'); try { await saveOut(await imgBlob(fmt)); } catch (e) { toast('Не удалось снять кадр: ' + e.message); } }

  // PDF: страница A4/A3 (ориентация по кадру), снимок кадра в нужном dpi, штамп
  async function exportPDF() { toast('Готовлю PDF ' + FR.pdf + ', ' + FR.dpi + ' dpi…'); try { await saveOut(await pdfBlob()); } catch (e) { toast('Не удалось собрать PDF: ' + e.message); } }
  async function pdfBlob() {
    const [a, b] = ASP[FR.asp] || [16, 9], land = a >= b, P = FR.pdf === 'A4' ? [297, 210] : FR.pdf === 'A2' ? [594, 420] : [420, 297], pw = land ? P[0] : P[1], ph = land ? P[1] : P[0], mm = 72 / 25.4;
    const iw = pw - 20, ih = ph - 34, k = Math.min(iw / a, ih / b), fw = a * k, fh = b * k, px = [Math.round(fw / 25.4 * FR.dpi), Math.round(fh / 25.4 * FR.dpi)];
    {
      const cv = await grab(px), jpg = atob(cv.toDataURL('image/jpeg', 0.9).split(',')[1]);
      const title = 'Gorodskaya Pesochnitsa', name = (core().fileName ? core().fileName() : '').replace(/[^\x20-\x7e]/g, '?');
      const X = (10 + (iw - fw) / 2) * mm, Y = (24 + (ih - fh) / 2) * mm, W = fw * mm, Hh = fh * mm, PW = pw * mm, PH = ph * mm;
      const content = 'q ' + W.toFixed(2) + ' 0 0 ' + Hh.toFixed(2) + ' ' + X.toFixed(2) + ' ' + Y.toFixed(2) + ' cm /Im0 Do Q\nBT /F1 10 Tf ' + (10 * mm).toFixed(2) + ' ' + (10 * mm).toFixed(2) + ' Td (' + title + '  |  ' + name + '  |  ' + new Date().toISOString().slice(0, 10) + '  |  ' + FR.pdf + ', ' + FR.dpi + ' dpi) Tj ET\n';
      const objs = [], add = (s) => { objs.push(s); return objs.length; };
      add('<< /Type /Catalog /Pages 2 0 R >>'); add('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
      add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW.toFixed(2) + ' ' + PH.toFixed(2) + '] /Resources << /XObject << /Im0 5 0 R >> /Font << /F1 6 0 R >> >> /Contents 4 0 R >>');
      add('<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream');
      add('<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n' + jpg + '\nendstream');
      add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
      let pdf = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const off = []; objs.forEach((o, i) => { off.push(pdf.length); pdf += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
      const xr = pdf.length; pdf += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + off.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF';
      const u8 = new Uint8Array(pdf.length); for (let i = 0; i < pdf.length; i++) u8[i] = pdf.charCodeAt(i) & 255; return { blob: new Blob([u8], { type: 'application/pdf' }), ext: 'pdf', tag: FR.pdf };
    } }

  // геометрия в кадре: полигоны и линии плана (то, что построено на карте)
  function geoInFrame() {
    const m = core().map(), r = frameRect(), G = window.__gpGeo || {}; if (!r) return null;
    const a = m.unproject([r.x, r.y + r.h]), b = m.unproject([r.x + r.w, r.y]), c = m.unproject([r.x + r.w / 2, r.y + r.h / 2]);
    const box = [Math.min(a.lng, b.lng), Math.min(a.lat, b.lat), Math.max(a.lng, b.lng), Math.max(a.lat, b.lat)];
    const inBox = (co) => { let hit = false; const walk = (q) => { if (hit) return; if (typeof q[0] === 'number') { if (q[0] >= box[0] && q[0] <= box[2] && q[1] >= box[1] && q[1] <= box[3]) hit = true; } else q.forEach(walk); }; walk(co); return hit; };
    const out = []; const put = (src, fs) => (fs || []).forEach((f) => { if (!f || !f.geometry || !/Polygon|LineString/.test(f.geometry.type) || !inBox(f.geometry.coordinates)) return; out.push({ src, f }); });
    put('Покрытие', G.fill); put('Островки и мысы', G.over); put('Переходы', G.zebra); put('Разметка', G.line); put('Озеленение', G.tree);
    return { out, center: [c.lng, c.lat], box }; }
  const layerOf = (q) => { const p = q.f.properties || {}; if (p.et) return core().typeName ? core().typeName(p.et) : p.et; return q.src; };
  function exportGeoJSON() { const o = geoBlob(); if (o) saveOut(o); }
  function geoBlob() { const g = geoInFrame(); if (!g) return null; const fs = g.out.map((q) => ({ type: 'Feature', geometry: q.f.geometry, properties: Object.assign({ layer: layerOf(q), source: q.src }, q.f.properties && q.f.properties.et ? { type: q.f.properties.et } : {}, q.f.properties && q.f.properties.color ? { color: q.f.properties.color } : {}) }));
    let streets = []; try { streets = (core().project().streets || []).map((s) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: s.path }, properties: { layer: 'Оси улиц', name: s.name, width: (s.elements || []).reduce((a, e) => a + (e.width || 0), 0), elements: (s.elements || []).map((e) => e.type + ':' + e.width).join(' ') } })); } catch (e) { }
    return { blob: new Blob([JSON.stringify({ type: 'FeatureCollection', name: stamp(), crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' } }, features: streets.concat(fs) })], { type: 'application/geo+json' }), ext: 'geojson', msg: 'GeoJSON: ' + (fs.length + streets.length) + ' объектов (WGS 84) — для QGIS / ArcGIS' }; }
  function exportDXF() { const o = dxfBlob(); if (o) saveOut(o); }
  function dxfBlob() { const g = geoInFrame(); if (!g) return null; const [lng0, lat0] = g.center, kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110540, P = (q) => [(q[0] - lng0) * kx, (q[1] - lat0) * ky];
    const L = [], add = (...a) => a.forEach((x) => L.push(String(x))), layers = new Set(), lname = (s) => s.replace(/[<>\/\\":;?*|=,]/g, '_').slice(0, 60);
    add(0, 'SECTION', 2, 'HEADER', 9, '$INSUNITS', 70, 6, 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES');
    const poly = (pts, lay, closed) => { add(0, 'POLYLINE', 8, lay, 66, 1, 70, closed ? 1 : 0); pts.forEach((p) => { const q = P(p); add(0, 'VERTEX', 8, lay, 10, q[0].toFixed(3), 20, q[1].toFixed(3), 30, 0); }); add(0, 'SEQEND', 8, lay); };
    g.out.forEach((q) => { const lay = lname(layerOf(q)); layers.add(lay); const G = q.f.geometry; if (G.type === 'Polygon') G.coordinates.forEach((r) => poly(r, lay, true)); else if (G.type === 'MultiPolygon') G.coordinates.forEach((pp) => pp.forEach((r) => poly(r, lay, true))); else if (G.type === 'LineString') poly(G.coordinates, lay, false); else if (G.type === 'MultiLineString') G.coordinates.forEach((r) => poly(r, lay, false)); });
    add(0, 'ENDSEC', 0, 'EOF'); const txt = L.join('\r\n'); return { blob: new Blob([txt], { type: 'application/dxf' }), ext: 'dxf', msg: 'DXF: ' + g.out.length + ' объектов, ' + layers.size + ' слоёв; метры, начало — центр кадра' }; }

  // видео: кадр карты с трафиком, MediaRecorder (MP4, если поддерживается, иначе WebM)
  let REC = null;
  function pickMime() { const C = FR.codec === 'webm' ? [] : ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1', 'video/mp4']; const W = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']; for (const t of C.concat(W)) if (window.MediaRecorder && MediaRecorder.isTypeSupported(t)) return t; return ''; }
  async function recToggle(opt) {
    opt = opt || {}; if (REC) { REC.stop(); return; }
    const m = core().map(); if (!m) return; const mime = pickMime(); if (!mime) { toast('Запись видео недоступна в этой версии браузера'); return; }
    FR.open = true; drawFrame(); const [ow, oh] = outSize(); const r0 = frameRect(), need = Math.min(4, Math.max(1, ow / r0.w)), dpr0 = m.getPixelRatio ? m.getPixelRatio() : 1; if (m.setPixelRatio) m.setPixelRatio(need); if (window.gpXP) gpXP.ui(false);
    const out = document.createElement('canvas'); out.width = ow; out.height = oh; const x = out.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, ow, oh);
    const V = window.gpView, MS = V ? V.maps() : [m]; let rq = 0; const onRender = () => { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; const r = frameRect(); try { if (V) V.draw(x, r, ow, oh); else { const cv = m.getCanvas(), k = cv.width / cv.clientWidth; x.drawImage(cv, r.x * k, r.y * k, r.w * k, r.h * k, 0, 0, ow, oh); } caption(out); } catch (e) { } }); };
    MS.forEach((mm) => mm.on('render', onRender)); const keep = setInterval(() => m.triggerRepaint(), 1000 / FR.fps);
    const stream = out.captureStream(FR.fps), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: Math.round(ow * oh * FR.fps * 0.12) }), chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const t0 = performance.now(); let tick = 0;
    rec.onstop = async () => { clearInterval(keep); clearInterval(tick); MS.forEach((mm) => mm.off('render', onRender)); if (m.setPixelRatio) m.setPixelRatio(dpr0); if (window.gpXP) gpXP.ui(true); REC = null; drawFrame(); xpRender();
      const ext = /mp4/.test(mime) ? 'mp4' : 'webm', blob = new Blob(chunks, { type: mime.split(';')[0] }), sec = Math.round((performance.now() - t0) / 1000);
      if (opt.onBlob) { opt.onBlob({ blob, ext, tag: sec + 's' }); return; }
      if (window.gpApp && gpApp.saveVideo) { const b64 = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); }); const p = await gpApp.saveVideo(stamp(), b64, ext); toast(p ? 'Видео сохранено: ' + p + ' (' + sec + ' с)' : 'Запись отменена'); }
      else { dl(blob, stamp() + '.' + ext); toast('Видео ' + ext.toUpperCase() + ', ' + sec + ' с'); } };
    REC = rec; rec.start(1000); const sim = core().sim && core().sim(); if (sim && !sim.run) sim.play();
    tick = setInterval(() => { const s = (performance.now() - t0) / 1000, b = $('#gps-rec'); if (b) b.querySelector('b').textContent = '■ Остановить запись · ' + Math.floor(s) + ' с'; const D = opt.dur !== undefined ? opt.dur : FR.dur; if (D && s >= D) rec.stop(); }, 250);
    drawFrame(); xpRender(); toast('Запись: ' + ow + '×' + oh + ', ' + FR.fps + ' к/с, ' + (/mp4/.test(mime) ? 'MP4' : 'WebM')); }

  // вкладка «Экспорт»: кадр и форматы
  function xpHTML() {
    const seg = (k, list, fmt) => '<div class="seg">' + list.map((v) => '<button data-fx="' + k + '" data-v="' + v + '" class="' + (String(FR[k]) === String(v) ? 'on' : '') + '">' + (fmt ? fmt(v) : v) + '</button>').join('') + '</div>';
    const [ow, oh] = outSize();
    return '<div class="card gps-xp"><div class="hint" style="margin-bottom:6px">Один кадр для всех форматов: картинка, PDF, чертёж, ГИС и видео трафика. Кадр и безопасные зоны видны на карте.</div>'
      + '<label class="row" style="font-size:13px;margin:2px 0 6px"><input type="checkbox" data-fx="open"' + (FR.open ? ' checked' : '') + '> Показать рамку кадра на карте</label>'
      + '<div class="lab">Формат</div>' + seg('asp', Object.keys(ASP), (v) => ({ '16:9': '▭ 16:9', '9:16': '▯ 9:16', '1:1': '□ 1:1', '4:5': '4:5', '3:2': '3:2', 'A-гор': 'A ▭', 'A-верт': 'A ▯' }[v]))
      + '<div class="lab">Разрешение (короткая сторона)</div>' + seg('res', RES, (v) => ({ 720: 'HD 720', 1080: 'Full HD 1080', 1440: '2K 1440', 2160: '4K 2160' }[v])) + '<div class="hint">Итог: ' + ow + '×' + oh + ' px</div>'
      + '<label class="row" style="font-size:13px;margin:6px 0 2px"><input type="checkbox" data-fx="safe"' + (FR.safe ? ' checked' : '') + '> Безопасные зоны (действие 90 %, титры 80 %)</label>'
      + '<label class="row" style="font-size:13px;margin:2px 0"><input type="checkbox" data-fx="social"' + (FR.social ? ' checked' : '') + '> Зоны интерфейса соцсетей (для вертикального)</label>'
      + '<div class="lab">Сохранить</div><div class="outs">'
      + '<button data-xo="png"><b>PNG</b><small>Растр кадра, без потерь</small></button><button data-xo="jpg"><b>JPEG</b><small>Лёгкий растр</small></button>'
      + '<button data-xo="ill"><b>Иллюстрация</b><small>Белый лист, линейка, легенда</small></button><button data-xo="pdf"><b>PDF ' + FR.pdf + '</b><small>Лист со штампом, ' + FR.dpi + ' dpi</small></button><button data-xo="dxf"><b>DXF</b><small>Чертёж: контуры по слоям, метры</small></button>'
      + '<button data-xo="geojson"><b>GeoJSON</b><small>ГИС: WGS 84, оси и покрытия</small></button><button data-xo="view"><b>＋ В виды</b><small>Запомнить кадр и настройки</small></button>'
      + '<button id="gps-rec" data-xo="rec" class="rec' + (REC ? ' on' : '') + '"><b>' + (REC ? '■ Остановить запись' : '● Записать видео трафика') + '</b><small>' + (/mp4/.test(pickMime()) ? 'MP4 (H.264)' : 'WebM') + ' · ' + FR.fps + ' к/с · ' + (FR.dur ? FR.dur + ' с' : 'до остановки') + ' · трафик запускается сам</small></button></div>'
      + '<div class="lab">PDF: лист и плотность</div>' + seg('pdf', ['A4', 'A3', 'A2']) + seg('dpi', [150, 200, 300], (v) => v + ' dpi')
      + '<div class="lab">Видео: частота и длительность</div>' + seg('fps', [24, 30, 60], (v) => v + ' к/с') + seg('dur', [10, 20, 30, 60, 0], (v) => v ? v + ' с' : 'до стопа') + seg('codec', ['auto', 'webm'], (v) => v === 'auto' ? 'MP4, если можно' : 'WebM')
      + '<div class="hint" style="margin-top:6px">Для чёткого видео держите программу на экране: запись идёт с карты. Совет: режим отображения «Пиксели» и уровень L4–L6.</div></div>'; }
  /* ---------- сохранение результатов: в выбранную папку (без диалогов) или обычной загрузкой ---------- */
  const QS = Object.assign({ dir: '' }, LS.get('gp-xq', {})); const saveQS = () => LS.set('gp-xq', { dir: QS.dir });
  const b64of = (blob) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
  const safeName = (t) => String(t || '').replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, ' ').trim().slice(0, 60);
  async function saveOut(o, base) { if (!o || !o.blob) return null; const name = (base ? safeName(base) : stamp()) + (o.tag ? '_' + o.tag : '') + '.' + o.ext;
    if (QS.dir && window.gpApp && gpApp.writeOut) { const f = await gpApp.writeOut(QS.dir, name, await b64of(o.blob)); if (!base) toast(f ? (o.msg ? o.msg + ' · ' : 'Сохранено: ') + f : 'Не удалось записать файл в папку'); return f; }
    if (/^(mp4|webm)$/.test(o.ext) && window.gpApp && gpApp.saveVideo && !base) { const f = await gpApp.saveVideo(stamp(), await b64of(o.blob), o.ext); toast(f ? 'Видео сохранено: ' + f : 'Запись отменена'); return f; }
    dl(o.blob, name); if (!base) toast(o.msg || 'Сохранено: ' + name); return name; }
  async function outBlob(k, dur) {
    if (k === 'png' || k === 'jpg') return imgBlob(k); if (k === 'ill') return illBlob(); if (k === 'pdf') return pdfBlob(); if (k === 'dxf') return dxfBlob(); if (k === 'geojson') return geoBlob();
    if (k === 'video') return new Promise((res) => { recToggle({ dur: dur || 10, onBlob: res }); });
    return null; }

  /* ---------- сохранённые виды: камера + кадр + форматы + время суток, сезон, подложка ---------- */
  const OUTS = [['png', 'PNG'], ['jpg', 'JPEG'], ['ill', 'Иллюстр.'], ['pdf', 'PDF'], ['dxf', 'DXF'], ['geojson', 'GeoJSON'], ['video', 'Видео']];
  const views = () => (window.gpXP ? gpXP.views() : []);
  const camNow = () => { const m = core().map(); const c = m.getCenter(); return { center: [c.lng, c.lat], zoom: m.getZoom(), bearing: m.getBearing(), pitch: m.getPitch() }; };
  const frNow = () => ({ asp: FR.asp, res: FR.res, fps: FR.fps, dur: FR.dur, codec: FR.codec, pdf: FR.pdf, dpi: FR.dpi, safe: FR.safe, social: FR.social });
  function thumb() { try { const r = frameRect(), [a, b] = ASP[FR.asp] || [16, 9], w = 192, h = Math.round(w * b / a), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.fillStyle = '#0c2038'; x.fillRect(0, 0, w, h); if (window.gpView) gpView.draw(x, r, w, h); return cv.toDataURL('image/jpeg', 0.72); } catch (e) { return ''; } }
  function addView() { const V = views(), n = V.length + 1; FR.open = true; saveFR(); drawFrame();
    V.push({ id: 'v' + Date.now().toString(36), name: 'Вид ' + n, cam: camNow(), fr: frNow(), st: window.gpXP ? gpXP.state() : {}, outs: ['png'], th: thumb() }); gpXP.saveViews(); vwRender(); toast('Вид сохранён в проект: кадр, камера и настройки'); }
  async function showView(v, still) { const m = core().map(); Object.assign(FR, v.fr || {}); FR.open = true; saveFR(); if (window.gpXP) gpXP.apply(v.st);
    if (still) m.jumpTo(v.cam); else m.flyTo(Object.assign({ duration: 900, essential: true }, v.cam)); await new Promise((r) => setTimeout(r, still ? 50 : 950)); xpRender(); drawFrame();
    if (window.gpXP) await gpXP.idle(); await new Promise((r) => setTimeout(r, 400)); }
  const vMeta = (v) => { const f = v.fr || {}, st = v.st || {}; return f.asp + ' · ' + f.res + 'p · ' + (st.night ? 'ночь' : 'день') + ' · ' + ({ summer: 'лето', autumn: 'осень', winter: 'зима' }[st.season] || 'лето') + ' · ' + ({ hybrid: 'гибрид', sat: 'спутник', osm: 'схема', blank: 'белый' }[st.basemap] || String(st.basemap || '').replace(/^x:/, '')); };
  function vwHTML() { const V = views();
    let h = '<div class="card gps-vw"><div class="row" style="gap:6px;margin-bottom:6px"><button class="btn primary grow" data-vw="add">＋ Сохранить текущий вид</button>' + (V.length ? '<button class="btn" data-vw="qall" title="Все виды — в очередь с их форматами">Все → очередь</button>' : '') + '</div>';
    if (!V.length) h += '<div class="hint">Вид — это кадр на карте вместе с настройками: формат и разрешение, ночь/день, сезон, подложка, нужные результаты. Виды хранятся в файле проекта; их можно поставить в очередь и получить всё разом.</div>';
    V.forEach((v) => { h += '<div class="vw" data-id="' + v.id + '"><img src="' + (v.th || '') + '" data-vw="show" title="Перейти к виду"><div class="vb"><input class="vn" data-vwn="' + v.id + '" value="' + String(v.name).replace(/"/g, '&quot;') + '"><div class="vm">' + vMeta(v) + (v.outs.includes('video') ? ' · видео ' + ((v.fr && v.fr.dur) || 10) + ' с' : '') + '</div>'
      + '<div class="vo">' + OUTS.map(([k, n]) => '<button data-vo="' + k + '" class="' + (v.outs.includes(k) ? 'on' : '') + '">' + n + '</button>').join('') + '</div>'
      + '<div class="va"><button data-vw="show">Показать</button><button data-vw="upd" title="Записать в вид текущую камеру, кадр и настройки">Обновить</button><button data-vw="q">＋ В очередь</button><button data-vw="up" title="Выше">↑</button><button data-vw="del" title="Удалить вид">✕</button></div></div></div>'; });
    return h + '</div>'; }
  function vwRender() { const h = $('#gps-views-host'); if (h) h.innerHTML = vwHTML(); }

  /* ---------- очередь: виды × форматы, выполняются по порядку ---------- */
  const Q = { jobs: [], run: false, cur: -1, stop: false };
  function qAdd(v) { if (!v.outs.length) { toast('У вида «' + v.name + '» не выбран ни один результат'); return; } Q.jobs.push({ vid: v.id, name: v.name, outs: v.outs.slice(), st: 'wait', done: [] }); qRender(); }
  const QN = { png: 'PNG', jpg: 'JPEG', ill: 'иллюстрация', pdf: 'PDF', dxf: 'DXF', geojson: 'GeoJSON', video: 'видео' };
  function qHTML() { const n = Q.jobs.length, left = Q.jobs.filter((j) => j.st === 'wait').length;
    let h = '<div class="card gps-q"><div class="row" style="gap:6px;align-items:center;margin-bottom:6px"><span style="font-size:12.5px;color:#9aa6b6;flex:1">Папка: ' + (QS.dir ? '<b title="' + QS.dir + '">' + QS.dir.split(/[\\/]/).slice(-2).join('/') + '</b>' : (window.gpApp && gpApp.pickDir ? 'не выбрана — файлы спросят место' : 'загрузки браузера')) + '</span>'
      + (window.gpApp && gpApp.pickDir ? '<button class="btn sm" data-q="dir">Выбрать</button>' + (QS.dir ? '<button class="btn sm" data-q="open" title="Открыть папку">↗</button>' : '') : '') + '</div>';
    if (!n) h += '<div class="hint">Добавьте виды кнопкой «＋ В очередь» или «Все → очередь». Во время выполнения программа сама переходит к каждому виду, выставляет ночь/день, сезон, подложку и кадр, снимает и записывает.</div>';
    Q.jobs.forEach((j, i) => { h += '<div class="qj ' + j.st + '"><span class="qs">' + ({ wait: '○', run: '◐', ok: '●', err: '✕' }[j.st]) + '</span><span class="qn">' + (i + 1) + '. ' + j.name + '</span><span class="qo">' + j.outs.map((k) => '<i class="' + (j.done.includes(k) ? 'd' : '') + '">' + QN[k] + '</i>').join('') + '</span>' + (j.st === 'wait' && !Q.run ? '<button data-q="rm" data-i="' + i + '">✕</button>' : '') + '</div>'; });
    if (n) h += '<div class="row" style="gap:6px;margin-top:8px">' + (Q.run ? '<button class="btn grow" data-q="stop">■ Остановить после текущего</button>' : '<button class="btn primary grow" data-q="run"' + (left ? '' : ' disabled') + '>▶ Запустить (' + left + ')</button><button class="btn" data-q="clr">Очистить</button>') + '</div>';
    return h + '</div>'; }
  function qRender() { const h = $('#gps-q-host'); if (h) h.innerHTML = qHTML(); }
  async function qRun() { if (Q.run) return; if (!QS.dir && window.gpApp && gpApp.pickDir) { const d = await gpApp.pickDir(); if (d) { QS.dir = d; saveQS(); } }
    Q.run = true; Q.stop = false; qRender(); const sim = window.gpXP ? gpXP.sim() : null, wasRun = sim && sim.run; let nfile = 0;
    for (let i = 0; i < Q.jobs.length && !Q.stop; i++) { const j = Q.jobs[i]; if (j.st !== 'wait') continue; const v = views().find((q) => q.id === j.vid); if (!v) { j.st = 'err'; qRender(); continue; }
      j.st = 'run'; qRender(); try { await showView(v, true);
        for (const k of j.outs) { if (k === 'video' && sim && !gpXP.sim().run) { sim.play(); await new Promise((r) => setTimeout(r, 1500)); }
          const o = await outBlob(k, (v.fr && v.fr.dur) || 10); if (o) { await saveOut(o, (i + 1) + '_' + v.name); nfile++; } j.done.push(k); qRender(); }
        j.st = 'ok'; } catch (e) { console.error(e); j.st = 'err'; } qRender(); }
    if (sim && !wasRun) gpXP.sim().pause(); Q.run = false; qRender(); toast('Очередь: готово файлов — ' + nfile + (QS.dir ? ' · ' + QS.dir : '')); }

  function xpRender() { const host = $('#gps-xp-host'); if (host) host.innerHTML = xpHTML(); drawFrame(); }
  function injectXP() { // вкладка «Экспорт» перерисовывается целиком — заполняем её места
    const panel = $('#panel'); if (!panel) return; const fill = () => { const a = $('#gps-xp-host'); if (a && !a.firstChild) xpRender(); const b = $('#gps-views-host'); if (b && !b.firstChild) vwRender(); const c = $('#gps-q-host'); if (c && !c.firstChild) qRender(); };
    new MutationObserver(fill).observe(panel, { childList: true, subtree: true }); fill();
    panel.addEventListener('click', async (e) => { const b = e.target.closest('[data-fx]'); if (b && b.dataset.v !== undefined) { const k = b.dataset.fx, v = b.dataset.v; FR[k] = isNaN(+v) || k === 'asp' || k === 'pdf' || k === 'codec' ? v : +v; saveFR(); xpRender(); return; }
      const vw = e.target.closest('[data-vw]'); if (vw) { const card = vw.closest('.vw'), V = views(), v = card ? V.find((q) => q.id === card.dataset.id) : null, a = vw.dataset.vw;
        if (a === 'add') addView(); else if (a === 'qall') { V.forEach(qAdd); toast('В очереди: ' + Q.jobs.length); }
        else if (v && a === 'show') showView(v); else if (v && a === 'q') { qAdd(v); toast('«' + v.name + '» — в очереди'); }
        else if (v && a === 'upd') { FR.open = true; drawFrame(); Object.assign(v, { cam: camNow(), fr: frNow(), st: gpXP.state(), th: thumb() }); gpXP.saveViews(); vwRender(); toast('Вид обновлён'); }
        else if (v && a === 'up') { const i = V.indexOf(v); if (i > 0) { V.splice(i, 1); V.splice(i - 1, 0, v); gpXP.saveViews(); vwRender(); } }
        else if (v && a === 'del') { if (!confirm('Удалить вид «' + v.name + '»?')) return; V.splice(V.indexOf(v), 1); gpXP.saveViews(); vwRender(); }
        return; }
      const vo = e.target.closest('[data-vo]'); if (vo) { const card = vo.closest('.vw'), v = views().find((q) => q.id === card.dataset.id); if (!v) return; const k = vo.dataset.vo; v.outs = v.outs.includes(k) ? v.outs.filter((x) => x !== k) : v.outs.concat(k); gpXP.saveViews(); vwRender(); return; }
      const q = e.target.closest('[data-q]'); if (q) { const a = q.dataset.q;
        if (a === 'run') qRun(); else if (a === 'stop') { Q.stop = true; toast('Остановлю после текущего вида'); } else if (a === 'clr') { Q.jobs = []; qRender(); } else if (a === 'rm') { Q.jobs.splice(+q.dataset.i, 1); qRender(); }
        else if (a === 'dir') { const d = await gpApp.pickDir(); if (d) { QS.dir = d; saveQS(); qRender(); } } else if (a === 'open' && QS.dir) gpApp.openDir(QS.dir); return; }
      const o = e.target.closest('[data-xo]'); if (!o) return; const k = o.dataset.xo; if (!FR.open) { FR.open = true; saveFR(); xpRender(); } drawFrame();
      if (k === 'png' || k === 'jpg') exportPNG(k); else if (k === 'ill') { toast('Готовлю иллюстрацию…'); try { await saveOut(await illBlob()); } catch (er) { toast('Не удалось: ' + er.message); } } else if (k === 'pdf') exportPDF(); else if (k === 'dxf') exportDXF(); else if (k === 'geojson') exportGeoJSON(); else if (k === 'rec') recToggle(); else if (k === 'view') addView(); });
    panel.addEventListener('change', (e) => { const n = e.target.closest('input[data-vwn]'); if (n) { const v = views().find((q) => q.id === n.dataset.vwn); if (v) { v.name = n.value.trim() || v.name; gpXP.saveViews(); } return; }
      const c = e.target.closest('input[data-fx]'); if (!c) return; FR[c.dataset.fx] = c.checked; saveFR(); xpRender(); });
    panel.addEventListener('keydown', (e) => { if (e.target.matches && e.target.matches('input[data-vwn]')) e.stopPropagation(); }, true);
  }
  function hookMap() { const m = core().map && core().map(); if (!m) return setTimeout(hookMap, 500); m.on('move', drawFrame); m.on('resize', drawFrame); drawFrame(); }

  /* ---------- запуск ---------- */
  function boot() { groupTools(); injectXP(); hookMap(); const old = $('#welcome'); if (old) old.style.display = 'none'; setTimeout(() => welcome(false), 900); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})();
