# Архітектура проєкту «11room»

Цей документ є «пам'яттю» проєкту для всіх наступних етапів розробки.

## Ключові правила

1. **Пріоритет легкості:**
   - Використовуємо Low-Poly геометрію з мінімальною кількістю полігонів.
   - Усі матеріали базуються на легких процедурних `CanvasTexture` (256–512 px) без важких зовнішніх файлів зображень і без важкого постпроцесингу.
   - Статична карта тіней (`PCFSoftShadowMap`, 1024×1024) заморожується після першого рендера (`autoUpdate = false`), що забезпечує реалістичні тіні з нульовою витратою FPS під час руху камери.
   - Обмеження `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` для плавної роботи на бюджетних смартфонах і Chromebook.
   - Поточна конфігурація налаштована збалансовано за замовчуванням; у наступних етапах передбачено можливість додати перемикач якості (`Стандарт / Висока`).
2. **Модульність:**
   - Жодного «монолітного» файлу — кожна підсистема живе у своєму `.js` модулі.
   - Проєкт працює без збірки (без Webpack/Vite/Node.js) напряму на GitHub Pages через стандартні ES-модулі (`type="module"`) та `<script type="importmap">`.
3. **Відносні шляхи:**
   - Усі локальні імпорти та ресурси підключаються через `./` (наприклад, `./css/style.css`, `./js/main.js`, `./room.js`), щоб застосунок коректно працював у підшляху `/11room/` на GitHub Pages.

## Затверджені продуктові рішення

- **Проєкційний екран на тринозі:** головна зона для мультимедійних матеріалів (презентацій, зображень, демонстрації екрана).
- **Зелена класна дошка (видима права частина, не перекрита екраном):** інформаційна зона уроку — автоматична системна дата, тема уроку та короткі нотатки.
- **Монітор на столі вчителя:** панель викладача зі статистикою відвідувань та списком учнів із піднятою рукою.
- **Стенди на старті:** прості моделі білих рамок із процедурною `CanvasTexture`, де відображається лише чітка українська назва стенда та унікальний `standId` (для подальшої заміни на реальні плакати з `assets/textures/`).
- **Аватари (Етап 3):** легкі стилізовані 3D-аватари (`~1.62 м`, без зовнішніх `.glb` чи важких текстур):
  - Суворе розділення чоловічої (`male`) та жіночої (`female`) стилістики в `normalizeProfile()` та в конструкторі (окремі каталоги зачісок, одягу, низу, взуття, аксесуарів; борода/щетина блокуються для `female`).
  - Торс виліплений через `LatheGeometry` (точки знизу вгору `ascending y` + `computeVertexNormals()`), піднята анатомічна висота жіночого бюсту у верхній третині грудей (`y ≈ 0.372`), усі передні накладки (`placket`, `tie`, `lapels`, `zip`, `buttons`, `pocket`, `scarf`, `badge`, `necklace`) прив'язані до функції профілю `torsoFrontZ(y)` без Z-fighting та без подвійних кілець на сукнях/халаті.
  - Двофазна геометрія спідниць і суконь (включно з `sarafan` і `wedding_dress`): стоячи використовується замкнений `skirtStandGroup`, а при `setSeated(true)` вмикається `skirtSeatGroup` без протикання ногами.
  - Розширений гардероб: `business_suit`, `waistcoat_suit`, `tracksuit`, `sarafan`, `wedding_dress` + `veil` (цільні костюми/сукні автоматично ховають селект `Низ` і палітру штанів).
  - **3-шарова система волосся (`hairBase`, `hairTopVolume`, `hairLower`):** щільна основа `hairBase` лишається видимою під беретом/кепкою/біні (з притисканням лише верхньої точки), а `hairTopVolume` ховається під убором — жодної «лисої» смуги шкіри.
  - Редактор рис обличчя (`faceShape`, `chinShape`, `eyeShape`, `eyebrowShape`, `noseShape`, `earShape` із підгонкою дужок окулярів, `lipShape`, `lipColor`) з автопресетом `FACE_PRESETS` при перемиканні статі та автозумом камери при переході на вкладку `Обличчя`.
  - Щетина й борода будуються строго на передній півсфері `+Z` (`CanvasTexture` для щетини та 3D-дуги по щелепі для вусів/бороди), потилиця `-Z` чиста.
  - Посадка за партою: аналітична 2-суглобова ІК (`solveSeatedArmIK`) точно вкладає передпліччя й кисті **на поверхню стільниці `deskTopY`** (`0.74 м` для учнів, `0.76 м` для вчителя).
- **Таблички імен (HTML/CSS шар `#avatar-labels-layer` поверх `<canvas>`):** кришталево чіткі Retina-мітки `12–13 px` (`worldPos.project(camera)` з порогом оновлення DOM `0.5 px`), які ніколи не розмиваються на задніх партах і смартфонах; клікабельні для вчителя; ховаються за камерою та в 1-й особі, пригашуються (`opacity: 0.15` лише для активних сигналів `✋`/`🎙️`) у ракурсі `Екран`, і мають перемикач `Показувати імена` у меню `Камера ▾`.
- **Компонування HUD:** верхня панель (`11room · Кабінет №11`, `Урок`/`Перерва`, `Завдання в Classroom` за наявності, `Проєктор` для вчителя, `Персонаж`, `Демо`, `?`, `Сховати`); нижня панель обмежена основними діями (`Огляд`, `Екран`, `Від парти`/`Моє місце`, `✋ Рука`, `Камера ▾` з випадаючим меню для `Робоче місце вчителя`, `1-а/3-я особа`, `Ходити/Сісти`, `Показувати імена`, швидких реакцій) + компактний блок зуму `− 1× ＋`.
- **Посадка та режими «Урок» / «Перерва»:** у режимі `Перерва` (`mode === 'break'`) і вчитель, і учні мають повну свободу руху, ходьби (`WASD`/стрілки) та пересадки; у режимі `Урок` (`mode === 'lesson'`) стіл учителя заблокований для учнів, учень обирає парту при вході та не може вставати, ходити чи пересідати до оголошення перерви вчителем (`Оголосити перерву` ↔ `Повернутися до уроку`).

## Структура файлів і призначення модулів

- `index.html` — точка входу 3D-кабінету, адаптивний `viewport` під смартфони, `importmap` для `three` і `three/addons/`, підключення стилів і `js/main.js`, шар `#avatar-labels-layer`, контейнер `#hud`, модалки персонажа, стендів, журналу, `#projector-modal`, `#resource-overlay` та `#session-gate-modal`.
- `teacher.html` — окрема сторінка входу й консолі вчителя (коридор та 3D-двері кабінету №11 із табличкою, планування й запуск уроків, бібліотека улюблених ресурсів).
- `css/style.css` — повноекранний `canvas` без скролу (`overflow: hidden`), адаптивний HUD під десктоп і вузькі смартфони (`390px`, 1-колонкова сітка селектів `< 520px`), стилі `.avatar-label-pill`, `#projector-modal`, `#resource-overlay` та `#session-gate-modal`.
- `css/teacher.css` — стилізація коридору й фільончастих дверей кабінету №11 (зі змінною `--door-photo-url` та класом `.use-photo-bg`), таблички та темної смарагдово-графітової консолі вчителя.
- `js/main.js` — ініціалізація WebGL-рендерера (`ACESFilmicToneMapping`, `SRGBColorSpace`, `PCFSoftShadowMap`), IBL (`RoomEnvironment`), сцени, камери, URL-параметрів (`?session=`, `?mode=break`, `?role=teacher|student`), синхронізація `BroadcastChannel('11room_sync')`, правил `Урок`/`Перерва` та цикл `requestAnimationFrame`.
- `js/teacher.js` — інтерактивне 3D-відчинення дверей, форма планування/редагування уроків, автовизначення типу ресурсів, дублювання уроків для іншої групи, копіювання посилань/запрошень, вкладка `Мої улюблені ресурси` та перегляд відвідуваності/експорт `.doc`.
- `js/sessions.js` — спільний локальний шар даних у `localStorage` (`11room_sessions`, `11room_favorite_resources`, `11room_session_journals`), парсинг YouTube/Google Slides/`iframe` та двостороння синхронізація через `BroadcastChannel('11room_sync')` із fallback на `storage`.
- `js/projector.js` — живий показ YouTube/Slides/симуляторів/відео безпосередньо на 3D-екрані проєктора через `CSS3DRenderer` (безшовне розгортання `⤢ Розгорнути` ↔ `⤡ Згорнути на 3D-екран` без перезавантаження `iframe`), локальні слайди в пам’яті, `getDisplayMedia`, прев’ю-картки й `#resource-overlay` для тестів.
- `js/materials.js` — бібліотека процедурних PBR-матеріалів (`MeshStandardMaterial`, процедурні `CanvasTexture` для `map`, `bumpMap`, `roughnessMap`, генератор текстур для стендів-заглушок і м'яких контактних тіней).
- `js/room.js` — 3D-геометрія кабінету біології та екології №11 (підлога, стіни, виступ, двері, вікна з жалюзі й радіаторами, труби, 15 учнівських парт / 30 місць із `deskTopY`, стіл учителя, екран на тринозі, дошка, 16 стендів, стельові LED-світильники та проєктор, освітлення).
- `js/decor.js` — навчальні 3D-моделі кабінету (анатомічний скелет людини, акваріум із рибками, клітка з хом'яком у 15с циклі сну/бігу, мікроскоп, 4 види вазонів).
- `js/controls.js` — керування камерою та навігація (`OrbitControls`, швидкі ракурси, посадка за парту, блокування місця вчителя й ходьби учнів під час уроку, перемикання 1-ї/3-ї особи, оптичний зум, кліки по стендах, вимикачах, журналу, клікабельних посиланнях на зеленій дошці, 3D-екрану й аватарах).
- `js/board.js` — інтерактивний проєкційний екран на тринозі, динамічна зелена класна дошка (дата, тема, нотатки, увімкнені вчителем посилання уроку та кнопка `Домашнє завдання в Classroom`, `hitTestChalkboard`) і панель монітора вчителя.
- `js/journal.js` — класний журнал на столі вчителя: налаштування уроку (група, дата, тема, нотатки), фіксація присутності за `uid`, двостороння синхронізація з `11room_sessions`, експорт звіту у Word (`.doc`) з таблицею та друк.
- `js/avatars.js` — конструктор стилізованих 3D-аватарів (`createAvatar`, `normalizeProfile`, `initAvatars`, `initAvatarEditor`), підтримка `?role=teacher`, `?role=student` та `?session=`, збереження профілю у `localStorage` (`11room_profile_v1`).
- `js/network.js` — мультиплеєр (Firebase Realtime Database) та голосовий чат.
- `assets/textures/` — текстури стендів (`*.webp`) та навчальні слайди.

## Схема профілю (`profile`) та API `js/avatars.js`

```js
{
  uid: string,          // локальний ID, пізніше замінюється на Google UID
  displayName: string,  // ПІБ для класу, таблички й журналу
  accountName: string,  // ім'я акаунта (заглушка до підключення Google Auth)
  role: 'student' | 'teacher',
  teacherEntryMode: 'sit' | 'stand',
  gender: 'male' | 'female',
  ageGroup: 'teen' | 'youth' | 'adult',
  outfitStyle: string,      // з OUTFIT_CATALOG[gender] (вкл. business_suit, tracksuit, waistcoat_suit, sarafan, wedding_dress)
  bottomStyle: string,      // з BOTTOM_CATALOG[gender] (приховано для цільних костюмів і суконь)
  shoeStyle: string,        // з SHOE_CATALOG[gender]
  skinColor: string,
  topColor: string,
  pantsColor: string,
  shoeColor: string,
  hairStyle: string,        // з HAIR_CATALOG[gender]
  hairColor: string,
  eyeColor: string,
  faceShape: 'oval' | 'round' | 'square' | 'heart' | 'diamond',
  chinShape: 'soft' | 'rounded' | 'defined' | 'pointed',
  eyeShape: 'standard' | 'large' | 'almond' | 'narrow' | 'upturned' | 'downturned',
  eyebrowShape: 'straight' | 'arched' | 'thick' | 'thin' | 'furrowed' | 'angled',
  noseShape: 'straight' | 'small' | 'button' | 'wide' | 'prominent',
  earShape: 'small' | 'medium' | 'large' | 'protruding',
  lipShape: 'smile' | 'neutral' | 'thin' | 'full' | 'serious',
  lipColor: string,         // LIP_PALETTE[gender] (природні тони для male)
  facialHair: 'none' | 'stubble' | 'mustache' | 'goatee' | 'short_beard' | 'full_beard', // 'none' для female
  glasses: 'none' | 'classic' | 'round' | 'rect' | 'sunglasses',
  hat: string,              // з HAT_CATALOG[gender] (вкл. veil для female)
  extraAccessory: string,   // з EXTRA_ACC_CATALOG[gender]
  accessoryColor: string
}
```

- **Архітектура голови, рис обличчя, уборів і зачісок:**
  - Замість окремого сферичного меша `hairBase` використовується легка процедурна `headTexture` (`CanvasTexture` 512×256) прямо на деформованій `SphereGeometry(headR, 28, 20, -Math.PI/2, Math.PI*2)` (`u = 0.5` — `+Z` обличчя, `u = 0.25/0.75` — `-X/+X` вуха, `u = 0/1` — `-Z` шов на потилиці, `y = 0` — маківка): малює тон шкіри, лінію росту волосся, скроневий фейд, їжачок (`buzz`) та передню щетину (`stubble` на `+Z`) з нульовим Z-fighting.
  - Єдина функція `deformHeadPoint` + `getHeadSurfacePoint(dirX, dirY, dirZ, extraOffset)` прив'язує вуха (зовнішня мушля + темна раковина поза контуром голови), затемнені контрастні брови, очі з повікою, 3D-ніс, губи, бороду, окуляри (дужки до `earTopAttach`) та 2-шарове 3D-волосся (`hairTop3D` ховається під `cap`/`beanie`/`beret`/`bandana`/`hat`/`top_hat`/`bike_helmet`, а `hairLower3D` і `headTexture` лишаються видимими). Зачіски `braids` і `single_braid` починаються суворо позаду вух на потиличній зоні черепа з перекритим плетінням «ялинкою».
  - **Сидячий подовжений одяг і сукні (`skirtSeatGroup`, `coatHemSeated`):**
    - Для `labcoat` нижній поділ розділено на `coatHemStanding` та `coatHemSeated` (`hipPivot`), який при посадці лишається строго вище верхньої площини сидіння (`y >= -0.028`) із розкритими полами по стегнах і радіальним зазором над спідницею.
    - Для спідниць і суконь `skirtSeatGroup` будується параметризованим лофтингом (`buildLoftSurface`), який плавно огинає коліна спереду й з боків (без протикання), а для довгої `wedding_dress` опускає передню та бічні панелі аж до щиколоток (`y = -0.395`).
  - **Головні убори (`HAT_CATALOG`):** прив'язуються через `browTopY` і `hatRimY` строго вище брів та оправи окулярів (`cap` з вигнутим козирком, `beanie`, `beret`, плюс нові для обох статей `bandana` з вузлом і кінцями ззаду, `hat` з фігурними полями, `top_hat` з авто-віддаленням камери прев'ю, `bike_helmet` з вентиляцією й Y-ремінцями під підборіддям).
  - **Відступ рук стоячи (`getOutfitHipRadius`):** динамічно обчислює боковий радіус спідниці/сукні/халата (`sarafan`, `wedding_dress`, `pleated_skirt`, `a_line_skirt`, `labcoat` тощо) і виставляє природне відведення плеча `standAbductZ` та згин ліктя `standElbowX`, щоб руки й кисті гарантовано лишалися зовні тканини без ламання ІК за партою.
  - `createAvatar(profile)` → екземпляр `{ group, hitMeshes, profile, isHandRaised, isSpeaking, isNameplateVisible, getNameplateWorldPos(vec), getLabelState, setSeated, setPosition, setWalking, setHandRaised, setSpeaking, triggerReaction, setLookAngles, setVisible, setNameplateVisible, update(dt), dispose }`.
- `getOutfitHipRadius(profile)` → максимальний боковий радіус одягу в зоні стегон/кистей.
- `normalizeProfile(raw)` → валідує та очищає профіль за каталогами обраної статі.
- `initAvatars(scene, { onLabelClick, isTeacherViewer })` → `{ spawnAvatar(profile), removeAvatar(uid), getAvatar(uid), getAllAvatars(), getHitMeshes(), update(dt, camera, opts) }`.
- `initAvatarEditor({ onEnter, onInspectWithoutAvatar })` → `{ open(), close(), getProfile() }`.

## Схема присутності у `js/journal.js`

- Присутні зберігаються у `attendees` як масив записів, індексованих за `uid` (без дублікатів при повторному вході чи редагуванні профілю):
  ```js
  {
    uid: string,
    fullName: string,
    role: 'student' | 'teacher',
    firstSeen: string, // час першого входу (HH:MM)
    events: [{ type: 'in' | 'out', time: string }]
  }
  ```
- Експорт у `.doc` виводить ПІБ, час першого входу та кількість повторних входів/виходів (якщо були).

## Система координат

- Використовується стандартна правостороння система координат Three.js:
  - **1 одиниця = 1 метр**.
  - Ширина кабінету **X**: від `-3.1` (ліва стіна з вікнами) до `+3.1` (права стіна з входом) — `6.2 м`.
  - Довжина кабінету **Z**: від `-4.2` (фронтальна стіна з дошкою) до `+4.2` (задня стіна) — `8.4 м`.
  - Висота кабінету **Y**: від `0` (підлога) до `2.9` (стеля).

## Схеми `11room_sessions`, `11room_favorite_resources` і синхронізація

- **`11room_sessions`** (масив об'єктів, сумісний із Firebase `sessions/{id}`):
  - `{ id, group, scheduledAt, topic, boardNotes, classroomUrl, resources: [{ id, title, type, url, note, onBoard }], status: 'scheduled' | 'active' | 'ended', mode: 'lesson' | 'break', activeResourceId, createdAt }`.
  - Одночасно може бути лише один урок зі статусом `'active'`.
- **`11room_favorite_resources`** (сумісно з `teachers/{uid}/favoriteResources`):
  - Масив об'єктів `{ id, title, type: 'simulator' | 'youtube' | 'slides' | 'video' | 'test' | 'link', url, note, createdAt }`.
- **Клікабельна зелена дошка:** увімкнені вчителем посилання (`onBoard: true`) та обов’язкова кнопка `📘 Домашнє завдання в Classroom` малюються на правій частині дошки й розпізнаються через `hitTestChalkboard(hit.uv)`: Classroom і тести (`test`) відкриваються індивідуально для кожного учасника, а інші посилання вчитель може вивести на спільний 3D-екран класу або учень відкриває локально в `#resource-overlay`.
- **Міжвкладкова синхронізація:** `BroadcastChannel('11room_sync')` + fallback `window.addEventListener('storage', ...)` синхронізують статус уроку, режим (`Урок`/`Перерва`), `topic`/`boardNotes`, `onBoard` та `activeResourceId` між `teacher.html` і відкритими вкладками `index.html`.
- **`CSS3DRenderer`, `#resource-overlay` та 3D-екран:** при показі матеріалу (`Показати` або кліку по посиланню на дошці) YouTube/Slides/симулятори/відео одразу вбудовуються й відтворюються безпосередньо на полотні 3D-екрана проєктора (`CSS3DRenderer`), а в режимі `Урок` камера учнів плавно підводиться до екрана, якщо вони дивилися в інший бік (`focusProjectionScreen`). Кнопка `⤢ Розгорнути` переводить той самий живий контейнер у повноекранний режим без перезавантаження `iframe`, а `⤡ Згорнути на 3D-екран` повертає його на екран у кабінеті. Для тестів (`test`), локальних слайдів/PDF і `getDisplayMedia` додатково використовується `#resource-overlay` та WebGL `CanvasTexture`/`VideoTexture`.
- **Локальні слайди, Google Диск та повернення в консоль (`?v=42`):**
  - Вчитель у кабінеті бачить у верхньому HUD кнопку `🛠️ Консоль` (`#btn-teacher-console`), яка веде на `./teacher.html?open=1` (також із журналу) та пропускає анімацію дверей, одразу відкриваючи `#teacher-console` для швидкого додавання матеріалів під час уроку.
  - Проєктор підтримує швидкий запуск будь-якого посилання в `#projector-modal` (`#projector-quick-url`), включно з усіма форматами Google Диску (`drive.google.com/file/d/.../view`, `drive.google.com/open?id=...`, `docs.google.com/presentation/d/...`), автоматично переводячи їх на вбудовувані URL (`/embed` або `/preview` без `X-Frame-Options`) і додаючи перемикач режимів `🔄` (`Google Slides` ↔ `Drive Preview`) у шапці 3D-екрана.
  - Локальні зображення (`PNG/JPG/WebP`) і `.pdf` рендеряться посторінково в пам'яті через `pdfjs-dist` ESM із jsDelivr у `localSlides[]` для WebGL 3D-екрана й `#resource-overlay` (із запасним `blob:`-iframe); для `.pptx/.ppt/.odp` показується підказка експортувати у PDF або завантажити на Google Диск / увімкнути `🖥️ Демонстрація екрана`.

## Дорожня карта

1. **Етап 1:** Створення репозиторію, модульний каркас і перевірка запуску Three.js.
2. **Етап 2:** 3D-модель реального кабінету №11 (30 місць, екран на тринозі, дошка, стіл вчителя, вікна, стенди, PBR-матеріали, світло, журнал, оптичний зум).
3. **Етап 3:** 3D-аватари, екран входу та редактор персонажа, обмеження посадки за роллю, 1-а/3-я особа, підняття руки, демо-учні та симуляція виклику до мікрофона.
4. **Етап 4 (поточний):** Консоль вчителя (`teacher.html`), бібліотека улюблених ресурсів, режими `Урок`/`Перерва`, інтерактивний проєктор (`#resource-overlay`, слайди, Screen Sharing) та синхронізація `BroadcastChannel`.
5. **Етап 5:** Мультиплеєр (Firebase Auth / Realtime Database) та голосовий чат.
