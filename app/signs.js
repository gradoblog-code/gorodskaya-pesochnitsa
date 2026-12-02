/* Городская Песочница — дорожные знаки Республики Казахстан.
   Перечень: Приложение 1 к Правилам дорожного движения РК (приказ МВД РК, 2023), главы 1–7.
   Рисунки — собственная упрощённая векторная отрисовка (SVG), формы и цвета по типам знаков.
   GPSIGNS.svg(code, opt) — SVG-строка знака; GPSIGNS.CAT — каталог; GPSIGNS.sim(code) — действие в симуляции. */
(function (root) {
  'use strict';
  const RED = '#d52b2b', BLUE = '#1d5aa8', YEL = '#f7c51b', GRN = '#14804a', BLK = '#1b1b1b', WHT = '#ffffff', GRY = '#8b8f94';

  /* ---------- пиктограммы: SVG-фрагменты в квадрате 100×100, центр 50,50, цвет c ---------- */
  const P = {};
  const pth = (d, c, extra) => '<path d="' + d + '" fill="' + c + '"' + (extra || '') + '/>';
  const stk = (d, c, w, extra) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
  const txt = (s, x, y, size, c, w) => '<text x="' + x + '" y="' + y + '" font-family="Arial,Helvetica,sans-serif" font-weight="' + (w || 700) + '" font-size="' + size + '" fill="' + c + '" text-anchor="middle" dominant-baseline="central">' + String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>';
  /* стрелки: ствол + наконечник; ang — направление в градусах (0 — вверх) */
  function arrowHead(x, y, ang, s, c) { const a = ang * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), px = -uy, py = ux; return pth('M' + (x + ux * s) + ' ' + (y + uy * s) + 'L' + (x + px * s * 0.75) + ' ' + (y + py * s * 0.75) + 'L' + (x - px * s * 0.75) + ' ' + (y - py * s * 0.75) + 'Z', c); }
  P.up = (c) => stk('M50 86V30', c, 11) + arrowHead(50, 24, 0, 16, c);
  P.right = (c) => stk('M40 86V58Q40 46 52 46H66', c, 11) + arrowHead(72, 46, 90, 16, c);
  P.left = (c) => stk('M60 86V58Q60 46 48 46H34', c, 11) + arrowHead(28, 46, 270, 16, c);
  P.upRight = (c) => stk('M42 86V24', c, 10) + stk('M42 66Q42 54 54 54H66', c, 10) + arrowHead(42, 20, 0, 14, c) + arrowHead(72, 54, 90, 14, c);
  P.upLeft = (c) => stk('M58 86V24', c, 10) + stk('M58 66Q58 54 46 54H34', c, 10) + arrowHead(58, 20, 0, 14, c) + arrowHead(28, 54, 270, 14, c);
  P.leftRight = (c) => stk('M50 86V58Q50 46 38 46H30', c, 10) + stk('M50 58Q50 46 62 46H70', c, 10) + arrowHead(24, 46, 270, 14, c) + arrowHead(76, 46, 90, 14, c);
  P.uturn = (c) => stk('M62 86V44Q62 24 46 24Q30 24 30 44V58', c, 10) + arrowHead(30, 66, 180, 14, c);
  function ringArrows(c) { let s = ''; for (let k = 0; k < 3; k++) { const a0 = k * 120 + 20, a1 = a0 + 80, r = 28, p = (a) => [50 + r * Math.sin(a * Math.PI / 180), 50 - r * Math.cos(a * Math.PI / 180)], A = p(a0), B = p(a1); s += stk('M' + A[0].toFixed(1) + ' ' + A[1].toFixed(1) + 'A' + r + ' ' + r + ' 0 0 0 ' + B[0].toFixed(1) + ' ' + B[1].toFixed(1), c, 8).replace('A28 28 0 0 0', 'A28 28 0 0 1'); s += arrowHead(B[0], B[1], a1 + 90, 11, c); } return s; }
  P.ringOld = (c) => stk('M50 22A28 28 0 0 1 78 50', c, 9) + arrowHead(78, 58, 180, 12, c) + stk('M78 50A28 28 0 0 1 50 78', c, 9, ' transform="rotate(0)"') + stk('M50 78A28 28 0 0 1 22 50', c, 9) + arrowHead(50, 78, 270, 12, c).replace('', '') + stk('M22 50A28 28 0 0 1 50 22', c, 9) + arrowHead(22, 42, 0, 12, c) + arrowHead(58, 22, 90, 12, c);
  P.downRight = (c) => stk('M30 30L68 68', c, 11) + arrowHead(73, 73, 135, 16, c);
  P.downLeft = (c) => stk('M70 30L32 68', c, 11) + arrowHead(27, 73, 225, 16, c);
  P.bothDown = (c) => stk('M30 28L44 56', c, 9) + stk('M70 28L56 56', c, 9) + arrowHead(46, 64, 155, 13, c) + arrowHead(54, 64, 205, 13, c);
  P.updown = (c) => stk('M38 78V30', c, 9) + arrowHead(38, 24, 0, 13, c) + stk('M62 22V70', c, 9) + arrowHead(62, 76, 180, 13, c);
  /* транспорт и люди */
  P.car = (c) => pth('M18 62V52L26 40Q29 35 35 35H65Q71 35 74 40L82 52V62Q82 66 78 66H74A8 8 0 0 1 58 66H42A8 8 0 0 1 26 66H22Q18 66 18 62ZM30 50H48V40H36Q33 40 31 43ZM52 50H70L69 43Q67 40 64 40H52Z', c) + '<circle cx="34" cy="66" r="7" fill="' + c + '"/><circle cx="66" cy="66" r="7" fill="' + c + '"/>';
  P.carFront = (c) => pth('M24 70V52L30 34Q32 28 38 28H62Q68 28 70 34L76 52V70H66V64H34V70ZM33 48H67L63 36H37ZM29 54V60H38V54ZM62 54V60H71V54Z', c, ' fill-rule="evenodd"');
  P.truck = (c) => pth('M12 64V30H58V64ZM60 64V40H74L86 52V64ZM66 44V52H80L74 44Z', c, ' fill-rule="evenodd"') + '<circle cx="26" cy="66" r="7" fill="' + c + '"/><circle cx="46" cy="66" r="7" fill="' + c + '"/><circle cx="74" cy="66" r="7" fill="' + c + '"/>';
  P.bus = (c) => pth('M12 66V34Q12 28 18 28H84Q88 28 88 34V66ZM18 34V46H30V34ZM34 34V46H46V34ZM50 34V46H62V34ZM66 34V46H80V34Z', c, ' fill-rule="evenodd"') + '<circle cx="28" cy="67" r="7" fill="' + c + '"/><circle cx="72" cy="67" r="7" fill="' + c + '"/>';
  P.tram = (c) => pth('M30 74V26Q30 20 36 20H64Q70 20 70 26V74ZM36 28V46H64V28Z', c, ' fill-rule="evenodd"') + stk('M44 12H56M50 12V20', c, 4) + stk('M30 82H70', c, 5) + '<circle cx="38" cy="66" r="4" fill="#fff"/><circle cx="62" cy="66" r="4" fill="#fff"/>';
  P.moto = (c) => '<circle cx="26" cy="62" r="11" fill="none" stroke="' + c + '" stroke-width="6"/><circle cx="74" cy="62" r="11" fill="none" stroke="' + c + '" stroke-width="6"/>' + pth('M26 62L42 46H58L66 36H74L70 46L74 62H66L62 52H48L36 64Z', c) + pth('M46 30H58L56 40H46Z', c);
  P.bike = (c) => '<circle cx="26" cy="62" r="13" fill="none" stroke="' + c + '" stroke-width="5"/><circle cx="74" cy="62" r="13" fill="none" stroke="' + c + '" stroke-width="5"/>' + stk('M26 62L40 40H64L74 62M40 40L52 62L64 40M36 32H46M62 30L66 40', c, 5);
  P.ped = (c) => '<circle cx="52" cy="18" r="8" fill="' + c + '"/>' + pth('M46 28H58L64 52L58 54L54 40L52 56L62 84H54L46 62L38 84H30L42 54L44 40L38 52L32 50Z', c);
  P.walk = (c) => '<circle cx="54" cy="16" r="8" fill="' + c + '"/>' + pth('M48 26H60L70 46L64 49L57 36L56 56L66 86H57L48 64L38 86H29L42 58L44 38L38 50L31 47Z', c);
  P.children = (c) => '<circle cx="38" cy="24" r="7" fill="' + c + '"/><circle cx="64" cy="34" r="6" fill="' + c + '"/>' + pth('M32 33H44L50 55L45 57L41 46L40 62L48 82H41L35 66L28 82H21L31 60L32 44L28 54L23 52Z', c) + pth('M59 42H69L74 59L70 60L66 52L66 64L72 82H66L62 70L57 82H51L58 64V52L55 60L51 58Z', c);
  P.cow = (c) => pth('M14 40Q14 32 22 34L28 38H70L80 34L86 40L80 48L76 50V78H68V60H36V78H28V54L22 50Q14 48 14 40Z', c);
  P.deer = (c) => pth('M24 52Q26 44 34 44H58L66 34V28L62 20H66L70 26L74 20H78L74 28L72 36L74 44L70 50L64 50V80H58V62H38V80H32V60Q24 58 24 52Z', c) + stk('M66 34L74 20M68 26L62 18', c, 3);
  P.rocks = (c) => pth('M14 86L56 20L86 86Z', 'none') + pth('M66 18L78 26L74 36L62 34Z', c) + pth('M50 40L60 44L58 54L48 52Z', c) + pth('M58 62L70 64L68 74L56 72Z', c) + stk('M18 86L36 36', c, 4) + pth('M18 86H86', c);
  P.plane = (c) => pth('M50 12Q56 12 56 22V40L86 54V62L56 54V72L66 80V86L50 82L34 86V80L44 72V54L14 62V54L44 40V22Q44 12 50 12Z', c);
  P.wind = (c) => stk('M22 84V20', c, 5) + pth('M24 22L80 30V48L24 54Z', c) + pth('M40 26V52M58 28V50', WHT, ' stroke="' + WHT + '" stroke-width="3"');
  P.tunnel = (c) => pth('M10 80V40Q10 18 50 18Q90 18 90 40V80H70V44Q70 34 50 34Q30 34 30 44V80Z', c);
  P.bridge = (c) => pth('M10 74H40L52 40L62 46L52 74H90V82H10Z', c) + stk('M16 66V74M84 66V74', c, 4);
  P.quay = (c) => pth('M24 22L62 22L62 56L80 56L80 64L24 64Z', c) + stk('M14 76Q24 70 34 76T54 76T74 76T94 76', c, 4) + stk('M14 86Q24 80 34 86T54 86T74 86T94 86', c, 4);
  P.curveR = (c) => stk('M40 86V54Q40 30 62 26', c, 10) + arrowHead(68, 25, 80, 14, c);
  P.curveL = (c) => stk('M60 86V54Q60 30 38 26', c, 10) + arrowHead(32, 25, 280, 14, c);
  P.curvesR = (c) => stk('M36 86V68Q36 56 52 52Q66 48 66 36V30', c, 9) + arrowHead(66, 22, 0, 13, c);
  P.curvesL = (c) => stk('M64 86V68Q64 56 48 52Q34 48 34 36V30', c, 9) + arrowHead(34, 22, 0, 13, c);
  P.descent = (c) => pth('M12 30L88 78H12Z', c) + txt('10%', 38, 64, 18, WHT);
  P.ascent = (c) => pth('M12 78L88 30V78Z', c) + txt('10%', 62, 64, 18, WHT);
  P.slip = (c) => P.carFront(c).replace('<path', '<path transform="translate(0 -14) scale(1)"') + stk('M28 80Q38 70 34 62M50 86Q58 74 54 66M70 80Q78 70 74 62', c, 4);
  P.uneven = (c) => pth('M10 74Q22 54 34 74Q46 54 58 74Q70 54 82 74L90 74V82H10Z', c);
  P.bump = (c) => pth('M10 76H30Q50 40 70 76H90V84H10Z', c);
  P.gravel = (c) => P.car(c).replace(/translate\([^)]*\)/, '') + '<circle cx="84" cy="34" r="4" fill="' + c + '"/><circle cx="88" cy="48" r="3" fill="' + c + '"/><circle cx="80" cy="22" r="3" fill="' + c + '"/>';
  P.narrowBoth = (c) => stk('M30 86V64L40 44V14M70 86V64L60 44V14', c, 7);
  P.narrowR = (c) => stk('M32 86V14M68 86V64L56 44V14', c, 7);
  P.narrowL = (c) => stk('M68 86V14M32 86V64L44 44V14', c, 7);
  P.twoWay = (c) => stk('M38 86V30', c, 9) + arrowHead(38, 22, 0, 13, c) + stk('M62 14V70', c, 9) + arrowHead(62, 78, 180, 13, c);
  P.roadworks = (c) => '<circle cx="46" cy="22" r="7" fill="' + c + '"/>' + pth('M40 30H52L60 50L74 56L72 62L56 56L54 66L62 84H54L46 70L38 84H30L40 64L42 46L34 54L30 50Z', c) + stk('M60 50L80 80', c, 4) + pth('M74 76H90L86 86H72Z', c) + pth('M14 86L24 70L34 86Z', c);
  P.excl = (c) => pth('M44 16H56L54 64H46Z', c) + '<circle cx="50" cy="78" r="7" fill="' + c + '"/>';
  P.light = (c) => '<rect x="34" y="10" width="32" height="80" rx="8" fill="' + c + '"/><circle cx="50" cy="26" r="9" fill="' + RED + '"/><circle cx="50" cy="50" r="9" fill="' + YEL + '"/><circle cx="50" cy="74" r="9" fill="#2aa84a"/>';
  P.crossX = (c) => stk('M22 22L78 78M78 22L22 78', c, 10);
  P.plus = (c) => stk('M50 14V86M14 50H86', c, 11);
  P.tJoinR = (c) => stk('M50 86V14M50 50H86', c, 11);
  P.tJoinL = (c) => stk('M50 86V14M50 50H14', c, 11);
  P.yJoinR = (c) => stk('M50 86V14M50 54L80 30', c, 11);
  P.yJoinL = (c) => stk('M50 86V14M50 54L20 30', c, 11);
  P.tJoinRr = (c) => stk('M50 86V14M50 34H86', c, 11);
  P.tJoinLr = (c) => stk('M50 86V14M50 34H14', c, 11);
  P.mainCross = (c) => stk('M50 86V14', c, 13) + stk('M20 50H80', c, 6);
  P.gate = (c) => stk('M16 40H84M16 60H84', c, 8) + stk('M22 30V70M78 30V70', c, 6);
  P.loco = (c) => pth('M12 70V46H26V32H40V46H58V36H66V46H86V70ZM30 36V46H36V36Z', c, ' fill-rule="evenodd"') + '<circle cx="28" cy="72" r="7" fill="' + c + '"/><circle cx="52" cy="72" r="7" fill="' + c + '"/><circle cx="74" cy="72" r="7" fill="' + c + '"/>' + pth('M60 30Q60 20 70 20Q74 12 82 16', 'none') + stk('M62 30Q60 18 72 18Q76 10 86 14', c, 4);
  P.rail1 = (c) => stk('M20 20L80 80M80 20L20 80', c, 9);
  P.horse = (c) => pth('M16 60Q14 46 26 46H44L52 34L60 32L64 40L58 44L56 54L48 58V78H42V62H30V78H24V62Q16 62 16 60Z', c) + '<circle cx="76" cy="66" r="12" fill="none" stroke="' + c + '" stroke-width="5"/>' + stk('M48 52H76V66', c, 4);
  P.tractor = (c) => '<circle cx="30" cy="62" r="16" fill="none" stroke="' + c + '" stroke-width="7"/><circle cx="74" cy="68" r="10" fill="none" stroke="' + c + '" stroke-width="6"/>' + pth('M22 44V22H46L52 44H82V60H46Z', c);
  P.trailer = (c) => P.car(c).replace('<path', '<path transform="translate(-10 0) scale(0.8 1)"') + pth('M66 44H90V62H66Z', c) + stk('M60 58H66', c, 3);
  P.horn = (c) => pth('M18 42H32L60 22V78L32 58H18Z', c) + stk('M70 34Q80 50 70 66M80 26Q94 50 80 74', c, 5);
  P.dangerGoods = (c) => pth('M50 16L84 50L50 84L16 50Z', 'none', ' stroke="' + c + '" stroke-width="6"') + txt('!', 50, 52, 34, c);
  P.explosive = (c) => pth('M50 14L58 36L82 30L66 48L86 62L60 62L54 86L46 64L22 74L36 54L16 42L40 40Z', c);
  P.weight = (c, v) => txt((v || 10) + 't', 50, 52, 34, c);
  P.camera = (c) => pth('M20 36H62V68H20ZM62 46L82 36V68L62 58Z', c) + '<circle cx="34" cy="44" r="4" fill="#fff"/>';
  P.house = (c) => pth('M20 52L50 24L80 52H72V80H28V52Z', c);
  P.carPed = (c) => P.house(c) + '<circle cx="64" cy="40" r="4" fill="#fff"/>';
  P.fuel = (c) => pth('M26 82V22Q26 16 32 16H56Q62 16 62 22V82ZM32 24V42H56V24Z', c, ' fill-rule="evenodd"') + stk('M62 40H70Q74 40 74 46V70Q74 76 80 76Q84 76 84 70V36L76 28', c, 4);
  P.wrench = (c) => pth('M30 18L40 28L34 34L24 24Q20 36 30 44L66 80Q72 86 78 80Q84 74 78 68L42 32Q34 22 30 18Z', c);
  P.cross = (c) => pth('M40 16H60V40H84V60H60V84H40V60H16V40H40Z', c);
  P.phone = (c) => pth('M22 30Q22 18 50 18Q78 18 78 30V36H62V30H38V36H22ZM34 44H66L74 82H26Z', c);
  P.food = (c) => stk('M30 16V84M22 16V36Q22 44 30 44Q38 44 38 36V16M66 16Q56 30 60 50H70V84', c, 5);
  P.water = (c) => pth('M44 18H56V34H70V44H30V34H44ZM50 52Q60 64 60 72Q60 82 50 82Q40 82 40 72Q40 64 50 52Z', c);
  P.bed = (c) => pth('M14 70V30H22V52H86V70H78V62H22V70ZM26 40H44V50H26Z', c);
  P.tent = (c) => pth('M50 18L86 82H14ZM50 50L38 82H62Z', c, ' fill-rule="evenodd"');
  P.tree = (c) => pth('M50 12L74 46H62L80 70H56V86H44V70H20L38 46H26Z', c);
  P.police = (c) => txt('ПОЛИЦИЯ', 50, 50, 15, c);
  P.wc = (c) => txt('WC', 50, 52, 36, c);
  P.radio = (c) => stk('M50 86V44M34 30Q50 16 66 30M24 20Q50 -2 76 20', c, 5) + '<circle cx="50" cy="42" r="6" fill="' + c + '"/>';
  P.swim = (c) => '<circle cx="66" cy="30" r="7" fill="' + c + '"/>' + pth('M20 56L50 40L60 50L76 46L78 52L58 58L50 50L30 60Z', c) + stk('M12 70Q22 62 32 70T52 70T72 70T92 70', c, 5);
  P.plug = (c) => P.fuel(c) + pth('M40 46L48 46L44 56L50 56L40 72L42 60H36Z', WHT);
  P.eco = (c) => P.tree(c);
  P.parking = (c) => txt('P', 50, 54, 68, c);
  P.taxi = (c) => txt('TAXI', 50, 52, 26, c);
  P.dead = (c) => pth('M38 86V40H62V86Z', c) + pth('M24 18H76V34H24Z', RED);
  P.speedCam = P.camera;
  P.lowfly = P.plane;
  P.queue = (c) => P.carFront(c).replace('<path', '<path transform="translate(-14 10) scale(0.7)"') + P.carFront(c).replace('<path', '<path transform="translate(30 10) scale(0.7)"') + P.carFront(c).replace('<path', '<path transform="translate(8 -16) scale(0.7)"');
  P.ditch = (c) => P.car(c).replace('<path', '<path transform="rotate(-20 50 50)"') + pth('M60 86L90 60V86Z', c);
  P.wild = P.deer;

  /* ---------- формы ---------- */
  function tri(down, picto, opt) { opt = opt || {}; /* треугольник с красной каймой */ const fill = opt.bg || WHT, d = down ? 'M8 12H92L50 92Z' : 'M50 6L94 86H6Z', din = down ? 'M22 20H78L50 74Z' : 'M50 24L80 78H20Z';
    let s = pth(d, RED, ' stroke="' + RED + '" stroke-width="4" stroke-linejoin="round"') + pth(din, fill); if (picto) s += '<g transform="translate(' + (down ? '32 22' : '32 40') + ') scale(0.36)">' + picto + '</g>'; return { w: 100, h: 96, body: s }; }
  function circ(border, bg, picto, opt) { opt = opt || {}; let s = '<circle cx="50" cy="50" r="48" fill="' + (border || bg) + '"/><circle cx="50" cy="50" r="' + (border ? 38 : 46) + '" fill="' + bg + '"/>' + (opt.stroke ? '<circle cx="50" cy="50" r="48" fill="none" stroke="#333" stroke-width="0.8"/>' : '');
    if (picto) s += '<g transform="translate(' + (opt.px === undefined ? 20 : opt.px) + ' ' + (opt.py === undefined ? 20 : opt.py) + ') scale(' + (opt.ps || 0.6) + ')">' + picto + '</g>'; if (opt.slash) s += '<path d="M24 76L76 24" stroke="' + (opt.slash) + '" stroke-width="' + (opt.slashW || 7) + '"/>'; return { w: 100, h: 100, body: s }; }
  function sq(bg, picto, opt) { opt = opt || {}; const w = opt.w || 100, h = opt.h || 100; let s = '<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="6" fill="' + bg + '" stroke="' + (opt.edge || WHT) + '" stroke-width="2"/>' + (opt.inner ? '<rect x="' + (opt.inner[0]) + '" y="' + opt.inner[1] + '" width="' + opt.inner[2] + '" height="' + opt.inner[3] + '" rx="3" fill="' + (opt.innerC || WHT) + '"/>' : '');
    if (picto) s += '<g transform="translate(' + (opt.px === undefined ? 14 : opt.px) + ' ' + (opt.py === undefined ? 14 : opt.py) + ') scale(' + (opt.ps || 0.72) + ')">' + picto + '</g>'; if (opt.slash) s += '<path d="M10 ' + (h - 10) + 'L' + (w - 10) + ' 10" stroke="' + opt.slash + '" stroke-width="7"/>'; return { w, h, body: s }; }
  function oct(t) { const k = 50 / Math.cos(Math.PI / 8), pts = []; for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; pts.push((50 + Math.cos(a) * 48).toFixed(1) + ' ' + (50 + Math.sin(a) * 48).toFixed(1)); } return { w: 100, h: 100, body: '<path d="M' + pts.join('L') + 'Z" fill="' + RED + '" stroke="' + WHT + '" stroke-width="3"/>' + txt(t, 50, 52, 28, WHT) }; }
  function diamond(end) { let s = '<path d="M50 2L98 50L50 98L2 50Z" fill="' + WHT + '" stroke="#333" stroke-width="1"/><path d="M50 14L86 50L50 86L14 50Z" fill="' + YEL + '"/>'; if (end) s += '<path d="M28 72L72 28M36 78L78 36M22 64L64 22" stroke="' + BLK + '" stroke-width="4"/>'; return { w: 100, h: 100, body: s }; }
  function endStripes(bg, num, opt) { /* знак конца зоны: белый круг с серыми полосами */ let s = '<circle cx="50" cy="50" r="48" fill="' + (bg || WHT) + '" stroke="#555" stroke-width="1.5"/>' + (num !== undefined && num !== null ? txt(num, 50, 52, 38, '#666') : '') + (opt && opt.picto ? '<g transform="translate(20 20) scale(0.6)">' + opt.picto + '</g>' : '');
    s += '<g stroke="#333" stroke-width="2.5">' + [-12, -6, 0, 6, 12].map((o) => '<path d="M' + (20 + o) + ' ' + (80 + o) + 'L' + (80 + o) + ' ' + (20 + o) + '"/>').join('') + '</g>'; return { w: 100, h: 100, body: s }; }
  /* рамка как у знаков из Affinity: чёрная кромка, белый кант, синее поле #0d69e1 (700 → 100 ед.) */
  /* панно «направления по полосам»: ячейка 100×100 на полосу; 1 — квадрат, 2 — 1×2, 3 — 1×3, 4 — 2×2, 5 — 2 сверху + 3 снизу, 6 — 2×3 */
  const PANEL_ROWS = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [2, 3], 6: [3, 3], 7: [3, 4], 8: [4, 4] };
  /* ячейка панно: массив стрелок или { svg } — знак/светофор, вписанный в ячейку */
  function panelCell(e) { if (Array.isArray(e) || !e || !e.svg) return lanesPicto([e && e.length ? e : ['S']], WHT); const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(e.svg), w = m ? +m[1] : 100, h = m ? +m[2] : 100, k = 78 / Math.max(w, h);
    return '<svg x="' + (50 - w * k / 2) + '" y="' + (50 - h * k / 2) + '" width="' + (w * k) + '" height="' + (h * k) + '" viewBox="0 0 ' + w + ' ' + h + '">' + e.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '') + '</svg>'; }
  function lanePanel(lanes) { lanes = (lanes && lanes.length ? lanes : [['S']]).slice(0, 8); const rows = PANEL_ROWS[lanes.length], cols = Math.max(...rows), CL = 100, W = cols * CL, H = rows.length * CL; let inner = '', k = 0;
    rows.forEach((m, r) => { const cw = W / m, y = r * CL; if (r) inner += '<path d="M4.3 ' + y + 'H' + (W - 4.3) + '" stroke="#fff" stroke-width="2.4"/>';
      for (let j = 0; j < m; j++, k++) { const x = j * cw; inner += '<g transform="translate(' + (x + (cw - CL) / 2) + ' ' + y + ')">' + panelCell(lanes[k]) + '</g>'; if (j) inner += '<path d="M' + x + ' ' + (y + 4.3) + 'V' + (y + CL - 4.3) + '" stroke="#fff" stroke-width="2.4"/>'; } });
    return affBlue(W, H, inner); }
  function affBlue(w, h, inner) { const e = 0.57, b = 4.29; return { w, h, body: '<rect width="' + w + '" height="' + h + '" rx="6.6" fill="#000"/><rect x="' + e + '" y="' + e + '" width="' + (w - 2 * e) + '" height="' + (h - 2 * e) + '" rx="6" fill="#fff"/><rect x="' + b + '" y="' + b + '" width="' + (w - 2 * b) + '" height="' + (h - 2 * b) + '" rx="5.1" fill="#0d69e1"/>' + inner }; }
  function rectSign(bg, w, h, inner, opt) { opt = opt || {}; return { w, h, body: '<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="5" fill="' + bg + '" stroke="' + (opt.edge || WHT) + '" stroke-width="2"/>' + (opt.edge2 ? '<rect x="5" y="5" width="' + (w - 10) + '" height="' + (h - 10) + '" rx="3" fill="none" stroke="' + opt.edge2 + '" stroke-width="2.5"/>' : '') + inner }; }
  const plate = (inner, w, h) => rectSign(WHT, w || 100, h || 50, inner, { edge: BLK });
  const blueSq = (picto, opt) => sq(BLUE, picto, opt);
  const blueSqWhite = (picto, opt) => sq(BLUE, picto, Object.assign({ inner: [16, 16, 68, 68], innerC: WHT, px: 22, py: 22, ps: 0.56 }, opt || {}));
  const lanesPicto = (arr, c) => { /* стрелки по полосам: arr — массив наборов 'S','L','R','U' */ const n = arr.length, w = 84 / n; let s = ''; arr.forEach((set, i) => { const x0 = 8 + i * w, sc = Math.min(0.9, w / 70); const pick = set.includes('U') ? P.uturn : set.includes('S') && set.includes('R') ? P.upRight : set.includes('S') && set.includes('L') ? P.upLeft : set.includes('L') && set.includes('R') ? P.leftRight : set.includes('R') ? P.right : set.includes('L') ? P.left : P.up;
      s += '<g transform="translate(' + (x0 + (w - 100 * sc) / 2) + ' ' + (50 - 50 * sc) + ') scale(' + sc + ')">' + pick(c) + '</g>'; if (i) s += '<path d="M' + x0 + ' 14V86" stroke="' + c + '" stroke-width="2" stroke-dasharray="6 5"/>'; }); return s; };

  /* ---------- каталог: [код, название, группа, построитель(opt), действие в симуляции] ---------- */
  const G = { 1: 'Предупреждающие', 2: 'Приоритета', 3: 'Запрещающие', 4: 'Предписывающие', 5: 'Информационно-указательные', 6: 'Сервиса', 7: 'Таблички' };
  const W = (p) => () => tri(false, p ? p(BLK) : ''), PR = (p, o) => (opt) => circ(RED, WHT, p ? (typeof p === 'function' ? p(BLK, opt && opt.val) : p) : '', o);
  const C = [];
  const add = (code, name, build, sim, extra) => C.push(Object.assign({ code, name, g: +code.split('.')[0], build, sim: sim || null }, extra || {}));
  /* Глава 1 */
  add('1.1', 'Железнодорожный переезд со шлагбаумом', W(P.gate), null);
  add('1.2', 'Железнодорожный переезд без шлагбаума', W(P.loco), null);
  add('1.3.1', 'Однопутная железная дорога', () => ({ w: 100, h: 100, body: '<g transform="rotate(45 50 50)"><rect x="4" y="38" width="92" height="24" fill="' + WHT + '" stroke="' + RED + '" stroke-width="4"/><rect x="38" y="4" width="24" height="92" fill="' + WHT + '" stroke="' + RED + '" stroke-width="4"/><rect x="40" y="40" width="20" height="20" fill="' + WHT + '"/></g>' }));
  add('1.3.2', 'Многопутная железная дорога', () => ({ w: 100, h: 110, body: '<g transform="rotate(45 50 50)"><rect x="4" y="38" width="92" height="24" fill="' + WHT + '" stroke="' + RED + '" stroke-width="4"/><rect x="38" y="4" width="24" height="92" fill="' + WHT + '" stroke="' + RED + '" stroke-width="4"/></g><path d="M38 100L50 88L62 100" fill="none" stroke="' + RED + '" stroke-width="6"/>' }));
  ['1.4.1', '1.4.2', '1.4.3', '1.4.4', '1.4.5', '1.4.6'].forEach((c, i) => add(c, 'Приближение к железнодорожному переезду', () => { const n = 3 - (i % 3), fl = i >= 3; let s = '<rect x="1" y="1" width="38" height="138" fill="' + WHT + '" stroke="#333" stroke-width="1"/>'; for (let k = 0; k < n; k++) { const y = 30 + k * 36; s += '<path d="' + (fl ? 'M38 ' + y + 'L2 ' + (y - 16) + 'V' + (y - 2) + 'L38 ' + (y + 14) + 'Z' : 'M2 ' + y + 'L38 ' + (y - 16) + 'V' + (y - 2) + 'L2 ' + (y + 14) + 'Z') + '" fill="' + RED + '"/>'; } return { w: 40, h: 140, body: s }; }));
  add('1.5', 'Пересечение с трамвайной линией', W(P.tram));
  add('1.6', 'Пересечение равнозначных дорог', W(P.crossX));
  add('1.7', 'Пересечение с круговым движением', W((c) => ringArrows(c)));
  add('1.8', 'Светофорное регулирование', () => tri(false, P.light(BLK)));
  add('1.9', 'Разводной мост', W(P.bridge));
  add('1.10', 'Выезд на набережную', W(P.quay));
  add('1.11.1', 'Опасный поворот (направо)', W(P.curveR)); add('1.11.2', 'Опасный поворот (налево)', W(P.curveL));
  add('1.12.1', 'Опасные повороты (с первым направо)', W(P.curvesR)); add('1.12.2', 'Опасные повороты (с первым налево)', W(P.curvesL));
  add('1.13', 'Крутой спуск', W(P.descent)); add('1.14', 'Крутой подъём', W(P.ascent));
  add('1.15', 'Скользкая дорога', W(P.slip)); add('1.16', 'Неровная дорога', W(P.uneven)); add('1.16.1', 'Искусственная неровность', W(P.bump), { kind: 'slow', v: 20 });
  add('1.17', 'Выброс гравия', W(P.gravel));
  add('1.18.1', 'Сужение дороги (с обеих сторон)', W(P.narrowBoth)); add('1.18.2', 'Сужение дороги (справа)', W(P.narrowR)); add('1.18.3', 'Сужение дороги (слева)', W(P.narrowL));
  add('1.19', 'Двустороннее движение', W(P.twoWay)); add('1.20', 'Пешеходный переход', W(P.walk)); add('1.21', 'Дети', W(P.children));
  add('1.22', 'Пересечение с велосипедной дорожкой', W(P.bike)); add('1.23', 'Дорожные работы', W(P.roadworks)); add('1.24', 'Перегон скота', W(P.cow)); add('1.25', 'Дикие животные', W(P.deer));
  add('1.26', 'Падение камней', W(P.rocks)); add('1.27', 'Боковой ветер', W(P.wind)); add('1.28', 'Низколетящие самолёты', W(P.plane)); add('1.29', 'Тоннель', W(P.tunnel)); add('1.30', 'Прочие опасности', W(P.excl));
  const chev = (n, dir) => () => { let s = ''; for (let k = 0; k < n; k++) { const x = 12 + k * (76 / n) + 6; s += '<path d="' + (dir > 0 ? 'M' + x + ' 12L' + (x + 18) + ' 30L' + x + ' 48' : 'M' + (x + 18) + ' 12L' + x + ' 30L' + (x + 18) + ' 48') + '" fill="none" stroke="' + WHT + '" stroke-width="7"/>'; } return rectSign(RED, 100, 60, s); };
  add('1.31.1', 'Направление поворота (направо)', chev(1, 1)); add('1.31.2', 'Направление поворота (налево)', chev(1, -1)); add('1.31.3', 'Направление поворота (на Т-образном)', () => rectSign(RED, 100, 60, '<path d="M30 12L12 30L30 48M70 12L88 30L70 48" fill="none" stroke="' + WHT + '" stroke-width="7"/>'));
  add('1.31.4', 'Направление поворота (направо, несколько)', chev(3, 1)); add('1.31.5', 'Направление поворота (налево, несколько)', chev(3, -1));
  const stripes = (k) => () => { let s = ''; for (let i = -3; i < 8; i++) s += '<path d="M' + (i * 16) + ' ' + (k === 0 ? 100 : 0) + 'L' + (i * 16 + 40) + ' ' + (k === 0 ? 0 : 100) + '" stroke="' + RED + '" stroke-width="7"/>'; return { w: 40, h: 100, body: '<clipPath id="cs' + k + '"><rect x="1" y="1" width="38" height="98"/></clipPath><rect x="1" y="1" width="38" height="98" fill="' + WHT + '" stroke="#333"/><g clip-path="url(#cs' + k + ')">' + s + '</g>' }; };
  add('1.32.1', 'Объезд препятствия (справа)', stripes(0)); add('1.32.2', 'Объезд препятствия (слева)', stripes(1)); add('1.32.3', 'Объезд препятствия (с обеих сторон)', () => ({ w: 100, h: 40, body: '<rect x="1" y="1" width="98" height="38" fill="' + WHT + '" stroke="#333"/><path d="M8 20L28 6M8 20L28 34M50 6V34M92 20L72 6M92 20L72 34" stroke="' + RED + '" stroke-width="6" fill="none"/>' }));
  add('1.33', 'Опасная обочина', W(P.ditch)); add('1.34', 'Затор', W(P.queue));
  /* Глава 2 */
  add('2.1', 'Главная дорога', () => diamond(false), { kind: 'main' }); add('2.2', 'Конец главной дороги', () => diamond(true), { kind: 'mainEnd' });
  add('2.3.1', 'Пересечение со второстепенной дорогой', W(P.mainCross));
  [['2.3.2', P.tJoinR], ['2.3.3', P.tJoinL], ['2.3.4', P.yJoinR], ['2.3.5', P.yJoinL], ['2.3.6', P.tJoinRr], ['2.3.7', P.tJoinLr]].forEach(([c, p]) => add(c, 'Примыкание второстепенной дороги', () => tri(false, stk('M50 86V14', BLK, 13) + p(BLK).replace('stroke-width="11"', 'stroke-width="6"'))));
  add('2.4', 'Уступите дорогу', () => tri(true, ''), { kind: 'yield' }); add('2.5', 'Движение без остановки запрещено', () => oct('STOP'), { kind: 'stop' });
  add('2.6', 'Преимущество встречного движения', PR((c) => stk('M36 86V30', c, 9) + arrowHead(36, 22, 0, 13, c) + stk('M64 14V70', RED, 9) + arrowHead(64, 78, 180, 13, RED)));
  add('2.7', 'Преимущество перед встречным движением', () => blueSq(stk('M36 14V70', RED, 9) + arrowHead(36, 78, 180, 13, RED) + stk('M64 86V30', WHT, 9) + arrowHead(64, 22, 0, 13, WHT)));
  /* Глава 3 */
  add('3.1', 'Въезд запрещён', () => ({ w: 100, h: 100, body: '<circle cx="50" cy="50" r="48" fill="' + RED + '"/><rect x="16" y="41" width="68" height="18" fill="' + WHT + '"/>' }), { kind: 'noEntry' });
  add('3.2', 'Движение запрещено', PR(null), { kind: 'noTraffic' });
  add('3.3', 'Движение механических транспортных средств запрещено', PR((c) => P.car(c) + '<g transform="translate(0 0)"></g>' + P.moto(c).replace('<circle', '<circle transform="translate(0 0)"').slice(0, 0)), { kind: 'deny', groups: ['car', 'truck', 'bus', 'moto'] });
  add('3.4', 'Движение грузовых автомобилей запрещено', PR(P.truck), { kind: 'deny', groups: ['truck'] });
  add('3.5', 'Движение мотоциклов запрещено', PR(P.moto), { kind: 'deny', groups: ['moto'] });
  add('3.6', 'Движение тракторов запрещено', PR(P.tractor)); add('3.7', 'Движение с прицепом запрещено', PR(P.trailer)); add('3.8', 'Движение гужевых повозок запрещено', PR(P.horse));
  add('3.9', 'Движение на велосипедах запрещено', PR(P.bike), { kind: 'deny', groups: ['bike'] }); add('3.10', 'Движение пешеходов запрещено', PR(P.walk));
  const num = (def, unit) => (opt) => circ(RED, WHT, txt(((opt && opt.val) || def) + (unit || ''), 50, 52, String((opt && opt.val) || def).length > 2 ? 30 : 40, BLK, 700), { px: 0, py: 0, ps: 1 });
  add('3.11', 'Ограничение массы', num(10, 't'), null, { param: 'val', unit: 'т', def: 10 }); add('3.12', 'Ограничение нагрузки на ось', num(6, 't'), null, { param: 'val', unit: 'т', def: 6 });
  add('3.13', 'Ограничение высоты', num('3.5', ''), null, { param: 'val', unit: 'м', def: 3.5 }); add('3.14', 'Ограничение ширины', num('2.5', ''), null, { param: 'val', unit: 'м', def: 2.5 }); add('3.15', 'Ограничение длины', num(10, 'm'), null, { param: 'val', unit: 'м', def: 10 });
  add('3.16', 'Ограничение минимальной дистанции', num(70, 'm'), null, { param: 'val', unit: 'м', def: 70 });
  add('3.17.1', 'Таможня', PR(txt('ТАМОЖНЯ', 50, 50, 15, BLK)), { kind: 'stop' }); add('3.17.2', 'Опасность', () => ({ w: 100, h: 100, body: '<circle cx="50" cy="50" r="48" fill="' + RED + '"/><circle cx="50" cy="50" r="38" fill="' + WHT + '"/><rect x="18" y="42" width="64" height="16" fill="' + RED + '"/>' }), { kind: 'stop' });
  add('3.17.3', 'Контроль', PR(txt('КОНТРОЛЬ', 50, 50, 14, BLK)), { kind: 'stop' });
  add('3.18.1', 'Поворот направо запрещён', PR(P.right, { slash: RED }), { kind: 'noTurn', turns: ['R'] }); add('3.18.2', 'Поворот налево запрещён', PR(P.left, { slash: RED }), { kind: 'noTurn', turns: ['L'] });
  add('3.19', 'Разворот запрещён', PR(P.uturn, { slash: RED }), { kind: 'noTurn', turns: ['U'] });
  add('3.20', 'Обгон запрещён', PR(() => '<g transform="translate(-2 6) scale(0.56)">' + P.carFront(RED) + '</g><g transform="translate(46 6) scale(0.56)">' + P.carFront(BLK) + '</g>'), { kind: 'noOvertake' });
  add('3.21', 'Конец зоны запрещения обгона', () => endStripes(WHT, null), { kind: 'overtakeEnd' });
  add('3.22', 'Обгон грузовым автомобилям запрещён', PR(() => '<g transform="translate(-4 8) scale(0.56)">' + P.truck(RED) + '</g><g transform="translate(46 6) scale(0.56)">' + P.carFront(BLK) + '</g>'), { kind: 'noOvertake', groups: ['truck'] }); add('3.23', 'Конец зоны запрещения обгона грузовым автомобилям', () => endStripes(WHT, null), { kind: 'overtakeEnd' });
  add('3.24', 'Ограничение максимальной скорости', num(40), { kind: 'speed' }, { param: 'val', unit: 'км/ч', def: 40 });
  add('3.25', 'Конец зоны ограничения максимальной скорости', (opt) => endStripes(WHT, (opt && opt.val) || 40), { kind: 'speedEnd' }, { param: 'val', unit: 'км/ч', def: 40 });
  add('3.26', 'Подача звукового сигнала запрещена', PR(P.horn, { slash: RED }), { kind: 'noHorn' });
  add('3.27', 'Остановка запрещена', () => ({ w: 100, h: 100, body: '<circle cx="50" cy="50" r="48" fill="' + RED + '"/><circle cx="50" cy="50" r="38" fill="' + BLUE + '"/><path d="M24 24L76 76M76 24L24 76" stroke="' + RED + '" stroke-width="9"/>' }), { kind: 'noStop' });
  add('3.28', 'Стоянка запрещена', () => ({ w: 100, h: 100, body: '<circle cx="50" cy="50" r="48" fill="' + RED + '"/><circle cx="50" cy="50" r="38" fill="' + BLUE + '"/><path d="M24 76L76 24" stroke="' + RED + '" stroke-width="9"/>' }), { kind: 'noPark' });
  add('3.29', 'Стоянка запрещена по нечётным числам месяца', () => ({ w: 100, h: 100, body: '<circle cx="50" cy="50" r="48" fill="' + RED + '"/><circle cx="50" cy="50" r="38" fill="' + BLUE + '"/><path d="M24 76L76 24" stroke="' + RED + '" stroke-width="9"/><path d="M50 30V70" stroke="' + WHT + '" stroke-width="6"/>' }), { kind: 'noPark' });
  add('3.30', 'Стоянка запрещена по чётным числам месяца', () => ({ w: 100, h: 100, body: '<circle cx="50" cy="50" r="48" fill="' + RED + '"/><circle cx="50" cy="50" r="38" fill="' + BLUE + '"/><path d="M24 76L76 24" stroke="' + RED + '" stroke-width="9"/><path d="M42 30V70M58 30V70" stroke="' + WHT + '" stroke-width="6"/>' }), { kind: 'noPark' });
  add('3.31', 'Конец зоны всех ограничений', () => endStripes(WHT, null), { kind: 'allEnd' });
  add('3.32', 'Движение с опасными грузами запрещено', PR(P.dangerGoods)); add('3.33', 'Движение со взрывчатыми грузами запрещено', PR(P.explosive));
  /* Глава 4 */
  const M = (p, sim, extra) => [(opt) => circ(null, BLUE, p(WHT, opt && opt.val), { px: 14, py: 14, ps: 0.72 }), sim, extra];
  const add4 = (code, name, p, sim, extra) => { const [b, s, e] = M(p, sim, extra); add(code, name, b, s, e); };
  add4('4.1.1', 'Движение прямо', P.up, { kind: 'only', turns: ['S'] }); add4('4.1.2', 'Движение направо', P.right, { kind: 'only', turns: ['R'] }); add4('4.1.3', 'Движение налево', P.left, { kind: 'only', turns: ['L', 'U'] });
  add4('4.1.4', 'Движение прямо или направо', P.upRight, { kind: 'only', turns: ['S', 'R'] }); add4('4.1.5', 'Движение прямо или налево', P.upLeft, { kind: 'only', turns: ['S', 'L', 'U'] }); add4('4.1.6', 'Движение направо или налево', P.leftRight, { kind: 'only', turns: ['L', 'R', 'U'] });
  add4('4.2.1', 'Объезд препятствия справа', P.downRight); add4('4.2.2', 'Объезд препятствия слева', P.downLeft); add4('4.2.3', 'Объезд препятствия справа или слева', P.bothDown);
  add4('4.3', 'Круговое движение', (c) => ringArrows(c), { kind: 'ring' });
  add4('4.4', 'Движение легковых автомобилей', P.car); add4('4.5', 'Велосипедная дорожка или полоса', P.bike);
  add('4.5.1', 'Конец велосипедной дорожки или полосы', (opt) => circ(null, BLUE, P.bike(WHT), { px: 14, py: 14, ps: 0.72, slash: RED }));
  add('4.5.4', 'Пешеходная и велосипедная дорожка с разделением (вело слева)', () => blueSq('<g transform="translate(0 0) scale(0.5)">' + P.bike(WHT) + '</g><g transform="translate(50 0) scale(0.5)">' + P.walk(WHT) + '</g><path d="M50 0V50" stroke="#fff" stroke-width="4"/>', { ps: 1.44, px: -22, py: 14 }));
  add('4.5.5', 'Пешеходная и велосипедная дорожка с разделением (вело справа)', () => blueSq('<g transform="translate(0 0) scale(0.5)">' + P.walk(WHT) + '</g><g transform="translate(50 0) scale(0.5)">' + P.bike(WHT) + '</g><path d="M50 0V50" stroke="#fff" stroke-width="4"/>', { ps: 1.44, px: -22, py: 14 }));
  add('4.5.6', 'Конец пешеходной и велосипедной дорожки с разделением', () => { const b = blueSq('<g transform="scale(0.5)">' + P.bike(WHT) + '</g><g transform="translate(50 0) scale(0.5)">' + P.walk(WHT) + '</g>', { ps: 1.44, px: -22, py: 14, slash: RED }); return b; });
  add('4.5.7', 'Конец пешеходной и велосипедной дорожки с разделением', () => blueSq('<g transform="scale(0.5)">' + P.walk(WHT) + '</g><g transform="translate(50 0) scale(0.5)">' + P.bike(WHT) + '</g>', { ps: 1.44, px: -22, py: 14, slash: RED }));
  add4('4.6', 'Пешеходная дорожка', P.walk);
  add('4.7', 'Ограничение минимальной скорости', (opt) => circ(null, BLUE, txt((opt && opt.val) || 40, 50, 52, 42, WHT), { px: 0, py: 0, ps: 1 }), { kind: 'minSpeed' }, { param: 'val', unit: 'км/ч', def: 40 });
  add('4.8', 'Конец зоны ограничения минимальной скорости', (opt) => circ(null, BLUE, txt((opt && opt.val) || 40, 50, 52, 42, WHT), { px: 0, py: 0, ps: 1, slash: RED }), null, { param: 'val', unit: 'км/ч', def: 40 });
  ['4.9.1', '4.9.2', '4.9.3'].forEach((c, i) => add4(c, 'Направление движения ТС с опасными грузами', [P.up, P.right, P.left][i]));
  /* Глава 5 */
  const BS = (p, opt) => () => blueSq(p ? p(WHT) : '', opt);
  const BSW = (p, opt) => () => blueSqWhite(p ? p(BLK) : '', opt);
  add('5.1', 'Автомагистраль', () => sq(GRN, '<path d="M30 86L42 20H58L70 86Z" fill="' + WHT + '"/><path d="M50 30V46M50 56V72" stroke="' + GRN + '" stroke-width="5"/><path d="M16 26H84" stroke="' + WHT + '" stroke-width="5"/><path d="M28 26V40M72 26V40" stroke="' + WHT + '" stroke-width="5"/>', { px: 0, py: 0, ps: 1 }));
  add('5.2', 'Конец автомагистрали', () => sq(GRN, '<path d="M30 86L42 20H58L70 86Z" fill="' + WHT + '"/><path d="M16 26H84" stroke="' + WHT + '" stroke-width="5"/>', { px: 0, py: 0, ps: 1, slash: RED }));
  add('5.3', 'Дорога для автомобилей', BS(P.car)); add('5.4', 'Конец дороги для автомобилей', () => blueSq(P.car(WHT), { slash: RED }));
  add('5.5', 'Дорога с односторонним движением', BS(P.up), { kind: 'oneway' }); add('5.6', 'Конец дороги с односторонним движением', () => blueSq(P.up(WHT), { slash: RED }));
  add('5.7.1', 'Выезд на дорогу с односторонним движением (направо)', () => rectSign(BLUE, 140, 60, stk('M18 30H110', WHT, 12) + arrowHead(118, 30, 90, 18, WHT))); add('5.7.2', 'Выезд на дорогу с односторонним движением (налево)', () => rectSign(BLUE, 140, 60, stk('M122 30H30', WHT, 12) + arrowHead(22, 30, 270, 18, WHT)));
  add('5.8.1', 'Направления движения по полосам', (opt) => lanePanel((opt && opt.lanes) || [['L'], ['S'], ['S', 'R']]), { kind: 'lanes' }, { param: 'lanes' });
  add('5.8.2', 'Направления движения по полосе', (opt) => affBlue(100, 100, lanesPicto([(opt && opt.lanes && opt.lanes[0]) || ['S', 'R']], WHT)), { kind: 'lane' }, { param: 'lane' });
  add('5.8.3', 'Начало полосы', () => blueSq(stk('M34 86V26', WHT, 9) + arrowHead(34, 18, 0, 13, WHT) + stk('M70 86V60L62 42V26', WHT, 9) + arrowHead(62, 18, 0, 13, WHT)));
  add('5.8.4', 'Начало полосы (слева)', () => blueSq(P.up(WHT))); /* рисунок — signs_art.js */
  add('5.8.5', 'Конец полосы', () => blueSq(stk('M34 86V26', WHT, 9) + arrowHead(34, 18, 0, 13, WHT) + stk('M66 86V56L42 34', WHT, 9)));
  add('5.8.6', 'Конец полосы (слева)', () => blueSq(P.up(WHT)));
  add('5.8.7', 'Направления движения по полосам (одна встречная)', () => rectSign(BLUE, 140, 60, '')); add('5.8.8', 'Направления движения по полосам (две встречные)', () => rectSign(BLUE, 140, 60, ''));
  add('5.8.9', 'Ограничение скорости на различных полосах', (opt) => rectSign(BLUE, 140, 100, '<circle cx="40" cy="50" r="22" fill="' + WHT + '" stroke="' + RED + '" stroke-width="6"/>' + txt('60', 40, 51, 20, BLK) + '<circle cx="100" cy="50" r="22" fill="' + WHT + '" stroke="' + RED + '" stroke-width="6"/>' + txt('40', 100, 51, 20, BLK)));
  add('5.9', 'Полоса для маршрутных транспортных средств', BS(P.bus), { kind: 'busLane' }); add('5.9.1', 'Конец полосы для маршрутных ТС', () => blueSq(P.bus(WHT), { slash: RED }));
  add('5.10.1', 'Дорога с полосой для маршрутных ТС', () => rectSign(BLUE, 140, 100, stk('M40 86V24', WHT, 8) + arrowHead(40, 16, 0, 12, WHT) + stk('M100 14V76', WHT, 8) + arrowHead(100, 84, 180, 12, WHT) + '<g transform="translate(66 30) scale(0.32)">' + P.bus(WHT) + '</g>'));
  add('5.10.2', 'Выезд на дорогу с полосой для маршрутных ТС (налево)', BS(P.bus)); add('5.10.3', 'Выезд на дорогу с полосой для маршрутных ТС (направо)', BS(P.bus));
  add('5.10.5', 'Дорога с полосой для велосипедистов', () => rectSign(BLUE, 140, 100, stk('M40 86V24', WHT, 8) + arrowHead(40, 16, 0, 12, WHT) + '<g transform="translate(68 30) scale(0.4)">' + P.bike(WHT) + '</g>'));
  add('5.11.1', 'Место для разворота', BS(P.uturn)); add('5.11.2', 'Зона для разворота', () => rectSign(BLUE, 100, 130, '<g transform="translate(10 6) scale(0.8)">' + P.uturn(WHT) + '</g>' + txt('150 м', 50, 112, 18, WHT)));
  add('5.12', 'Место остановки автобуса и (или) троллейбуса', () => rectSign(BLUE, 100, 120, '<rect x="10" y="10" width="80" height="80" fill="' + WHT + '"/><g transform="translate(14 14) scale(0.72)">' + P.bus(BLK) + '</g>' + txt('A', 50, 106, 16, WHT)), { kind: 'busStop' });
  add('5.13', 'Место остановки трамвая', () => rectSign(BLUE, 100, 120, '<rect x="10" y="10" width="80" height="80" fill="' + WHT + '"/><g transform="translate(14 14) scale(0.72)">' + P.tram(BLK) + '</g>' + txt('T', 50, 106, 16, WHT)), { kind: 'tramStop' });
  add('5.14', 'Место стоянки легковых такси', BS(P.taxi)); add('5.15', 'Место стоянки', BS(P.parking), { kind: 'parking' });
  const ped516 = (flip) => () => blueSq('<path d="M50 10L90 84H10Z" fill="' + WHT + '"/><g transform="translate(' + (flip ? '76 26) scale(-0.5 0.5)' : '24 26) scale(0.5)') + '">' + P.walk(BLK) + '</g><path d="M14 80H86" stroke="' + BLK + '" stroke-width="3" stroke-dasharray="6 4"/>', { px: 0, py: 0, ps: 1 });
  add('5.16.1', 'Пешеходный переход', ped516(false), { kind: 'crossing' }); add('5.16.2', 'Пешеходный переход', ped516(true), { kind: 'crossing' });
  add('5.17.1', 'Подземный пешеходный переход', BS((c) => P.walk(c).replace('<circle', '<circle') + stk('M14 60H30L42 86M86 60H70L58 86', c, 5)));
  add('5.17.2', 'Подземный пешеходный переход', BS((c) => P.walk(c) + stk('M14 60H30L42 86M86 60H70L58 86', c, 5)));
  add('5.17.3', 'Надземный пешеходный переход', BS((c) => P.walk(c) + stk('M14 40H30L42 14M86 40H70L58 14', c, 5)));
  add('5.17.4', 'Надземный пешеходный переход', BS((c) => P.walk(c) + stk('M14 40H30L42 14M86 40H70L58 14', c, 5)));
  add('5.18', 'Рекомендуемая скорость', (opt) => blueSq(txt((opt && opt.val) || 50, 50, 52, 44, WHT), { px: 0, py: 0, ps: 1 }), { kind: 'advisory' }, { param: 'val', unit: 'км/ч', def: 50 });
  add('5.19.1', 'Тупик', () => blueSq(P.dead(WHT), { px: 0, py: 0, ps: 1 })); add('5.19.2', 'Тупик (направо)', () => blueSq(stk('M30 86V40H70', WHT, 12) + pth('M72 26V54H82V26Z', RED), { px: 0, py: 0, ps: 1 })); add('5.19.3', 'Тупик (налево)', () => blueSq(stk('M70 86V40H30', WHT, 12) + pth('M18 26V54H28V26Z', RED), { px: 0, py: 0, ps: 1 }));
  add('5.20.1', 'Предварительный указатель направлений', (opt) => rectSign(BLUE, 160, 110, stk('M80 100V24', WHT, 10) + arrowHead(80, 14, 0, 14, WHT) + stk('M80 60H30', WHT, 8) + arrowHead(22, 60, 270, 12, WHT) + stk('M80 60H130', WHT, 8) + arrowHead(138, 60, 90, 12, WHT) + txt((opt && opt.text) || 'Центр', 80, 8 + 0, 0.1, WHT)), null, { param: 'text' });
  add('5.20.2', 'Предварительный указатель направления', (opt) => rectSign(BLUE, 160, 60, txt((opt && opt.text) || 'Центр', 70, 30, 22, WHT) + stk('M130 30H150', WHT, 6)), null, { param: 'text' });
  add('5.20.3', 'Схема движения', () => rectSign(BLUE, 120, 120, stk('M60 110V20M60 60H20M60 40H100V80', WHT, 8)));
  add('5.21.1', 'Указатель направления', (opt) => ({ w: 180, h: 50, body: '<path d="M2 2H150L178 25L150 48H2Z" fill="' + BLUE + '" stroke="' + WHT + '" stroke-width="2"/>' + txt((opt && opt.text) || 'Центр', 80, 26, 22, WHT) }), null, { param: 'text' });
  add('5.21.2', 'Указатель направлений', (opt) => rectSign(BLUE, 180, 90, txt('↑ ' + ((opt && opt.text) || 'Центр'), 90, 28, 20, WHT) + txt('→ Аэропорт', 90, 62, 20, WHT)), null, { param: 'text' });
  add('5.22', 'Начало населённого пункта', (opt) => rectSign(WHT, 200, 70, txt((opt && opt.text) || 'АЛМАТЫ', 100, 36, 28, BLK), { edge: BLK, edge2: BLK }), { kind: 'city' }, { param: 'text' });
  add('5.22а', 'Начало населённого пункта (со стрелкой)', (opt) => rectSign(WHT, 200, 70, txt((opt && opt.text) || 'АЛМАТЫ', 100, 36, 28, BLK), { edge: BLK, edge2: BLK }), { kind: 'city' }, { param: 'text' });
  add('5.23', 'Конец населённого пункта', (opt) => { const r = rectSign(WHT, 200, 70, txt((opt && opt.text) || 'АЛМАТЫ', 100, 36, 28, BLK), { edge: BLK, edge2: BLK }); r.body += '<path d="M14 62L186 8" stroke="' + RED + '" stroke-width="7"/>'; return r; }, { kind: 'cityEnd' }, { param: 'text' });
  add('5.23а', 'Конец населённого пункта', (opt) => { const r = rectSign(WHT, 200, 70, txt((opt && opt.text) || 'АЛМАТЫ', 100, 36, 28, BLK), { edge: BLK, edge2: BLK }); r.body += '<path d="M14 62L186 8" stroke="' + RED + '" stroke-width="7"/>'; return r; }, { kind: 'cityEnd' }, { param: 'text' });
  add('5.24', 'Начало населённого пункта (синий)', (opt) => rectSign(BLUE, 200, 70, txt((opt && opt.text) || 'Талгар', 100, 36, 28, WHT)), null, { param: 'text' });
  add('5.25', 'Конец населённого пункта (синий)', (opt) => { const r = rectSign(BLUE, 200, 70, txt((opt && opt.text) || 'Талгар', 100, 36, 28, WHT)); r.body += '<path d="M14 62L186 8" stroke="' + RED + '" stroke-width="7"/>'; return r; }, null, { param: 'text' });
  add('5.26', 'Наименование объекта', (opt) => rectSign(BLUE, 200, 50, txt((opt && opt.text) || 'р. Есентай', 100, 26, 22, WHT)), null, { param: 'text' });
  add('5.27', 'Указатель расстояний', (opt) => rectSign(BLUE, 200, 90, txt((opt && opt.text) || 'Талгар 25', 100, 28, 20, WHT) + txt('Есик 54', 100, 62, 20, WHT)), null, { param: 'text' });
  add('5.28', 'Километровый знак', (opt) => rectSign(WHT, 60, 50, txt((opt && opt.val) || 12, 30, 26, 24, BLK), { edge: BLK }), null, { param: 'val', unit: 'км', def: 12 });
  add('5.29.1', 'Номер маршрута', (opt) => rectSign(BLUE, 80, 50, txt((opt && opt.text) || 'М-39', 40, 26, 22, WHT)), null, { param: 'text' });
  add('5.29.2', 'Номер маршрута', (opt) => rectSign(GRN, 80, 50, txt((opt && opt.text) || 'Е-40', 40, 26, 22, WHT)), null, { param: 'text' });
  ['5.30.1', '5.30.2', '5.30.3'].forEach((c, i) => add(c, 'Направление движения для грузовых автомобилей', () => blueSq('<g transform="translate(10 4) scale(0.8)">' + P.truck(WHT) + '</g>' + '<g transform="translate(20 50) scale(0.5)">' + [P.up, P.right, P.left][i](WHT) + '</g>', { px: 0, py: 0, ps: 1 })));
  add('5.31', 'Схема объезда', () => rectSign(YEL, 120, 120, stk('M20 100V60H60V20M60 60H100V100', BLK, 8), { edge: BLK }));
  ['5.32.1', '5.32.2', '5.32.3'].forEach((c, i) => add(c, 'Направление объезда', () => rectSign(YEL, 140, 60, i === 2 ? stk('M70 54V18', BLK, 10) + arrowHead(70, 10, 0, 14, BLK) : stk(i === 0 ? 'M20 30H110' : 'M120 30H30', BLK, 10) + arrowHead(i === 0 ? 120 : 20, 30, i === 0 ? 90 : 270, 16, BLK), { edge: BLK })));
  add('5.33', 'Стоп-линия', () => blueSq(stk('M20 70H80', WHT, 10) + stk('M50 60V20', WHT, 7) + arrowHead(50, 64, 180, 11, WHT) + txt('STOP', 50, 88, 14, WHT), { px: 0, py: 0, ps: 1 }), { kind: 'stopLine' });
  add('5.34.1', 'Предварительный указатель перестроения (направо)', () => blueSq(stk('M34 86V60L66 36V14', WHT, 9) + stk('M34 14V40', WHT, 9), { px: 0, py: 0, ps: 1 }));
  add('5.34.2', 'Предварительный указатель перестроения (налево)', () => blueSq(stk('M66 86V60L34 36V14', WHT, 9) + stk('M66 14V40', WHT, 9), { px: 0, py: 0, ps: 1 }));
  add('5.35', 'Реверсивное движение', BS(P.updown), { kind: 'reverse' }); add('5.36', 'Конец реверсивного движения', () => blueSq(P.updown(WHT), { slash: RED })); add('5.37', 'Выезд на дорогу с реверсивным движением', BS(P.updown));
  add('5.38', 'Жилая зона', () => rectSign(BLUE, 100, 130, '<rect x="8" y="8" width="84" height="114" fill="' + WHT + '"/><g transform="translate(12 10) scale(0.76)">' + P.house(BLUE) + P.walk(BLK).replace('<circle', '<circle transform="translate(-10 0) scale(0.6)"').replace('<path', '<path transform="translate(-10 0) scale(0.6)"') + '</g><g transform="translate(20 74) scale(0.5)">' + P.car(BLK) + '</g>'), { kind: 'living', v: 20 });
  add('5.39', 'Конец жилой зоны', () => { const r = rectSign(BLUE, 100, 130, '<rect x="8" y="8" width="84" height="114" fill="' + WHT + '"/><g transform="translate(12 10) scale(0.76)">' + P.house(BLUE) + '</g><g transform="translate(20 74) scale(0.5)">' + P.car(BLK) + '</g>'); r.body += '<path d="M10 120L90 10" stroke="' + RED + '" stroke-width="7"/>'; return r; }, { kind: 'livingEnd' });
  add('5.40', 'Общие ограничения максимальной скорости', () => rectSign(BLUE, 160, 110, '<circle cx="40" cy="55" r="26" fill="' + WHT + '" stroke="' + RED + '" stroke-width="6"/>' + txt('60', 40, 56, 22, BLK) + '<circle cx="120" cy="55" r="26" fill="' + WHT + '" stroke="' + RED + '" stroke-width="6"/>' + txt('90', 120, 56, 22, BLK)));
  add('5.41', 'Площадка для аварийной остановки', BS((c) => txt('SOS', 50, 52, 30, c)));
  add('5.42', 'Фотовидеофиксация', BS(P.camera), { kind: 'camera' });
  add('5.43', 'Искусственная неровность', () => blueSq('<path d="M50 8L92 88H8Z" fill="' + WHT + '"/><g transform="translate(26 42) scale(0.48)">' + P.bump(BLK) + '</g>', { px: 0, py: 0, ps: 1 }), { kind: 'slow', v: 20 });
  add('5.44', 'Зона с ограничениями стоянки', () => rectSign(WHT, 100, 130, '<text x="50" y="22" font-family="Arial" font-weight="700" font-size="16" text-anchor="middle">ЗОНА</text><circle cx="50" cy="72" r="34" fill="' + RED + '"/><circle cx="50" cy="72" r="26" fill="' + BLUE + '"/><path d="M30 92L70 52" stroke="' + RED + '" stroke-width="7"/>', { edge: BLK }), { kind: 'noPark' });
  add('5.45', 'Конец зоны с ограничениями стоянки', () => { const r = rectSign(WHT, 100, 130, '<text x="50" y="22" font-family="Arial" font-weight="700" font-size="16" text-anchor="middle">ЗОНА</text><circle cx="50" cy="72" r="34" fill="' + GRY + '"/><circle cx="50" cy="72" r="26" fill="#ccd"/>', { edge: BLK }); r.body += '<path d="M10 120L90 10" stroke="' + BLK + '" stroke-width="4"/>'; return r; }, { kind: 'parkEnd' });
  add('5.46', 'Зона с ограничением максимальной скорости', (opt) => rectSign(WHT, 100, 130, '<text x="50" y="22" font-family="Arial" font-weight="700" font-size="16" text-anchor="middle">ЗОНА</text><circle cx="50" cy="72" r="34" fill="' + RED + '"/><circle cx="50" cy="72" r="26" fill="' + WHT + '"/>' + txt((opt && opt.val) || 30, 50, 73, 26, BLK), { edge: BLK }), { kind: 'speed' }, { param: 'val', unit: 'км/ч', def: 30 });
  add('5.47', 'Конец зоны с ограничением максимальной скорости', (opt) => { const r = rectSign(WHT, 100, 130, '<text x="50" y="22" font-family="Arial" font-weight="700" font-size="16" text-anchor="middle">ЗОНА</text><circle cx="50" cy="72" r="32" fill="#eee" stroke="' + GRY + '" stroke-width="4"/>' + txt((opt && opt.val) || 30, 50, 73, 26, GRY), { edge: BLK }); r.body += '<path d="M10 120L90 10" stroke="' + BLK + '" stroke-width="4"/>'; return r; }, { kind: 'speedEnd' }, { param: 'val', unit: 'км/ч', def: 30 });
  add('5.48', 'Пешеходная зона', () => blueSq('<rect x="12" y="12" width="76" height="76" fill="' + WHT + '"/><g transform="translate(16 14) scale(0.72)">' + P.walk(BLK) + '</g>', { px: 0, py: 0, ps: 1 }), { kind: 'noTraffic' });
  add('5.49', 'Конец пешеходной зоны', () => blueSq('<rect x="12" y="12" width="76" height="76" fill="' + WHT + '"/><g transform="translate(16 14) scale(0.72)">' + P.walk(BLK) + '</g>', { px: 0, py: 0, ps: 1, slash: RED }));
  add('5.50', 'Зона с ограничением экологического класса', () => rectSign(WHT, 100, 130, '<text x="50" y="22" font-family="Arial" font-weight="700" font-size="16" text-anchor="middle">ЗОНА</text><circle cx="50" cy="72" r="34" fill="' + RED + '"/><circle cx="50" cy="72" r="26" fill="' + WHT + '"/>' + txt('ЭКО', 50, 73, 18, GRN), { edge: BLK }));
  add('5.51', 'Конец зоны с ограничением экологического класса', () => { const r = rectSign(WHT, 100, 130, '<text x="50" y="22" font-family="Arial" font-weight="700" font-size="16" text-anchor="middle">ЗОНА</text>' + txt('ЭКО', 50, 73, 18, GRY), { edge: BLK }); r.body += '<path d="M10 120L90 10" stroke="' + BLK + '" stroke-width="4"/>'; return r; });
  /* Глава 6 — синий прямоугольник, белое поле, чёрная пиктограмма */
  const S6 = (p) => () => rectSign(BLUE, 100, 120, '<rect x="10" y="10" width="80" height="80" fill="' + WHT + '"/><g transform="translate(14 14) scale(0.72)">' + p(BLK) + '</g>');
  [['6.1', 'Пункт первой медицинской помощи', (c) => P.cross(RED)], ['6.2', 'Больница', (c) => txt('H', 50, 54, 64, c)], ['6.3', 'Автозаправочная станция', P.fuel], ['6.3.а', 'АЗС на сжиженном газе', (c) => P.fuel(c) + txt('LPG', 50, 92, 14, c)], ['6.3.б', 'АЗС на сжатом газе', (c) => P.fuel(c) + txt('CNG', 50, 92, 14, c)],
    ['6.4', 'Техническое обслуживание автомобилей', P.wrench], ['6.5', 'Мойка автомобилей', (c) => P.car(c) + stk('M30 22V30M50 18V28M70 22V30', c, 4)], ['6.6', 'Телефон', P.phone], ['6.7', 'Пункт питания', P.food], ['6.8', 'Питьевая вода', P.water], ['6.9', 'Гостиница или мотель', P.bed], ['6.10', 'Кемпинг', P.tent], ['6.11', 'Место отдыха', P.tree],
    ['6.12', 'Пост полиции', P.police], ['6.13', 'Пост транспортного контроля', (c) => P.truck(c) + txt('КОНТРОЛЬ', 50, 90, 12, c)], ['6.14', 'Полиция', P.police], ['6.15', 'Зона приёма радиостанции с информацией о движении', P.radio], ['6.16', 'Зона радиосвязи с аварийными службами', (c) => P.radio(c) + txt('112', 50, 90, 14, c)],
    ['6.17', 'Бассейн или пляж', P.swim], ['6.18', 'Туалет', P.wc], ['6.19', 'АЗС с зарядкой электромобилей', P.plug], ['6.20', 'Экологический контроль', P.eco]].forEach(([c, n, p]) => add(c, n, S6(p)));
  /* Глава 7 — таблички */
  const T7 = (t) => (opt) => plate(txt((opt && opt.text) || t, 50, 26, 18, BLK));
  add('7.1.1', 'Расстояние до объекта', T7('150 м'), null, { param: 'text' }); add('7.1.2', 'Расстояние до объекта', T7('↑ 250 м'), null, { param: 'text' });
  add('7.1.3', 'Расстояние до объекта (направо)', T7('→ 300 м'), null, { param: 'text' }); add('7.1.4', 'Расстояние до объекта (налево)', T7('← 300 м'), null, { param: 'text' });
  add('7.2.1', 'Зона действия', T7('↕ 100 м'), null, { param: 'text' }); add('7.2.2', 'Зона действия', T7('↓ 150 м'), null, { param: 'text' });
  add('7.2.3', 'Зона действия (конец)', () => plate(stk('M50 6V36', BLK, 4) + arrowHead(50, 42, 180, 8, BLK) + stk('M20 44H80', BLK, 3))); add('7.2.4', 'Зона действия (вы в зоне)', () => plate(stk('M50 6V44', BLK, 4) + arrowHead(50, 6, 0, 8, BLK) + arrowHead(50, 44, 180, 8, BLK)));
  add('7.2.5', 'Зона действия (направо/налево)', () => plate(stk('M14 25H86', BLK, 4) + arrowHead(10, 25, 270, 8, BLK) + arrowHead(90, 25, 90, 8, BLK))); add('7.2.6', 'Зона действия (стоянка вдоль)', () => plate(stk('M14 25H86', BLK, 4) + arrowHead(90, 25, 90, 8, BLK)));
  add('7.3.1', 'Направления действия', () => plate(stk('M50 44V14H80', BLK, 4) + arrowHead(86, 14, 90, 8, BLK))); add('7.3.2', 'Направления действия', () => plate(stk('M50 44V14H20', BLK, 4) + arrowHead(14, 14, 270, 8, BLK)));
  add('7.3.3', 'Направления действия', () => plate(stk('M50 44V14M20 14H80', BLK, 4) + arrowHead(14, 14, 270, 8, BLK) + arrowHead(86, 14, 90, 8, BLK)));
  [['7.4.1', 'грузовые', P.truck], ['7.4.2', 'с прицепом', P.trailer], ['7.4.3', 'легковые', P.car], ['7.4.4', 'автобусы', P.bus], ['7.4.5', 'трактор', P.tractor], ['7.4.6', 'мотоцикл', P.moto], ['7.4.7', 'велосипед', P.bike], ['7.4.8', 'опасный груз', P.dangerGoods]].forEach(([c, n, p]) => add(c, 'Вид транспортного средства: ' + n, () => plate('<g transform="translate(25 0) scale(0.5)">' + p(BLK) + '</g>')));
  add('7.5.1', 'Субботние, воскресные и праздничные дни', () => plate(txt('⚒', 50, 25, 26, BLK))); add('7.5.2', 'Рабочие дни', () => plate(txt('⚒', 50, 25, 26, BLK)));
  add('7.5.3', 'Дни недели', T7('ПН–ПТ'), null, { param: 'text' }); add('7.5.4', 'Время действия', T7('8.00–20.00'), null, { param: 'text' });
  add('7.6.1', 'Способ постановки ТС на стоянку', () => plate('<g transform="translate(25 0) scale(0.5)">' + P.car(BLK) + '</g>')); add('7.7', 'Стоянка с неработающим двигателем', () => plate(txt('🅿 мотор выкл.', 50, 25, 12, BLK)));
  add('7.8', 'Платные услуги', T7('₸')); add('7.9', 'Ограничение продолжительности стоянки', T7('2 ч'), null, { param: 'text' }); add('7.11', 'Ограничение полной массы', T7('7 т'), null, { param: 'text' });
  add('7.13', 'Направление главной дороги', () => plate(stk('M50 46V26H84', BLK, 7) + stk('M16 26H50M50 6V26', BLK, 2.5))); add('7.14', 'Полоса движения', () => plate(stk('M30 6V44M50 6V44M70 6V44', BLK, 2) + arrowHead(60, 12, 0, 6, BLK) + stk('M60 18V40', BLK, 4)));
  add('7.15', 'Пешеходы с полной потерей зрения', () => plate('<g transform="translate(30 0) scale(0.45)">' + P.walk(BLK) + '</g>' + stk('M66 18L76 46', BLK, 2))); add('7.16', 'Влажное покрытие', () => plate(stk('M20 30Q30 20 40 30T60 30T80 30', BLK, 4)));
  add('7.17', 'Лица с инвалидностью', () => plate(txt('♿', 50, 26, 32, BLK))); add('7.18', 'Кроме лиц с инвалидностью', () => plate(txt('кроме ♿', 50, 26, 18, BLK)));
  add('7.21', 'Работает эвакуатор', () => plate(txt('ЭВАКУАТОР', 50, 26, 14, BLK))); add('7.22', 'Вид транспортного средства', T7('автобус'), null, { param: 'text' }); add('7.23', 'Кроме вида транспортного средства', T7('кроме такси'), null, { param: 'text' });
  /* приоритет по фактическому отсутствию: «свой знак» */
  add('custom', 'Свой знак', (opt) => custom(opt || {}), null, { param: 'custom' });

  function custom(o) { const sh = o.shape || 'circle', bg = o.bg || WHT, bd = o.border || RED, fg = o.fg || BLK, t = o.text || '?', lines = String(t).split('\n'), fs = o.fs || (lines.length > 1 ? 18 : t.length > 4 ? 22 : 36);
    const tx = lines.map((l, i) => txt(l, 50, 52 + (i - (lines.length - 1) / 2) * fs * 1.1, fs, fg)).join('') + (o.img ? '<image href="' + o.img + '" x="20" y="20" width="60" height="60" preserveAspectRatio="xMidYMid meet"/>' : '');
    if (sh === 'circle') return { w: 100, h: 100, body: '<circle cx="50" cy="50" r="48" fill="' + bd + '"/><circle cx="50" cy="50" r="' + (bd === bg ? 48 : 39) + '" fill="' + bg + '"/>' + tx };
    if (sh === 'triangle') return { w: 100, h: 96, body: pth('M50 6L94 86H6Z', bd, ' stroke="' + bd + '" stroke-width="4" stroke-linejoin="round"') + pth('M50 24L80 78H20Z', bg) + lines.map((l, i) => txt(l, 50, 62 + i * fs, Math.min(fs, 24), fg)).join('') };
    if (sh === 'tridown') return { w: 100, h: 96, body: pth('M8 12H92L50 92Z', bd, ' stroke="' + bd + '" stroke-width="4" stroke-linejoin="round"') + pth('M22 20H78L50 74Z', bg) + txt(lines[0], 50, 36, Math.min(fs, 20), fg) };
    if (sh === 'octagon') { const r = oct(t); r.body = r.body.replace(RED, bd === WHT ? RED : bd); return r; }
    if (sh === 'diamond') return { w: 100, h: 100, body: '<path d="M50 2L98 50L50 98L2 50Z" fill="' + bd + '"/><path d="M50 12L88 50L50 88L12 50Z" fill="' + bg + '"/>' + tx };
    if (sh === 'rect') { const w = o.w || 160, h = o.h || 80; return rectSign(bg, w, h, lines.map((l, i) => txt(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.1, fs, fg)).join('') + (o.img ? '<image href="' + o.img + '" x="6" y="6" width="' + (h - 12) + '" height="' + (h - 12) + '"/>' : ''), { edge: bd }); }
    return sq(bg, '', { edge: bd }).body ? { w: 100, h: 100, body: sq(bg, '', { edge: bd }).body + tx } : null; }

  /* ---------- шаблоны знаков с параметром: слоты текста поверх рисунка Affinity ----------
     слот: x, y — центр строки (px документа 700×700); fs — кегль; mw — макс. ширина; c — цвет; a — выравнивание (middle/start/end);
     i — номер части параметра (части разделяются «|»); d — текст по умолчанию; u — малый суффикс (м, т, мин) */
  const TPL = {}; const tp = (codes, slots) => codes.split(' ').forEach((c) => { TPL[c] = slots; });
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function tplText(slots, q, opt) {
    const raw = opt.text != null && opt.text !== '' ? String(opt.text) : (opt.val != null && opt.val !== '' ? String(opt.val) : null);
    const parts = raw != null ? raw.split('|') : null; let out = '';
    slots.forEach((sl) => { let t = parts ? (parts[sl.i || 0] != null ? parts[sl.i || 0] : (sl.i ? sl.d : '')) : sl.d; if (t == null || t === '') return; t = String(t).trim();
      const lines = t.split('\n'); const lh = sl.fs * 1.08;
      lines.forEach((ln, j) => { const y = sl.y + (j - (lines.length - 1) / 2) * lh; const est = ln.length * sl.fs * 0.6 + (sl.u ? sl.fs * 0.5 * sl.u.length : 0);
        const fit = sl.mw && est > sl.mw ? ' textLength="' + sl.mw + '" lengthAdjust="spacingAndGlyphs"' : '';
        out += '<text x="' + sl.x + '" y="' + (y + sl.fs * 0.36).toFixed(1) + '" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="' + sl.fs + '" fill="' + (sl.c || '#000') + '" text-anchor="' + (sl.a || 'middle') + '"' + fit + '>' + esc(ln) + (sl.u ? '<tspan font-size="' + (sl.fs * 0.62).toFixed(0) + '"> ' + sl.u + '</tspan>' : '') + '</text>'; }); });
    return out; }
  const BW = '#ffffff', BK = '#000000';
  /* знаки с числом: рисунок без цифр из Affinity, число — слот */
  tp('3.11', [{ x: 350, y: 355, fs: 230, mw: 420, c: BK, d: '10', u: 'т' }]);
  tp('3.12', [{ x: 350, y: 280, fs: 170, mw: 360, c: BK, d: '6', u: 'т' }]);
  tp('3.13', [{ x: 350, y: 350, fs: 210, mw: 360, c: BK, d: '3.5', u: 'м' }]);
  tp('3.14', [{ x: 350, y: 350, fs: 200, mw: 340, c: BK, d: '2.5', u: 'м' }]);
  tp('3.15', [{ x: 350, y: 470, fs: 120, mw: 330, c: BK, d: '10', u: 'м' }]);
  tp('3.16', [{ x: 350, y: 215, fs: 130, mw: 330, c: BK, d: '70', u: 'м' }]);
  tp('3.24', [{ x: 350, y: 355, fs: 260, mw: 430, c: BK, d: '40' }]);
  tp('3.25', [{ x: 350, y: 355, fs: 260, mw: 430, c: '#9e9e9e', d: '40' }]);
  tp('4.7 4.8', [{ x: 350, y: 355, fs: 260, mw: 440, c: BW, d: '40' }]);
  tp('5.18', [{ x: 350, y: 355, fs: 280, mw: 520, c: BW, d: '50' }]);
  tp('5.20.2', [{ x: 285, y: 350, fs: 70, mw: 400, c: BW, d: 'Центр' }]);
  tp('5.20.1', [{ x: 350, y: 135, fs: 50, mw: 420, c: BW, d: 'Центр', i: 0 }, { x: 175, y: 440, fs: 44, mw: 250, c: BW, d: 'Талгар', i: 1 }, { x: 525, y: 440, fs: 44, mw: 250, c: BW, d: 'Аэропорт', i: 2 }]);
  tp('5.21.1', [{ x: 310, y: 350, fs: 80, mw: 450, c: BW, d: 'Центр' }]);
  tp('5.21.2', [{ x: 400, y: 278, fs: 60, mw: 420, c: BW, d: 'Центр', i: 0 }, { x: 400, y: 420, fs: 60, mw: 420, c: BW, d: 'Аэропорт', i: 1 }]);
  tp('5.22 5.23 5.22а 5.23а', [{ x: 350, y: 350, fs: 100, mw: 530, c: BK, d: 'АЛМАТЫ' }]);
  tp('5.24 5.25', [{ x: 350, y: 350, fs: 100, mw: 540, c: BW, d: 'Талгар' }]);
  tp('5.26', [{ x: 350, y: 350, fs: 80, mw: 550, c: BW, d: 'р. Есентай' }]);
  tp('5.27', [{ x: 80, y: 290, fs: 60, mw: 400, c: BW, a: 'start', d: 'Талгар', i: 0 }, { x: 620, y: 290, fs: 60, c: BW, a: 'end', d: '25', i: 1 }, { x: 80, y: 410, fs: 60, mw: 400, c: BW, a: 'start', d: 'Есик', i: 2 }, { x: 620, y: 410, fs: 60, c: BW, a: 'end', d: '54', i: 3 }]);
  tp('5.28', [{ x: 350, y: 350, fs: 130, mw: 340, c: BW, d: '12' }]);
  tp('5.29.1', [{ x: 350, y: 350, fs: 120, mw: 320, c: BW, d: 'М-39' }]); tp('5.29.2', [{ x: 350, y: 350, fs: 120, mw: 320, c: BW, d: 'Е-40' }]);
  tp('7.1.1', [{ x: 350, y: 350, fs: 160, mw: 420, c: BK, d: '150', u: 'м' }]);
  tp('7.1.2', [{ x: 400, y: 350, fs: 150, mw: 380, c: BK, d: '250', u: 'м' }]);
  tp('7.1.3', [{ x: 280, y: 350, fs: 150, mw: 300, c: BK, d: '300', u: 'м' }]);
  tp('7.1.4', [{ x: 420, y: 350, fs: 150, mw: 300, c: BK, d: '300', u: 'м' }]);
  tp('7.2.1', [{ x: 350, y: 350, fs: 140, mw: 300, c: BK, d: '100', u: 'м' }]);
  tp('7.2.2', [{ x: 400, y: 350, fs: 140, mw: 300, c: BK, d: '150', u: 'м' }]);
  tp('7.5.3', [{ x: 350, y: 350, fs: 120, mw: 520, c: BK, d: 'ПН–ПТ' }]);
  tp('7.5.4', [{ x: 350, y: 350, fs: 120, mw: 500, c: BK, d: '8.00–20.00' }]);
  tp('7.9', [{ x: 350, y: 350, fs: 160, mw: 480, c: BK, d: '30', u: 'мин' }]);
  tp('7.11', [{ x: 350, y: 350, fs: 160, mw: 440, c: BK, d: '7', u: 'т' }]);
  tp('7.22', [{ x: 350, y: 350, fs: 110, mw: 540, c: BK, d: 'автобус' }]);
  tp('7.23', [{ x: 350, y: 350, fs: 96, mw: 540, c: BK, d: 'кроме такси' }]);
  tp('5.46', [{ x: 350, y: 420, fs: 150, mw: 240, c: BK, d: '30' }]); tp('5.47', [{ x: 350, y: 420, fs: 150, mw: 240, c: '#9e9e9e', d: '30' }]);

  /* полосы «конец …» поверх текста (повтор геометрии полосы из Affinity) */
  { const st = (x0, y0, x1, y1, w, c) => '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + x1 + '" y2="' + y1 + '" stroke="' + c + '" stroke-width="' + w + '"/>';
    const RD = '#dc1e23'; let s5 = ''; for (let i = 0; i < 5; i++) { const c = 306 + 22 * i, d = 270 * 0.7071; s5 += st(c - d, c + d, c + d, c - d, 11, '#000'); }
    TPL['3.25'].ov = s5;
    TPL['4.8'] = TPL['4.8'] || TPL['4.7']; TPL['4.8'] = TPL['4.8'].slice(); TPL['4.8'].ov = '<clipPath id="c48"><circle cx="350" cy="350" r="329"/></clipPath><g clip-path="url(#c48)">' + st(100, 600, 600, 100, 46, RD) + '</g>';
    ['5.23', '5.23а'].forEach((c) => { TPL[c] = TPL[c].slice(); TPL[c].ov = '<clipPath id="c523"><rect x="50" y="245" width="600" height="210" rx="12"/></clipPath><g clip-path="url(#c523)">' + st(60, 470, 640, 230, 26, RD) + '</g>'; });
    TPL['5.25'] = TPL['5.25'].slice(); TPL['5.25'].ov = '<clipPath id="c525"><rect x="46" y="241" width="608" height="218" rx="16"/></clipPath><g clip-path="url(#c525)">' + st(60, 470, 640, 230, 26, RD) + '</g>';
    TPL['5.47'] = TPL['5.47'].slice(); TPL['5.47'].ov = st(110, 640, 590, 200, 18, '#000'); }

  const BY = new Map(C.map((q) => [q.code, q]));
  const svgCache = new Map();
  /* жёлтая (флуоресцентная) рамка вокруг прямоугольного знака — по желанию: opt.yf */
  const yfOk = (code) => { const q = BY.get(code); return !!q && (q.g === 5 || q.g === 6 || code === '2.7'); };
  function svg(code, opt) { if (!opt || !opt.yf || !yfOk(code)) return svg0(code, opt); const o = Object.assign({}, opt); delete o.yf; const key = code + '|yf|' + JSON.stringify(o); if (svgCache.has(key)) return svgCache.get(key);
    const s = svg0(code, o), m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s), w = m ? +m[1] : 100, h = m ? +m[2] : 100, g = 0.1 * Math.min(w, h), W = w + 2 * g, H = h + 2 * g, r = 0.12 * Math.min(W, H);
    const inner = s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    const out = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '"><rect width="' + W + '" height="' + H + '" rx="' + r + '" fill="#000"/><rect x="0.6" y="0.6" width="' + (W - 1.2) + '" height="' + (H - 1.2) + '" rx="' + (r - 0.5) + '" fill="#f4e20c"/><svg x="' + g + '" y="' + g + '" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + inner + '</svg></svg>';
    svgCache.set(key, out); return out; }
  function svg0(code, opt) { const q = BY.get(code) || BY.get('custom'); const key = code + '|' + JSON.stringify(opt || {}); if (svgCache.has(key)) return svgCache.get(key);
    { const A = root.GPSIGN_ART; if (A && A[code] && !(q && q.param)) { svgCache.set(key, A[code]); return A[code]; }
      /* знак с параметром: рисунок из Affinity + текст пользователя в слотах шаблона (координаты документа Affinity 700×700) */
      if (A && A[code] && TPL[code]) { const out = A[code].replace(/<\/g><\/svg>\s*$/, tplText(TPL[code], q, opt || {}) + (TPL[code].ov || '') + '</g></svg>'); svgCache.set(key, out); return out; } } /* знаки, построенные в Affinity по сетке СТ РК 1125 */
    let r = null; try { r = q.build(code === 'custom' || !BY.get(code) ? (opt && opt.custom) || opt || {} : opt || {}); } catch (e) { r = null; } if (!r) r = { w: 100, h: 100, body: '<rect width="100" height="100" fill="#ccc"/>' };
    const s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '">' + r.body + '</svg>'; svgCache.set(key, s); return s; }
  const size = (code, opt) => { const s = svg(code, opt), m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s); return m ? [+m[1], +m[2]] : [100, 100]; };
  function meaning(q) { const k = q && q.sim && q.sim.kind; return { speed: 'Машины сбрасывают скорость до указанной и держат её до конца зоны (знак 3.25 / 5.47 или следующий перекрёсток)', speedEnd: 'Отменяет ограничение скорости', stop: 'Полная остановка у стоп-линии или конца полосы, затем проезд, уступая главной дороге', yield: 'Уступить дорогу: подъезд не быстрее 15 км/ч, проезд, если на пересечении свободно', noEntry: 'Въезд в этом направлении запрещён: маршруты через знак не строятся', noTraffic: 'Движение транспорта запрещено (кроме спецтранспорта)', deny: 'Запрет для указанного вида транспорта', noTurn: 'Запрещённый манёвр не выбирается на ближайшем перекрёстке', only: 'На ближайшем перекрёстке разрешены только показанные направления', noStop: 'Остановка запрещена: никто не встаёт «на минутку»', noPark: 'Стоянка запрещена: «на минутку» встают реже', parkEnd: 'Конец зоны ограничения стоянки', noOvertake: 'Обгон запрещён: перестроения только по необходимости (поворот, препятствие)', overtakeEnd: 'Конец запрета обгона', allEnd: 'Отменяет ограничения скорости и обгона', slow: 'Искусственная неровность: проезд не быстрее 20 км/ч', living: 'Жилая зона: не быстрее 20 км/ч', livingEnd: 'Конец жилой зоны', lanes: 'Направления по полосам: на перекрёстке с полосы разрешены только показанные манёвры', lane: 'Направление по полосе: с этой полосы — только показанные манёвры', minSpeed: 'Не медленнее указанной скорости (на плане)', advisory: 'Рекомендуемая скорость: осторожные водители едут не быстрее', camera: 'Фотовидеофиксация: превышение реже', city: 'Начало населённого пункта (общее ограничение 60 км/ч)', busLane: 'Полоса для маршрутных ТС', crossing: 'Пешеходный переход (на плане; правила перехода — в самом переходе)' }[k] || 'Только на плане'; }
  root.GPSIGNS = { CAT: C, BY, G, svg, size, meaning, yfOk, lanePanel: (lanes) => { const r = lanePanel(lanes); return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + r.w + ' ' + r.h + '" width="' + r.w + '" height="' + r.h + '">' + r.body + '</svg>'; }, PANEL_ROWS, colors: { RED, BLUE, YEL, GRN } };
})(typeof window !== 'undefined' ? window : globalThis);
