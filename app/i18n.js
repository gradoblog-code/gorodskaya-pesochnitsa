/* Городская Песочница — языки интерфейса: русский, English, қазақша.
   Перевод на лету: текст в окнах, подсказки (title) и поля (placeholder) заменяются по словарю;
   исходный русский хранится у узла, поэтому язык переключается в любую сторону без перезапуска.
   Словарь растёт: строки, которых в нём нет, остаются по-русски. */
(function () {
  'use strict';
  const LANGS = ['ru', 'en', 'kk'], NAME = { ru: 'Русский', en: 'English', kk: 'Қазақша' };
  const FLAG = {
    ru: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#1c57a5"/><rect y="13.33" width="30" height="6.67" fill="#d52b1e"/></svg>',
    en: '<svg viewBox="0 0 60 30"><clipPath id="gpuk"><path d="M0 0v30h60V0z"/></clipPath><g clip-path="url(#gpuk)"><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30m0-30L0 30" stroke="#C8102E" stroke-width="2.4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></g></svg>',
    kk: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#00afca"/><circle cx="16" cy="9" r="3.4" fill="#fec50c"/><g stroke="#fec50c" stroke-width=".7">' + Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return '<line x1="' + (16 + Math.cos(a) * 4.2).toFixed(2) + '" y1="' + (9 + Math.sin(a) * 4.2).toFixed(2) + '" x2="' + (16 + Math.cos(a) * 5.6).toFixed(2) + '" y2="' + (9 + Math.sin(a) * 5.6).toFixed(2) + '"/>'; }).join('') + '</g><path d="M11 14.6c2.2-1.6 7.8-1.6 10 0-1.6-.6-3.2-.4-5 .7-1.8-1.1-3.4-1.3-5-.7z" fill="#fec50c"/><rect x="2" y="2" width="1.6" height="16" fill="#fec50c" opacity=".9"/></svg>'
  };
  const GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/></svg>';

  /* словарь: русский | английский | казахский */
  const RAW = `
Городская Песочница|Urban Sandbox|Қалалық құмсалғыш
профили улиц · Алматы|street profiles · Almaty|көше профильдері · Алматы
Глобус|Globe|Глобус
Студия профилей|Profile studio|Профиль студиясы
Галерея|Gallery|Галерея
Галерея транспорта|Vehicle gallery|Көлік галереясы
Улица|Street|Көше
Разрез|Section|Қима
Справочник|Reference|Анықтамалық
Анализ|Analysis|Талдау
Экспорт|Export|Экспорт
Проект|Project|Жоба
Выбор|Select|Таңдау
Улицы|Streets|Көшелер
Узлы|Nodes|Түйіндер
Переходы, разметка|Crossings, markings|Өткелдер, белгілеу
Остановки, карманы|Stops, bays|Аялдамалар, қалталар
Вспомогат.|Helpers|Көмекші
Правка|Edit|Түзету
Трафик|Traffic|Қозғалыс
Вид|View|Көрініс
Погода|Weather|Ауа райы
Уровни|Levels|Деңгейлер
Гибрид|Hybrid|Гибрид
Спутник|Satellite|Спутник
Схема|Map|Сызба
Белый|White|Ақ
Найти место: улица, район, город…|Find a place: street, district, city…|Орын іздеу: көше, аудан, қала…
Добро пожаловать|Welcome|Қош келдіңіз
Показать пример|Show example|Мысалды көрсету
Понятно|Got it|Түсінікті
Закрыть|Close|Жабу
Закрыть (Esc)|Close (Esc)|Жабу (Esc)
Горячие клавиши|Keyboard shortcuts|Жылдам пернелер
Горячие клавиши (?)|Keyboard shortcuts (?)|Жылдам пернелер (?)
Выбор и правка (V)|Select and edit (V)|Таңдау және түзету (V)
Выбор и правка узлов|Select and edit nodes|Түйіндерді таңдау және түзету
Улица по профилю из библиотеки (U)|Street from library profile (U)|Кітапхана профилі бойынша көше (U)
Полоса: пустая одиночная полоса (D)|Lane: single empty lane (D)|Жолақ: бос жалғыз жолақ (D)
Кольцо: ось по окружности или эллипсу (Q)|Ring: axis along a circle or ellipse (Q)|Сақина: шеңбер не эллипс бойымен ось (Q)
Разделить сегмент (X)|Split segment (X)|Сегментті бөлу (X)
Площадка: заливка, штриховка, островок (G)|Area: fill, hatching, island (G)|Алаң: бояу, штрихтау, арал (G)
Связь: плавно соединить сегменты с разным профилем (L)|Link: smoothly join segments with different profiles (L)|Байланыс: әртүрлі профильді сегменттерді бірқалыпты қосу (L)
Примыкание конца проезда к улице (J)|Junction of a driveway end with a street (J)|Өтпе жолдың көшеге жалғасуы (J)
Въезд / выезд (E)|Entry / exit (E)|Кіреберіс / шығу (E)
Разворот через разделительную полосу (T)|U-turn through the median (T)|Бөлгіш жолақ арқылы бұрылыс (T)
Виртуальная связь: траектория для машин без покрытия и разметки (W)|Virtual link: vehicle path without surface or markings (W)|Виртуалды байланыс: жабынсыз және белгісіз көлік траекториясы (W)
Переход: вставить в сегмент (P)|Crossing: insert into a segment (P)|Өткел: сегментке қою (P)
Стоп-линия: на полупрофиль или отдельные полосы (O)|Stop line: half-profile or single lanes (O)|Тоқтау сызығы: жарты профильге не жеке жолақтарға (O)
Стрелки направления (A)|Direction arrows (A)|Бағыт көрсеткілері (A)
Разметка: исключения из правил (K)|Markings: rule exceptions (K)|Белгілеу: ережеден тыс (K)
Разделить разметку (N)|Split marking (N)|Белгілеуді бөлу (N)
Карман: парковочный, автобусный, отстойный (B)|Bay: parking, bus, layover (B)|Қалта: тұрақ, автобус, күту (B)
Остановка трамвая / BRT: с края или в центре путей (H)|Tram / BRT stop: at the edge or between tracks (H)|Трамвай / BRT аялдамасы: шетте не жолдар ортасында (H)
Линейка (M)|Ruler (M)|Сызғыш (M)
Разрез: считать профиль (C)|Section: read the profile (C)|Қима: профильді есептеу (C)
Отменить (Ctrl+Z)|Undo (Ctrl+Z)|Болдырмау (Ctrl+Z)
Повторить (Ctrl+Shift+Z)|Redo (Ctrl+Shift+Z)|Қайталау (Ctrl+Shift+Z)
Повторить (Ctrl+Y)|Redo (Ctrl+Y)|Қайталау (Ctrl+Y)
Привязки вкл/выкл (S). Alt — отключить на время, Shift — угол 15°|Snapping on/off (S). Alt — disable temporarily, Shift — 15° angle|Тіркеу қосу/өшіру (S). Alt — уақытша өшіру, Shift — 15° бұрыш
Новый проект (очистить всё; отмена — Ctrl+Z)|New project (clear all; undo — Ctrl+Z)|Жаңа жоба (бәрін тазалау; болдырмау — Ctrl+Z)
Открыть файл проекта .json (Ctrl+O)|Open project file .json (Ctrl+O)|Жоба файлын ашу .json (Ctrl+O)
Сохранить проект в файл (Ctrl+S)|Save project to file (Ctrl+S)|Жобаны файлға сақтау (Ctrl+S)
Добавить к текущему проекту улицы из другого файла или GeoJSON|Add streets from another file or GeoJSON|Басқа файлдан не GeoJSON-нан көшелер қосу
Экспорт: картинки, видео, отчёты, PDF (Ctrl+E)|Export: images, video, reports, PDF (Ctrl+E)|Экспорт: суреттер, бейне, есептер, PDF (Ctrl+E)
Режим отображения: пиксели / вектор / примитивы и уровни детализации|Display mode: pixels / vector / primitives and detail levels|Көрсету режимі: пиксель / вектор / қарапайым және егжей деңгейлері
Улица не выбрана|No street selected|Көше таңдалмаған
Сегменты проекта|Project segments|Жоба сегменттері
Удалить|Delete|Жою
Добавить|Add|Қосу
Сохранить|Save|Сақтау
Открыть|Open|Ашу
Отмена|Cancel|Бас тарту
Копировать|Copy|Көшіру
Дублировать|Duplicate|Көшірмесін жасау
Разделить|Split|Бөлу
Переименовать|Rename|Атын өзгерту
Обновить|Refresh|Жаңарту
Показать|Show|Көрсету
Показать все|Show all|Барлығын көрсету
Удалить все|Delete all|Барлығын жою
Убрать все|Remove all|Барлығын алып тастау
Сбросить настройки|Reset settings|Баптауларды тастау
Пояснение|Explanation|Түсіндірме
Уровень|Level|Деңгей
Полосы|Lanes|Жолақтар
Полосы связи|Link lanes|Байланыс жолақтары
Кривая связи|Link curve|Байланыс қисығы
Ширина связи|Link width|Байланыс ені
Класс связи|Link class|Байланыс класы
Кому можно ехать|Who may drive|Кімге жүруге болады
Зона слипания полос|Lane merge zone|Жолақтардың қосылу аймағы
Пути на связи|Tracks on the link|Байланыстағы жолдар
Плавностью|Smooth|Бірқалыпты
Радиусом|By radius|Радиуспен
П-образно|U-shaped|П-тәрізді
Плавность кривой|Curve smoothness|Қисықтың бірқалыптылығы
Перетекание ширины|Width transition|Еннің ауысуы
Перетекание профиля|Profile transition|Профильдің ауысуы
Расширение на повороте|Widening on the curve|Бұрылыстағы кеңею
Связь сегментов|Segment link|Сегменттер байланысы
Виртуальное соединение|Virtual connection|Виртуалды қосылыс
Регулирование|Control|Реттеу
Нерегулируемый|Uncontrolled|Реттелмейтін
Регулируемый|Signalized|Реттелетін
Регулируемый (светофор)|Signalized (traffic light)|Реттелетін (бағдаршам)
По кнопке|Push button|Түйме бойынша
Светофор|Traffic light|Бағдаршам
Без светофора|No signal|Бағдаршамсыз
По вызову (кнопка)|On demand (button)|Шақыру бойынша (түйме)
Свой цикл|Own cycle|Өз циклі
Вставить переход|Insert crossing|Өткел қою
Пешеходный|Pedestrian|Жаяу жүргінші
Велопереезд|Bicycle crossing|Велоөткел
Пешеходный + вело|Pedestrian + bike|Жаяу + вело
Пешеход + вело|Pedestrian + bike|Жаяу + вело
Мин. зелёный машинам, с|Min. green for cars, s|Көлікке мин. жасыл, с
Зелёный машинам, с|Green for cars, s|Көлікке жасыл, с
Зелёный пешеходам и велосипедистам, с|Green for pedestrians and cyclists, s|Жаяу мен велосипедшіге жасыл, с
Стоп-линии до перехода|Stop lines before the crossing|Өткел алдындағы тоқтау сызықтары
1 ↑ по ходу|1 ↑ with flow|1 ↑ ағын бойымен
2 ↓ встречная|2 ↓ oncoming|2 ↓ қарсы
⇅ Двусторонний|⇅ Two-way|⇅ Екі жақты
↑ Односторонний|↑ One-way|↑ Бір жақты
Новая полоса|New lane|Жаңа жолақ
Размеры|Dimensions|Өлшемдер
Форма|Shape|Пішін
Заливка|Fill|Бояу
Заливка за кромкой|Fill behind the curb|Жиек артындағы бояу
Тип элемента|Element type|Элемент түрі
Добавить полосу от края|Add lane at edge|Шеттен жолақ қосу
← слева|← left|← сол жақтан
справа →|right →|оң жақтан →
Поперечный профиль|Cross-section|Көлденең профиль
Элементы профиля|Profile elements|Профиль элементтері
Мультипрофиль|Multi-profile|Мультипрофиль
Ожидаемый транспорт|Expected traffic|Күтілетін көлік
Островок безопасности|Refuge island|Қауіпсіздік аралы
Стрелки направления|Direction arrows|Бағыт көрсеткілері
Пропускная способность|Capacity|Өткізу қабілеті
Статистика сегмента|Segment statistics|Сегмент статистикасы
Пешеходные переходы|Pedestrian crossings|Жаяу жүргінші өткелдері
Приподнятый переход|Raised crossing|Көтерілген өткел
Стоп-линии (1.12)|Stop lines (1.12)|Тоқтау сызықтары (1.12)
Светофоры перехода|Crossing signals|Өткел бағдаршамдары
Светофорное пересечение|Signalized intersection|Бағдаршамды қиылыс
Перекрёсток|Intersection|Қиылыс
Узел примыкания|Junction node|Жалғасу түйіні
Ось улицы|Street axis|Көше осі
Покрытие|Surface|Жабын
Положение|Position|Орналасуы
Направление|Direction|Бағыт
Остановка|Stop|Аялдама
Платформа|Platform|Платформа
Парковка|Parking|Тұрақ
Сегменты|Segments|Сегменттер
Фазы|Phases|Фазалар
Подходы|Approaches|Жақындаулар
Итог|Summary|Қорытынды
Тепловая карта|Heat map|Жылу картасы
Варианты проекта|Project variants|Жоба нұсқалары
Сравнение вариантов|Variant comparison|Нұсқаларды салыстыру
Поведение водителей|Driver behaviour|Жүргізушілер мінезі
Подложка|Basemap|Негіз карта
Наложения|Overlays|Қабаттар
Сохранённые виды|Saved views|Сақталған көріністер
Очередь экспорта|Export queue|Экспорт кезегі
Пауза|Pause|Үзіліс
Пуск (Пробел)|Start (Space)|Іске қосу (Бос орын)
Стоп — остановить и очистить|Stop — halt and clear|Тоқтату — тоқтату және тазалау
поток|flow|ағын
пешеходы|pedestrians|жаяу жүргіншілер
День|Day|Күн
Ночь|Night|Түн
🚗 Рисунки|🚗 Drawings|🚗 Суреттер
▭ Силуэты|▭ Silhouettes|▭ Силуэттер
🚶 Пешеходы|🚶 Pedestrians|🚶 Жаяу жүргіншілер
• Точки|• Dots|• Нүктелер
✸ Сбросить хитмарки|✸ Reset hit marks|✸ Соққы белгілерін тастау
🧽 Удалить следы|🧽 Remove skid marks|🧽 Іздерді жою
Отображение|Display|Көрсету
Поездка А → Б|Trip A → B|Сапар А → Б
🅰→🅱 Новая поездка|🅰→🅱 New trip|🅰→🅱 Жаңа сапар
🅰→🅱 Поездка|🅰→🅱 Trip|🅰→🅱 Сапар
↻ Ещё раз|↻ Again|↻ Тағы бір рет
✕ Убрать|✕ Remove|✕ Алып тастау
Кто едет|Who drives|Кім жүреді
Легковая|Car|Жеңіл көлік
Микроавтобус|Minibus|Шағын автобус
Автобус|Bus|Автобус
Скорая с сиреной|Ambulance with siren|Сиреналы жедел жәрдем
Полиция с сиреной|Police with siren|Сиреналы полиция
Пожарная с сиреной|Fire truck with siren|Сиреналы өрт сөндіру
Показывать|Show|Көрсету
Путь заранее (пунктир)|Route in advance (dashed)|Алдын ала жол (пунктир)
Перепробеги|Detours|Артық жүрістер
Ожидания и замедления|Waits and slowdowns|Күтулер мен баяулаулар
Записанные пути|Recorded routes|Жазылған жолдар
Камера следит за машиной|Camera follows the car|Камера көлікті қадағалайды
Пороги|Thresholds|Шектер
Скорость симуляции|Simulation speed|Модельдеу жылдамдығы
⇩ Отчёт по поездкам (.md)|⇩ Trips report (.md)|⇩ Сапарлар есебі (.md)
Очистить записи|Clear records|Жазбаларды тазалау
📍 Следить|📍 Follow|📍 Қадағалау
А → Б заново|A → B again|А → Б қайта
Отмена|Cancel|Бас тарту
Замечания|Remarks|Ескертулер
Выноска|Callout|Сілтеме
Облако|Cloud|Бұлт
Важность новых|Priority of new ones|Жаңаларының маңыздылығы
Низкая|Low|Төмен
Обычная|Normal|Қалыпты
Высокая|High|Жоғары
Критично|Critical|Шұғыл
Цвет на карте|Colour on the map|Картадағы түс
По важности|By priority|Маңыздылығы бойынша
По автору|By author|Авторы бойынша
Скрыть замечания на карте|Hide remarks on the map|Картадағы ескертулерді жасыру
⇩ Скачать список (.md)|⇩ Download list (.md)|⇩ Тізімді жүктеу (.md)
Убрать исправленные|Remove fixed|Түзетілгендерді алып тастау
Автор|Author|Автор
исправлено|fixed|түзетілді
выноска|callout|сілтеме
Добавить замечание или ответ…|Add a remark or reply…|Ескерту не жауап қосу…
Что не так / что сделать… (Ctrl+Enter — сохранить)|What's wrong / what to do… (Ctrl+Enter — save)|Не дұрыс емес / не істеу керек… (Ctrl+Enter — сақтау)
Недавние проекты|Recent projects|Соңғы жобалар
Продолжить работу|Continue working|Жұмысты жалғастыру
Новый проект|New project|Жаңа жоба
Открыть файл…|Open file…|Файлды ашу…
Справка|Help|Анықтама
Профили улиц|Street profiles|Көше профильдері
Показывать при запуске|Show at startup|Іске қосқанда көрсету
❤ Поддержите автора|❤ Support the author|❤ Авторға қолдау көрсетіңіз
❤ Поддержать автора|❤ Support the author|❤ Авторды қолдау
Поддержать автора|Support the author|Авторды қолдау
Поддержать автора через Kaspi.kz|Support the author via Kaspi.kz|Kaspi.kz арқылы авторды қолдау
Поддержать через Kaspi|Support via Kaspi|Kaspi арқылы қолдау
💚 Поддержать через Kaspi|💚 Support via Kaspi|💚 Kaspi арқылы қолдау
Спонсоры проекта|Project sponsors|Жоба демеушілері
Здесь может быть ваш логотип|Your logo could be here|Мұнда сіздің логотипіңіз болуы мүмкін
Для граждан РК — QR камерой телефона или по кнопке|For citizens of Kazakhstan — scan the QR or use the button|ҚР азаматтары үшін — телефон камерасымен QR немесе түйме арқылы
Нравится Песочница?|Enjoying the Sandbox?|Құмсалғыш ұнай ма?
Не забудьте поддержать проект, когда закончите сессию 🙂|Don't forget to support the project when you finish your session 🙂|Сессияны аяқтағанда жобаны қолдауды ұмытпаңыз 🙂
Скрыть — загрузка продолжится|Hide — loading will continue|Жасыру — жүктеу жалғасады
Запуск|Starting|Іске қосу
Готово|Done|Дайын
Читаю файл|Reading the file|Файлды оқып жатырмын
Загружаю программу и карту|Loading the app and the map|Бағдарлама мен картаны жүктеп жатырмын
Восстанавливаю последний проект|Restoring the last project|Соңғы жобаны қалпына келтіріп жатырмын
Строю слои и сцену|Building layers and the scene|Қабаттар мен сахнаны құрып жатырмын
Строю улицы, связи, перекрёстки и разметку|Building streets, links, intersections and markings|Көшелерді, байланыстарды, қиылыстарды және белгілеуді құрып жатырмын
Рисую сцену и подгружаю подложку|Drawing the scene and loading the basemap|Сахнаны салып, негіз картаны жүктеп жатырмын
Подгружаю подложку карты|Loading the basemap|Негіз картаны жүктеп жатырмын
Открываю проект|Opening the project|Жобаны ашып жатырмын
Язык|Language|Тіл
Язык интерфейса|Interface language|Интерфейс тілі
Удалить со всем|Delete with everything|Бәрімен бірге жою
🗑 Удалить со всем|🗑 Delete with everything|🗑 Бәрімен бірге жою
⊘ Убрать|⊘ Remove|⊘ Алып тастау
R-соединение мультипрофиля|Multi-profile R-connection|Мультипрофильдің R-қосылысы
Перетекающая кромка|Flowing edge|Ауысатын жиек
Элементы перехода|Transition elements|Ауысу элементтері
Стыки элементов|Element joints|Элементтер түйіспесі
Разметка|Markings|Белгілеу
Кромка перекрёстка|Intersection curb|Қиылыс жиегі
Газон|Lawn|Көгал
Плитка|Paving|Тақтатас
Асфальт|Asphalt|Асфальт
Штриховка|Hatching|Штрихтау
Нет|None|Жоқ
Торец у остановки|Butt end at the stop|Аялдамадағы шеткі бөлік
▮ Торцом|▮ Butt end|▮ Шетімен
◢ Клиньями|◢ Tapered|◢ Сынамен
Новая поездка|New trip|Жаңа сапар
Записи|Records|Жазбалар
Тип|Type|Түрі
Название|Name|Атауы
Ширина, м|Width, m|Ені, м
Длина, м|Length, m|Ұзындығы, м
Радиус, м|Radius, m|Радиус, м
Источник|Source|Дереккөз
Узел|Node|Түйін
Участок|Section|Учаске
Сохранить файл|Save file|Файлды сақтау
Открыть файл|Open file|Файлды ашу
О программе|About|Бағдарлама туралы
Пример|Example|Мысал
Все|All|Барлығы
Авто|Auto|Авто
Земля|Ground|Жер
Съезды, подъёмы, путепроводы|Ramps, climbs, overpasses|Түсулер, көтерілулер, жол өткелдері
Подробно: уровни по концам|Detailed: levels at the ends|Толық: ұштардағы деңгейлер
Проезжая|Roadway|Жүру бөлігі
Вело и СИМ|Bike and micromobility|Вело және ЖМҚ
Пешеходная|Pedestrian|Жаяу жүргінші
Виртуальная|Virtual|Виртуалды
Личный|Private|Жеке
Автобусы, маршрутки|Buses, minibuses|Автобустар, маршруттық таксилер
Трамвай|Tram|Трамвай
Спецтранспорт|Emergency vehicles|Арнаулы көлік
Мото|Motorcycles|Мото
Возможности программы|What the app can do|Бағдарлама мүмкіндіктері
Живая симуляция трафика|Live traffic simulation|Тірі көлік қозғалысын модельдеу
Статистика и уровень обслуживания|Statistics and level of service|Статистика және қызмет көрсету деңгейі
Замечания и облака ревизии|Remarks and revision clouds|Ескертулер және түзету бұлттары
Справка по каждому инструменту|Help for every tool|Әр құралға анықтама
Запустить трафик →|Start traffic →|Қозғалысты іске қосу →
Открыть анализ →|Open analysis →|Талдауды ашу →
Попробовать →|Try it →|Байқап көру →
Открыть студию →|Open the studio →|Студияны ашу →
Оставить замечание →|Leave a remark →|Ескерту қалдыру →
Открыть справку →|Open help →|Анықтаманы ашу →
Стоп-линии (1.12)|Stop lines (1.12)|Тоқтау сызықтары (1.12)
Отступ стоп-линии от перехода, м|Stop line offset from the crossing, m|Тоқтау сызығының өткелден шегінісі, м
Дорожные знаки РК|Road signs (Kazakhstan)|ҚР жол белгілері
Знак|Sign|Белгі
Портал над дорогой|Overhead gantry|Жол үстіндегі портал
Расставить автоматически|Place automatically|Автоматты түрде қою
Свой знак|Custom sign|Өз белгім
Скрыть знаки|Hide signs|Белгілерді жасыру
Показать знаки|Show signs|Белгілерді көрсету
Параметры|Parameters|Параметрлер
Таблички|Plates|Тақтайшалар
Сменить знак|Change sign|Белгіні ауыстыру
Справа|Right|Оң жақта
Слева|Left|Сол жақта
Над полосами|Above lanes|Жолақтар үстінде
По ходу сегмента|Along the segment|Сегмент бағытымен
Против хода|Against the segment|Сегментке қарсы
Отступ от кромки, м|Offset from the edge, m|Жиектен шегініс, м
Открепить от улицы|Detach from the street|Көшеден ажырату
Программа светофоров|Signal program|Бағдаршам бағдарламасы
Фаза А (зелёный), с|Phase A (green), s|А фазасы (жасыл), с
Фаза Б (зелёный), с|Phase B (green), s|Б фазасы (жасыл), с
Сдвиг цикла, с|Cycle offset, s|Цикл ығысуы, с
Действует в симуляции|Affects the simulation|Симуляцияға әсер етеді
Только на плане|Plan only|Тек жоспарда
Параметров нет|No parameters|Параметрлер жоқ
Значение|Value|Мәні
Надпись|Text|Жазу
В мои знаки|Save to my signs|Менің белгілеріме
Свои знаки|My signs|Менің белгілерім
Предупреждающие|Warning|Ескерту
Приоритета|Priority|Басымдық
Запрещающие|Prohibitory|Тыйым салатын
Предписывающие|Mandatory|Нұсқайтын
Информационно-указательные|Information|Ақпараттық-нұсқағыш
Сервиса|Service|Сервис
Стандарт Алматы|Almaty Standard|Алматы стандарты
Стандарт благоустройства Алматы (Atlas, 2025)|Almaty Public Realm Standard (Atlas, 2025)|Алматы абаттандыру стандарты (Atlas, 2025)
Тип улицы|Street type|Көше түрі
— не задан —|— not set —|— берілмеген —
стеснённые условия|constrained conditions|тар жағдайлар
Скорость|Speed|Жылдамдық
км/ч|km/h|км/сағ
Среда|Environment|Орта
Средовая зона|Environment zone|Орта аймағы
Класс содержания (К4)|Maintenance class (B4)|Күтіп-ұстау класы (К4)
U1 · общегородская пешеходная|U1 · city-wide pedestrian|U1 · жалпықалалық жаяу
U2 · малая пешеходная / смешанная|U2 · small pedestrian / shared|U2 · шағын жаяу / аралас
S1 · общегородская городская|S1 · city-wide urban|S1 · жалпықалалық қалалық
S2 · районная городская|S2 · district urban|S2 · аудандық қалалық
S3 · местная городская|S3 · local urban|S3 · жергілікті қалалық
T1 · магистральная транспортная|T1 · arterial traffic|T1 · магистральды көліктік
T2 · районная транспортная|T2 · district traffic|T2 · аудандық көліктік
T3 · местная транспортная|T3 · local traffic|T3 · жергілікті көліктік
С1 Золотой квадрат|C1 Golden Square|С1 Алтын шаршы
С2 Сложившийся центр|C2 Established centre|С2 Қалыптасқан орталық
С3 Станица|C3 Stanitsa|С3 Станица
С4 Новый центр|C4 New centre|С4 Жаңа орталық
G1 Природоохранная|G1 Nature protection|G1 Табиғат қорғау
Р1 Новый массив|P1 New estate|Р1 Жаңа шағынаудан
Р2 Массив|P2 Estate|Р2 Шағынаудан
Р3 Периферийная жилая|P3 Peripheral residential|Р3 Шеткі тұрғын
Р4 Периферийная нежилая|P4 Peripheral non-residential|Р4 Шеткі тұрғын емес
Ширина улицы, м|Street width, m|Көше ені, м
Проезжая часть, м|Carriageway, m|Жүру бөлігі, м
Бестранспортное, м|Non-vehicle space, m|Көліксіз кеңістік, м
Полос движения|Traffic lanes|Қозғалыс жолақтары
Ширина полосы, м|Lane width, m|Жолақ ені, м
Скорость, км/ч|Speed, km/h|Жылдамдық, км/сағ
норма мин / типовая|norm min / typical|норма мин / типтік
сейчас|now|қазір
Опоры освещения по Стандарту|Street lights per Standard|Стандарт бойынша жарық тіректері
Шлюз ОТ у конца сегмента|Transit lock at segment end|Сегмент соңындағы ҚК шлюзі
Проверка по Стандарту Алматы|Almaty Standard check|Алматы стандарты бойынша тексеру
Проверить проект|Check the project|Жобаны тексеру
Привести к Стандарту|Bring to the Standard|Стандартқа келтіру
Ведомость элементов (Стандарт, К3)|Bill of quantities (Standard, B3)|Элементтер ведомосы (Стандарт, К3)
Ведомость CSV|Bill of quantities CSV|Ведомость CSV
Протяжённость улиц по оси|Street length along the axis|Көшелердің ось бойынша ұзындығы
Бортовой камень прямой|Straight kerb|Түзу жиек тас
Бортовой камень с понижением (на переходах)|Dropped kerb (at crossings)|Төмендетілген жиек тас (өткелдерде)
Тактильная плитка 300×300 (поле 0,6 м)|Tactile paving 300×300 (0.6 m field)|Тактильді плитка 300×300 (0,6 м алаң)
Островки безопасности|Refuge islands|Қауіпсіздік аралшалары
Остановки у тротуара / платформы ОТ|Kerbside stops / transit platforms|Тротуар жанындағы аялдамалар / ҚК платформалары
Деревья|Trees|Ағаштар
Опоры освещения|Street lights|Жарық тіректері
Столбики (болларды)|Bollards|Боллардтар
Машино-места (вдоль улиц и в карманах)|Parking spaces (on-street and in bays)|Көлік орындары (көше бойы және қалталарда)
Арык / из них закрытый|Aryk / of which covered|Арық / оның ішінде жабық
Площадь проезжей части|Carriageway area|Жүру бөлігінің ауданы
Площадь тротуаров и площадей|Sidewalk and plaza area|Тротуарлар мен алаңдар ауданы
Площадь вело и СИМ|Bike and micromobility area|Вело және ЖМҚ ауданы
Площадь озеленения|Green area|Көгалдандыру ауданы
Опережающий старт пешеходов и вело, с|Leading pedestrian & bike interval, s|Жаяу мен велоның алдын ала старты, с
Внешний диаметр (Стандарт Алматы)|Outer diameter (Almaty Standard)|Сыртқы диаметр (Алматы стандарты)
Свободно|Free|Еркін
Мини 12–20|Mini 12–20|Шағын 12–20
Малое 24–30|Small 24–30|Кіші 24–30
Среднее 30–40|Medium 30–40|Орташа 30–40
Большое 40–50|Large 40–50|Үлкен 40–50
Карман по Стандарту|Bay per Standard|Стандарт бойынша қалта
Уширение до 5,5 м|Widening to 5.5 m|5,5 м-ге дейін кеңейту
Венская остановка (трамвай)|Vienna-type stop (tram)|Вена типті аялдама (трамвай)
Зелёный островок через каждые 5 мест (Стандарт Алматы)|Green island every 5 spaces (Almaty Standard)|Әр 5 орын сайын жасыл арал (Алматы стандарты)
Места для инвалидов (МГН): 1 при 10 и менее, иначе ≥ 10 %|Accessible spaces: 1 if 10 or fewer, otherwise ≥ 10 %|Мүмкіндігі шектеулілерге орындар: 10-ға дейін 1, әйтпесе ≥ 10 %
Мысы 3 м с обеих сторон|Bulb-outs 3 m both sides|Екі жақта 3 м шығыңқы
Мысы 5 м с обеих сторон|Bulb-outs 5 m both sides|Екі жақта 5 м шығыңқы
Открыть переход|Open the crossing|Өткелді ашу
Применить ко всей улице|Apply to the whole street|Бүкіл көшеге қолдану
`;
  const DICT = new Map(); RAW.split('\n').forEach((ln) => { const p = ln.split('|'); if (p.length === 3 && p[0].trim()) DICT.set(p[0].trim(), [p[1].trim(), p[2].trim()]); });
  /* фразы с числами: «Замечания · 6», «Записи · 3», «Улицы со сложными решениями · 8» */
  const PAT = [
    [/^Убрать облака проверки \((\d+)\)$/, 'Remove check clouds ($1)', 'Тексеру бұлттарын алып тастау ($1)'], [/^Применить ко всей улице «(.+)»$/, 'Apply to the whole street «$1»', 'Бүкіл «$1» көшесіне қолдану'],
    [/^Замечания · (\d+)$/, 'Remarks · $1', 'Ескертулер · $1'], [/^Записи · (\d+)$/, 'Records · $1', 'Жазбалар · $1'], [/^📋 Записи(?: · (\d+))?$/, '📋 Records $1', '📋 Жазбалар $1'],
    [/^Примеры: улицы со сложными решениями · (\d+)$/, 'Examples: complex street designs · $1', 'Мысалдар: күрделі шешімді көшелер · $1'], [/^Профили улиц · (\d+)$/, 'Street profiles · $1', 'Көше профильдері · $1'], [/^Примеры проектов · (\d+)$/, 'Example projects · $1', 'Жоба мысалдары · $1'],
    [/^Элементы профиля (\d+)$/, 'Profile elements $1', 'Профиль элементтері $1'], [/^(\d+) с$/, '$1 s', '$1 с'], [/^(\d+) мин назад$/, '$1 min ago', '$1 мин бұрын'], [/^только что$/, 'just now', 'жаңа ғана']
  ];
  let lang = (() => { try { const v = localStorage.getItem('gp-lang'); return LANGS.includes(v) ? v : 'ru'; } catch (e) { return 'ru'; } })();
  const LI = () => (lang === 'en' ? 0 : 1);
  function tr(ru) { if (lang === 'ru' || !ru) return null; const t = ru.trim(); if (!t || !/[А-Яа-яЁё]/.test(t)) return null;
    const d = DICT.get(t); if (d) return ru.replace(t, d[LI()]);
    /* значок впереди или ▾ в конце — переводим середину */
    const m = t.match(/^([^А-Яа-яЁёA-Za-z0-9«]*)(.*?)([\s▾→←]*)$/); if (m && m[2] && (m[1] || m[3])) { const d2 = DICT.get(m[2].trim()); if (d2) return ru.replace(t, m[1] + d2[LI()] + m[3]); }
    for (const [re, en, kk] of PAT) if (re.test(t)) return ru.replace(t, t.replace(re, lang === 'en' ? en : kk));
    return null; }
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CANVAS', 'SVG', 'svg']);
  function trNode(n) {
    if (n.nodeType === 3) { const p = n.parentNode; if (!p || SKIP.has(p.nodeName) || (p.closest && p.closest('.gp-note,.trip-lab,[data-noi18n]'))) return;
      const cur = n.nodeValue; if (n.__gpo === undefined || (n.__gpt !== cur && cur !== n.__gpo)) { n.__gpo = cur; } const src = n.__gpo, out = lang === 'ru' ? src : (tr(src) || src); if (out !== cur) { n.nodeValue = out; } n.__gpt = out; return; }
    if (n.nodeType !== 1 || SKIP.has(n.nodeName)) return;
    ['title', 'placeholder'].forEach((a) => { if (!n.hasAttribute(a)) return; const cur = n.getAttribute(a), key = '__gpo_' + a, keyT = '__gpt_' + a; if (n[key] === undefined || (n[keyT] !== cur && cur !== n[key])) n[key] = cur; const out = lang === 'ru' ? n[key] : (tr(n[key]) || n[key]); if (out !== cur) n.setAttribute(a, out); n[keyT] = out; });
    for (let c = n.firstChild; c; c = c.nextSibling) trNode(c); }
  let pend = new Set(), sch = false;
  const flush = () => { sch = false; const L = Array.from(pend); pend.clear(); obs.disconnect(); try { L.forEach((n) => { if (n.isConnected) trNode(n); }); injectAll(); } finally { obs.observe(document.body, OPT); } };
  const OPT = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder'] };
  const obs = new MutationObserver((ms) => { ms.forEach((m) => { if (m.type === 'childList') m.addedNodes.forEach((x) => pend.add(x)); else pend.add(m.target); }); if (!sch) { sch = true; requestAnimationFrame(flush); } });

  /* переключатель: меню с флагами */
  function menu(anchor) { const old = document.getElementById('gp-langm'); if (old) { old.remove(); if (old._a === anchor) return; }
    const m = document.createElement('div'); m.id = 'gp-langm'; m._a = anchor; m.setAttribute('data-noi18n', '1');
    m.innerHTML = '<div class="h">🌐 ' + ({ ru: 'Язык интерфейса', en: 'Interface language', kk: 'Интерфейс тілі' }[lang]) + '</div>' + LANGS.map((k) => '<button data-l="' + k + '" class="' + (k === lang ? 'on' : '') + '"><span class="fl">' + FLAG[k] + '</span>' + NAME[k] + '</button>').join('') + '<div class="nt">' + ({ ru: 'Перевод пополняется: часть подписей пока по-русски.', en: 'Translation is growing: some labels are still in Russian.', kk: 'Аударма толықтырылуда: кейбір жазулар әзірге орысша.' }[lang]) + '</div>';
    document.body.appendChild(m); const r = anchor.getBoundingClientRect(), W = 220; m.style.left = Math.max(8, Math.min(window.innerWidth - W - 8, r.left)) + 'px';
    const H = m.offsetHeight; m.style.top = (r.bottom + H + 8 < window.innerHeight ? r.bottom + 6 : Math.max(8, r.top - H - 6)) + 'px';
    m.addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (!b) return; set(b.dataset.l); m.remove(); });
    setTimeout(() => { const out = (e) => { if (!m.contains(e.target) && e.target !== anchor && !anchor.contains(e.target)) { m.remove(); document.removeEventListener('mousedown', out, true); } }; document.addEventListener('mousedown', out, true); }, 20); }
  function set(l) { if (!LANGS.includes(l)) return; lang = l; try { localStorage.setItem('gp-lang', l); } catch (e) { } document.documentElement.lang = l === 'kk' ? 'kk' : l; obs.disconnect(); trNode(document.body); injectAll(); obs.observe(document.body, OPT); document.querySelectorAll('.gp-langb').forEach((b) => { b.innerHTML = btnHTML(b.classList.contains('flagonly')); }); }
  const btnHTML = (fo) => fo ? '<span class="fl">' + FLAG[lang] + '</span>' : GLOBE + '<span class="fl sm">' + FLAG[lang] + '</span>';
  function langBtn(cls, fo) { const b = document.createElement('button'); b.type = 'button'; b.className = 'gp-langb ' + (cls || '') + (fo ? ' flagonly' : ''); b.title = 'Язык интерфейса · Language · Тіл'; b.innerHTML = btnHTML(fo); b.setAttribute('data-noi18n', '1'); b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); menu(b); }); return b; }

  /* куда ставить: у линейки масштаба (глобус), в шапке студии левее «Поддержать автора», в шапке галереи, в приветствии — флаги */
  function injectAll() {
    const bm = document.getElementById('bm'); if (bm && !bm.querySelector('.gp-langb')) { const b = langBtn('sq'); const seg = document.getElementById('bmseg'); (seg || bm).appendChild(b); }
    const sup = document.querySelector('[data-sp2="support"]'); if (sup && !(sup.previousElementSibling && sup.previousElementSibling.classList.contains('gp-langb'))) sup.parentNode.insertBefore(langBtn('sq st'), sup);
    document.querySelectorAll('.ghd').forEach((h) => { if (!h.querySelector('.gp-langb')) { const t = h.querySelector('h2'); const b = langBtn('sq gl'); if (t && t.parentNode) t.parentNode.insertBefore(b, t.nextSibling); else h.appendChild(b); } });
    document.querySelectorAll('.gps-hero').forEach((h) => { if (h.querySelector('.gp-langrow')) return; const row = document.createElement('div'); row.className = 'gp-langrow'; row.setAttribute('data-noi18n', '1');
      row.innerHTML = LANGS.map((k) => '<button data-l="' + k + '" class="' + (k === lang ? 'on' : '') + '" title="' + NAME[k] + '"><span class="fl">' + FLAG[k] + '</span>' + NAME[k] + '</button>').join('');
      row.addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (!b) return; set(b.dataset.l); row.querySelectorAll('[data-l]').forEach((q) => q.classList.toggle('on', q.dataset.l === lang)); }); h.appendChild(row); });
  }
  const css = document.createElement('style'); css.textContent = `
.gp-langb{display:inline-flex;align-items:center;justify-content:center;gap:3px;cursor:pointer;border:1px solid var(--line2,#2c3642);background:#0b1015;color:#dbe2ec;border-radius:8px;position:relative}
.gp-langb svg{width:18px;height:18px}.gp-langb .fl svg{width:20px;height:13px;border-radius:2px;display:block;box-shadow:0 0 0 1px rgba(0,0,0,.35)}.gp-langb .fl.sm{position:absolute;right:-5px;bottom:-4px}.gp-langb .fl.sm svg{width:13px;height:9px}
.gp-langb.sq{width:32px;height:32px;padding:0;flex:0 0 auto}.gp-langb:hover{border-color:#2fd3a0;color:#2fd3a0}
#bm .gp-langb{margin-left:4px;vertical-align:middle;width:30px;height:28px}.gp-langb.st{margin-right:6px}.gp-langb.gl{margin-left:10px}
#gp-langm{position:fixed;z-index:9999;width:220px;background:#11161d;border:1px solid #2fd3a0;border-radius:12px;padding:8px;box-shadow:0 14px 40px rgba(0,0,0,.55);font:13px Inter,Segoe UI,Arial,sans-serif;color:#e6edf3}
#gp-langm .h{font-size:11px;color:#9aa6b6;text-transform:uppercase;letter-spacing:.06em;padding:2px 4px 6px}
#gp-langm button{display:flex;align-items:center;gap:10px;width:100%;border:1px solid transparent;background:transparent;color:#e6edf3;border-radius:8px;padding:7px 8px;cursor:pointer;font:600 13px Inter,Segoe UI,Arial,sans-serif;text-align:left}
#gp-langm button:hover{background:rgba(255,255,255,.06)}#gp-langm button.on{border-color:#2fd3a0;background:rgba(47,211,160,.12)}#gp-langm .fl svg{width:26px;height:17px;border-radius:3px;display:block;box-shadow:0 0 0 1px rgba(0,0,0,.4)}
#gp-langm .nt{font-size:11px;color:#7f8a99;padding:6px 4px 0}
.gp-langrow{position:absolute;top:14px;right:56px;z-index:2;display:flex;gap:6px}
.gp-langrow button{display:flex;align-items:center;gap:7px;border:1px solid rgba(255,255,255,.25);background:rgba(10,14,20,.65);color:#fff;border-radius:20px;padding:5px 11px 5px 6px;font:600 12.5px Inter,Segoe UI,Arial,sans-serif;cursor:pointer}
.gp-langrow button.on{border-color:#2fd3a0;background:rgba(47,211,160,.22)}.gp-langrow .fl svg,.gps-hero .gp-langrow svg{position:static!important;inset:auto!important;width:24px!important;height:16px!important;border-radius:3px;display:block}`;
  document.head.appendChild(css);
  function start() { document.documentElement.lang = lang === 'kk' ? 'kk' : lang; if (lang !== 'ru') trNode(document.body); injectAll(); obs.observe(document.body, OPT); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.gpI18n = { get: () => lang, set, menu, t: (ru) => tr(ru) || ru, dict: DICT };
})();
