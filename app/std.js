/* Городская Песочница — Стандарт благоустройства Алматы (Atlas Global KZ, 2025, книги 1–4).
   Паспорта типов улиц и правила проверки профиля. Источник цифр: рабочая сводка по тексту PDF;
   значения с флагом q:true извлечены неуверенно — показываются с пометкой «(?) сверить». */
(function (root) {
  'use strict';
  /* паспорта (К1, Часть 2): ширина улицы мин/типовая, проезжая часть, бестранспортное пространство, полосы, скорость, полоса */
  const T = {
    U1: { name: 'U1 · общегородская пешеходная', grp: 'U', W: [31.5, 42], R: [13, 13.5], N: [16, 17.5], L: [4, 4], V: [30, 50], lw: [3.0, 3.5], walk: 3.0 },
    U2: { name: 'U2 · малая пешеходная / смешанная', grp: 'U', W: [20, 27], R: [0, 5.5], N: [13.5, 20], L: [0, 2], V: [20, 40], lw: [2.75, 3.5], q: ['lw'], walk: 3.0, light: 1 },
    S1: { name: 'S1 · общегородская городская', grp: 'S', W: [38, 50], R: [19, 27], N: [15, 25], L: [4, 8], V: [40, 60], lw: [3.0, 3.5], q: ['lw'], walk: 3.0 },
    S2: { name: 'S2 · районная городская', grp: 'S', W: [26, 32], R: [12.5, 15.5], N: [11, 12], L: [3, 4], V: [40, 60], lw: [3.0, 3.5], q: ['lw'], walk: 2.4 },
    S3: { name: 'S3 · местная городская', grp: 'S', W: [17, 24.5], R: [6, 11.5], N: null, L: [2, 2], V: [20, 40], lw: [3.0, 3.5], q: ['lw'], walk: 1.8, light: 1 },
    T1: { name: 'T1 · магистральная транспортная', grp: 'T', W: [40, 60], R: [23, 26], N: null, L: null, V: [60, 80], lw: [3.5, 3.75], q: ['grade'], walk: 1.8 },
    T2: { name: 'T2 · районная транспортная', grp: 'T', W: [11.5, 21], R: [7, 11], N: [4.5, 10], L: [2, 3], V: [40, 70], lw: [3.5, 3.75], walk: 1.8 },
    T3: { name: 'T3 · местная транспортная', grp: 'T', W: [7.5, 13], R: [5.5, 8], N: [1.5, 5.5], L: [2, 2], V: [20, 40], lw: [2.75, 3.0], walk: 1.8, light: 1 },
  };
  const ORDER = ['U1', 'U2', 'S1', 'S2', 'S3', 'T1', 'T2', 'T3'];
  const ENV = [['', '—'], ['C1', 'С1 Золотой квадрат'], ['C2', 'С2 Сложившийся центр'], ['C3', 'С3 Станица'], ['C4', 'С4 Новый центр'], ['G1', 'G1 Природоохранная'],
    ['P1', 'Р1 Новый массив'], ['P2', 'Р2 Массив'], ['P3', 'Р3 Периферийная жилая'], ['P4', 'Р4 Периферийная нежилая']];
  const CLS = [['', '—'], ['A', 'A'], ['B', 'B'], ['C', 'C']];
  /* «лёгкие» типы — почти везде послабления (T3, S3, U2) */
  const light = (t) => !!(T[t] && T[t].light);
  /* опоры освещения (К1, освещение): высота, вынос консоли */
  const LAMP = (t) => ({ U1: [12, 2], U2: [12, 2], S1: [12, 2], T1: [12, 2], S2: [10, 2], T2: [10, 2], S3: [8, 1.5], T3: [8, 1.5] }[t] || [10, 2]);
  const fm = (v) => (Math.round(v * 100) / 100).toString().replace('.', ',');

  const ROADT = new Set(['car', 'turn', 'twltl', 'parking', 'parking90', 'parking45', 'loading', 'bus', 'trolley', 'brt', 'tram', 'lrt', 'buffer']);
  const MOVE = new Set(['car', 'turn', 'bus', 'trolley']);
  const PARK = new Set(['parking', 'parking90', 'parking45']);
  const WALK = new Set(['sidewalk', 'plaza', 'shared']);
  const BUF = new Set(['green', 'median', 'furniture', 'buffer', 'curb', 'aryk', 'ditch', 'raingarden', 'techwalk', 'bike1', 'bike2']);

  /* правила элемента профиля. sd = { t, cr, v }, els — соседи в слое, i — индекс, trees(e) — есть ли деревья.
     Возвращает [{ m, hard }] — hard: «следует / обязательно», иначе «рекомендуется». */
  function elWarns(sd, els, i, trees) {
    const P = sd && T[sd.t]; if (!P) return [];
    const e = els[i], out = [], cr = !!sd.cr, t = sd.t, H = (m) => out.push({ m, hard: true }), R = (m) => out.push({ m, hard: false });
    const qn = (k) => (P.q && P.q.includes(k) ? ' (?) сверить' : '');
    if (e.type === 'sidewalk') {
      const mn = t === 'S3' || t === 'T3' ? 1.2 : 1.5;
      if (e.width < mn - 1e-6) H('транзит уже минимума ' + fm(mn) + ' м для ' + t + (e.width < 1.5 ? ' — нужны карманы 2,0 × 1,8 м через 25 м' : ''));
      else if (!cr && e.width < P.walk - 1e-6) R('рекомендуемая ширина транзита для ' + t + ' — ' + fm(P.walk) + ' м');
      /* буфер до проезжей части */
      [-1, 1].forEach((d) => { let j = i + d, w = 0; while (j >= 0 && j < els.length && (BUF.has(els[j].type) || els[j].type === 'kerb')) { if (els[j].type !== 'kerb') w += els[j].width; j += d; }
        if (j >= 0 && j < els.length && ROADT.has(els[j].type) && w < 0.45 - 1e-6 && !(t === 'T3' && cr)) H('нет буфера до проезжей части (минимум 0,45 м, оптимально 2,1 м)'); });
    }
    if (MOVE.has(e.type) && e.type !== 'bus' && e.type !== 'trolley') {
      const [a, b] = P.lw; if (e.width < a - 1e-6) (e.width < 2.75 ? H : R)('полоса уже ' + fm(a) + ' м — для ' + t + ' ' + fm(a) + '–' + fm(b) + ' м' + qn('lw'));
      else if (e.width > b + 1e-6) R('полоса шире ' + fm(b) + ' м — для ' + t + ' ' + fm(a) + '–' + fm(b) + ' м' + qn('lw'));
    }
    if (e.type === 'bus' || e.type === 'trolley' || e.type === 'brt') { if (e.width < 3 - 1e-6) H('выделенная полоса ОТ — не менее 3,0 м'); else if (!cr && e.width < 3.5 - 1e-6) R('рекомендуемая ширина выделенной полосы ОТ — 3,5 м (3,0 — на перекрёстках и в стеснении)'); }
    if (e.type === 'bike1') { if (e.width < 1.2 - 1e-6) H('односторонняя велодорожка — не менее 1,2 м'); else if (!cr && e.width < 1.5 - 1e-6) R('рекомендуется 1,5 м'); }
    if (e.type === 'bike2') { if (e.width < 2.5 - 1e-6) H('двусторонняя велодорожка — не менее 2,5 м'); else if (!cr && e.width < 3 - 1e-6) R('рекомендуется 3,0 м'); }
    if (e.type === 'shared' && e.width < 3 - 1e-6) H('велопешеходная дорожка — не уже 3,0 м');
    if (PARK.has(e.type)) {
      if (t === 'T1' || t === 'S1') H('на ' + t + ' парковка — только на боковых проездах и дублёрах');
      if (e.type === 'parking') { const mn = ['T3', 'S2', 'S3', 'U2'].includes(t) ? 2.2 : 2.5; if (e.width < mn - 1e-6) H('место вдоль — не уже ' + fm(mn) + ' м'); }
      else if (!light(t)) R('угловая постановка — для T3, S3, U2; на остальных по умолчанию параллельная');
      if (e.type !== 'parking') { const need = e.type === 'parking90' ? 6.5 : 4.5; [-1, 1].forEach((d) => { let j = i + d, w = 0; while (j >= 0 && j < els.length && (MOVE.has(els[j].type) || els[j].type === 'twltl')) { w += els[j].width; j += d; } if (w > 0 && w < need - 1e-6) H('проезд для выезда с мест ' + (e.type === 'parking90' ? 'под 90°' : 'под 45°') + ' — не менее ' + fm(need) + ' м (рядом ' + fm(w) + ' м)'); }); }
      [els[i - 1], els[i + 1]].forEach((q) => { if (q && (q.type === 'bus' || q.type === 'trolley' || q.type === 'brt')) H('нельзя парковаться у выделенной полосы ОТ'); });
    }
    if (e.type === 'techwalk' && [els[i - 1], els[i + 1]].some((q) => q && PARK.has(q.type))) { const mn = cr ? 0.7 : 1.0; if (e.width < mn - 1e-6) H('технический тротуар у парковки — не менее ' + fm(mn) + ' м'); }
    if (e.type === 'median' && trees && trees(e) && e.width < 3 - 1e-6) R('деревья верхнего яруса на разделителе — ширина не менее 3,0 м (средний ярус — 1,2, только низкий — 0,6)');
    if (e.type === 'green' && trees && trees(e) && e.width < 1.2 - 1e-6) R('полоса уже 1,2 м — только низкий ярус (кустарник, газон); деревья — от 3,0 м');
    { const lr = (e.rows || []).filter((r) => (r.seq || []).includes('lamp')); if (lr.length && (e.type === 'sidewalk' || e.type === 'shared')) H('опоры освещения на транзите ставить нельзя — перенести в буфер или на разделитель'); if (lr.some((r) => +r.step < 20 - 1e-6)) H('шаг опор освещения меньше 20 м'); }
    if (e.type === 'aryk' && e.width < 0.4 - 1e-6) H('арык — ширина не менее 0,4 м, глубина не менее 0,5 м');
    if (e.type === 'aryk') { [els[i - 1], els[i + 1]].forEach((q) => { if (q && (q.type === 'sidewalk' || q.type === 'bike1' || q.type === 'bike2' || q.type === 'shared') && !(e.lvl === 'under' && e.grate !== 'none')) H('арык рядом с транзитом или велодорожкой (ближе 1,5 м) — закрыть решёткой (уровень «Под землёй», решётка заподлицо, ревизионные решётки через 4–6 м)'); }); }
    if (e.type === 'busstop' && [els[i - 1], els[i + 1]].some((q) => q && (q.type === 'tram' || q.type === 'lrt')) && e.width < 3 - 1e-6) H('трамвайная платформа — ширина не менее 3 м (проход 1,5 м в стеснении)');
    if ((e.type === 'bike1' || e.type === 'bike2')) { const nb = [els[i - 1], els[i + 1]]; if (nb.some((q) => q && MOVE.has(q.type))) R('разделитель вело от проезжей части — рекомендуется 1,5–2 м (0,5 м в стеснении)'); if (nb.some((q) => q && q.type === 'parking')) H('между велодорожкой и парковкой — отступ 0,75–1 м (буфер)'); }
    return out;
  }
  /* правила улицы целиком: els — наземные элементы слева направо, W — ширина */
  function streetWarns(sd, els, opt) {
    const P = sd && T[sd.t]; if (!P) return [];
    const out = [], H = (m) => out.push({ m, hard: true }), R = (m) => out.push({ m, hard: false });
    if (els.some((e) => ROADT.has(e.type))) { const W = els.reduce((a, e) => a + e.width, 0); let x = 0, L = false, Rr = false;
      els.forEach((e) => { const c = x + e.width / 2; x += e.width; if (WALK.has(e.type)) { if (c < W / 2) L = true; else Rr = true; } });
      if ((L || Rr) && (!L || !Rr) && !(opt && opt.grouped) && !(sd.t === 'T3' && sd.cr)) H('транзит (тротуар) нужен с двух сторон' + (sd.t === 'T3' ? ' — с одной только в стеснении' : '')); }
    const v = +sd.v; if (v && (v < P.V[0] || v > P.V[1])) R('скорость ' + v + ' км/ч вне диапазона ' + sd.t + ': ' + P.V[0] + '–' + P.V[1]);
    if (['T1', 'S1', 'U1'].includes(sd.t)) { const opp = els.some((e, i) => { const n = els[i + 1]; return n && MOVE.has(e.type) && MOVE.has(n.type) && ((e.dir === 'f' && n.dir === 'b') || (e.dir === 'b' && n.dir === 'f')); }); if (opp) R('для ' + sd.t + ' рекомендуется озеленённый разделитель между встречными полосами'); }
    return out;
  }
  /* паспорт: сравнение профиля с типом */
  function passport(sd, els) {
    const P = sd && T[sd.t]; if (!P) return [];
    const sum = (f) => els.filter(f).reduce((a, e) => a + e.width, 0), W = sum(() => true), Rd = sum((e) => ROADT.has(e.type)), N = W - Rd,
      lanes = els.filter((e) => MOVE.has(e.type)), lw = lanes.length ? [Math.min(...lanes.map((e) => e.width)), Math.max(...lanes.map((e) => e.width))] : null;
    const row = (name, have, rng, txt, q) => { let st = 'ok'; if (rng && have !== null) { if (have < rng[0] - 1e-6) st = sd.cr ? 'soft' : 'bad'; } return { name, have, rng, txt, st, q: !!q }; };
    const out = [row('Ширина улицы, м', W, P.W, fm(P.W[0]) + ' / ' + fm(P.W[1]) + '+'), row('Проезжая часть, м', Rd, P.R, fm(P.R[0]) + ' / ' + fm(P.R[1]) + '+')];
    if (P.N) out.push(row('Бестранспортное, м', N, P.N, fm(P.N[0]) + ' / ' + fm(P.N[1]) + '+'));
    if (P.L) { const r = row('Полос движения', lanes.length, null, P.L[0] === P.L[1] ? String(P.L[0]) : P.L[0] + '–' + P.L[1]); r.int = true; if (lanes.length < P.L[0] || lanes.length > P.L[1]) r.st = 'soft'; out.push(r); }
    if (lw) { const r = row('Ширина полосы, м', lw[0] === lw[1] ? lw[0] : null, null, fm(P.lw[0]) + '–' + fm(P.lw[1]), P.q && P.q.includes('lw')); r.haveTxt = lw[0] === lw[1] ? fm(lw[0]) : fm(lw[0]) + '–' + fm(lw[1]); if (lw[0] < P.lw[0] - 1e-6 || lw[1] > P.lw[1] + 1e-6) r.st = 'soft'; out.push(r); }
    { const r = row('Скорость, км/ч', sd.v ? +sd.v : null, null, P.V[0] + '–' + P.V[1]); r.int = true; if (sd.v && (sd.v < P.V[0] || sd.v > P.V[1])) r.st = 'soft'; out.push(r); }
    return out;
  }
  /* остановочный путь (для треугольника видимости): t реакции 1 с, замедление 3,4 м/с² — расчёт программы, в Стандарте чисел нет */
  const sightDist = (kmh) => { const v = (kmh || 50) / 3.6; return Math.round(v * 1.0 + v * v / (2 * 3.4)); };
  root.GPSTD = { T, ORDER, ENV, CLS, light, LAMP, elWarns, streetWarns, passport, sightDist, fm, ROADT, MOVE, WALK, PARK };
})(typeof window !== 'undefined' ? window : globalThis);
