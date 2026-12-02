/* Городская Песочница — Галерея транспорта.
   Весь автопарк программы по автопромам и эпохам, «коллекция» (кого уже встретили на улицах),
   и отладка огней: положение фар, задних фонарей и поворотников для каждой модели.
   Правки огней: localStorage → файл программы vehicles/lamps-user.json (через оболочку) → экспорт JSON автору. */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LSG = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const LSS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const toast = (m) => { if (window.gpCore && gpCore.toast) gpCore.toast(m); };

  /* ---------- Паспорт моделей: автопром, страна, годы выпуска, класс, факт ---------- */
  // ключ — папка модели в vehicles/<автопром>/<модель>/
  const INFO = {
    'Toyota/Camry XV30/': { y: [2001, 2006], c: 'Япония', cls: 'седан', f: 'Пятое поколение Camry. В Казахстане — одна из самых узнаваемых машин 2000-х.' },
    'Toyota/Camry XV40/': { y: [2006, 2011], c: 'Япония', cls: 'седан', f: 'Шестое поколение: классика алматинского такси и семейных поездок.' },
    'Toyota/Camry XV70/': { y: [2017, 2024], c: 'Япония', cls: 'седан', f: 'Восьмое поколение на платформе TNGA; передний поворотник спрятан во внутреннем углу фары.' },
    'Toyota/Land Cruiser 200/': { y: [2007, 2021], c: 'Япония', cls: 'внедорожник', f: 'Флагманский рамный внедорожник Toyota, символ статуса на улицах Алматы.' },
    'Toyota/Land Cruiser Prado 120/': { y: [2002, 2009], c: 'Япония', cls: 'внедорожник', f: 'Рамный «Прадик» третьего поколения — до сих пор частый гость в горах и на дачах.' },
    'Toyota/Estima/': { y: [1990, 2019], c: 'Япония', cls: 'минивэн', f: 'Минивэн с «яйцевидным» кузовом; в Казахстан приходил в основном подержанным из Японии, нередко с правым рулём.' },
    'Lexus/RX/': { y: [1998, null], c: 'Япония', cls: 'кроссовер', f: 'Один из первых премиальных кроссоверов на рынке.' },
    'Hyundai/Accent/': { y: [1999, 2012], c: 'Корея', cls: 'седан', f: 'Второе поколение (LC); долго собиралось на ТагАЗе в России — массовая машина 2000-х.' },
    'Hyundai/Tucson/': { y: [2015, 2020], c: 'Корея', cls: 'кроссовер', f: 'Третье поколение (TL), на рисунке — рестайлинг.' },
    'Kia/Sportage/': { y: [2015, 2021], c: 'Корея', cls: 'кроссовер', f: 'Четвёртое поколение (QL): задние поворотники вынесены в нижние фонари бампера.' },
    'Haval/Jolion/': { y: [2021, null], c: 'Китай', cls: 'кроссовер', f: 'Один из самых популярных китайских кроссоверов в Казахстане; собирается и в Алматы на заводе Astana Motors.' },
    'Chevrolet/Cobalt/': { y: [2011, null], c: 'Узбекистан / Казахстан', cls: 'седан', f: 'Народный седан: выпускается в Узбекистане с 2012 года, а с 2020 года — и в Костанае.' },
    'Chevrolet/Malibu/': { y: [2012, null], c: 'США / Узбекистан', cls: 'седан', f: 'Бизнес-седан; восьмое поколение выпускали и в Узбекистане.' },
    'Chevrolet/Tracker/': { y: [2019, null], c: 'Китай / Узбекистан', cls: 'кроссовер', f: 'Компактный кроссовер на одной базе с Onix.' },
    'Chevrolet/Onix/': { y: [2019, null], c: 'Узбекистан / Казахстан', cls: 'седан', f: 'Сменил Nexia; в Костанае с 2023 года сборка, а с 2024 года — полный цикл CKD.' },
    'Chevrolet/Captiva/': { y: [2006, 2018], c: 'Корея', cls: 'кроссовер', f: 'Семиместный кроссовер GM Daewoo, выпускался и в Узбекистане.' },
    'Chevrolet/Equinox/': { y: [2017, 2024], c: 'США', cls: 'кроссовер', f: 'Третье поколение — среднеразмерный кроссовер Chevrolet.' },
    'Chevrolet/Gentra/': { y: [2013, 2023], c: 'Узбекистан', cls: 'седан', f: 'Наследник Lacetti узбекской сборки, побывавший и Ravon Gentra.' },
    'Chevrolet/Spark/': { y: [2010, 2023], c: 'Узбекистан', cls: 'хэтчбек', f: 'Малолитражка, выпускалась в Узбекистане (в том числе как Ravon R2).' },
    'Daewoo/Nexia/': { y: [1996, 2016], c: 'Узбекистан', cls: 'седан', f: 'Легенда УзДЭУавто: первая массовая машина завода в Асаке.' },
    'Daewoo/Matiz/': { y: [1998, 2015], c: 'Корея / Узбекистан', cls: 'хэтчбек', f: 'Крошка с круглыми поворотниками под фарами — любимица городских улиц.' },
    'Daewoo/Tico/': { y: [1991, 2001], c: 'Корея / Узбекистан', cls: 'хэтчбек', f: 'Корейская версия Suzuki Alto; одна из первых машин узбекской сборки.' },
    'Daewoo/Labo/': { y: [1991, null], c: 'Корея / Узбекистан', cls: 'микрогрузовик', f: 'Пикап-«малыш» на базе Suzuki Carry; в Узбекистане выпускается с 2015 года.' },
    'Daewoo/Damas/': { y: [1991, null], c: 'Корея / Узбекистан', cls: 'микроавтобус', f: 'Микроавтобус на базе Suzuki Carry; в Узбекистане выпускается с 1996 года, сотни тысяч машин.' },
    'Mercedes-Benz/W124/': { y: [1984, 1997], c: 'Германия', cls: 'седан', f: '«Ешка» — эталон надёжности 90-х; многие до сих пор на ходу.' },
    'Audi/80/': { y: [1991, 1996], c: 'Германия', cls: 'седан', f: 'Поколение B4; оцинкованный кузов, на нём выросло поколение водителей.' },
    'Audi/100/': { y: [1982, 1991], c: 'Германия', cls: 'седан', f: 'Поколение C3 — «сигара»: рекордно обтекаемый для своего времени кузов.' },
    'Volkswagen/Passat/': { y: [1988, 1993], c: 'Германия', cls: 'седан', f: 'Поколение B3 без решётки радиатора — «очкарик».' },
    'Lada/2101/': { y: [1970, 1988], c: 'СССР', cls: 'седан', f: '«Копейка» — первая модель ВАЗа, на основе Fiat 124.' },
    'Lada/2104/': { y: [1984, 2012], c: 'СССР / Россия', cls: 'универсал', f: 'Универсал «четвёрка» — дачный грузовичок нескольких поколений.' },
    'Lada/2106/': { y: [1976, 2006], c: 'СССР / Россия', cls: 'седан', f: '«Шестёрка» — одна из самых массовых машин в истории ВАЗа.' },
    'Lada/2107/': { y: [1982, 2012], c: 'СССР / Россия', cls: 'седан', f: '«Семёрка» с хромированной решёткой — «люкс» классики.' },
    'Lada/2109/': { y: [1987, 2004], c: 'СССР / Россия', cls: 'хэтчбек', f: '«Девятка» — первая массовая переднеприводная Lada.' },
    'Lada/21099/': { y: [1990, 2004], c: 'СССР / Россия', cls: 'седан', f: '«Двенашка» — седан на базе «девятки».' },
    'Lada/2110/': { y: [1995, 2007], c: 'Россия', cls: 'седан', f: '«Десятка» — первая Lada новой волны 90-х.' },
    'Lada/2114/': { y: [2001, 2013], c: 'Россия', cls: 'хэтчбек', f: '«Четырнадцатая» — модернизированная «девятка».' },
    'Lada/2115/': { y: [1997, 2012], c: 'Россия', cls: 'седан', f: '«Пятнашка» — модернизированный 21099.' },
    'Lada/Priora/': { y: [2007, 2018], c: 'Россия', cls: 'седан', f: 'Глубокая модернизация «десятки».' },
    'Lada/Kalina/': { y: [2004, 2018], c: 'Россия', cls: 'хэтчбек', f: 'Компактная Lada для города.' },
    'Lada/Granta/': { y: [2011, null], c: 'Россия', cls: 'седан', f: 'Самая доступная Lada последних лет.' },
    'Lada/Vesta/': { y: [2015, null], c: 'Россия', cls: 'седан', f: 'Флагманский седан с «Х-образным» дизайном.' },
    'Lada/XRAY/': { y: [2015, 2022], c: 'Россия', cls: 'хэтчбек', f: 'Приподнятый хэтчбек на платформе Renault.' },
    'Lada/Largus/': { y: [2012, null], c: 'Россия', cls: 'универсал', f: 'Универсал на базе Dacia Logan MCV — рабочая лошадка и развозка.' },
    'Lada/Niva Travel/': { y: [2002, null], c: 'Россия', cls: 'внедорожник', f: 'До 2020 года — Chevrolet Niva; компактный внедорожник для гор.' },
    'Moskvich/412/': { y: [1967, 1997], c: 'СССР', cls: 'седан', f: '«Москвич-412» выпускали в Москве и Ижевске; ралли-успехи 70-х.' },
    'Moskvich/2141/': { y: [1986, 2002], c: 'СССР / Россия', cls: 'хэтчбек', f: 'Переднеприводный «Алеко», вдохновлённый Simca 1307.' },
    'ZAZ/968/': { y: [1971, 1994], c: 'СССР (Украина)', cls: 'седан', f: '«Запорожец» с мотором сзади и «ушами» воздухозаборников.' },
    'ZAZ/Tavria/': { y: [1987, 2007], c: 'СССР / Украина', cls: 'хэтчбек', f: 'Первый переднеприводный ЗАЗ.' },
    'GAZ/Volga 21/': { y: [1956, 1970], c: 'СССР', cls: 'седан', f: 'Первая «Волга» с оленем на капоте.' },
    'GAZ/Volga 24/': { y: [1970, 1985], c: 'СССР', cls: 'седан', f: 'ГАЗ-24 — машина номенклатуры и такси; позже — 24-10 до 1992 года.' },
    'GAZ/Volga 31105/': { y: [2004, 2009], c: 'Россия', cls: 'седан', f: 'Последняя «классическая» Волга.' },
    'UAZ/469/': { y: [1972, 2003], c: 'СССР / Россия', cls: 'внедорожник', f: 'Армейский «козлик»; после 2003 года стал UAZ Hunter.' },
    'UAZ/452 Bukhanka/': { y: [1965, null], c: 'СССР / Россия', cls: 'фургон', f: '«Буханка» — выпускается с 1965 года почти без изменений: скорая, маршрутка, газовая служба.' },
    'UAZ/Hunter/': { y: [2003, 2022], c: 'Россия', cls: 'внедорожник', f: 'Модернизированный УАЗ-469.' },
    'UAZ/Patriot/': { y: [2005, null], c: 'Россия', cls: 'внедорожник', f: 'Большой рамный внедорожник УАЗ.' },
    'GAZ/Gazelle 1994-2002/': { y: [1994, 2002], c: 'Россия', cls: 'коммерческий', f: 'Первая ГАЗель — машина, создавшая малый бизнес 90-х.' },
    'GAZ/Gazelle 2003-2010/': { y: [2003, 2010], c: 'Россия', cls: 'коммерческий', f: 'Рестайлинговая ГАЗель — главная маршрутка 2000-х.' },
    'GAZ/Gazelle Business/': { y: [2010, null], c: 'Россия', cls: 'коммерческий', f: 'ГАЗель Бизнес: скорая, полиция, маршрутка, развозка.' },
    'GAZ/Gazelle Next/': { y: [2013, null], c: 'Россия', cls: 'коммерческий', f: 'Новое поколение ГАЗели.' },
    'Generic/Sedan/': { y: [2010, null], c: 'Обобщённые', cls: 'седан', f: 'Обобщённый седан без марки — фон для потока.' },
    'Generic/Bus/': { y: [2015, null], c: 'Обобщённые', cls: 'автобус', f: 'Городской автобус.' },
    'Generic/Trolleybus/': { y: [2015, null], c: 'Обобщённые', cls: 'троллейбус', f: 'Троллейбус с рогами токоприёмника.' },
    'Generic/BRT/': { y: [2018, null], c: 'Обобщённые', cls: 'автобус BRT', f: 'Сочленённый автобус для выделенных линий BRT.' },
    'Generic/Tram/': { y: [2015, null], c: 'Обобщённые', cls: 'трамвай', f: 'Многосекционный низкопольный трамвай.' },
    'Generic/LRT/': { y: [2018, null], c: 'Обобщённые', cls: 'ЛРТ', f: 'Лёгкое рельсовое метро — скоростной трамвай.' },
    'Generic/Metro/': { y: [2011, null], c: 'Обобщённые', cls: 'метро', f: 'Вагон метро.' },
  };
  const ROLE = { police: 'полиция', ambulance: 'скорая', minibus: 'маршрутка', gas: 'газовая служба', transit: 'общественный транспорт' };
  const VAR = { bort: 'бортовая', van: 'фургон', bus: 'автобус', farmer: 'фермер', delivery: 'доставка', open: 'открытая', razvozka: 'развозка', marshrutka: 'маршрутка', police: 'полиция', ambulance: 'скорая', gas: 'газовая служба', red: 'красный', navy: 'синий', white: 'белый', black: 'чёрный', silver: 'серебристый', yellow: 'жёлтый' };
  const GRP = (c) => (/^(седан|хэтчбек|универсал)$/.test(c) ? 'легковые' : /^(кроссовер|внедорожник|минивэн)$/.test(c) ? 'кроссоверы и внедорожники' : /^(полиция|скорая|газовая служба)$/.test(c) ? 'спецслужбы' : /^(маршрутка|микроавтобус|автобус|троллейбус|автобус BRT)$/.test(c) ? 'пассажирские' : /^(трамвай|ЛРТ|метро)$/.test(c) ? 'рельсовые' : 'коммерческие');
  const ERA = (y) => (y < 1970 ? '1950–60-е' : y < 1980 ? '1970-е' : y < 1990 ? '1980-е' : y < 2000 ? '1990-е' : y < 2010 ? '2000-е' : y < 2020 ? '2010-е' : '2020-е');
  const ERAS = ['1950–60-е', '1970-е', '1980-е', '1990-е', '2000-е', '2010-е', '2020-е'];
  const SHOW_CAT = new Set(['car', 'police', 'ambulance', 'minibus', 'gas', 'transit']);

  /* ---------- Огни: заводские точки (виды спереди / сзади, доли кадра, левая сторона) ---------- */
  // H — фара, TF — передний поворотник, T — задний фонарь, TR — задний поворотник; light: warm / neutral / cold
  const B = (h, tf, t, tr, l) => ({ front: { H: h, TF: tf }, back: { T: t, TR: tr }, light: l });
  const BASE = {
    accent: B([.19, .50], [.14, .47], [.17, .38], [.13, .38], 'warm'), audi100: B([.21, .53], [.12, .53], [.19, .56], [.13, .48], 'warm'), audi80: B([.22, .51], [.13, .60], [.20, .455], [.11, .455], 'warm'),
    camry30: B([.20, .46], [.13, .45], [.12, .37], [.11, .42], 'warm'), camry40: B([.20, .48], [.11, .48], [.17, .39], [.14, .41], 'neutral'), camry70: B([.20, .485], [.30, .51], [.17, .37], [.12, .38], 'cold'),
    cobalt: B([.18, .48], [.23, .51], [.13, .40], [.13, .33], 'warm'), estima: B([.18, .52], [.11, .52], [.13, .47], [.20, .47], 'warm'), granta: B([.20, .48], [.15, .50], [.15, .43], [.15, .37], 'warm'),
    jolion: B([.20, .45], [.12, .43], [.15, .42], [.12, .37], 'neutral'), lc200: B([.16, .47], [.08, .47], [.13, .38], [.10, .38], 'cold'), matiz_white: B([.20, .52], [.29, .58], [.17, .42], [.17, .38], 'warm'),
    matiz_yellow: B([.21, .50], [.29, .57], [.17, .45], [.17, .41], 'warm'), nexia: B([.20, .53], [.11, .53], [.17, .42], [.12, .40], 'warm'), passat: B([.20, .57], [.12, .66], [.17, .485], [.14, .435], 'warm'),
    prado120: B([.18, .47], [.14, .50], [.15, .32], [.15, .42], 'warm'), rx: B([.20, .47], [.16, .50], [.16, .37], [.14, .40], 'cold'), sedan_black: B([.17, .52], [.11, .50], [.20, .39], [.14, .38], 'neutral'),
    sedan_navy: B([.18, .53], [.12, .52], [.18, .39], [.13, .39], 'neutral'), sedan_police: B([.18, .57], [.11, .56], [.20, .42], [.14, .42], 'neutral'), sedan_red: B([.17, .50], [.10, .49], [.19, .34], [.13, .34], 'neutral'),
    sedan_silver: B([.17, .57], [.11, .56], [.20, .37], [.14, .37], 'neutral'), sedan_white: B([.20, .53], [.13, .52], [.20, .37], [.14, .37], 'neutral'), sportage: B([.17, .44], [.13, .43], [.15, .40], [.17, .68], 'cold'),
    tucson: B([.20, .47], [.16, .47], [.15, .38], [.13, .39], 'neutral'), vaz2107: B([.24, .52], [.12, .52], [.22, .48], [.13, .47], 'warm'), volga: B([.18, .55], [.09, .55], [.17, .52], [.09, .52], 'warm'),
    w124: B([.20, .55], [.10, .55], [.17, .52], [.13, .48], 'warm'),
  };
  let FILE = {}, USER = LSG('gp-vehfix', {});
  const merge = (a, b) => { if (!b) return a; const o = JSON.parse(JSON.stringify(a || {})); Object.keys(b).forEach((v) => { const x = b[v]; if (x === null || typeof x !== 'object' || Array.isArray(x)) o[v] = x; else o[v] = Object.assign({}, o[v] || {}, x); }); return o; };
  window.gpvFix = (k) => { const a = BASE[k], b = FILE[k], c = USER[k]; if (!a && !b && !c) return null; return merge(merge(a, b), c); };
  // точка огня для стороны: 'L' — левая для зрителя, 'R' — своя правая (несимметричная правка) или зеркало левой
  window.gpvPt = (k, view, q, side) => { const f = window.gpvFix(k), V = f && f[view]; if (!V) return null; if (side === 'R') { if (V[q + '_r']) return V[q + '_r']; return V[q] ? [1 - V[q][0], V[q][1]] : null; } return V[q] || null; };
  // рамка машины на виде (доли кадра) и уточнённые габариты [длина, ширина, высота], м
  window.gpvBox = (k, view) => { const f = window.gpvFix(k); return (f && f.box && f.box[view]) || null; };
  window.gpvDim = (k) => { const f = window.gpvFix(k); return (f && Array.isArray(f.dim) && f.dim.length === 3 && f.dim.every((q) => q > 0)) ? f.dim : null; };
  /* ---------- Дополнительные источники света: любые формы, любое количество, маячки ---------- */
  // L = [{ id, k: вид, pos: FL|FR|RL|RR|C, col (маячок), ph: A|B|AB, sh: circle|rect|rrect|spline, c:[x,y], r, w, h, rad, pts:[[x,y]…], sym }]
  const LK = { H: ['фара', '#fff3c4'], DRL: ['ходовой огонь (ДХО)', '#eaf4ff'], FOG: ['противотуманная', '#fff1b0'], POS: ['габарит', '#ffe6a0'], T: ['задний фонарь / стоп', '#ff3b30'], REV: ['задний ход', '#ffffff'], TURN: ['поворотник', '#ffb020'], REP: ['повторитель поворота (на крыле)', '#ffb020'], BEACON: ['проблесковый маячок', '#3b82f6'] };
  const LPOS = { FL: 'передний левый', FR: 'передний правый', RL: 'задний левый', RR: 'задний правый', C: 'по центру / на крыше' };
  const BCOL = { blue: ['синий', '#3b82f6'], red: ['красный', '#ef4444'], amber: ['жёлтый', '#f59e0b'], white: ['белый', '#ffffff'] };
  const MIRP = { FL: 'FR', FR: 'FL', RL: 'RR', RR: 'RL', C: 'C' };
  const mirL = (q) => { const o = JSON.parse(JSON.stringify(q)); o.id = q.id + '~m'; o.pos = MIRP[q.pos] || q.pos; o.mir = 1; if (o.c) o.c = [1 - o.c[0], o.c[1]]; if (o.pts) o.pts = o.pts.map((p) => [1 - p[0], p[1]]); return o; };
  // центр и размер источника (доли кадра)
  const lBox = (q) => { if (q.sh === 'spline' && q.pts && q.pts.length) { const xs = q.pts.map((p) => p[0]), ys = q.pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return { c: [(x0 + x1) / 2, (y0 + y1) / 2], w: x1 - x0, h: y1 - y0 }; }
    if (q.sh === 'circle') return { c: q.c, w: 2 * q.r, h: 2 * q.r, rw: true }; return { c: q.c, w: q.w, h: q.h }; };
  window.gpvLBox = lBox;
  window.gpvLights = (k, view) => { const f = window.gpvFix(k), L = f && f[view] && f[view].L; if (!L || !L.length) return []; const out = []; L.forEach((q) => { out.push(q); if (q.sym) out.push(mirL(q)); }); return out; };
  window.gpvLK = LK; window.gpvBCOL = BCOL;
  // замкнутый сплайн Катмулла — Рома через точки → путь SVG (координаты уже в пикселях)
  window.gpvSpline = (P) => { const n = P.length; if (n < 3) return ''; let d = 'M' + P[0][0].toFixed(2) + ' ' + P[0][1].toFixed(2); for (let i = 0; i < n; i++) { const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]; d += 'C' + [c1, c2, p2].map((q) => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join(' '); } return d + 'Z'; };
  // фигура источника в SVG: X(x), Y(y) — перевод долей кадра в координаты рисунка
  window.gpvShapeSVG = (q, X, Y, attrs) => { const a = attrs || ''; if (q.sh === 'spline' && q.pts && q.pts.length > 2) return '<path d="' + window.gpvSpline(q.pts.map((p) => [X(p[0]), Y(p[1])])) + '"' + a + '/>';
    if (q.sh === 'circle') { const cx = X(q.c[0]), cy = Y(q.c[1]), r = Math.abs(X(q.c[0] + q.r) - cx); return '<circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="' + r.toFixed(2) + '"' + a + '/>'; }
    const x0 = X(q.c[0] - q.w / 2), x1 = X(q.c[0] + q.w / 2), y0 = Y(q.c[1] - q.h / 2), y1 = Y(q.c[1] + q.h / 2), w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), rr = q.sh === 'rrect' ? Math.min(w, h) * Math.min(0.5, q.rad === undefined ? 0.3 : q.rad) : 0;
    return '<rect x="' + Math.min(x0, x1).toFixed(2) + '" y="' + Math.min(y0, y1).toFixed(2) + '" width="' + w.toFixed(2) + '" height="' + h.toFixed(2) + '" rx="' + rr.toFixed(2) + '"' + a + '/>'; };
  const vroot = () => (location.protocol === 'file:' ? 'gpv://veh/' : ((window.GP_VEH && GP_VEH.base) || 'vehicles/'));
  fetch(vroot() + 'lamps-user.json').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.cars) FILE = j.cars; }).catch(() => { });

  /* ---------- «Встречено на улицах»: счёт моделей, выбранных симуляцией ---------- */
  const SEEN = LSG('gp-seen', {}); let seenDirty = false;
  (function hook() { const G = window.GPV; if (!G || !G.pick) { setTimeout(hook, 800); return; } const p0 = G.pick.bind(G);
    G.pick = (t) => { const r = p0(t); if (r && r.k) { SEEN[r.k] = (SEEN[r.k] || 0) + 1; seenDirty = true; } return r; }; })();
  setInterval(() => { if (seenDirty) { seenDirty = false; LSS('gp-seen', SEEN); } }, 5000);

  /* ---------- Модели из базы ---------- */
  function models() { const M = window.GP_VEH; if (!M) return []; const out = [];
    Object.keys(M.cars).forEach((k) => { const c = M.cars[k]; if (!SHOW_CAT.has(c.cat)) return; const dir = c.dir || '', I = INFO[dir] || {}, parts = dir.split('/').filter(Boolean), brand = parts[0] || '—', model = parts[1] || k;
      const vk = k.split('_').slice(1).map((q) => VAR[q.replace(/v\d+$/, '')]).filter(Boolean), y0 = I.y ? I.y[0] : 2010;
      out.push({ k, c, dir, brand: brand === 'Generic' ? 'Обобщённые' : brand, model, var: vk.join(', '), y: I.y || [y0, null], era: ERA(y0), country: I.c || '—', cls: c.cat !== 'car' && ROLE[c.cat] && c.cat !== 'transit' ? ROLE[c.cat] : I.cls || '', get grp() { return GRP(this.cls); }, fact: I.f || '', w: c.w || 1, dim: c.dim, seasons: c.s || 's' }); });
    return out; }
  const rarity = (w) => (w >= 3 ? ['Частая', 1] : w >= 1.5 ? ['Обычная', 2] : w >= 1 ? ['Редкая', 3] : ['Легенда', 4]);
  const years = (y) => y[0] + '–' + (y[1] || 'н. в.');
  // картинка вида: сначала HD, потом обычная; по очереди видов, пока какая-нибудь не найдётся
  function imgTag(k, views, season, cls) { const c = window.GP_VEH.cars[k], dir = vroot() + encodeURI(c.dir || ''), list = []; views.forEach((v) => { list.push(dir + k + '_' + season + '_' + v + '_hd.webp', dir + k + '_' + season + '_' + v + '.webp'); });
    return '<img class="' + (cls || '') + '" src="' + list[0] + '" data-alt="' + esc(JSON.stringify(list.slice(1))) + '" onerror="window.__gpImgNext(this)" alt="">'; }
  window.__gpImgNext = (im) => { let a = []; try { a = JSON.parse(im.dataset.alt || '[]'); } catch (e) { } if (!a.length) { im.onerror = null; im.classList.add('none'); return; } im.src = a.shift(); im.dataset.alt = JSON.stringify(a); };

  /* ---------- Окно ---------- */
  const CSS = `
#gp-gar{position:fixed;inset:0;z-index:8500;background:rgba(5,8,12,.72);backdrop-filter:blur(4px);display:none;align-items:stretch;justify-content:center;padding:22px}
#gp-gar.show{display:flex}
#gp-gar .gbox{flex:1;max-width:1500px;display:flex;flex-direction:column;background:#12161c;border:1px solid rgba(255,255,255,.09);border-radius:16px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.55);color:#e9eef4;font:13px/1.4 Inter,Segoe UI,Roboto,Arial,sans-serif}
#gp-gar .ghd{display:flex;align-items:center;gap:16px;padding:16px 20px;border-bottom:1px solid rgba(255,255,255,.07);background:linear-gradient(90deg,rgba(47,211,160,.10),rgba(47,211,160,0) 60%)}
#gp-gar .ghd h2{margin:0;font:800 20px/1.1 Inter,sans-serif;letter-spacing:-.01em}#gp-gar .ghd small{color:#8d99aa}
#gp-gar .gst{display:flex;gap:18px;margin-left:auto}#gp-gar .gst div{text-align:right}#gp-gar .gst b{display:block;font:800 20px/1 Inter,sans-serif;color:#5ee0b5}#gp-gar .gst span{font-size:11px;color:#8d99aa}
#gp-gar .gx{border:0;background:none;color:#9aa6b6;font-size:22px;cursor:pointer;margin-left:8px}
#gp-gar .gfl{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;padding:10px 20px;border-bottom:1px solid rgba(255,255,255,.06)}
#gp-gar .gfl .lab{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#7f8a99;margin-right:2px}
#gp-gar .chip{border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:#c9d2dd;border-radius:20px;padding:4px 10px;cursor:pointer;font:600 11.5px Inter,sans-serif}
#gp-gar .chip.on{border-color:#2fd3a0;background:rgba(47,211,160,.15);color:#5ee0b5}
#gp-gar .gq{background:#0c1015;border:1px solid rgba(255,255,255,.1);border-radius:8px;color:#e9eef4;padding:6px 10px;width:200px}
#gp-gar .gbody{flex:1;display:flex;min-height:0}
#gp-gar .glist{flex:1;overflow:auto;padding:6px 20px 24px}
#gp-gar .ggr h3{margin:18px 0 8px;font:700 14px Inter,sans-serif;display:flex;gap:10px;align-items:baseline}#gp-gar .ggr h3 small{color:#7f8a99;font-weight:500}
#gp-gar .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
#gp-gar .card{position:relative;border:1px solid rgba(255,255,255,.07);border-radius:12px;background:linear-gradient(180deg,#1a2029,#151a21);cursor:pointer;overflow:hidden;transition:transform .12s,border-color .12s}
#gp-gar .card:hover{transform:translateY(-2px);border-color:rgba(94,224,181,.5)}#gp-gar .card.sel{border-color:#2fd3a0;box-shadow:0 0 0 1px #2fd3a0 inset}
#gp-gar .card .pic{height:112px;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 85%,rgba(255,255,255,.08),rgba(255,255,255,0) 60%)}
#gp-gar .card .pic img{max-width:88%;max-height:96px;object-fit:contain;filter:drop-shadow(0 6px 6px rgba(0,0,0,.45))}#gp-gar img.none{display:none}
#gp-gar .card .t{padding:6px 10px 9px}#gp-gar .card .t b{display:block;font-size:13px}#gp-gar .card .t span{font-size:11px;color:#8d99aa}
#gp-gar .card .yr{position:absolute;left:8px;top:8px;font:700 10.5px Inter,sans-serif;background:rgba(0,0,0,.45);padding:2px 7px;border-radius:10px;color:#dfe6ee}
#gp-gar .card .rar{position:absolute;right:8px;top:8px;font-size:11px;color:#facc15;letter-spacing:-1px}
#gp-gar .card.unseen .pic img{filter:grayscale(1) brightness(.55) drop-shadow(0 6px 6px rgba(0,0,0,.45))}
#gp-gar .card .fx{position:absolute;right:8px;bottom:8px;font-size:10px;color:#5ee0b5}
#gp-gar .gdet{width:430px;border-left:1px solid rgba(255,255,255,.07);overflow:auto;padding:18px 20px;background:#141920}
#gp-gar .gdet .big{height:210px;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 80%,rgba(255,255,255,.1),rgba(255,255,255,0) 65%);border-radius:12px}
#gp-gar .gdet .big img{max-width:96%;max-height:200px;object-fit:contain;filter:drop-shadow(0 8px 8px rgba(0,0,0,.5))}
#gp-gar .gdet h4{margin:12px 0 2px;font:800 19px Inter,sans-serif}#gp-gar .gdet .sub{color:#8d99aa}
#gp-gar .gdet .row{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
#gp-gar .kv{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:10px 0;font-size:12.5px}#gp-gar .kv span{color:#8d99aa}
#gp-gar .fact{background:rgba(94,224,181,.07);border-left:3px solid #2fd3a0;padding:8px 10px;border-radius:6px;margin:10px 0;color:#d5dee8}
#gp-gar .btn{border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#e9eef4;border-radius:8px;padding:7px 12px;cursor:pointer;font:600 12.5px Inter,sans-serif}
#gp-gar .btn.pri{background:#2fd3a0;border-color:#2fd3a0;color:#06241b}#gp-gar .btn:hover{filter:brightness(1.15)}
#gp-gar .dbg{margin-top:12px;border-top:1px solid rgba(255,255,255,.07);padding-top:12px}
#gp-gar .stage{position:relative;height:300px;border-radius:12px;background:#0b0f14 repeating-conic-gradient(#11161d 0 25%,#0d1218 0 50%) 0 0/20px 20px;overflow:hidden;user-select:none}
#gp-gar .stage img{position:absolute;pointer-events:none}
#gp-gar .stage .mk{position:absolute;z-index:3;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:2px solid #fff;cursor:grab;box-shadow:0 0 0 2px rgba(0,0,0,.6)}
#gp-gar .stage .mk.m{opacity:.5;cursor:pointer;border-style:dashed}
#gp-gar .stage .mk i{position:absolute;left:14px;top:-4px;font:700 10px Inter,sans-serif;color:#fff;text-shadow:0 1px 2px #000;white-space:nowrap;font-style:normal}
#gp-gar .stage.night::after{content:"";position:absolute;inset:0;background:rgba(5,10,25,.55);pointer-events:none}
#gp-gar .stage .gl{position:absolute;border-radius:50%;pointer-events:none;mix-blend-mode:screen;z-index:2}
#gp-gar .lg{display:flex;gap:10px;flex-wrap:wrap;font-size:11.5px;color:#aeb9c7;margin:8px 0}#gp-gar .lg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:-1px}
#gp-gar .hint{font-size:11.5px;color:#8d99aa;line-height:1.45}
#gp-gar .bbx{position:absolute;border:2px solid #22d3ee;box-shadow:0 0 0 9999px rgba(0,0,0,.35);z-index:3;pointer-events:none}
#gp-gar .bbx .e{position:absolute;pointer-events:auto;background:rgba(34,211,238,.0)}#gp-gar .bbx .e:hover{background:rgba(34,211,238,.35)}
#gp-gar .bbx .el,#gp-gar .bbx .er{top:0;bottom:0;width:12px;cursor:ew-resize}#gp-gar .bbx .el{left:-7px}#gp-gar .bbx .er{right:-7px}
#gp-gar .bbx .et,#gp-gar .bbx .eb{left:0;right:0;height:12px;cursor:ns-resize}#gp-gar .bbx .et{top:-7px}#gp-gar .bbx .eb{bottom:-7px}
#gp-gar .bbx em{position:absolute;left:0;top:-20px;font:700 10.5px Inter,sans-serif;color:#22d3ee;font-style:normal;white-space:nowrap}
#gp-gar .bxin{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0}#gp-gar .bxin label{font-size:11.5px;color:#aeb9c7;display:flex;align-items:center;gap:4px}
#gp-gar .bxin input{width:62px;background:#0c1015;border:1px solid rgba(255,255,255,.12);border-radius:6px;color:#e9eef4;padding:4px 6px;font:12px Inter,sans-serif}#gp-gar .bxin input.chg{border-color:#facc15;color:#facc15}
#gp-gar .dims{margin-top:10px;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06)}#gp-gar .dims b{font-size:12.5px;margin-right:8px}
#gp-gar .lsv{position:absolute;left:0;top:0;z-index:3;overflow:visible}#gp-gar .lsv [data-lid]{pointer-events:all}
#gp-gar .lh{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;background:#fff;border:2px solid #0b0f14;z-index:4;cursor:move;border-radius:2px}
#gp-gar .srcl{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0}
#gp-gar .srced{display:flex;flex-wrap:wrap;gap:8px 12px;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);margin:6px 0}
#gp-gar .srced label{font-size:11.5px;color:#aeb9c7;display:flex;align-items:center;gap:6px}#gp-gar .srced label.ck{width:100%}
#gp-gar .srced select{background:#0c1015;border:1px solid rgba(255,255,255,.12);border-radius:6px;color:#e9eef4;padding:3px 6px;font:12px Inter,sans-serif}
#gp-gar textarea{width:100%;box-sizing:border-box;margin-top:4px;background:#0c1015;border:1px solid rgba(255,255,255,.12);border-radius:6px;color:#e9eef4;padding:6px 8px;font:12px Inter,sans-serif;resize:vertical}`;
  const MK = { H: ['#fff3c4', 'фара'], TF: ['#ffb020', 'поворотник перед'], T: ['#ff3b30', 'задний фонарь'], TR: ['#ff8c1a', 'поворотник зад'] };
  const VIEWS = { front: ['Спереди', ['H', 'TF']], back: ['Сзади', ['T', 'TR']], left: ['Сбоку', []], top: ['Сверху (глобус)', ['H', 'TF', 'T', 'TR']] };
  const LIGHT = { warm: ['тёплый', '255,196,128'], neutral: ['нейтральный', '255,236,206'], cold: ['холодный', '226,238,255'] };
  const F = { brand: '', era: '', cls: '', q: '', seen: false }; let SEL = null, DBG = null, SEAS = 'summer';

  function open() { let ov = $('#gp-gar'); if (!ov) { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); ov = document.createElement('div'); ov.id = 'gp-gar'; document.body.appendChild(ov); wire(ov); }
    ov.classList.add('show'); render(); }
  function close() { const ov = $('#gp-gar'); if (ov) ov.classList.remove('show'); DBG = null; }
  window.gpGarage = { open, close };

  function render() { const ov = $('#gp-gar'), sl = $('#gp-gar .glist'), sd = $('#gp-gar .gdet'), keep = [sl ? sl.scrollTop : 0, sd ? sd.scrollTop : 0]; render0(); const l2 = $('#gp-gar .glist'), d2 = $('#gp-gar .gdet'); if (l2) l2.scrollTop = keep[0]; if (d2) d2.scrollTop = keep[1]; }
  function render0() { const ov = $('#gp-gar'), all = models(); if (!all.length) { ov.innerHTML = '<div class="gbox"><div class="ghd"><h2>Галерея транспорта</h2><button class="gx" data-g="x">✕</button></div><div style="padding:30px">База машин не найдена (папка vehicles рядом с программой).</div></div>'; return; }
    const brands = [...new Set(all.map((m) => m.brand))], eras = ERAS.filter((e) => all.some((m) => m.era === e)), clss = ['легковые', 'кроссоверы и внедорожники', 'коммерческие', 'пассажирские', 'спецслужбы', 'рельсовые'].filter((g) => all.some((m) => m.grp === g));
    const mods = new Set(all.map((m) => m.dir)), seenN = all.filter((m) => SEEN[m.k]).length, fixN = all.filter((m) => window.gpvFix(m.k)).length;
    const flt = all.filter((m) => (!F.brand || m.brand === F.brand) && (!F.era || m.era === F.era) && (!F.cls || m.grp === F.cls) && (!F.seen || SEEN[m.k]) && (!F.q || (m.brand + ' ' + m.model + ' ' + m.var + ' ' + m.k).toLowerCase().includes(F.q.toLowerCase())));
    const chips = (key, list) => '<button class="chip' + (!F[key] ? ' on' : '') + '" data-f="' + key + '" data-v="">все</button>' + list.map((v) => '<button class="chip' + (F[key] === v ? ' on' : '') + '" data-f="' + key + '" data-v="' + esc(v) + '">' + esc(v) + '</button>').join('');
    const groups = {}; flt.forEach((m) => { (groups[m.brand] = groups[m.brand] || []).push(m); });
    const ord = Object.keys(groups).sort((a, b) => (a === 'Обобщённые') - (b === 'Обобщённые') || groups[b].length - groups[a].length);
    let list = ''; ord.forEach((b) => { const g = groups[b].sort((p, q) => p.y[0] - q.y[0] || p.model.localeCompare(q.model)); list += '<div class="ggr"><h3>' + esc(b) + '<small>' + esc([...new Set(g.map((m) => m.country))].join(', ')) + ' · ' + g.length + ' шт. · ' + Math.min(...g.map((m) => m.y[0])) + '–' + (g.some((m) => !m.y[1]) ? 'н. в.' : Math.max(...g.map((m) => m.y[1]))) + '</small></h3><div class="grid">'
      + g.map((m) => { const [rn, rs] = rarity(m.w); return '<div class="card' + (SEL === m.k ? ' sel' : '') + (SEEN[m.k] ? '' : ' unseen') + '" data-k="' + m.k + '"><div class="pic">' + imgTag(m.k, m.c.cat === 'transit' ? ['left', 'top'] : ['qfront', 'front', 'left', 'top'], 'summer') + '</div><span class="yr">' + years(m.y) + '</span><span class="rar" title="' + rn + '">' + '★'.repeat(rs) + '</span>'
        + '<div class="t"><b>' + esc(m.model) + (m.var ? ' · ' + esc(m.var) : '') + '</b><span>' + esc(m.cls) + (SEEN[m.k] ? ' · встречено ×' + SEEN[m.k] : ' · ещё не встречен') + '</span></div>' + (window.gpvFix(m.k) ? '<span class="fx" title="Огни настроены">● огни</span>' : '') + '</div>'; }).join('') + '</div></div>'; });
    ov.innerHTML = '<div class="gbox"><div class="ghd"><div><h2>Галерея транспорта</h2><small>Весь автопарк «Песочницы» — по автопромам и эпохам. Серые — ещё не встречались на ваших улицах: запустите трафик и соберите коллекцию.</small></div>'
      + '<div class="gst"><div><b>' + all.length + '</b><span>машин</span></div><div><b>' + mods.size + '</b><span>моделей</span></div><div><b>' + brands.length + '</b><span>автопромов</span></div><div><b>' + eras.length + '</b><span>эпох</span></div><div><b>' + seenN + '/' + all.length + '</b><span>встречено</span></div><div><b>' + fixN + '</b><span>с настроенными огнями</span></div></div><button class="gx" data-g="x" title="Закрыть (Esc)">✕</button></div>'
      + '<div class="gfl"><span class="lab">Автопром</span>' + chips('brand', brands) + '</div><div class="gfl"><span class="lab">Эпоха</span>' + chips('era', eras) + '<span class="lab" style="margin-left:14px">Класс</span>' + chips('cls', clss)
      + '<span style="margin-left:auto;display:flex;gap:8px;align-items:center"><label class="chip' + (F.seen ? ' on' : '') + '" data-f="seen">только встреченные</label><input class="gq" placeholder="Поиск модели…" value="' + esc(F.q) + '"></span></div>'
      + '<div class="gbody"><div class="glist">' + (list || '<div style="padding:30px;color:#8d99aa">Ничего не найдено</div>') + '</div><div class="gdet">' + detail() + '</div></div></div>';
    if (DBG) stage(); }

  function detail() { const m = models().find((q) => q.k === SEL); if (!m) return '<div class="hint" style="margin-top:40px;text-align:center">Выберите машину слева — здесь будут виды, годы выпуска, факты и отладка огней.</div>';
    const [rn, rs] = rarity(m.w), vs = m.c.cat === 'transit' ? [['left', 'сбоку'], ['top', 'сверху']] : [['qfront', '¾ спереди'], ['front', 'спереди'], ['left', 'сбоку'], ['back', 'сзади'], ['qrear', '¾ сзади'], ['top', 'сверху']];
    const sea = [['summer', 'лето', 's'], ['autumn', 'осень', 'a'], ['winter', 'зима', 'w']].filter((q) => m.seasons.includes(q[2]));
    const cur = DET_VIEW || vs[0][0];
    let h = '<div class="big">' + imgTag(m.k, [cur], m.seasons.includes(SEAS[0]) ? SEAS : 'summer') + '</div>'
      + '<div class="row">' + vs.map(([v, n]) => '<button class="chip' + (cur === v ? ' on' : '') + '" data-dv="' + v + '">' + n + '</button>').join('') + '</div>'
      + (sea.length > 1 ? '<div class="row">' + sea.map(([s, n]) => '<button class="chip' + (SEAS === s ? ' on' : '') + '" data-ds="' + s + '">' + n + '</button>').join('') + '</div>' : '')
      + '<h4>' + esc(m.brand) + ' ' + esc(m.model) + '</h4><div class="sub">' + esc(m.var || m.cls) + ' · ' + years(m.y) + ' · <span style="color:#facc15">' + '★'.repeat(rs) + '</span> ' + rn + '</div>'
      + '<div class="kv"><span>Страна</span><b>' + esc(m.country) + '</b><span>Эпоха</span><b>' + m.era + '</b><span>Класс</span><b>' + esc(m.cls) + '</b>'
      + (m.dim ? '<span>Габариты</span><b>' + m.dim.map((q) => String(q).replace('.', ',')).join(' × ') + ' м</b>' : '') + '<span>На улицах</span><b>' + (SEEN[m.k] ? 'встречено ×' + SEEN[m.k] : 'ещё не встречен') + '</b><span>Ключ</span><b style="font-family:monospace;font-weight:500">' + m.k + '</b></div>'
      + (m.fact ? '<div class="fact">' + esc(m.fact) + '</div>' : '')
      + (m.c.cat === 'transit' ? '' : '<button class="btn pri" data-g="dbg">🔧 ' + (DBG ? 'Скрыть отладку' : 'Отладка огней') + '</button>');
    if (DBG && m.c.cat !== 'transit') { const fx = window.gpvFix(m.k) || {}, lt = fx.light || 'warm', md = m.dim || [0, 0, 0], ud = window.gpvDim(m.k), bx = (fx.box || {})[DBG.view], note = (USER[m.k] && USER[m.k].note) || '';
      h += '<div class="dbg"><div class="row">' + Object.keys(VIEWS).map((v) => '<button class="chip' + (DBG.view === v ? ' on' : '') + '" data-dbv="' + v + '">' + VIEWS[v][0] + (fx.box && fx.box[v] ? ' ▣' : '') + '</button>').join('') + '</div>'
        + '<div class="row"><button class="chip' + (DBG.mode === 'pts' || !DBG.mode ? ' on' : '') + '" data-dbm="pts">● Основные огни</button><button class="chip' + (DBG.mode === 'box' ? ' on' : '') + '" data-dbm="box">▣ Рамка машины</button><button class="chip' + (DBG.mode === 'src' ? ' on' : '') + '" data-dbm="src" title="Свои источники света: маячки, повторители, квадратные и сложные фары">✦ Источники</button>'
        + '<button class="chip' + (DBG.sym ? ' on' : '') + '" data-g="sym" title="Левая и правая стороны правятся вместе, зеркально">⇋ Симметрично</button><button class="chip' + (DBG.night ? ' on' : '') + '" data-g="night">🌙 ночь</button></div>'
        + '<div class="stage' + (DBG.night ? ' night' : '') + '" id="gp-stage"></div>'
        + (DBG.mode === 'src' ? srcPanel(m)
          : DBG.mode === 'box'
          ? '<div class="lg"><span><i style="background:#22d3ee"></i>рамка — где кузов на рисунке (без теней и пустых полей)</span></div>'
            + '<div class="bxin">' + [['l', 'слева'], ['r', 'справа'], ['t', 'сверху'], ['b', 'снизу']].map(([q, n]) => '<label>' + n + ' <input type="number" step="0.5" min="0" max="49" data-bx="' + q + '" value="' + (bx ? Math.round(((q === 'r' || q === 'b') ? 1 - bx[q] : bx[q]) * 1000) / 10 : 0) + '">%</label>').join('') + '</div>'
            + '<div class="row"><button class="btn" data-g="boxall" title="Поставить такую же рамку (те же поля в %) на все виды">Рамку — на все виды</button><button class="btn" data-g="boxclr">Убрать рамку вида</button></div>'
          : '<div class="lg">' + VIEWS[DBG.view][1].map((q) => '<span><i style="background:' + MK[q][0] + '"></i>' + MK[q][1] + '</span>').join('') + (VIEWS[DBG.view][1].length ? '<span style="opacity:.7">' + (DBG.sym ? 'пунктир — зеркальная сторона' : 'R — правая сторона, правится отдельно') + '</span>' : '<span>на виде сбоку огней нет — здесь правится только рамка</span>') + '</div>'
            + '<div class="row"><span class="hint" style="align-self:center">Свет фар:</span>' + Object.keys(LIGHT).map((q) => '<button class="chip' + (lt === q ? ' on' : '') + '" data-lt="' + q + '">' + LIGHT[q][0] + '</button>').join('') + '</div>')
        + '<div class="dims"><b>Габариты, м</b><span class="hint">расчёт Claude: ' + md.map((q) => String(q).replace('.', ',')).join(' × ') + '</span><div class="bxin">' + [['длина', 0], ['ширина', 1], ['высота', 2]].map(([n, i]) => '<label>' + n + ' <input type="number" step="0.005" min="0.3" max="40" data-dim="' + i + '" value="' + (ud ? ud[i] : md[i] || '') + '"' + (ud && ud[i] !== md[i] ? ' class="chg"' : '') + '></label>').join('') + '</div>'
        + (ud ? '<button class="btn" data-g="dimclr">Вернуть расчёт Claude</button>' : '') + '</div>'
        + '<div class="hint">' + (DBG.mode === 'box' ? 'Тяните стороны голубой рамки или впишите поля в %. По рамке и габаритам программа масштабирует рисунок: кузов в рамке становится ровно указанной длины, ширины и высоты, а низ рамки встаёт на землю.' : 'Тяните точки по огням на рисунке. «Сверху» — огни на глобусе (перед машины вверху), «Спереди» и «Сзади» — в Студии профилей.') + ' Правки сразу применяются в программе.</div>'
        + '<label class="hint" style="display:block;margin-top:8px">Комментарий для автора (что было не так):<textarea data-note="1" rows="2" placeholder="например: длина у Camry 70 — 4,885, на рисунке задний бампер обрезан">' + esc(note) + '</textarea></label>'
        + '<div class="row" style="margin-top:10px"><button class="btn pri" data-g="save">💾 Сохранить в программу</button><button class="btn" data-g="reset">Сбросить модель</button></div>'
        + '<div class="row"><button class="btn" data-g="rep" title="Файл-отчёт только по этой машине">⚠ Отчёт об ошибке (эта машина)</button><button class="btn" data-g="exp">⬇ Экспорт всех правок</button><button class="btn" data-g="imp">⬆ Импорт</button></div>'
        + '<div class="hint">Отчёт и экспорт — файлы JSON с исправлениями (огни, рамки, габариты, комментарий) и для сравнения — с исходными значениями. Отправьте их автору: он проверит и внесёт в следующую версию. Автоматической отправки нет — чужие правки не попадут в программу без проверки.</div></div>'; }
    return h; }
  let DET_VIEW = null;
  const curL = () => { const f = window.gpvFix(SEL) || {}; return ((f[DBG.view] || {}).L || []).slice(); };
  function srcPanel(m) { const L = curL(), q = L.find((x) => x.id === DBG.lsel), opt = (o, cur) => Object.keys(o).map((k) => '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + (Array.isArray(o[k]) ? o[k][0] : o[k]) + '</option>').join('');
    let h = '<div class="srcl">' + (L.length ? L.map((x, i) => '<button class="chip' + (x.id === DBG.lsel ? ' on' : '') + '" data-ls="' + x.id + '"><i style="display:inline-block;width:9px;height:9px;border-radius:' + (x.sh === 'circle' ? '50%' : '2px') + ';margin-right:5px;background:' + (x.k === 'BEACON' ? BCOL[x.col || 'blue'][1] : LK[x.k][1]) + '"></i>' + (i + 1) + '. ' + LK[x.k][0].split(' ')[0] + ' · ' + x.pos + (x.sym ? ' ⇋' : '') + '</button>').join('') : '<span class="hint">Источников пока нет — добавьте: маячки, повторители на крыльях, квадратные фары, светодиодные полосы.</span>') + '</div>'
      + '<div class="row">' + [['circle', '○ круг'], ['rect', '□ прямоугольник'], ['rrect', '▢ скруглённый'], ['spline', '〰 сплайн']].map(([sh, n]) => '<button class="btn" data-ladd="' + sh + '">＋ ' + n + '</button>').join('') + '</div>';
    if (q) h += '<div class="srced"><label>Что это <select data-lp="k">' + opt(LK, q.k) + '</select></label><label>Где <select data-lp="pos">' + opt(LPOS, q.pos) + '</select></label>'
      + (q.k === 'BEACON' ? '<label>Цвет <select data-lp="col">' + opt(BCOL, q.col || 'blue') + '</select></label><label>Такт <select data-lp="ph">' + opt({ A: 'первый', B: 'второй', AB: 'вместе' }, q.ph || (q.col === 'red' ? 'B' : 'A')) + '</select></label>' : '')
      + '<label>Форма <select data-lp="sh">' + opt({ circle: 'круг', rect: 'прямоугольник', rrect: 'скруглённый прямоугольник', spline: 'сплайн' }, q.sh) + '</select></label>'
      + (q.sh === 'rrect' ? '<label>Скругление <input type="range" min="0" max="0.5" step="0.02" data-lp="rad" value="' + (q.rad === undefined ? 0.3 : q.rad) + '"></label>' : '')
      + '<label class="ck"><input type="checkbox" data-lp="sym"' + (q.sym ? ' checked' : '') + '> парный — зеркально на другой стороне</label>'
      + '<div class="row">' + (q.sh === 'spline' ? '<button class="btn" data-g="lpt">＋ точка</button>' : '') + '<button class="btn" data-g="ldup">Копия</button><button class="btn" data-g="ldel">Удалить</button></div>'
      + '<div class="hint">' + (q.sh === 'spline' ? 'Тяните точки контура; двойной клик по точке — удалить её (минимум 3). Саму фигуру двигайте за заливку.' : 'Двигайте фигуру за заливку, размер — за белый квадратик.') + ' «Где» — какой это огонь у машины (передний левый, задний правый…): по нему он мигает при повороте и аварийке. На виде сбоку повторитель на крыле — «передний левый» или «передний правый».</div></div>';
    return h + '<div class="hint" style="margin-top:6px">Маячки мигают, когда у спецмашины включены спецсигналы: синие — в первый такт, красные — во второй (можно поменять). Источники вида «Сверху» работают на глобусе, остальные — в Студии.</div>'; }

  /* ---------- Сцена отладки: рисунок + тянущиеся точки ---------- */
  function stage() { const el = $('#gp-stage'), m = models().find((q) => q.k === SEL); if (!el || !m) return; const v = DBG.view, fx = window.gpvFix(m.k) || {}, P = (fx[v] || {}), keys = VIEWS[v][1];
    el.innerHTML = imgTag(m.k, [v], 'summer'); const im = el.querySelector('img');
    const place = () => { const W = el.clientWidth, H = el.clientHeight, iw = im.naturalWidth || 1, ih = im.naturalHeight || 1, k = Math.min((W - 40) / iw, (H - 30) / ih), w = iw * k, h = ih * k, x0 = (W - w) / 2, y0 = (H - h) / 2;
      Object.assign(im.style, { left: x0 + 'px', top: y0 + 'px', width: w + 'px', height: h + 'px' }); el._box = { x0, y0, w, h };
      el.querySelectorAll('.mk,.gl,.bbx,.lsv,.lh').forEach((q) => q.remove()); const fx2 = window.gpvFix(m.k) || {}, P2 = fx2[v] || {}, rgb = LIGHT[fx2.light || 'warm'][1];
      if (DBG.mode === 'src') { el.querySelectorAll('.lsv,.lh').forEach((q) => q.remove()); const L = (fx2[v] || {}).L || [], X = (x) => x0 + x * w, Y = (y) => y0 + y * h, t = performance.now() / 1000;
        let sv = '<svg class="lsv" width="' + el.clientWidth + '" height="' + el.clientHeight + '">'; L.forEach((q) => { const col = q.k === 'BEACON' ? BCOL[q.col || 'blue'][1] : LK[q.k][1], sel = q.id === DBG.lsel;
          sv += window.gpvShapeSVG(q, X, Y, ' data-lid="' + q.id + '" fill="' + col + '" fill-opacity="' + (DBG.night ? 0.95 : 0.55) + '" stroke="' + (sel ? '#fff' : col) + '" stroke-width="' + (sel ? 2 : 1) + '" style="cursor:move"' + (DBG.night ? ' filter="url(#gpglo)"' : ''));
          if (q.sym) sv += window.gpvShapeSVG(mirL(q), X, Y, ' fill="' + col + '" fill-opacity="' + (DBG.night ? 0.85 : 0.3) + '" stroke="' + col + '" stroke-dasharray="3 2" pointer-events="none"' + (DBG.night ? ' filter="url(#gpglo)"' : '')); });
        sv += '<defs><filter id="gpglo" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>'; el.insertAdjacentHTML('beforeend', sv);
        const q = L.find((x) => x.id === DBG.lsel); if (q) { const hd = (x, y, role, i) => { const d = document.createElement('div'); d.className = 'lh'; d.dataset.role = role; if (i !== undefined) d.dataset.i = i; d.style.left = X(x) + 'px'; d.style.top = Y(y) + 'px'; el.appendChild(d); };
          if (q.sh === 'spline') q.pts.forEach((p, i) => hd(p[0], p[1], 'pt', i)); else if (q.sh === 'circle') hd(q.c[0] + q.r, q.c[1], 'r'); else hd(q.c[0] + q.w / 2, q.c[1] + q.h / 2, 'wh'); }
        return; }
      if (DBG.mode === 'box') { const b = (fx2.box || {})[v] || { l: 0, r: 1, t: 0, b: 1 }, d = document.createElement('div'); d.className = 'bbx'; Object.assign(d.style, { left: x0 + b.l * w + 'px', top: y0 + b.t * h + 'px', width: (b.r - b.l) * w + 'px', height: (b.b - b.t) * h + 'px' });
        d.innerHTML = ['l', 'r', 't', 'b'].map((q) => '<span class="e e' + q + '" data-e="' + q + '"></span>').join('') + '<em>' + ((b.r - b.l) * 100).toFixed(1).replace('.', ',') + ' × ' + ((b.b - b.t) * 100).toFixed(1).replace('.', ',') + ' %</em>'; el.appendChild(d); return; }
      keys.forEach((q) => { const pL = P2[q] || DEF[v][q], pR = P2[q + '_r'] || [1 - pL[0], pL[1]]; [0, 1].forEach((mi) => { const p = mi ? (DBG.sym ? [1 - pL[0], pL[1]] : pR) : pL, x = p[0], d = document.createElement('div'); d.className = 'mk' + (mi && DBG.sym ? ' m' : ''); d.dataset.q = q; d.dataset.mi = mi; d.style.background = MK[q][0]; d.style.left = x0 + x * w + 'px'; d.style.top = y0 + p[1] * h + 'px'; d.innerHTML = '<i>' + q + (mi && !DBG.sym ? ' R' : mi ? '' : '') + '</i>'; if (mi && DBG.sym) d.innerHTML = ''; el.appendChild(d);
          if (DBG.night) { const g = document.createElement('div'), col = q === 'H' ? rgb : q === 'T' ? '255,40,30' : '255,165,20', r = (q === 'H' ? 0.16 : 0.1) * w; g.className = 'gl'; Object.assign(g.style, { left: x0 + x * w - r + 'px', top: y0 + p[1] * h - r + 'px', width: 2 * r + 'px', height: 2 * r + 'px', background: 'radial-gradient(circle,rgba(' + col + ',.95),rgba(' + col + ',.35) 35%,rgba(' + col + ',0) 70%)' }); el.appendChild(g); } }); }); };
    if (im.complete && im.naturalWidth) place(); else im.addEventListener('load', place); el._place = place; }
  const DEF = { front: { H: [0.2, 0.5], TF: [0.12, 0.5] }, back: { T: [0.17, 0.4], TR: [0.12, 0.4] }, top: { H: [0.25, 0.04], TF: [0.12, 0.06], T: [0.22, 0.97], TR: [0.12, 0.96] } };
  const R3 = (x) => Math.round(x * 1000) / 1000, stamp = (u) => { u.t = new Date().toISOString().slice(0, 10); LSS('gp-vehfix', USER); svReset(); };
  let svT = 0; const svReset = () => { clearTimeout(svT); svT = setTimeout(() => { if (window.gpSVReset) gpSVReset(); }, 250); };
  function setPt(k, v, q, p) { const u = USER[k] = USER[k] || {}; u[v] = Object.assign({}, (window.gpvFix(k) || {})[v] || {}, u[v] || {}); u[v][q] = [R3(p[0]), R3(p[1])]; stamp(u); }
  function setL(k, v, L) { const u = USER[k] = USER[k] || {}; u[v] = Object.assign({}, (window.gpvFix(k) || {})[v] || {}, u[v] || {}); u[v].L = L; stamp(u); }
  const autoPos = (v, x, y) => (v === 'front' ? (x < 0.5 ? 'FR' : 'FL') : v === 'back' ? (x < 0.5 ? 'RL' : 'RR') : v === 'left' ? (x < 0.5 ? 'FL' : 'RL') : (y < 0.5 ? 'F' : 'R') + (x < 0.5 ? 'L' : 'R'));
  function newLight(sh) { const v = DBG.view, c = [0.3, v === 'top' ? 0.1 : 0.45], id = 'l' + Date.now().toString(36), q = { id, k: v === 'back' ? 'T' : 'H', pos: autoPos(v, c[0], c[1]), sh, c, sym: v !== 'left' };
    if (sh === 'circle') q.r = 0.04; else { q.w = 0.12; q.h = 0.07; q.rad = 0.3; } if (sh === 'spline') { q.pts = [[c[0] - 0.07, c[1] - 0.03], [c[0] + 0.07, c[1] - 0.04], [c[0] + 0.08, c[1] + 0.03], [c[0] - 0.06, c[1] + 0.04]]; } return q; }
  function setBox(k, v, b) { const u = USER[k] = USER[k] || {}; u.box = Object.assign({}, (window.gpvFix(k) || {}).box || {}, u.box || {}); u.box[v] = { l: R3(b.l), r: R3(b.r), t: R3(b.t), b: R3(b.b) }; stamp(u); }
  // отчёт: исправления + исходные значения Claude, чтобы автор видел разницу
  function reportOf(keys) { const M = window.GP_VEH, cars = {}; keys.forEach((k) => { const u = Object.assign({}, FILE[k] || {}, USER[k] || {}); if (!Object.keys(u).length) return; const c = M.cars[k] || {};
      cars[k] = { model: (c.dir || '').replace(/\/$/, ''), fix: u, claude: { dim: c.dim || null, lamps: BASE[k] || null } }; }); return cars; }
  function download(obj, name) { const b = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  const HDR = () => ({ app: 'Городская Песочница', kind: 'vehicle-fix', v: 2, date: new Date().toISOString(), note: 'Огни: доли кадра вида [x, y], левая сторона; «_r» — своя правая (иначе зеркало). box — рамка кузова на виде (l, r, t, b — доли кадра). dim — габариты [длина, ширина, высота], м. front/back/left — Студия, top — глобус (перед вверху). claude — исходные значения для сравнения.' });
  function exportAll() { const cars = reportOf([...new Set(Object.keys(FILE).concat(Object.keys(USER)))]); if (!Object.keys(cars).length) { toast('Правок пока нет'); return; } download(Object.assign(HDR(), { cars }), 'pesochnitsa-ispravleniya-' + new Date().toISOString().slice(0, 10) + '.json'); toast('Исправления выгружены (' + Object.keys(cars).length + ' машин) — файл можно отправить автору'); }
  function reportOne(k) { const cars = reportOf([k]); if (!cars[k]) { toast('У этой машины нет правок — сначала поправьте огни, рамку или габариты'); return; } download(Object.assign(HDR(), { cars }), 'pesochnitsa-otchet-' + k + '-' + new Date().toISOString().slice(0, 10) + '.json'); toast('Отчёт по «' + k + '» сохранён — отправьте файл автору'); }
  async function saveFile() { const all = Object.assign({}, FILE); Object.keys(USER).forEach((k) => { all[k] = merge(FILE[k], USER[k]); }); const txt = JSON.stringify(Object.assign(HDR(), { cars: all }), null, 1);
    if (window.gpApp && gpApp.vehfixSave) { const f = await gpApp.vehfixSave(txt); if (f) { FILE = JSON.parse(txt).cars; toast('Исправления сохранены в файл программы: ' + f); return; } } toast('Исправления сохранены в этой программе (файл недоступен — используйте «Экспорт»)'); }

  function wire(ov) {
    ov.addEventListener('click', (e) => { const t = e.target; if (t === ov) { close(); return; }
      const g = t.closest('[data-g]'), a = g && g.dataset.g;
      if (a === 'x') { close(); return; }
      if (a === 'dbg') { DBG = DBG ? null : { view: 'front', night: false, sym: true, mode: 'pts' }; render(); return; }
      if (a === 'sym') { DBG.sym = !DBG.sym; render(); return; }
      if (a === 'ldel' || a === 'ldup' || a === 'lpt') { const L = curL(), i = L.findIndex((x) => x.id === DBG.lsel); if (i < 0) return; const q = L[i];
        if (a === 'ldel') { L.splice(i, 1); DBG.lsel = null; } else if (a === 'ldup') { const c = JSON.parse(JSON.stringify(q)); c.id = 'l' + Date.now().toString(36); const sh = (p) => [p[0] + 0.04, p[1] + 0.04]; if (c.c) c.c = sh(c.c); if (c.pts) c.pts = c.pts.map(sh); L.push(c); DBG.lsel = c.id; }
        else { let bi = 0, bd = -1; q.pts.forEach((p, j) => { const n = q.pts[(j + 1) % q.pts.length], d = Math.hypot(n[0] - p[0], n[1] - p[1]); if (d > bd) { bd = d; bi = j; } }); const p = q.pts[bi], n = q.pts[(bi + 1) % q.pts.length]; q.pts.splice(bi + 1, 0, [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]); }
        setL(SEL, DBG.view, L); render(); return; }
      if (a === 'rep') { reportOne(SEL); return; }
      if (a === 'boxall') { const b = window.gpvBox(SEL, DBG.view); if (!b) { toast('Сначала задайте рамку на этом виде'); return; } Object.keys(VIEWS).forEach((v) => setBox(SEL, v, b)); render(); toast('Рамка поставлена на все виды — проверьте каждый'); return; }
      if (a === 'boxclr') { const u = USER[SEL]; if (u && u.box) { delete u.box[DBG.view]; stamp(u); } render(); return; }
      if (a === 'dimclr') { const u = USER[SEL]; if (u) { delete u.dim; stamp(u); } render(); return; }
      if (a === 'night') { DBG.night = !DBG.night; render(); return; }
      if (a === 'save') { saveFile(); render(); return; }
      if (a === 'reset') { if (SEL && confirm('Сбросить правки огней этой модели?')) { delete USER[SEL]; LSS('gp-vehfix', USER); render(); } return; }
      if (a === 'exp') { exportAll(); return; }
      if (a === 'imp') { const fi = document.createElement('input'); fi.type = 'file'; fi.accept = '.json,application/json'; fi.onchange = () => { const f = fi.files[0]; if (!f) return; f.text().then((tx) => { try { const j = JSON.parse(tx), c = j.cars || j; let n = 0; Object.keys(c).forEach((k) => { if (window.GP_VEH && GP_VEH.cars[k]) { USER[k] = merge(USER[k], c[k]); n++; } }); LSS('gp-vehfix', USER); render(); toast('Импортировано правок: ' + n); } catch (er) { toast('Не удалось прочитать файл'); } }); }; fi.click(); return; }
      const ch = t.closest('[data-f]'); if (ch) { const k = ch.dataset.f; if (k === 'seen') F.seen = !F.seen; else F[k] = ch.dataset.v; render(); return; }
      const dv = t.closest('[data-dv]'); if (dv) { DET_VIEW = dv.dataset.dv; render(); return; }
      const ds = t.closest('[data-ds]'); if (ds) { SEAS = ds.dataset.ds; render(); return; }
      const dbv = t.closest('[data-dbv]'); if (dbv) { DBG.view = dbv.dataset.dbv; if (!VIEWS[DBG.view][1].length) DBG.mode = 'box'; render(); return; }
      const ls = t.closest('[data-ls]'); if (ls) { DBG.lsel = ls.dataset.ls; render(); return; }
      const la = t.closest('[data-ladd]'); if (la) { const L = curL(), q = newLight(la.dataset.ladd); L.push(q); DBG.lsel = q.id; setL(SEL, DBG.view, L); render(); return; }
      const sh = t.closest('[data-lid]'); if (sh) { DBG.lsel = sh.dataset.lid; render(); return; }
      const dbm = t.closest('[data-dbm]'); if (dbm) { DBG.mode = dbm.dataset.dbm; render(); return; }
      const lt = t.closest('[data-lt]'); if (lt && SEL) { USER[SEL] = USER[SEL] || {}; USER[SEL].light = lt.dataset.lt; LSS('gp-vehfix', USER); render(); return; }
      const mk = t.closest('.mk'); if (mk) return;
      const c = t.closest('.card'); if (c) { SEL = c.dataset.k; DET_VIEW = null; render(); const d = $('#gp-gar .gdet'); if (d) d.scrollTop = 0; } });
    ov.addEventListener('input', (e) => { if (e.target.classList.contains('gq')) { F.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $('#gp-gar .gq'); if (q) { q.focus(); q.setSelectionRange(pos, pos); } } });
    // перетаскивание точек огней
    let drag = null;
    ov.addEventListener('dblclick', (e) => { const hd = e.target.closest('.lh'); if (!hd || hd.dataset.role !== 'pt') return; const L = curL(), q = L.find((x) => x.id === DBG.lsel); if (!q || q.pts.length <= 3) return; q.pts.splice(+hd.dataset.i, 1); setL(SEL, DBG.view, L); render(); });
    ov.addEventListener('pointerdown', (e) => { const lh = e.target.closest('.lh'), lf = !lh && e.target.closest('svg.lsv [data-lid]'); if (lh || lf) { e.preventDefault(); const el = $('#gp-stage'), r = el.getBoundingClientRect(), b = el._box; if (lf) DBG.lsel = lf.dataset.lid; const q = curL().find((x) => x.id === DBG.lsel); if (!q) return;
        drag = { L: 1, role: lh ? lh.dataset.role : 'move', i: lh ? +lh.dataset.i : -1, x0: (e.clientX - r.left - b.x0) / b.w, y0: (e.clientY - r.top - b.y0) / b.h, q0: JSON.parse(JSON.stringify(q)) }; (lh || el).setPointerCapture(e.pointerId); return; }
      const eg = e.target.closest('.bbx .e'); if (eg) { e.preventDefault(); drag = { e: eg.dataset.e }; eg.setPointerCapture(e.pointerId); return; } const mk = e.target.closest('.mk'); if (!mk) return; e.preventDefault(); drag = { q: mk.dataset.q, mi: +mk.dataset.mi }; mk.setPointerCapture(e.pointerId); });
    ov.addEventListener('change', (e) => { const t = e.target; if (!SEL) return;
      if (t.dataset.bx) { const B = Object.assign({ l: 0, r: 1, t: 0, b: 1 }, window.gpvBox(SEL, DBG.view) || {}), q = t.dataset.bx, val = Math.max(0, Math.min(49, +t.value || 0)) / 100; B[q] = q === 'r' || q === 'b' ? 1 - val : val; if (DBG.sym && (q === 'l' || q === 'r')) { if (q === 'l') B.r = 1 - val; else B.l = val; } setBox(SEL, DBG.view, B); render(); return; }
      if (t.dataset.dim !== undefined) { const m = models().find((q) => q.k === SEL), u = USER[SEL] = USER[SEL] || {}, D = (window.gpvDim(SEL) || (m && m.dim) || [4.5, 1.8, 1.5]).slice(); D[+t.dataset.dim] = Math.round(Math.max(0.3, Math.min(40, +String(t.value).replace(',', '.') || D[+t.dataset.dim])) * 1000) / 1000; u.dim = D; stamp(u); render(); return; }
      if (t.dataset.lp) { const L = curL(), q = L.find((x) => x.id === DBG.lsel); if (!q) return; const k = t.dataset.lp;
        if (k === 'sym') q.sym = t.checked; else if (k === 'rad') q.rad = +t.value; else q[k] = t.value;
        if (k === 'sh') { const b = lBox(q); q.c = b.c; if (q.sh === 'circle') q.r = Math.max(b.w, b.h) / 2 || 0.04; else if (q.sh === 'spline') { const hw = (b.w || 0.12) / 2, hh = (b.h || 0.07) / 2; q.pts = [[b.c[0] - hw, b.c[1] - hh], [b.c[0] + hw, b.c[1] - hh], [b.c[0] + hw, b.c[1] + hh], [b.c[0] - hw, b.c[1] + hh]]; } else { q.w = b.w || 0.12; q.h = b.h || 0.07; } }
        if (k === 'k' && q.k === 'BEACON' && !q.col) q.col = 'blue'; setL(SEL, DBG.view, L); render(); return; }
      if (t.dataset.note) { const u = USER[SEL] = USER[SEL] || {}; u.note = t.value.trim(); if (!u.note) delete u.note; stamp(u); } });
    ov.addEventListener('pointermove', (e) => { if (!drag) return; const el = $('#gp-stage'), b = el && el._box; if (!b) return; const r = el.getBoundingClientRect(); let x = (e.clientX - r.left - b.x0) / b.w, y = (e.clientY - r.top - b.y0) / b.h; x = Math.max(0, Math.min(1, x)); y = Math.max(0, Math.min(1, y)); 
      if (drag.L) { const L = curL(), q = L.find((x) => x.id === DBG.lsel); if (!q) return; const dx = x - drag.x0, dy = y - drag.y0, q0 = drag.q0, cl = (v) => Math.max(0, Math.min(1, v));
        if (drag.role === 'move') { if (q0.c) q.c = [cl(q0.c[0] + dx), cl(q0.c[1] + dy)]; if (q0.pts) q.pts = q0.pts.map((p) => [cl(p[0] + dx), cl(p[1] + dy)]); }
        else if (drag.role === 'pt') q.pts[drag.i] = [x, y]; else if (drag.role === 'r') q.r = Math.max(0.005, Math.hypot((x - q.c[0]) * b.w, (y - q.c[1]) * b.h) / b.w); else if (drag.role === 'wh') { q.w = Math.max(0.01, 2 * Math.abs(x - q.c[0])); q.h = Math.max(0.01, 2 * Math.abs(y - q.c[1])); }
        setL(SEL, DBG.view, L); el._place(); return; }
      if (drag.e) { const B = Object.assign({ l: 0, r: 1, t: 0, b: 1 }, window.gpvBox(SEL, DBG.view) || {}), q = drag.e, MIN = 0.05;
        if (q === 'l') { B.l = Math.min(x, B.r - MIN); if (DBG.sym) B.r = Math.max(1 - B.l, B.l + MIN); } else if (q === 'r') { B.r = Math.max(x, B.l + MIN); if (DBG.sym) B.l = Math.min(1 - B.r, B.r - MIN); } else if (q === 't') B.t = Math.min(y, B.b - MIN); else B.b = Math.max(y, B.t + MIN);
        setBox(SEL, DBG.view, B); el._place(); return; }
      if (drag.mi && !DBG.sym) setPt(SEL, DBG.view, drag.q + '_r', [x, y]); else setPt(SEL, DBG.view, drag.q, [drag.mi ? 1 - x : x, y]); el._place(); });
    ov.addEventListener('pointerup', () => { if (drag) { drag = null; render(); } });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ov.classList.contains('show')) { e.preventDefault(); e.stopPropagation(); if (DBG) { DBG = null; render(); } else close(); } }, true);
  }
  function hookBtn() { const b = $('#b-garage'); if (b) b.addEventListener('click', open); else setTimeout(hookBtn, 500); }
  hookBtn();
})();
