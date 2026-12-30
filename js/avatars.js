import * as THREE from 'three';

const PROFILE_STORAGE_KEY = '11room_profile_v1';

export const SKIN_PALETTE = ['#fde2c8', '#f5cba7', '#e5b288', '#c88c5c', '#9c643b', '#6d4328'];
export const HAIR_PALETTE = ['#1c1917', '#3b261d', '#633c24', '#8b5e3c', '#d4a762', '#b84a27', '#9ca3af', '#7c6552'];
export const TOP_PALETTE = ['#2e7d57', '#3a6b8c', '#4f5d95', '#b85364', '#c97a3b', '#6e588a', '#37474f', '#8c3b4a', '#557153', '#d8dee2', '#f7f4ec'];
export const PANTS_PALETTE = ['#2f3e4e', '#22262c', '#3d4854', '#5c5346', '#c2b29b', '#6b2d38', '#1f3050'];
export const SHOE_PALETTE = ['#202428', '#4a3529', '#e5e7eb', '#2b3b4e', '#5a6065'];
export const EYE_PALETTE = ['#3b281e', '#2e6da4', '#2f7d4e', '#7a5c2e', '#546e7a', '#24292f'];
export const ACC_PALETTE = ['#22272c', '#2f5d8a', '#8c3b4a', '#2e7d57', '#6e588a', '#b58938', '#d8dee2'];
export const LIP_PALETTE = {
  male: ['#a36c66', '#945e58', '#b07a72'],
  female: ['#c85c6b', '#d9847c', '#e07a8f', '#9e384b', '#b56d66']
};

export const HAIR_CATALOG = {
  male: [
    { id: 'buzz', label: 'Короткий їжачок' },
    { id: 'short_fade', label: 'Класична коротка (фейд)' },
    { id: 'side_part', label: 'Із проділом набік' },
    { id: 'quiff', label: "Об'ємна вперед / квіфф" },
    { id: 'textured_crop', label: 'Текстурний кроп із чубчиком' },
    { id: 'curly_short', label: 'Короткі кучері' },
    { id: 'slick_back', label: 'Зачесане назад' },
    { id: 'bald', label: 'Без волосся' }
  ],
  female: [
    { id: 'bob', label: 'Каре' },
    { id: 'long_straight', label: 'Довге пряме' },
    { id: 'long_wavy', label: 'Довге хвилясте' },
    { id: 'ponytail', label: 'Високий хвіст' },
    { id: 'low_ponytail', label: 'Низький хвіст' },
    { id: 'bun', label: 'Елегантний пучок' },
    { id: 'braids', label: 'Дві косички' },
    { id: 'single_braid', label: 'Коса' },
    { id: 'pixie', label: 'Коротка піксі' },
    { id: 'curly_bob', label: 'Хвилясте каре' }
  ]
};

export const FACE_SHAPE_CATALOG = [
  { id: 'oval', label: 'Овал' },
  { id: 'round', label: 'Кругле' },
  { id: 'square', label: 'Квадратне' },
  { id: 'heart', label: 'Серце / вузьке' },
  { id: 'diamond', label: 'Ромб / рельєфні вилиці' }
];

export const CHIN_SHAPE_CATALOG = [
  { id: 'soft', label: "М'яке" },
  { id: 'round', label: 'Заокруглене' },
  { id: 'defined', label: 'Чітке / широке' },
  { id: 'pointed', label: 'Загострене' }
];

export const EYE_SHAPE_CATALOG = [
  { id: 'standard', label: 'Звичайні' },
  { id: 'large', label: 'Великі' },
  { id: 'almond', label: 'Мигдалеподібні' },
  { id: 'narrow', label: 'Вузькі' },
  { id: 'upturned', label: 'Припідняті куточки' },
  { id: 'downturned', label: 'Опущені куточки' }
];

export const EYEBROW_SHAPE_CATALOG = [
  { id: 'straight', label: 'Прямі' },
  { id: 'arched', label: 'Дугоподібні' },
  { id: 'thick', label: 'Широкі / густі' },
  { id: 'thin', label: 'Тонкі' },
  { id: 'furrowed', label: 'Злегка зведені' },
  { id: 'angled', label: 'Кутові' }
];

export const NOSE_SHAPE_CATALOG = [
  { id: 'straight', label: 'Прямий' },
  { id: 'small', label: 'Маленький / акуратний' },
  { id: 'upturned', label: 'Кирпатий' },
  { id: 'wide', label: 'Широкий' },
  { id: 'bridge', label: 'З виразним переніссям' }
];

export const EAR_SHAPE_CATALOG = [
  { id: 'small', label: 'Маленькі' },
  { id: 'medium', label: 'Середні' },
  { id: 'large', label: 'Великі' },
  { id: 'protruding', label: 'Злегка відстовбурчені' }
];

export const LIP_SHAPE_CATALOG = [
  { id: 'smile', label: 'Посмішка' },
  { id: 'neutral', label: 'Нейтральні' },
  { id: 'thin', label: 'Тонкі' },
  { id: 'full', label: 'Пухкі' },
  { id: 'serious', label: 'Серйозні / стримані' }
];

export const FACE_PRESETS = {
  male: {
    faceShape: 'square',
    chinShape: 'defined',
    eyeShape: 'standard',
    eyebrowShape: 'thick',
    noseShape: 'bridge',
    earShape: 'medium',
    lipShape: 'neutral',
    lipColor: '#a36c66'
  },
  female: {
    faceShape: 'oval',
    chinShape: 'pointed',
    eyeShape: 'almond',
    eyebrowShape: 'arched',
    noseShape: 'small',
    earShape: 'small',
    lipShape: 'smile',
    lipColor: '#c85c6b'
  }
};

export const FACIAL_HAIR_CATALOG = [
  { id: 'none', label: 'Немає (чисто виголений)' },
  { id: 'stubble', label: 'Легка щетина' },
  { id: 'mustache', label: 'Вуса' },
  { id: 'goatee', label: 'Еспаньйолка' },
  { id: 'short_beard', label: 'Коротка борода' },
  { id: 'full_beard', label: 'Густа охайна борода' }
];

export const OUTFIT_CATALOG = {
  male: [
    { id: 'classic_shirt', label: 'Класична сорочка' },
    { id: 'shirt_tie', label: 'Сорочка з краваткою' },
    { id: 'shirt_bowtie', label: 'Сорочка з метеликом' },
    { id: 'polo', label: 'Поло' },
    { id: 'tshirt', label: 'Футболка' },
    { id: 'sweatshirt', label: 'Світшот / кофта' },
    { id: 'hoodie', label: 'Худі з капюшоном' },
    { id: 'knit_sweater', label: "В'язаний светр із коміром" },
    { id: 'blazer', label: 'Піджак (окремий верх)' },
    { id: 'vest_shirt', label: 'Жилет поверх сорочки' },
    { id: 'business_suit', label: 'Діловий костюм (цільний)', isFullSuit: true },
    { id: 'waistcoat_suit', label: 'Класичний костюм із жилеткою', isFullSuit: true },
    { id: 'tracksuit', label: 'Спортивний костюм (цільний)', isFullSuit: true },
    { id: 'bomber', label: 'Куртка-бомбер' },
    { id: 'labcoat', label: 'Лабораторний халат' }
  ],
  female: [
    { id: 'blouse', label: 'Класична блуза' },
    { id: 'bow_blouse', label: 'Сорочка з бантиком' },
    { id: 'turtleneck', label: 'Водолазка / гольф' },
    { id: 'tshirt', label: 'Футболка' },
    { id: 'cozy_sweater', label: 'Затишний светр' },
    { id: 'cardigan', label: 'Кардиган поверх топа' },
    { id: 'hoodie', label: 'Худі / світшот' },
    { id: 'blazer', label: 'Діловий жакет / піджак' },
    { id: 'business_suit', label: 'Діловий костюм (брючний)', isFullSuit: true },
    { id: 'tracksuit', label: 'Спортивний костюм (цільний)', isFullSuit: true },
    { id: 'labcoat', label: 'Лабораторний халат' },
    { id: 'sarafan', label: 'Сарафан (цільний)', isDress: true },
    { id: 'dress_classic', label: 'Класична сукня (суцільна)', isDress: true },
    { id: 'dress_shirt', label: 'Сукня-сорочка з поясом (суцільна)', isDress: true },
    { id: 'dress_sweater', label: 'Трикотажна сукня-светр (суцільна)', isDress: true },
    { id: 'wedding_dress', label: 'Весільна сукня (цільна)', isDress: true }
  ]
};

export const BOTTOM_CATALOG = {
  male: [
    { id: 'trousers', label: 'Класичні прямі брюки' },
    { id: 'jeans', label: 'Джинси' },
    { id: 'joggers', label: 'Спортивні джогери' },
    { id: 'shorts', label: 'Бриджі / шорти' }
  ],
  female: [
    { id: 'trousers', label: 'Прямі класичні штани' },
    { id: 'jeans', label: 'Джинси' },
    { id: 'shorts', label: 'Шорти' },
    { id: 'pleated_skirt', label: 'Плісирована спідниця' },
    { id: 'pencil_skirt', label: 'Спідниця-олівець' },
    { id: 'a_line_skirt', label: 'Спідниця А-силуету' }
  ]
};

export const SHOE_CATALOG = {
  male: [
    { id: 'sneakers', label: 'Кросівки' },
    { id: 'dress_shoes', label: 'Класичні туфлі' },
    { id: 'canvas', label: 'Кеди' },
    { id: 'boots', label: 'Черевики' }
  ],
  female: [
    { id: 'sneakers', label: 'Кросівки' },
    { id: 'dress_shoes', label: 'Класичні туфлі' },
    { id: 'canvas', label: 'Кеди' },
    { id: 'boots', label: 'Черевики' },
    { id: 'flats', label: 'Балетки / лофери' }
  ]
};

export const GLASSES_CATALOG = [
  { id: 'none', label: 'Немає' },
  { id: 'classic', label: 'Класичні в оправі' },
  { id: 'round', label: 'Круглі' },
  { id: 'rect', label: 'Прямокутні' },
  { id: 'sunglasses', label: 'Сонцезахисні' }
];

export const HAT_CATALOG = {
  male: [
    { id: 'none', label: 'Немає' },
    { id: 'cap', label: 'Кепка' },
    { id: 'beanie', label: 'Шапка-біні' }
  ],
  female: [
    { id: 'none', label: 'Немає' },
    { id: 'cap', label: 'Кепка' },
    { id: 'beanie', label: 'Шапка-біні' },
    { id: 'beret', label: 'Берет' },
    { id: 'headband', label: 'Обідок / стрічка' },
    { id: 'bow_band', label: "Пов'язка з бантом" },
    { id: 'veil', label: 'Фата' }
  ]
};

export const EXTRA_ACC_CATALOG = {
  male: [
    { id: 'none', label: 'Немає' },
    { id: 'headphones_ear', label: 'Навушники на вуха' },
    { id: 'headphones_neck', label: 'Навушники на шиї' },
    { id: 'scarf', label: 'Шарф' },
    { id: 'watch', label: 'Годинник на лівій руці' },
    { id: 'badge', label: 'Бейдж' },
    { id: 'bracelet', label: 'Браслет' },
    { id: 'backpack', label: 'Рюкзак за спиною' },
    { id: 'tie_pin', label: 'Краватка-шпилька' },
    { id: 'sport_band', label: "Спортивна пов'язка" }
  ],
  female: [
    { id: 'none', label: 'Немає' },
    { id: 'headphones_ear', label: 'Навушники на вуха' },
    { id: 'headphones_neck', label: 'Навушники на шиї' },
    { id: 'scarf', label: 'Шарф' },
    { id: 'watch', label: 'Годинник на лівій руці' },
    { id: 'badge', label: 'Бейдж' },
    { id: 'bracelet', label: 'Браслет' },
    { id: 'backpack', label: 'Рюкзак за спиною' },
    { id: 'stud_earrings', label: 'Сережки-гвоздики' },
    { id: 'hoop_earrings', label: 'Сережки-кільця' },
    { id: 'necklace', label: 'Намисто / кулон' },
    { id: 'hair_clip', label: 'Шпилька у волоссі' }
  ]
};

const LEGACY_HAIR_MAP = {
  short: 'short_fade',
  spiky: 'buzz',
  parted: 'side_part',
  curly: 'curly_short',
  undercut: 'quiff',
  none: 'bald',
  long: 'long_straight',
  wavy: 'long_wavy'
};

const LEGACY_OUTFIT_MAP = {
  shirt: 'shirt_tie',
  sweater: 'knit_sweater',
  dress: 'dress_classic',
  skirt: 'blouse'
};

export function isDressOutfit(outfitId) {
  return outfitId === 'sarafan' || outfitId === 'wedding_dress' || String(outfitId || '').startsWith('dress_');
}

export function isFullSuitOutfit(outfitId) {
  return ['business_suit', 'tracksuit', 'waistcoat_suit'].includes(outfitId);
}

export function isOnePieceOutfit(outfitId) {
  return isDressOutfit(outfitId) || isFullSuitOutfit(outfitId);
}

export function isSkirtBottom(bottomId) {
  return ['pleated_skirt', 'pencil_skirt', 'a_line_skirt'].includes(bottomId);
}

export function createDefaultProfile(gender = 'male') {
  const isF = gender === 'female';
  const gKey = isF ? 'female' : 'male';
  return {
    uid: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    displayName: '',
    accountName: '',
    role: 'student',
    teacherEntryMode: 'sit',
    gender: gKey,
    ageGroup: 'teen',
    outfitStyle: isF ? 'blouse' : 'classic_shirt',
    bottomStyle: 'trousers',
    shoeStyle: 'sneakers',
    skinColor: '#f5cba7',
    topColor: '#2e7d57',
    pantsColor: '#2f3e4e',
    hairStyle: isF ? 'bob' : 'short_fade',
    hairColor: '#3b261d',
    eyeColor: '#3b281e',
    ...FACE_PRESETS[gKey],
    facialHair: 'none',
    shoeColor: '#202428',
    glasses: 'none',
    hat: 'none',
    extraAccessory: 'none',
    accessoryColor: '#2f5d8a'
  };
}

/**
 * Нормалізує профіль із суворим розділенням чоловічої та жіночої стилістики.
 */
export function normalizeProfile(raw = {}) {
  const gender = raw.gender === 'female' ? 'female' : 'male';
  const base = createDefaultProfile(gender);
  const p = { ...base, ...raw, gender };
  const facePreset = FACE_PRESETS[gender];

  // Міграція застарілих ідентифікаторів
  if (raw.outfitStyle === 'skirt') {
    p.outfitStyle = gender === 'female' ? 'blouse' : 'classic_shirt';
    if (gender === 'female') p.bottomStyle = 'a_line_skirt';
  }
  if (LEGACY_OUTFIT_MAP[p.outfitStyle]) {
    p.outfitStyle = LEGACY_OUTFIT_MAP[p.outfitStyle];
  }
  if (p.outfitStyle === 'knit_sweater' && gender === 'female') {
    p.outfitStyle = 'cozy_sweater';
  }
  if (p.outfitStyle === 'classic_shirt' && gender === 'female') {
    p.outfitStyle = 'blouse';
  }
  if (LEGACY_HAIR_MAP[p.hairStyle]) {
    p.hairStyle = LEGACY_HAIR_MAP[p.hairStyle];
  }
  if (p.bottomStyle === 'pants') p.bottomStyle = 'trousers';
  if (p.bottomStyle === 'skirt') p.bottomStyle = gender === 'female' ? 'a_line_skirt' : 'trousers';
  if (p.chinShape === 'delicate') p.chinShape = 'pointed';
  if (p.noseShape === 'prominent') p.noseShape = 'bridge';

  // Міграція старого єдиного поля accessory у 3 незалежні слоти
  if (raw.accessory && raw.accessory !== 'none') {
    const legAcc = raw.accessory;
    if (['glasses', 'sunglasses'].includes(legAcc) && p.glasses === 'none') {
      p.glasses = legAcc === 'glasses' ? 'classic' : 'sunglasses';
    } else if (['cap', 'beanie', 'headband'].includes(legAcc) && p.hat === 'none') {
      p.hat = legAcc;
    } else if (legAcc === 'headphones' && p.extraAccessory === 'none') {
      p.extraAccessory = 'headphones_ear';
    } else if (legAcc === 'scarf' && p.extraAccessory === 'none') {
      p.extraAccessory = 'scarf';
    } else if (legAcc === 'bowtie' && gender === 'male') {
      p.outfitStyle = 'shirt_bowtie';
    }
  }
  delete p.accessory;

  // Сувора перевірка за каталогами відповідної статі
  if (!HAIR_CATALOG[gender].some((h) => h.id === p.hairStyle)) {
    p.hairStyle = gender === 'female' ? 'bob' : 'short_fade';
  }
  if (!OUTFIT_CATALOG[gender].some((o) => o.id === p.outfitStyle)) {
    p.outfitStyle = gender === 'female' ? 'blouse' : 'classic_shirt';
  }
  if (!BOTTOM_CATALOG[gender].some((b) => b.id === p.bottomStyle)) {
    p.bottomStyle = 'trousers';
  }
  if (!SHOE_CATALOG[gender].some((s) => s.id === p.shoeStyle)) {
    p.shoeStyle = 'sneakers';
  }
  if (!GLASSES_CATALOG.some((g) => g.id === p.glasses)) p.glasses = 'none';
  if (!HAT_CATALOG[gender].some((h) => h.id === p.hat)) p.hat = 'none';
  if (!EXTRA_ACC_CATALOG[gender].some((e) => e.id === p.extraAccessory)) p.extraAccessory = 'none';

  // Валідація рис обличчя
  if (!FACE_SHAPE_CATALOG.some((f) => f.id === p.faceShape)) p.faceShape = facePreset.faceShape;
  if (!CHIN_SHAPE_CATALOG.some((c) => c.id === p.chinShape)) p.chinShape = facePreset.chinShape;
  if (!EYE_SHAPE_CATALOG.some((e) => e.id === p.eyeShape)) p.eyeShape = facePreset.eyeShape;
  if (!EYEBROW_SHAPE_CATALOG.some((b) => b.id === p.eyebrowShape)) p.eyebrowShape = facePreset.eyebrowShape;
  if (!NOSE_SHAPE_CATALOG.some((n) => n.id === p.noseShape)) p.noseShape = facePreset.noseShape;
  if (!EAR_SHAPE_CATALOG.some((e) => e.id === p.earShape)) p.earShape = facePreset.earShape;
  if (!LIP_SHAPE_CATALOG.some((l) => l.id === p.lipShape)) p.lipShape = facePreset.lipShape;

  if (gender === 'male') {
    if (!LIP_PALETTE.male.some((hex) => hex.toLowerCase() === String(p.lipColor || '').toLowerCase())) {
      p.lipColor = facePreset.lipColor;
    }
    if (!FACIAL_HAIR_CATALOG.some((f) => f.id === p.facialHair)) p.facialHair = 'none';
  } else {
    p.facialHair = 'none';
    if (!p.lipColor || typeof p.lipColor !== 'string') p.lipColor = facePreset.lipColor;
  }

  return p;
}

export function loadSavedProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    return normalizeProfile(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(normalizeProfile(profile)));
  } catch {
    // Ігноруємо помилки localStorage
  }
}

/**
 * Скорочує ПІБ із 3+ слів до компактних «Прізвище Ім'я» для мітки над головою.
 */
function formatShortName(displayName) {
  const clean = (displayName || 'Учень').trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 3) {
    return `${parts[0]} ${parts[1]}`;
  }
  return clean;
}

/**
 * Процедурна прозора текстура легкої щетини для передньої поверхні щелепи.
 */
function createStubbleTexture(hairHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const col = new THREE.Color(hairHex || '#2b1e16');
  const r = Math.round(col.r * 255);
  const g = Math.round(col.g * 255);
  const b = Math.round(col.b * 255);

  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 900; i++) {
    const x = rand() * 128;
    const y = rand() * 128;
    // Плавне згасання до країв
    const dx = Math.abs(x - 64) / 64;
    const edgeAlpha = Math.max(0, 1 - dx * dx);
    const alpha = (0.18 + rand() * 0.26) * edgeAlpha;
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
    ctx.fillRect(x, y, 1.5, 1.8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Плавне 3D-пасмо / вигнутий елемент уздовж кривої CatmullRomCurve3.
 */
function makeTaperedTube(points, rStart, rEnd, mat, tubularSegs = 10) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegs, (rStart + rEnd) * 0.5, 7, false);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ringVerts = 8;
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const targetR = THREE.MathUtils.lerp(rStart, rEnd, t);
    const avgR = (rStart + rEnd) * 0.5 || 1;
    const scaleR = targetR / avgR;
    curve.getPointAt(t, c);
    for (let j = 0; j < ringVerts; j++) {
      const idx = i * ringVerts + j;
      if (idx >= pos.count) break;
      v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(scaleR).add(c);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

/**
 * Аналітична 2-суглобова зворотна кінематика руки для точного вкладання кисті НА поверхню парти.
 */
function solveSeatedArmIK(shoulderWorldY, shoulderWorldZ, deskTopY, scaleByAge, torsoPitch = 0.09) {
  const L1 = 0.225;
  const L2 = 0.220;
  const palmR = 0.024;
  const targetWorldY = deskTopY + palmR * scaleByAge;
  const targetWorldZ = shoulderWorldZ + 0.245 * scaleByAge;

  const dy = (targetWorldY - shoulderWorldY) / scaleByAge;
  const dz = (targetWorldZ - shoulderWorldZ) / scaleByAge;
  const D = THREE.MathUtils.clamp(Math.hypot(dy, dz), 0.14, L1 + L2 - 0.015);

  const cosElbow = THREE.MathUtils.clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -0.95, 0.95);
  const interior = Math.acos(cosElbow);
  const elbowX = -(Math.PI - interior);

  const targetAngle = Math.atan2(dz, -dy);
  const cosAlpha = THREE.MathUtils.clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1);
  const alpha = Math.acos(cosAlpha);
  const shoulderWorldForward = targetAngle - alpha;
  const armX = -(shoulderWorldForward + torsoPitch);

  return { armX, elbowX };
}

/**
 * Конструктор легкого стилізованого 3D-аватара з розділеною чоловічою/жіночою стилістикою.
 *
 * @param {object} profile
 */
export function createAvatar(profile) {
  const p = normalizeProfile(profile);
  const root = new THREE.Group();

  const isMale = p.gender === 'male';
  const isFemale = p.gender === 'female';
  const scaleByAge = p.ageGroup === 'teen' ? 0.94 : p.ageGroup === 'adult' ? 1.04 : 1.0;

  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(scaleByAge);
  root.add(bodyGroup);

  const skinMat = new THREE.MeshStandardMaterial({ color: p.skinColor, roughness: 0.68, metalness: 0.0 });
  const skinWarmMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(p.skinColor).lerp(new THREE.Color('#d97d6a'), 0.16),
    roughness: 0.72,
    metalness: 0.0
  });
  const dressMode = isFemale && isDressOutfit(p.outfitStyle);
  const fullSuitMode = isFullSuitOutfit(p.outfitStyle);
  const isTracksuit = p.outfitStyle === 'tracksuit';
  const isSarafan = isFemale && p.outfitStyle === 'sarafan';
  const isWeddingDress = isFemale && p.outfitStyle === 'wedding_dress';
  const skirtMode = isFemale && (dressMode || isSkirtBottom(p.bottomStyle));
  const shortsMode = !dressMode && !fullSuitMode && p.bottomStyle === 'shorts';
  const isJoggers = isTracksuit || (!dressMode && !fullSuitMode && p.bottomStyle === 'joggers');

  const topMat = new THREE.MeshStandardMaterial({ color: p.topColor, roughness: 0.85, metalness: 0.0 });
  const topAccentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(p.topColor).multiplyScalar(0.82),
    roughness: 0.86,
    metalness: 0.0
  });
  const effectivePantsHex = fullSuitMode ? p.topColor : p.pantsColor;
  const pantsMat = new THREE.MeshStandardMaterial({
    color: !fullSuitMode && p.bottomStyle === 'jeans'
      ? new THREE.Color(effectivePantsHex).lerp(new THREE.Color('#2d5480'), 0.30)
      : effectivePantsHex,
    roughness: !fullSuitMode && p.bottomStyle === 'jeans' ? 0.88 : 0.84,
    metalness: 0.0
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: p.shoeColor || '#202428',
    roughness: p.shoeStyle === 'dress_shoes' ? 0.28 : 0.44,
    metalness: p.shoeStyle === 'dress_shoes' ? 0.12 : 0.04
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: p.shoeStyle === 'dress_shoes' || p.shoeStyle === 'boots' || p.shoeStyle === 'flats' ? '#242629' : '#edf1f4',
    roughness: 0.52,
    metalness: 0.02
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: p.hairColor, roughness: 0.58, metalness: 0.04 });
  const eyeIrisMat = new THREE.MeshStandardMaterial({ color: p.eyeColor || '#3b281e', roughness: 0.26, metalness: 0.05 });
  const scleraMat = new THREE.MeshStandardMaterial({ color: '#fbfcfd', roughness: 0.35, metalness: 0.0 });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#14171a' });
  const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#1f2429', roughness: 0.32, metalness: 0.45 });
  const sunLensMat = new THREE.MeshStandardMaterial({ color: '#141a20', roughness: 0.18, metalness: 0.3, transparent: true, opacity: 0.88 });
  const clearLensMat = new THREE.MeshStandardMaterial({ color: '#dff2ff', roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.18 });
  const innerShirtMat = new THREE.MeshStandardMaterial({ color: '#eef2f5', roughness: 0.82, metalness: 0.0 });
  const coatWhiteMat = new THREE.MeshStandardMaterial({ color: '#f6f8fa', roughness: 0.80, metalness: 0.0 });
  const coatTrimMat = new THREE.MeshStandardMaterial({ color: '#d5dde3', roughness: 0.82, metalness: 0.0 });
  const accMat = new THREE.MeshStandardMaterial({ color: p.accessoryColor || '#2f5d8a', roughness: 0.45, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#d8b25c', roughness: 0.26, metalness: 0.72 });

  const disposables = [
    skinMat, skinWarmMat, topMat, topAccentMat, pantsMat, shoeMat, soleMat, hairMat,
    eyeIrisMat, scleraMat, pupilMat, glintMat, frameMat, sunLensMat, clearLensMat,
    innerShirtMat, coatWhiteMat, coatTrimMat, accMat, goldMat
  ];

  const hitMeshes = [];
  const tagHit = (mesh) => {
    mesh.userData.avatarUid = p.uid;
    hitMeshes.push(mesh);
  };

  // Пропорції (чітка різниця між чоловічою й жіночою фігурою)
  const hipHalfX = isFemale ? 0.070 : 0.075;
  const shoulderX = isMale ? 0.158 : 0.130;
  const armR = isMale ? 0.043 : 0.036;
  const thighR = isMale ? 0.062 : 0.056;
  const shinR = isMale ? 0.050 : 0.044;

  // --- Коренева група тазу (y = 0.79 -> підошва взуття точно на y = 0) ---
  const hipPivot = new THREE.Group();
  hipPivot.position.set(0, 0.79, 0);
  bodyGroup.add(hipPivot);

  const bottomMainMat = dressMode ? topMat : pantsMat;

  const skirtMat = new THREE.MeshStandardMaterial({
    color: bottomMainMat.color,
    roughness: isWeddingDress ? 0.72 : 0.84,
    metalness: 0.0,
    side: THREE.DoubleSide
  });
  const pelvisSafetyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(bottomMainMat.color).multiplyScalar(isWeddingDress ? 0.85 : 0.45),
    roughness: 0.90,
    metalness: 0.0
  });
  const liningMat = new THREE.MeshStandardMaterial({
    color: isWeddingDress ? 0xe9e4d8 : 0x1a1e24,
    roughness: 0.92,
    metalness: 0.0
  });
  disposables.push(skirtMat, pelvisSafetyMat, liningMat);

  // Таз (гладка заокруглена сфера; під спідницею — безпечний тон без контрасту)
  const pelvis = new THREE.Mesh(
    new THREE.SphereGeometry(isFemale ? 0.118 : 0.116, 14, 10),
    skirtMode ? pelvisSafetyMat : bottomMainMat
  );
  pelvis.scale.set(1.06, 0.60, 0.74);
  pelvis.position.set(0, 0.015, 0);
  pelvis.castShadow = true;
  tagHit(pelvis);
  hipPivot.add(pelvis);

  // Двофазна спідниця / поділ сукні (стоячи — нормалі назовні знизу-вгору; сидячи — таз + драпірування на стегна й коліна)
  let skirtStandGroup = null;
  let skirtSeatGroup = null;
  if (skirtMode) {
    const isPencil = p.bottomStyle === 'pencil_skirt' && !dressMode;
    const isPleated = p.bottomStyle === 'pleated_skirt' && !dressMode;
    const skirtLen = isWeddingDress
      ? -0.66
      : isSarafan
        ? -0.27
        : p.outfitStyle === 'dress_classic'
          ? -0.31
          : isPencil
            ? -0.30
            : isPleated
              ? -0.22
              : -0.25;

    // 1. СТОЯЧА СПІДНИЦЯ (усі точки Vector2 строго ЗНИЗУ ВГОРУ -> нормалі дивляться НАЗОВНІ!)
    skirtStandGroup = new THREE.Group();
    skirtStandGroup.position.set(0, 0.04, 0);
    hipPivot.add(skirtStandGroup);

    let skirtPts;
    let skirtScaleZ = 0.86;
    if (isWeddingDress) {
      skirtPts = [
        new THREE.Vector2(0.001, skirtLen),
        new THREE.Vector2(0.255, skirtLen),
        new THREE.Vector2(0.215, -0.44),
        new THREE.Vector2(0.175, -0.22),
        new THREE.Vector2(0.145, -0.06),
        new THREE.Vector2(0.122, 0.04),
        new THREE.Vector2(0.001, 0.04)
      ];
      skirtScaleZ = 0.94;
    } else if (isPencil) {
      skirtPts = [
        new THREE.Vector2(0.001, skirtLen),
        new THREE.Vector2(0.132, skirtLen),
        new THREE.Vector2(0.144, -0.18),
        new THREE.Vector2(0.148, -0.06),
        new THREE.Vector2(0.126, 0.03),
        new THREE.Vector2(0.001, 0.03)
      ];
      skirtScaleZ = 0.84;
    } else if (isPleated) {
      skirtPts = [
        new THREE.Vector2(0.001, skirtLen),
        new THREE.Vector2(0.174, skirtLen),
        new THREE.Vector2(0.152, -0.09),
        new THREE.Vector2(0.128, 0.03),
        new THREE.Vector2(0.001, 0.03)
      ];
      skirtScaleZ = 0.88;
    } else {
      skirtPts = [
        new THREE.Vector2(0.001, skirtLen),
        new THREE.Vector2(0.172, skirtLen),
        new THREE.Vector2(0.150, -0.08),
        new THREE.Vector2(0.124, 0.04),
        new THREE.Vector2(0.001, 0.04)
      ];
    }

    const radialSegs = isPleated ? 36 : 24;
    const skirtGeo = new THREE.LatheGeometry(skirtPts, radialSegs);

    if (isPleated) {
      const sPos = skirtGeo.attributes.position;
      for (let i = 0; i < sPos.count; i++) {
        const vx = sPos.getX(i);
        const vy = sPos.getY(i);
        const vz = sPos.getZ(i);
        const vr = Math.hypot(vx, vz);
        if (vr > 0.04 && vy < 0.025) {
          const ang = Math.atan2(vz, vx);
          const depthT = THREE.MathUtils.clamp((0.025 - vy) / (0.025 - skirtLen), 0, 1);
          const pleatFactor = 1 + Math.cos(ang * 18) * 0.068 * depthT;
          sPos.setX(i, vx * pleatFactor);
          sPos.setZ(i, vz * pleatFactor);
        }
      }
    }
    skirtGeo.computeVertexNormals();

    const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
    skirtMesh.scale.set(1.06, 1.0, skirtScaleZ);
    skirtMesh.castShadow = true;
    skirtMesh.receiveShadow = true;
    tagHit(skirtMesh);
    skirtStandGroup.add(skirtMesh);

    // Пояс окремої спідниці (для суконь не дублюємо — у сукні єдиний пояс на лінії талії!)
    if (!dressMode) {
      const waistband = new THREE.Mesh(
        new THREE.TorusGeometry(0.124, 0.011, 6, 20),
        topAccentMat
      );
      waistband.rotation.x = Math.PI / 2;
      waistband.scale.set(1.06, skirtScaleZ, 1);
      waistband.position.set(0, 0.03, 0);
      skirtStandGroup.add(waistband);
    }

    const liningRadius = isWeddingDress ? 0.242 : 0.132;
    const liningDisc = new THREE.Mesh(new THREE.CircleGeometry(liningRadius, 18), liningMat);
    liningDisc.rotation.x = Math.PI / 2;
    liningDisc.scale.set(1.04, skirtScaleZ, 1);
    liningDisc.position.set(0, skirtLen + 0.005, 0);
    skirtStandGroup.add(liningDisc);

    // 2. СИДЯЧА СПІДНИЦЯ (показується при setSeated(true): закриває таз до стільця + стегна та коліна спереду/з боків)
    skirtSeatGroup = new THREE.Group();
    skirtSeatGroup.visible = false;
    hipPivot.add(skirtSeatGroup);

    const seatPelvisPts = [
      new THREE.Vector2(0.001, -0.052),
      new THREE.Vector2(0.138, -0.052),
      new THREE.Vector2(0.142, 0.005),
      new THREE.Vector2(0.122, 0.075),
      new THREE.Vector2(0.001, 0.075)
    ];
    const seatPelvisGeo = new THREE.LatheGeometry(seatPelvisPts, 20);
    seatPelvisGeo.computeVertexNormals();
    const seatPelvisWrap = new THREE.Mesh(seatPelvisGeo, skirtMat);
    seatPelvisWrap.scale.set(1.10, 1.0, 0.86);
    seatPelvisWrap.castShadow = true;
    tagHit(seatPelvisWrap);
    skirtSeatGroup.add(seatPelvisWrap);

    if (!dressMode) {
      const seatWaistband = new THREE.Mesh(
        new THREE.TorusGeometry(0.124, 0.011, 6, 20),
        topAccentMat
      );
      seatWaistband.rotation.x = Math.PI / 2;
      seatWaistband.scale.set(1.08, 0.84, 1);
      seatWaistband.position.set(0, 0.070, 0);
      skirtSeatGroup.add(seatWaistband);
    }

    // Передня/бічна накидка поверх обох стегон
    const lapPivot = new THREE.Group();
    lapPivot.position.set(0, -0.008, 0);
    lapPivot.rotation.x = -1.42;
    skirtSeatGroup.add(lapPivot);

    const lapW = isWeddingDress ? 0.166 : 0.148;
    const lapShape = new THREE.Shape();
    lapShape.moveTo(-lapW, -0.024);
    lapShape.quadraticCurveTo(-lapW * 0.97, 0.056, -lapW * 0.51, 0.068);
    lapShape.quadraticCurveTo(0, 0.078, lapW * 0.51, 0.068);
    lapShape.quadraticCurveTo(lapW * 0.97, 0.056, lapW, -0.024);
    lapShape.lineTo(lapW - 0.018, -0.024);
    lapShape.quadraticCurveTo(lapW * 0.85, 0.040, lapW * 0.46, 0.050);
    lapShape.quadraticCurveTo(0, 0.058, -lapW * 0.46, 0.050);
    lapShape.quadraticCurveTo(-lapW * 0.85, 0.040, -(lapW - 0.018), -0.024);
    lapShape.closePath();

    const lapLen = isWeddingDress ? 0.40 : isPencil ? 0.38 : 0.355;
    const lapGeo = new THREE.ExtrudeGeometry(lapShape, {
      depth: lapLen,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 10
    });
    lapGeo.computeVertexNormals();
    const lapMesh = new THREE.Mesh(lapGeo, skirtMat);
    lapMesh.rotation.x = Math.PI / 2;
    lapMesh.castShadow = true;
    lapMesh.receiveShadow = true;
    tagHit(lapMesh);
    lapPivot.add(lapMesh);

    if (isPleated) {
      for (let pr = -3; pr <= 3; pr++) {
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0055, lapLen - 0.02, 5), topAccentMat);
        rib.position.set(pr * 0.036, -lapLen * 0.5, 0.072 - Math.abs(pr) * 0.003);
        lapPivot.add(rib);
      }
    }

    // Плавний спуск тканини спереду перед колінами (закриває коліна й гомілки при посадці)
    const kneeDropShape = new THREE.Shape();
    kneeDropShape.moveTo(-lapW * 0.97, -0.022);
    kneeDropShape.quadraticCurveTo(-lapW * 0.93, 0.052, 0, 0.068);
    kneeDropShape.quadraticCurveTo(lapW * 0.93, 0.052, lapW * 0.97, -0.022);
    kneeDropShape.lineTo(lapW * 0.85, -0.022);
    kneeDropShape.quadraticCurveTo(lapW * 0.81, 0.036, 0, 0.050);
    kneeDropShape.quadraticCurveTo(-lapW * 0.81, 0.036, -lapW * 0.85, -0.022);
    kneeDropShape.closePath();

    const kneeDepth = isWeddingDress ? 0.25 : 0.072;
    const kneeDropGeo = new THREE.ExtrudeGeometry(kneeDropShape, {
      depth: kneeDepth,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 10
    });
    kneeDropGeo.computeVertexNormals();
    const kneeDropMesh = new THREE.Mesh(kneeDropGeo, skirtMat);
    kneeDropMesh.position.set(0, -lapLen + 0.012, -(kneeDepth - 0.004));
    kneeDropMesh.castShadow = true;
    tagHit(kneeDropMesh);
    lapPivot.add(kneeDropMesh);
  }

  // --- Ноги (повні штани аж до щиколотки БЕЗ оголених білих колін; лампаси у спорткостюмі) ---
  function buildLeg(offsetX) {
    const legSign = Math.sign(offsetX) || 1;
    const thighPivot = new THREE.Group();
    thighPivot.position.set(offsetX, -0.01, 0);

    const upperLegMat = skirtMode ? skinMat : pantsMat;
    const kneeAndShinMat = (skirtMode || shortsMode) ? skinMat : pantsMat;

    if (shortsMode) {
      const shortsUpper = new THREE.Mesh(new THREE.CapsuleGeometry(thighR * 1.03, 0.13, 5, 10), pantsMat);
      shortsUpper.position.set(0, -0.11, 0);
      shortsUpper.castShadow = true;
      tagHit(shortsUpper);
      thighPivot.add(shortsUpper);

      const bareThigh = new THREE.Mesh(new THREE.CapsuleGeometry(thighR * 0.90, 0.14, 5, 10), skinMat);
      bareThigh.position.set(0, -0.23, 0);
      bareThigh.castShadow = true;
      thighPivot.add(bareThigh);
    } else {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(thighR, 0.24, 5, 10), upperLegMat);
      thigh.position.set(0, -0.175, 0);
      thigh.castShadow = true;
      tagHit(thigh);
      thighPivot.add(thigh);

      if (isTracksuit) {
        const tStripe = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.25, 0.012), innerShirtMat);
        tStripe.position.set(legSign * (thighR + 0.001), -0.175, 0);
        thighPivot.add(tStripe);
      }
    }

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(shinR * 1.02, 10, 8), kneeAndShinMat);
    kneeCap.position.set(0, -0.345, 0);
    thighPivot.add(kneeCap);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.345, 0);

    const shinLen = isJoggers ? 0.265 : 0.285;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(shinR, shinLen, 5, 10), kneeAndShinMat);
    shin.position.set(0, -0.188, 0);
    shin.castShadow = true;
    tagHit(shin);
    kneePivot.add(shin);

    if (isTracksuit) {
      const sStripe = new THREE.Mesh(new THREE.BoxGeometry(0.004, shinLen + 0.02, 0.011), innerShirtMat);
      sStripe.position.set(legSign * (shinR + 0.001), -0.188, 0);
      kneePivot.add(sStripe);
    }

    if (isJoggers) {
      const joggerCuff = new THREE.Mesh(
        new THREE.TorusGeometry(shinR * 0.88, 0.011, 6, 12),
        isTracksuit ? innerShirtMat : topAccentMat
      );
      joggerCuff.rotation.x = Math.PI / 2;
      joggerCuff.position.set(0, -0.355, 0);
      kneePivot.add(joggerCuff);
    }

    // Охайне взуття з контурною підошвою
    const footScale = isMale ? 1.04 : 0.94;
    const footGroup = new THREE.Group();
    footGroup.scale.setScalar(footScale);
    footGroup.position.set(0, -0.402, 0.026);
    kneePivot.add(footGroup);

    const isLowShoe = p.shoeStyle === 'flats' || p.shoeStyle === 'dress_shoes';
    const isBoot = p.shoeStyle === 'boots';

    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.072, 5, 10), soleMat);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.06, 1.0, 0.22);
    sole.position.set(0, -0.024, 0);
    sole.castShadow = true;
    footGroup.add(sole);

    const shoeBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.041, 0.068, 5, 10), shoeMat);
    shoeBody.rotation.x = Math.PI / 2;
    shoeBody.scale.set(1.02, 1.0, isLowShoe ? 0.60 : 0.78);
    shoeBody.position.set(0, isLowShoe ? -0.008 : -0.004, 0);
    shoeBody.castShadow = true;
    footGroup.add(shoeBody);

    if (isBoot) {
      const ankleBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.065, 10), shoeMat);
      ankleBoot.position.set(0, 0.028, -0.025);
      footGroup.add(ankleBoot);
    } else if (!isLowShoe) {
      const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), shoeMat);
      tongue.scale.set(1.02, 0.72, 1.12);
      tongue.position.set(0, 0.014, -0.022);
      footGroup.add(tongue);
    }

    thighPivot.add(kneePivot);
    hipPivot.add(thighPivot);
    return { thighPivot, kneePivot, footGroup };
  }

  const leftLeg = buildLeg(-hipHalfX);
  const rightLeg = buildLeg(hipHalfX);

  // --- Торс (LatheGeometry + природна висота жіночого бюсту + точний профіль torsoFrontZ) ---
  const torsoGroup = new THREE.Group();
  hipPivot.add(torsoGroup);

  const isVestStyle = p.outfitStyle === 'vest_shirt' || p.outfitStyle === 'waistcoat_suit';
  const torsoMainMat = p.outfitStyle === 'labcoat'
    ? coatWhiteMat
    : (isSarafan || isVestStyle)
      ? innerShirtMat
      : topMat;

  const torsoProfile = isMale
    ? [
        new THREE.Vector2(0.001, 0.00),
        new THREE.Vector2(0.116, 0.02),
        new THREE.Vector2(0.118, 0.14),
        new THREE.Vector2(0.128, 0.27),
        new THREE.Vector2(0.148, 0.39),
        new THREE.Vector2(0.142, 0.44),
        new THREE.Vector2(0.114, 0.468),
        new THREE.Vector2(0.056, 0.482),
        new THREE.Vector2(0.001, 0.486)
      ]
    : [
        new THREE.Vector2(0.001, 0.00),
        new THREE.Vector2(0.120, 0.02),
        new THREE.Vector2(0.088, 0.155),
        new THREE.Vector2(0.098, 0.265),
        new THREE.Vector2(0.118, 0.355),
        new THREE.Vector2(0.123, 0.392),
        new THREE.Vector2(0.106, 0.440),
        new THREE.Vector2(0.084, 0.468),
        new THREE.Vector2(0.048, 0.482),
        new THREE.Vector2(0.001, 0.486)
      ];

  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 18);
  torsoGeo.computeVertexNormals();
  const torsoMesh = new THREE.Mesh(torsoGeo, torsoMainMat);
  torsoMesh.scale.set(isMale ? 1.12 : 1.02, 1.0, 0.72);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  tagHit(torsoMesh);
  torsoGroup.add(torsoMesh);

  // Акуратний піднятий жіночий бюст (верхня третина грудної клітки, під ключицями y=0.372)
  const bustMat = isSarafan ? topMat : torsoMainMat;
  if (isFemale) {
    const bustSoft = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 8), bustMat);
    bustSoft.scale.set(1.10, 0.56, 0.58);
    bustSoft.position.set(0, 0.372, 0.048);
    torsoGroup.add(bustSoft);
  }

  // Поверхня торсу спереду (+Z) на довільній висоті y для 100% уникнення Z-fighting
  function torsoFrontZ(y) {
    let baseR = torsoProfile[1].x;
    for (let i = 1; i < torsoProfile.length - 1; i++) {
      const p0 = torsoProfile[i];
      const p1 = torsoProfile[i + 1];
      if (y >= p0.y && y <= p1.y) {
        const k = (y - p0.y) / Math.max(0.0001, p1.y - p0.y);
        baseR = THREE.MathUtils.lerp(p0.x, p1.x, k);
        break;
      }
    }
    let z = baseR * 0.72;
    if (isFemale) {
      const dy = (y - 0.372) / (0.078 * 0.56);
      if (Math.abs(dy) < 1) {
        const bz = 0.048 + 0.078 * 0.58 * Math.sqrt(Math.max(0, 1 - dy * dy));
        z = Math.max(z, bz);
      }
    }
    return z;
  }

  // Зовнішня оболонка для сарафана (кольоровий ліф із бретелями поверх білої футболки) та жилета
  if (isSarafan) {
    const sarafanPts = [
      new THREE.Vector2(0.001, 0.005),
      new THREE.Vector2(0.128, 0.02),
      new THREE.Vector2(0.096, 0.155),
      new THREE.Vector2(0.106, 0.265),
      new THREE.Vector2(0.126, 0.355),
      new THREE.Vector2(0.129, 0.382),
      new THREE.Vector2(0.001, 0.382)
    ];
    const sarafanGeo = new THREE.LatheGeometry(sarafanPts, 18);
    sarafanGeo.computeVertexNormals();
    const sarafanBodice = new THREE.Mesh(sarafanGeo, topMat);
    sarafanBodice.scale.set(1.03, 1.0, 0.74);
    sarafanBodice.castShadow = true;
    tagHit(sarafanBodice);
    torsoGroup.add(sarafanBodice);

    for (const side of [-1, 1]) {
      torsoGroup.add(makeTaperedTube([
        new THREE.Vector3(side * 0.068, 0.368, torsoFrontZ(0.368) * 0.88),
        new THREE.Vector3(side * 0.074, 0.484, 0.002),
        new THREE.Vector3(side * 0.068, 0.368, -0.074)
      ], 0.011, 0.011, topMat, 8));
    }
  } else if (isVestStyle) {
    const vestPts = isMale
      ? [
          new THREE.Vector2(0.001, 0.015),
          new THREE.Vector2(0.125, 0.02),
          new THREE.Vector2(0.127, 0.14),
          new THREE.Vector2(0.137, 0.27),
          new THREE.Vector2(0.155, 0.375),
          new THREE.Vector2(0.001, 0.375)
        ]
      : [
          new THREE.Vector2(0.001, 0.015),
          new THREE.Vector2(0.128, 0.02),
          new THREE.Vector2(0.096, 0.155),
          new THREE.Vector2(0.106, 0.265),
          new THREE.Vector2(0.125, 0.36),
          new THREE.Vector2(0.001, 0.36)
        ];
    const vestGeo = new THREE.LatheGeometry(vestPts, 18);
    vestGeo.computeVertexNormals();
    const vestShell = new THREE.Mesh(vestGeo, topMat);
    vestShell.scale.set(isMale ? 1.125 : 1.03, 1.0, 0.74);
    vestShell.castShadow = true;
    tagHit(vestShell);
    torsoGroup.add(vestShell);

    for (const side of [-1, 1]) {
      torsoGroup.add(makeTaperedTube([
        new THREE.Vector3(side * 0.056, 0.35, torsoFrontZ(0.35) + 0.004),
        new THREE.Vector3(side * 0.070, 0.478, 0.004),
        new THREE.Vector3(side * 0.062, 0.35, -0.082)
      ], 0.016, 0.015, topMat, 8));
    }
  }

  // Єдиний акуратний пояс / поділ (БЕЗ дублювання і БЕЗ перетину з халатом!)
  if (p.outfitStyle !== 'labcoat' && !['blazer', 'business_suit', 'cardigan', 'vest_shirt', 'waistcoat_suit'].includes(p.outfitStyle)) {
    const isBeltDress = p.outfitStyle === 'dress_shirt' || isWeddingDress;
    const beltMat = p.outfitStyle === 'dress_shirt'
      ? accMat
      : isWeddingDress
        ? accMat
        : topAccentMat;
    const hemY = dressMode ? 0.155 : 0.026;
    const hemR = dressMode ? 0.091 : (isFemale ? 0.118 : 0.117);
    const hemRing = new THREE.Mesh(
      new THREE.TorusGeometry(hemR, isBeltDress ? 0.010 : 0.009, 6, 18),
      beltMat
    );
    hemRing.rotation.x = Math.PI / 2;
    hemRing.scale.set(isMale ? 1.12 : 1.03, 0.74, 1);
    hemRing.position.set(0, hemY, 0);
    torsoGroup.add(hemRing);

    if (p.outfitStyle === 'dress_shirt') {
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.008), goldMat);
      buckle.position.set(0, hemY, hemR * 0.74 + 0.006);
      torsoGroup.add(buckle);
    } else if (isWeddingDress) {
      for (const side of [-1, 1]) {
        const sashBow = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.026, 4), accMat);
        sashBow.rotation.z = side * (Math.PI / 2);
        sashBow.position.set(side * 0.014, hemY, hemR * 0.74 + 0.007);
        torsoGroup.add(sashBow);
      }
    }
  }

  // Базовий комір (охайний, без Z-fighting)
  const collarMat = p.outfitStyle === 'labcoat'
    ? coatWhiteMat
    : ['classic_shirt', 'shirt_tie', 'shirt_bowtie', 'blouse', 'bow_blouse', 'vest_shirt', 'waistcoat_suit', 'sarafan', 'blazer', 'business_suit', 'cardigan'].includes(p.outfitStyle)
      ? innerShirtMat
      : topAccentMat;
  if (!isWeddingDress) {
    const collarBase = new THREE.Mesh(
      new THREE.TorusGeometry(isMale ? 0.060 : 0.052, 0.012, 6, 14),
      collarMat
    );
    collarBase.rotation.x = Math.PI / 2;
    collarBase.position.set(0, 0.478, 0.005);
    torsoGroup.add(collarBase);
  } else {
    // Витончений виріз корсета весільної сукні
    const corsetRim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.007, 6, 16, Math.PI * 1.15), coatWhiteMat);
    corsetRim.rotation.x = Math.PI / 2 + 0.16;
    corsetRim.rotation.z = -Math.PI * 0.075;
    corsetRim.position.set(0, 0.428, 0.018);
    torsoGroup.add(corsetRim);
  }

  // Деталі конкретного типу верхнього одягу (усі Z прив'язані до torsoFrontZ(y)!)
  if (p.outfitStyle === 'hoodie' || p.outfitStyle === 'sweatshirt') {
    if (p.outfitStyle === 'hoodie') {
      const hoodBack = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.023, 7, 14, Math.PI * 1.25), topMat);
      hoodBack.rotation.x = Math.PI / 2 + 0.34;
      hoodBack.rotation.z = -Math.PI * 0.125;
      hoodBack.position.set(0, 0.472, -0.024);
      torsoGroup.add(hoodBack);

      for (const dx of [-0.022, 0.022]) {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0038, 0.085, 5), innerShirtMat);
        cord.position.set(dx, 0.415, torsoFrontZ(0.415) + 0.005);
        torsoGroup.add(cord);
      }
    }
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.126, 0.082, 0.014), topAccentMat);
    pocket.position.set(0, 0.115, torsoFrontZ(0.115) + 0.004);
    torsoGroup.add(pocket);
  } else if (p.outfitStyle === 'blazer' || p.outfitStyle === 'business_suit' || p.outfitStyle === 'cardigan') {
    // Вузький V-виріз сорочки чітко в межах верхньої грудини (не виступає, не ріже талію)
    torsoGroup.add(makeTaperedTube([
      new THREE.Vector3(0, 0.465, torsoFrontZ(0.465) + 0.003),
      new THREE.Vector3(0, 0.39, torsoFrontZ(0.39) + 0.003),
      new THREE.Vector3(0, 0.30, torsoFrontZ(0.30) + 0.003)
    ], 0.032, 0.012, innerShirtMat, 6));

    for (const side of [-1, 1]) {
      torsoGroup.add(makeTaperedTube([
        new THREE.Vector3(side * 0.044, 0.462, torsoFrontZ(0.462) + 0.007),
        new THREE.Vector3(side * 0.032, 0.375, torsoFrontZ(0.375) + 0.008),
        new THREE.Vector3(side * 0.012, 0.275, torsoFrontZ(0.275) + 0.007)
      ], 0.014, 0.010, topAccentMat, 6));
    }

    if (p.outfitStyle === 'business_suit' && isMale) {
      torsoGroup.add(makeTaperedTube([
        new THREE.Vector3(0, 0.452, torsoFrontZ(0.452) + 0.006),
        new THREE.Vector3(0, 0.37, torsoFrontZ(0.37) + 0.007),
        new THREE.Vector3(0, 0.28, torsoFrontZ(0.28) + 0.006)
      ], 0.009, 0.013, accMat, 6));
    }

    for (const by of [0.23, 0.16]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 5), frameMat);
      btn.scale.set(1, 1, 0.5);
      btn.position.set(0, by, torsoFrontZ(by) + 0.005);
      torsoGroup.add(btn);
    }
  } else if (isVestStyle) {
    torsoGroup.add(makeTaperedTube([
      new THREE.Vector3(0, 0.452, torsoFrontZ(0.452) + 0.005),
      new THREE.Vector3(0, 0.38, torsoFrontZ(0.38) + 0.007),
      new THREE.Vector3(0, 0.26, torsoFrontZ(0.26) + 0.009)
    ], 0.009, 0.014, accMat, 6));
  } else if (p.outfitStyle === 'shirt_tie' || p.outfitStyle === 'classic_shirt' || p.outfitStyle === 'polo' || p.outfitStyle === 'blouse' || p.outfitStyle === 'dress_shirt') {
    if (p.outfitStyle === 'dress_shirt') {
      // Дрібні гудзики в тон поверх тканини (жодної білої дошки спереду!)
      for (const by of [0.43, 0.38, 0.32, 0.26, 0.20]) {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 5), topAccentMat);
        btn.scale.set(1, 1, 0.55);
        btn.position.set(0, by, torsoFrontZ(by) + 0.005);
        torsoGroup.add(btn);
      }
    } else {
      torsoGroup.add(makeTaperedTube([
        new THREE.Vector3(0, 0.46, torsoFrontZ(0.46) + 0.003),
        new THREE.Vector3(0, 0.37, torsoFrontZ(0.37) + 0.004),
        new THREE.Vector3(0, 0.23, torsoFrontZ(0.23) + 0.004)
      ], 0.008, 0.008, innerShirtMat, 6));
    }

    if (p.outfitStyle === 'shirt_tie') {
      const tieKnot = new THREE.Mesh(new THREE.SphereGeometry(0.013, 7, 6), accMat);
      tieKnot.scale.set(1.0, 1.0, 0.72);
      tieKnot.position.set(0, 0.456, torsoFrontZ(0.456) + 0.008);
      torsoGroup.add(tieKnot);

      const tieBody = makeTaperedTube([
        new THREE.Vector3(0, 0.448, torsoFrontZ(0.448) + 0.007),
        new THREE.Vector3(0, 0.365, torsoFrontZ(0.365) + 0.008),
        new THREE.Vector3(0, 0.22, torsoFrontZ(0.22) + 0.007)
      ], 0.010, 0.016, accMat, 8);
      tieBody.scale.set(1.15, 1.0, 0.55);
      torsoGroup.add(tieBody);
    }
  } else if (p.outfitStyle === 'shirt_bowtie' || p.outfitStyle === 'bow_blouse') {
    const bowZ = torsoFrontZ(0.464) + 0.010;
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.028, 4), accMat);
      wing.rotation.z = side * (Math.PI / 2);
      wing.position.set(side * 0.015, 0.464, bowZ);
      torsoGroup.add(wing);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), accMat);
    knot.position.set(0, 0.464, bowZ + 0.004);
    torsoGroup.add(knot);
  } else if (p.outfitStyle === 'turtleneck' || p.outfitStyle === 'knit_sweater' || p.outfitStyle === 'dress_sweater') {
    const turtleneck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.060, 0.055, 12), topMat);
    turtleneck.position.set(0, 0.498, 0);
    torsoGroup.add(turtleneck);
  } else if (p.outfitStyle === 'bomber' || isTracksuit) {
    if (isTracksuit) {
      const standCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.042, 12), topAccentMat);
      standCollar.position.set(0, 0.492, 0);
      torsoGroup.add(standCollar);
    }
    torsoGroup.add(makeTaperedTube([
      new THREE.Vector3(0, 0.465, torsoFrontZ(0.465) + 0.004),
      new THREE.Vector3(0, 0.37, torsoFrontZ(0.37) + 0.005),
      new THREE.Vector3(0, 0.24, torsoFrontZ(0.24) + 0.005),
      new THREE.Vector3(0, 0.05, torsoFrontZ(0.05) + 0.005)
    ], 0.005, 0.005, isTracksuit ? innerShirtMat : goldMat, 8));
  } else if (p.outfitStyle === 'labcoat') {
    // Чистий білий халат спереду (жодних зелених смуг на грудях і поясі!)
    for (const side of [-1, 1]) {
      torsoGroup.add(makeTaperedTube([
        new THREE.Vector3(side * 0.046, 0.462, torsoFrontZ(0.462) + 0.006),
        new THREE.Vector3(side * 0.028, 0.385, torsoFrontZ(0.385) + 0.007),
        new THREE.Vector3(side * 0.008, 0.305, torsoFrontZ(0.305) + 0.006)
      ], 0.013, 0.009, coatTrimMat, 6));
    }

    for (const by of [0.27, 0.19, 0.11, 0.03]) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 6, 5), coatTrimMat);
      btn.scale.set(1, 1, 0.5);
      btn.position.set(0, by, torsoFrontZ(by) + 0.005);
      torsoGroup.add(btn);
    }

    // Охайна біла нагрудна кишеня ліворуч (світло-сірий кант, без пробиття центру грудей)
    const labPocket = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.040, 0.008), coatTrimMat);
    labPocket.position.set(0.062, 0.355, torsoFrontZ(0.355) * 0.88 + 0.006);
    labPocket.rotation.y = 0.28;
    torsoGroup.add(labPocket);

    // Акуратний білий хлястик халата строго ПОЗАДУ на спині
    const backTab = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.008), coatTrimMat);
    backTab.position.set(0, 0.16, -(isMale ? 0.088 : 0.068));
    torsoGroup.add(backTab);

    const coatSkirtPts = [
      new THREE.Vector2(0.001, -0.18),
      new THREE.Vector2(0.142, -0.18),
      new THREE.Vector2(0.132, -0.08),
      new THREE.Vector2(0.118, 0.03),
      new THREE.Vector2(0.001, 0.03)
    ];
    const coatSkirtGeo = new THREE.LatheGeometry(coatSkirtPts, 16);
    coatSkirtGeo.computeVertexNormals();
    const coatSkirt = new THREE.Mesh(coatSkirtGeo, coatWhiteMat);
    coatSkirt.scale.set(isMale ? 1.12 : 1.03, 1, 0.74);
    coatSkirt.castShadow = true;
    torsoGroup.add(coatSkirt);
  }

  // --- Руки з глибокою посадкою плеча і ліктьовим суглобом ---
  const isLongSleeve = !['tshirt', 'polo', 'blouse', 'sarafan', 'wedding_dress'].includes(p.outfitStyle);
  const sleeveMat = p.outfitStyle === 'labcoat'
    ? coatWhiteMat
    : (isVestStyle || isSarafan)
      ? innerShirtMat
      : isWeddingDress
        ? skinMat
        : topMat;

  function buildArm(side) {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * shoulderX, 0.422, 0);

    // Глибоко втоплений плечовий рукав без ефекту відірваної кульки
    const shoulderCap = new THREE.Mesh(
      new THREE.SphereGeometry(armR * 1.12, 10, 8),
      isWeddingDress ? coatWhiteMat : sleeveMat
    );
    shoulderCap.position.set(-side * 0.010, 0, 0);
    armPivot.add(shoulderCap);

    const upperLen = 0.175;
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(armR * 0.94, upperLen, 5, 10), sleeveMat);
    upperArm.position.set(0, -(upperLen * 0.5 + 0.022), 0);
    upperArm.castShadow = true;
    tagHit(upperArm);
    armPivot.add(upperArm);

    if (isTracksuit) {
      const armStripe = new THREE.Mesh(new THREE.BoxGeometry(0.004, upperLen + 0.02, 0.010), innerShirtMat);
      armStripe.position.set(side * (armR * 0.94 + 0.001), -(upperLen * 0.5 + 0.022), 0);
      armPivot.add(armStripe);
    }

    const elbowY = -0.225;
    const forearmWearMat = isLongSleeve ? sleeveMat : skinMat;
    const elbowSphere = new THREE.Mesh(new THREE.SphereGeometry(armR * 0.85, 8, 6), forearmWearMat);
    elbowSphere.position.set(0, elbowY, 0);
    armPivot.add(elbowSphere);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, elbowY, 0);
    armPivot.add(elbowPivot);

    const forearmLen = 0.16;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(armR * 0.82, forearmLen, 5, 10), forearmWearMat);
    forearm.position.set(0, -(forearmLen * 0.5 + 0.018), 0);
    forearm.castShadow = true;
    tagHit(forearm);
    elbowPivot.add(forearm);

    if (isTracksuit) {
      const fStripe = new THREE.Mesh(new THREE.BoxGeometry(0.004, forearmLen + 0.015, 0.009), innerShirtMat);
      fStripe.position.set(side * (armR * 0.82 + 0.001), -(forearmLen * 0.5 + 0.018), 0);
      elbowPivot.add(fStripe);
    }

    if (isLongSleeve) {
      const cuffMat = p.outfitStyle === 'labcoat'
        ? coatTrimMat
        : isTracksuit
          ? innerShirtMat
          : topAccentMat;
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(armR * 0.82, 0.008, 6, 10), cuffMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(0, -0.195, 0);
      elbowPivot.add(cuff);
    }

    const handScale = isMale ? 1.06 : 0.92;
    const handGroup = new THREE.Group();
    handGroup.scale.setScalar(handScale);
    handGroup.position.set(0, -0.220, 0.004);
    elbowPivot.add(handGroup);

    const palm = new THREE.Mesh(new THREE.SphereGeometry(armR * 0.82, 8, 7), skinMat);
    palm.scale.set(0.82, 1.16, 0.66);
    palm.castShadow = true;
    handGroup.add(palm);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(armR * 0.27, 0.017, 4, 6), skinMat);
    thumb.position.set(-side * armR * 0.46, 0.005, 0.017);
    thumb.rotation.z = side * 0.46;
    thumb.rotation.x = 0.28;
    handGroup.add(thumb);

    torsoGroup.add(armPivot);
    return { armPivot, elbowPivot, forearm };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // --- Шия ---
  const neckRadius = isMale ? 0.048 : 0.038;
  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(neckRadius, 0.065, 5, 10), skinMat);
  neck.position.set(0, 0.525, 0.002);
  torsoGroup.add(neck);

  // --- Голова (`headR = 0.124`, +Z — обличчя, -Z — потилиця) ---
  const headR = 0.124;
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.68, 0.005);
  torsoGroup.add(headGroup);

  const faceCfgMap = {
    oval: { sx: 0.94, sy: 1.09, jawNarrow: 0.17, cheekBoost: 0.00 },
    round: { sx: 1.04, sy: 1.01, jawNarrow: 0.08, cheekBoost: 0.04 },
    square: { sx: 1.01, sy: 1.05, jawNarrow: 0.03, cheekBoost: 0.02 },
    heart: { sx: 0.96, sy: 1.07, jawNarrow: 0.28, cheekBoost: 0.05 },
    diamond: { sx: 0.96, sy: 1.08, jawNarrow: 0.22, cheekBoost: 0.08 }
  };
  const chinCfgMap = {
    soft: { drop: 0.00, narrowMod: 0.02, fwd: 0.004 },
    round: { drop: 0.01, narrowMod: -0.02, fwd: 0.006 },
    defined: { drop: 0.02, narrowMod: -0.08, fwd: 0.010 },
    pointed: { drop: 0.035, narrowMod: 0.10, fwd: 0.008 }
  };
  const fCfg = faceCfgMap[p.faceShape] || faceCfgMap.oval;
  const cCfg = chinCfgMap[p.chinShape] || chinCfgMap.soft;
  const craniumScaleX = fCfg.sx * (isMale ? 1.00 : 0.97);
  const craniumScaleY = fCfg.sy;

  function deformHeadPoint(x, y, z) {
    const ny = y / headR;
    const nz = z / headR;
    // Вираженість вилиць (для ромбу/серця)
    if (fCfg.cheekBoost > 0 && ny > -0.35 && ny < 0.15) {
      const wCheek = 1 - Math.abs(ny + 0.10) / 0.25;
      x *= 1 + fCfg.cheekBoost * Math.max(0, wCheek);
    }
    if (ny < -0.22) {
      const tChin = (-ny - 0.22) / 0.78;
      const jawFactor = THREE.MathUtils.clamp(fCfg.jawNarrow + cCfg.narrowMod + (isFemale ? 0.05 : -0.03), 0.01, 0.38);
      x *= 1 - tChin * jawFactor;
      y -= tChin * headR * cCfg.drop;
      if (nz > 0) z += tChin * cCfg.fwd;
    }
    x *= craniumScaleX;
    y *= craniumScaleY;
    z *= 0.98;
    return [x, y, z];
  }

  const headGeo = new THREE.SphereGeometry(headR, 20, 16);
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    const [dx, dy, dz] = deformHeadPoint(hPos.getX(i), hPos.getY(i), hPos.getZ(i));
    hPos.setXYZ(i, dx, dy, dz);
  }
  headGeo.computeVertexNormals();

  const head = new THREE.Mesh(headGeo, skinMat);
  head.castShadow = true;
  tagHit(head);
  headGroup.add(head);

  // Вуха (залежно від earShape)
  const earCfgMap = {
    small: { scale: 0.78, out: 0.0, yaw: 0.0 },
    medium: { scale: 1.00, out: 0.0, yaw: 0.0 },
    large: { scale: 1.24, out: 0.004, yaw: 0.05 },
    protruding: { scale: 1.04, out: 0.012, yaw: 0.28 }
  };
  const eCfg = earCfgMap[p.earShape] || earCfgMap.medium;
  const earBaseX = headR * 0.95 * craniumScaleX + eCfg.out;
  const earY = -headR * 0.06;
  const earZ = -headR * 0.04;

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.20 * eCfg.scale, 8, 7), skinMat);
    ear.scale.set(0.45, 1.12, 0.72);
    ear.rotation.y = side * eCfg.yaw;
    ear.position.set(side * earBaseX, earY, earZ);
    headGroup.add(ear);
  }

  // Ніс (залежно від noseShape)
  const nShape = p.noseShape || 'straight';
  if (nShape === 'upturned') {
    const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(headR * 0.068, headR * 0.075, 4, 7), skinWarmMat);
    bridge.rotation.x = 0.42;
    bridge.position.set(0, -headR * 0.14, headR * 0.97);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.082, 7, 6), skinWarmMat);
    tip.position.set(0, -headR * 0.17, headR * 1.015);
    headGroup.add(bridge, tip);
  } else {
    const noseR = nShape === 'small' ? headR * 0.068 : nShape === 'wide' ? headR * 0.098 : headR * 0.086;
    const noseLen = nShape === 'small' ? headR * 0.075 : nShape === 'bridge' ? headR * 0.14 : headR * 0.105;
    const nose = new THREE.Mesh(new THREE.CapsuleGeometry(noseR, noseLen, 4, 7), skinWarmMat);
    nose.rotation.x = nShape === 'bridge' ? 0.18 : 0.28;
    if (nShape === 'wide') nose.scale.set(1.24, 1.0, 0.95);
    nose.position.set(0, nShape === 'bridge' ? -headR * 0.13 : -headR * 0.16, headR * 0.985);
    headGroup.add(nose);
  }

  // Очі та брови (eyeShape + eyebrowShape)
  const eyeY = -headR * 0.03;
  const eyeX = headR * 0.34 * Math.min(1.03, craniumScaleX);
  const eyeZ = headR * 0.88;
  const eyeGroups = [];

  const eyeCfgMap = {
    standard: { sx: 1.0, sy: 1.0, tilt: 0.0 },
    large: { sx: 1.15, sy: 1.18, tilt: 0.0 },
    almond: { sx: 1.15, sy: 0.88, tilt: 0.14 },
    narrow: { sx: 1.10, sy: 0.70, tilt: 0.0 },
    upturned: { sx: 1.06, sy: 0.95, tilt: 0.26 },
    downturned: { sx: 1.06, sy: 0.95, tilt: -0.24 }
  };
  const eyeCfg = eyeCfgMap[p.eyeShape] || eyeCfgMap.standard;
  const browShape = p.eyebrowShape || (isFemale ? 'arched' : 'thick');

  for (const side of [-1, 1]) {
    const ex = side * eyeX;
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(ex, eyeY, eyeZ);
    eyeGrp.rotation.y = side * 0.16;
    eyeGrp.rotation.z = side * eyeCfg.tilt;
    headGroup.add(eyeGrp);

    const eyeInner = new THREE.Group();
    eyeInner.scale.set(eyeCfg.sx, eyeCfg.sy, 1.0);
    eyeGrp.add(eyeInner);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.155, 10, 8), scleraMat);
    sclera.scale.set(1.0, 1.08, 0.48);
    eyeInner.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.102, 10, 8), eyeIrisMat);
    iris.scale.set(1.0, 1.04, 0.45);
    iris.position.set(0, 0, headR * 0.048);
    eyeInner.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.054, 8, 6), pupilMat);
    pupil.scale.set(1, 1, 0.45);
    pupil.position.set(0, 0, headR * 0.072);
    eyeInner.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.025, 6, 5), glintMat);
    glint.position.set(headR * 0.035, headR * 0.038, headR * 0.088);
    eyeInner.add(glint);

    if (isFemale) {
      const lash = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.158, 0.0028, 5, 10, Math.PI * 0.68), pupilMat);
      lash.rotation.z = Math.PI * 0.16;
      lash.position.set(0, headR * 0.02, headR * 0.040);
      eyeInner.add(lash);
    }

    eyeGroups.push(eyeGrp);

    // Брови за обраною формою eyebrowShape
    const browY = eyeY + headR * (isFemale ? 0.24 : 0.215);
    const browZ = eyeZ + headR * 0.04;
    if (browShape === 'arched' || browShape === 'thin') {
      const archR = browShape === 'thin' ? 0.0026 : 0.0038;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.19, archR, 5, 10, Math.PI * 0.62), hairMat);
      arch.rotation.z = Math.PI * 0.19 + side * -0.08;
      arch.position.set(ex, browY - headR * 0.10, browZ);
      headGroup.add(arch);
    } else if (browShape === 'angled') {
      const innerSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.0040, 0.015, 4, 6), hairMat);
      innerSeg.rotation.z = Math.PI / 2 + side * -0.26;
      innerSeg.position.set(ex - side * 0.005, browY + 0.002, browZ);
      const outerSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.0034, 0.012, 4, 6), hairMat);
      outerSeg.rotation.z = Math.PI / 2 + side * 0.26;
      outerSeg.position.set(ex + side * 0.011, browY - 0.001, browZ - 0.003);
      headGroup.add(innerSeg, outerSeg);
    } else {
      const bThick = browShape === 'thick' ? 0.0064 : 0.0042;
      const bTilt = browShape === 'furrowed' ? 0.20 : browShape === 'straight' ? -0.02 : -0.08;
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(bThick, 0.025, 4, 6), hairMat);
      brow.rotation.z = Math.PI / 2 + side * bTilt;
      brow.position.set(ex, browY + (browShape === 'furrowed' ? -0.002 : 0), browZ);
      headGroup.add(brow);
    }
  }

  // Щічки
  const blushMat = new THREE.MeshStandardMaterial({
    color: '#e57c7c',
    transparent: true,
    opacity: isFemale ? 0.30 : (p.ageGroup === 'teen' ? 0.12 : 0.04),
    roughness: 0.9,
    depthWrite: false
  });
  disposables.push(blushMat);
  for (const side of [-1, 1]) {
    const blush = new THREE.Mesh(new THREE.CircleGeometry(headR * 0.13, 10), blushMat);
    blush.position.set(side * headR * 0.50 * craniumScaleX, -headR * 0.22, headR * 0.80);
    blush.rotation.y = side * 0.50;
    headGroup.add(blush);
  }

  // Губи / рот (lipShape + lipColor)
  const lipMat = new THREE.MeshStandardMaterial({
    color: p.lipColor || (isFemale ? '#c85c6b' : '#a36c66'),
    roughness: 0.52
  });
  disposables.push(lipMat);
  const mouthY = -headR * 0.42 * craniumScaleY;
  const mouthZ = headR * 0.875;
  const lShape = p.lipShape || (isFemale ? 'smile' : 'neutral');

  if (lShape === 'neutral' || lShape === 'thin' || lShape === 'full') {
    const lipR = lShape === 'thin' ? 0.0032 : lShape === 'full' ? 0.0062 : 0.0044;
    const lipLen = lShape === 'thin' ? headR * 0.20 : headR * 0.18;
    const mainLip = new THREE.Mesh(new THREE.CapsuleGeometry(lipR, lipLen, 5, 8), lipMat);
    mainLip.rotation.z = Math.PI / 2;
    mainLip.position.set(0, mouthY, mouthZ);
    headGroup.add(mainLip);

    if (lShape === 'full') {
      const upperLip = new THREE.Mesh(new THREE.CapsuleGeometry(lipR * 0.82, lipLen * 0.86, 5, 8), lipMat);
      upperLip.rotation.z = Math.PI / 2;
      upperLip.position.set(0, mouthY + lipR * 1.1, mouthZ);
      headGroup.add(upperLip);
    }
  } else if (lShape === 'serious') {
    const seriousMouth = new THREE.Mesh(
      new THREE.TorusGeometry(headR * 0.135, 0.0038, 6, 12, Math.PI * 0.58),
      lipMat
    );
    seriousMouth.rotation.z = Math.PI * 0.21;
    seriousMouth.rotation.x = 0.20;
    seriousMouth.position.set(0, mouthY - headR * 0.06, mouthZ);
    headGroup.add(seriousMouth);
  } else {
    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(headR * 0.145, isFemale ? 0.0048 : 0.0040, 6, 12, Math.PI * 0.78),
      lipMat
    );
    mouth.rotation.z = Math.PI + Math.PI * 0.11;
    mouth.rotation.x = 0.26;
    mouth.position.set(0, mouthY, mouthZ);
    headGroup.add(mouth);
  }

  // --- Щетина / Борода (СТРОГО НА ПЕРЕДНІЙ ПІВСФЕРІ +Z, потилиця -Z абсолютно чиста!) ---
  if (isMale && p.facialHair !== 'none') {
    const fhGroup = new THREE.Group();
    headGroup.add(fhGroup);

    const fhType = p.facialHair;
    if (fhType === 'stubble') {
      const stubTex = createStubbleTexture(p.hairColor);
      disposables.push(stubTex);
      const stubMat = new THREE.MeshStandardMaterial({
        map: stubTex,
        transparent: true,
        roughness: 0.9,
        depthWrite: false
      });
      disposables.push(stubMat);

      const jawGeo = new THREE.SphereGeometry(headR * 1.015, 16, 10, Math.PI * 0.16, Math.PI * 0.68, Math.PI * 0.56, Math.PI * 0.36);
      const jAttr = jawGeo.attributes.position;
      for (let i = 0; i < jAttr.count; i++) {
        const [dx, dy, dz] = deformHeadPoint(jAttr.getX(i), jAttr.getY(i), jAttr.getZ(i));
        jAttr.setXYZ(i, dx, dy, dz * 1.008);
      }
      jawGeo.computeVertexNormals();
      fhGroup.add(new THREE.Mesh(jawGeo, stubMat));
    }

    if (fhType === 'mustache' || fhType === 'goatee' || fhType === 'short_beard' || fhType === 'full_beard') {
      const mR = fhType === 'full_beard' ? 0.0085 : 0.0068;
      for (const side of [-1, 1]) {
        const mustArc = makeTaperedTube([
          new THREE.Vector3(0, -headR * 0.29 * craniumScaleY, headR * 0.94),
          new THREE.Vector3(side * headR * 0.14 * craniumScaleX, -headR * 0.31 * craniumScaleY, headR * 0.91),
          new THREE.Vector3(side * headR * 0.28 * craniumScaleX, -headR * 0.36 * craniumScaleY, headR * 0.82)
        ], mR, mR * 0.55, hairMat, 6);
        fhGroup.add(mustArc);
      }
    }

    if (fhType === 'goatee') {
      const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.24, 10, 8), hairMat);
      chinBeard.scale.set(0.95, 1.35, 0.75);
      chinBeard.position.set(0, -headR * (0.68 + cCfg.drop * 0.5) * craniumScaleY, headR * 0.74 + cCfg.fwd);
      fhGroup.add(chinBeard);
    }

    if (fhType === 'short_beard' || fhType === 'full_beard') {
      const isFull = fhType === 'full_beard';
      const beardR = isFull ? 0.028 : 0.018;
      const beardCurve = [
        new THREE.Vector3(-headR * 0.86 * craniumScaleX, -headR * 0.18, headR * 0.18),
        new THREE.Vector3(-headR * 0.68 * craniumScaleX, -headR * 0.52, headR * 0.52),
        new THREE.Vector3(-headR * 0.34 * craniumScaleX, -headR * 0.76 * craniumScaleY, headR * 0.70 + cCfg.fwd),
        new THREE.Vector3(0, -headR * (isFull ? 0.84 : 0.82) * craniumScaleY, headR * (isFull ? 0.78 : 0.74) + cCfg.fwd),
        new THREE.Vector3(headR * 0.34 * craniumScaleX, -headR * 0.76 * craniumScaleY, headR * 0.70 + cCfg.fwd),
        new THREE.Vector3(headR * 0.68 * craniumScaleX, -headR * 0.52, headR * 0.52),
        new THREE.Vector3(headR * 0.86 * craniumScaleX, -headR * 0.18, headR * 0.18)
      ];
      fhGroup.add(makeTaperedTube(beardCurve, beardR * 0.65, beardR * 0.65, hairMat, 14));

      const chinCap = new THREE.Mesh(new THREE.SphereGeometry(isFull ? 0.044 : 0.032, 10, 8), hairMat);
      chinCap.scale.set(1.15, isFull ? 1.25 : 0.95, 0.85);
      chinCap.position.set(0, -headR * (isFull ? 0.82 : 0.76) * craniumScaleY, headR * 0.68 + cCfg.fwd);
      fhGroup.add(chinCap);
    }
  }

  // --- 3-шарова система волосся (`hairBase`, `hairTopVolume`, `hairLower`) ---
  const hasTopHat = ['cap', 'beanie', 'beret'].includes(p.hat);
  const hasAnyHeadwear = p.hat !== 'none';

  if (p.hairStyle !== 'bald') {
    const hairGroup = new THREE.Group();
    const hairBase = new THREE.Group();
    const hairTopVolume = new THREE.Group();
    const hairLower = new THREE.Group();
    hairGroup.add(hairBase, hairTopVolume, hairLower);
    headGroup.add(hairGroup);

    const hScaleX = craniumScaleX * 1.015;
    const hScaleY = craniumScaleY * 0.99;
    const hScaleZ = 0.995;

    // 1. hairBase — тонка щільна основа по лінії росту (високо на лобі над бровами, спускається на скроні й потилицю!)
    const baseTilt = -0.44;
    const baseGeo = new THREE.SphereGeometry(headR * 1.022, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.50);
    if (hasTopHat) {
      // Стискаємо лише саму маківку (враховуючи нахил назад), щоб не пробивала берет/кепку, а лоб і скроні лишались суцільними
      const bPos = baseGeo.attributes.position;
      const cosT = Math.cos(baseTilt);
      const sinT = Math.sin(baseTilt);
      for (let i = 0; i < bPos.count; i++) {
        let bx = bPos.getX(i);
        let by = bPos.getY(i);
        let bz = bPos.getZ(i);
        const wy = by * cosT - bz * sinT;
        const wz = by * sinT + bz * cosT;
        if (wy > headR * 0.54) {
          const kTop = (wy - headR * 0.54) / (headR * 0.48);
          const wyNew = headR * 0.54 + (wy - headR * 0.54) * 0.25;
          const shrink = 1 - kTop * 0.06;
          bx *= shrink;
          const wzNew = wz * shrink;
          by = wyNew * cosT + wzNew * sinT;
          bz = -wyNew * sinT + wzNew * cosT;
        }
        bPos.setXYZ(i, bx, by, bz);
      }
      baseGeo.computeVertexNormals();
    }
    const baseCap = new THREE.Mesh(baseGeo, hairMat);
    baseCap.scale.set(hScaleX, hScaleY, hScaleZ);
    baseCap.rotation.x = baseTilt;
    baseCap.position.set(0, 0.002, -0.004);
    baseCap.castShadow = true;
    hairBase.add(baseCap);

    // Скронево-лобна кромка (перекриває будь-яку щілину біля берета з боків і спереду, високо над бровами)
    for (const side of [-1, 1]) {
      hairBase.add(makeTaperedTube([
        new THREE.Vector3(0, headR * 0.66 * hScaleY, headR * 0.72),
        new THREE.Vector3(side * headR * 0.68 * hScaleX, headR * 0.48 * hScaleY, headR * 0.54),
        new THREE.Vector3(side * headR * 0.94 * hScaleX, headR * 0.16, headR * 0.15)
      ], 0.013, 0.011, hairMat, 7));
    }

    // Додатковий пишний об'єм верхівки (ховається лише під головними уборами)
    const crownPuff = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.045, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.46),
      hairMat
    );
    crownPuff.scale.set(hScaleX, hScaleY * 1.03, hScaleZ);
    crownPuff.rotation.x = -0.16;
    crownPuff.position.set(0, 0.005, -0.004);
    hairTopVolume.add(crownPuff);

    // 3. hairLower — потилиця та скроні нижче лінії канта
    const lowerBackCap = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.035, 14, 8, Math.PI * 0.68, Math.PI * 1.64, Math.PI * 0.34, Math.PI * 0.46),
      hairMat
    );
    lowerBackCap.scale.set(hScaleX, hScaleY, hScaleZ);
    lowerBackCap.position.set(0, 0.0, -0.006);
    hairLower.add(lowerBackCap);

    for (const side of [-1, 1]) {
      const temple = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.032, 4, 6), hairMat);
      temple.position.set(side * headR * 0.92 * craniumScaleX, headR * 0.15, headR * 0.14);
      hairLower.add(temple);
    }

    const hs = p.hairStyle;
    if (hs === 'buzz') {
      crownPuff.visible = false;
    } else if (hs === 'short_fade' || hs === 'pixie') {
      const frontFringe = makeTaperedTube([
        new THREE.Vector3(-headR * 0.58 * craniumScaleX, headR * 0.62, headR * 0.64),
        new THREE.Vector3(0, headR * 0.70, headR * 0.79),
        new THREE.Vector3(headR * 0.62 * craniumScaleX, headR * 0.58, headR * 0.62)
      ], 0.019, 0.017, hairMat, 8);
      hairLower.add(frontFringe);

      if (hs === 'pixie') {
        for (const side of [-1, 1]) {
          hairLower.add(makeTaperedTube([
            new THREE.Vector3(side * headR * 0.68 * craniumScaleX, headR * 0.55, headR * 0.48),
            new THREE.Vector3(side * headR * 0.94 * craniumScaleX, headR * 0.12, headR * 0.34),
            new THREE.Vector3(side * headR * 0.88 * craniumScaleX, -headR * 0.25, headR * 0.20)
          ], 0.018, 0.010, hairMat, 6));
        }
      }
    } else if (hs === 'side_part') {
      hairLower.add(makeTaperedTube([
        new THREE.Vector3(-headR * 0.22, headR * 0.78, headR * 0.48),
        new THREE.Vector3(headR * 0.36 * craniumScaleX, headR * 0.70, headR * 0.72),
        new THREE.Vector3(headR * 0.78 * craniumScaleX, headR * 0.42, headR * 0.46)
      ], 0.024, 0.014, hairMat, 8));
      hairLower.add(makeTaperedTube([
        new THREE.Vector3(-headR * 0.28, headR * 0.76, headR * 0.46),
        new THREE.Vector3(-headR * 0.64 * craniumScaleX, headR * 0.60, headR * 0.58),
        new THREE.Vector3(-headR * 0.88 * craniumScaleX, headR * 0.28, headR * 0.38)
      ], 0.020, 0.012, hairMat, 7));
    } else if (hs === 'quiff') {
      const quiffWave = makeTaperedTube([
        new THREE.Vector3(0, headR * 0.82, headR * 0.78),
        new THREE.Vector3(0, headR * 1.08, headR * 0.32),
        new THREE.Vector3(0, headR * 0.94, -headR * 0.38)
      ], 0.036, 0.028, hairMat, 8);
      quiffWave.scale.set(1.32, 0.85, 1.0);
      hairTopVolume.add(quiffWave);
    } else if (hs === 'textured_crop') {
      for (let i = -2; i <= 2; i++) {
        const lock = makeTaperedTube([
          new THREE.Vector3(i * 0.022, headR * 0.76, headR * 0.46),
          new THREE.Vector3(i * 0.026, headR * 0.64, headR * 0.78)
        ], 0.018, 0.012, hairMat, 5);
        hairLower.add(lock);
      }
    } else if (hs === 'curly_short') {
      const topCurls = [
        [0, 0.112, 0.055, 0.034], [-0.045, 0.100, 0.050, 0.032], [0.045, 0.100, 0.050, 0.032],
        [-0.082, 0.068, 0.022, 0.030], [0.082, 0.068, 0.022, 0.030],
        [0, 0.112, -0.048, 0.036], [-0.058, 0.092, -0.058, 0.033], [0.058, 0.092, -0.058, 0.033]
      ];
      for (const [cx, cy, cz, cr] of topCurls) {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(cr, 8, 6), hairMat);
        curl.position.set(cx, cy, cz);
        hairTopVolume.add(curl);
      }
      for (const [cx, cy, cz, cr] of [
        [-0.085, 0.022, 0.055, 0.022], [0.085, 0.022, 0.055, 0.022],
        [-0.052, -0.012, -0.095, 0.028], [0.052, -0.012, -0.095, 0.028]
      ]) {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(cr, 7, 6), hairMat);
        curl.position.set(cx, cy, cz);
        hairLower.add(curl);
      }
    } else if (hs === 'slick_back') {
      hairTopVolume.add(makeTaperedTube([
        new THREE.Vector3(0, headR * 0.80, headR * 0.70),
        new THREE.Vector3(0, headR * 1.03, 0),
        new THREE.Vector3(0, headR * 0.72, -headR * 0.86)
      ], 0.042, 0.034, hairMat, 8));
    } else if (hs === 'bob' || hs === 'curly_bob') {
      const isCurlyBob = hs === 'curly_bob';
      for (const side of [-1, 1]) {
        hairLower.add(makeTaperedTube([
          new THREE.Vector3(side * headR * 0.45 * craniumScaleX, headR * 0.56, headR * 0.52),
          new THREE.Vector3(side * headR * 0.96 * craniumScaleX, 0.0, headR * 0.30),
          new THREE.Vector3(side * headR * 0.88 * craniumScaleX, -headR * 0.76, headR * 0.14),
          new THREE.Vector3(side * headR * 0.70 * craniumScaleX, -headR * 0.96, 0.02)
        ], 0.026, isCurlyBob ? 0.028 : 0.020, hairMat, 10));

        hairLower.add(makeTaperedTube([
          new THREE.Vector3(side * headR * 0.55 * craniumScaleX, headR * 0.46, -headR * 0.15),
          new THREE.Vector3(side * headR * 0.94 * craniumScaleX, -0.02, -headR * 0.32),
          new THREE.Vector3(side * headR * 0.80 * craniumScaleX, -headR * 0.88, -headR * 0.44)
        ], 0.030, 0.024, hairMat, 8));
      }
      for (let i = -2; i <= 2; i++) {
        hairLower.add(makeTaperedTube([
          new THREE.Vector3(i * 0.032, headR * 0.42, -headR * 0.90),
          new THREE.Vector3(i * 0.036, -0.02, -headR * 1.02),
          new THREE.Vector3(i * 0.032, -headR * 0.86, -headR * 0.82)
        ], 0.028, 0.022, hairMat, 8));
      }
      if (isCurlyBob) {
        for (const side of [-1, 1]) {
          for (let c = 0; c < 3; c++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 6), hairMat);
            puff.position.set(side * (headR * 0.94 * craniumScaleX - c * 0.008), -0.03 - c * 0.042, 0.01 - c * 0.015);
            hairLower.add(puff);
          }
        }
      }
    } else if (hs === 'long_straight' || hs === 'long_wavy') {
      const waveAmp = hs === 'long_wavy' ? 0.014 : 0.004;
      for (const side of [-1, 1]) {
        hairLower.add(makeTaperedTube([
          new THREE.Vector3(side * headR * 0.48 * craniumScaleX, headR * 0.56, headR * 0.48),
          new THREE.Vector3(side * headR * 0.96 * craniumScaleX, -0.02, headR * 0.16),
          new THREE.Vector3(side * (headR * 0.98 * craniumScaleX + waveAmp), -0.14, 0.0),
          new THREE.Vector3(side * headR * 0.94 * craniumScaleX, -0.26, -0.04)
        ], 0.024, 0.016, hairMat, 10));
      }
      for (let i = -2; i <= 2; i++) {
        hairLower.add(makeTaperedTube([
          new THREE.Vector3(i * 0.036, headR * 0.42, -headR * 0.90),
          new THREE.Vector3(i * 0.042, -0.04, -headR * 1.06),
          new THREE.Vector3(i * 0.044 + (i % 2 ? waveAmp : -waveAmp), -0.18, -0.132),
          new THREE.Vector3(i * 0.042, -0.31, -0.124)
        ], 0.030, 0.018, hairMat, 10));
      }
    } else if (hs === 'ponytail' || hs === 'low_ponytail') {
      const isHigh = hs === 'ponytail' && !hasTopHat;
      const ty = isHigh ? 0.035 : -0.055;
      const tz = isHigh ? -headR * 1.02 : -headR * 0.98;
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 6, 12), accMat);
      tie.rotation.x = Math.PI / 2 - 0.5;
      tie.position.set(0, ty, tz);
      hairLower.add(tie);

      hairLower.add(makeTaperedTube([
        new THREE.Vector3(0, ty, tz),
        new THREE.Vector3(0, ty - 0.03, tz - 0.036),
        new THREE.Vector3(0, ty - 0.14, tz - 0.046),
        new THREE.Vector3(0, ty - 0.25, tz - 0.032)
      ], 0.030, 0.012, hairMat, 10));
    } else if (hs === 'bun') {
      const bunY = hasTopHat ? -0.045 : 0.105;
      const bunZ = -headR * 0.96;
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0075, 6, 14), accMat);
      tie.rotation.x = Math.PI / 2 - 0.75;
      tie.position.set(0, bunY - 0.010, bunZ + 0.012);
      hairLower.add(tie);

      const bunMain = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 9), hairMat);
      bunMain.scale.set(1.06, 0.92, 0.96);
      bunMain.position.set(0, bunY, bunZ);
      bunMain.castShadow = true;
      hairLower.add(bunMain);
    } else if (hs === 'braids') {
      for (const side of [-1, 1]) {
        for (let b = 0; b < 6; b++) {
          const bead = new THREE.Mesh(new THREE.SphereGeometry(0.022 - b * 0.002, 8, 6), hairMat);
          bead.position.set(side * (headR * 0.92 * craniumScaleX + b * 0.003), -0.02 - b * 0.036, -0.01 + b * 0.008);
          hairLower.add(bead);
        }
        const tipTie = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.005, 5, 10), accMat);
        tipTie.rotation.x = Math.PI / 2;
        tipTie.position.set(side * (headR * 0.92 * craniumScaleX + 0.018), -0.215, 0.032);
        hairLower.add(tipTie);
      }
    } else if (hs === 'single_braid') {
      for (let b = 0; b < 7; b++) {
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028 - b * 0.0022, 8, 6), hairMat);
        bead.position.set(0, -0.02 - b * 0.038, -headR * 0.98 - b * 0.004);
        hairLower.add(bead);
      }
      const tipTie = new THREE.Mesh(new THREE.TorusGeometry(0.015, 0.005, 5, 10), accMat);
      tipTie.rotation.x = Math.PI / 2;
      tipTie.position.set(0, -0.265, -headR * 0.98 - 0.028);
      hairLower.add(tipTie);
    }

    // Під кепкою/біні/беретом ховаємо ТІЛЬКИ високий верхній об'єм (hairTopVolume); hairBase лишається суцільним!
    if (hasTopHat) {
      hairTopVolume.visible = false;
      hairLower.position.y = -0.010;
    } else if (hasAnyHeadwear) {
      hairTopVolume.scale.setScalar(0.985);
    }
  }

  // --- Слот 1: Окуляри (дужки точно підлаштовуються під позицію вух earBaseX!) ---
  if (p.glasses !== 'none') {
    const isSun = p.glasses === 'sunglasses';
    const isRound = p.glasses === 'round';
    const isRect = p.glasses === 'rect';
    const glassZ = eyeZ + headR * 0.14;

    for (const side of [-1, 1]) {
      const gx = side * eyeX;
      if (isRect || isSun) {
        const rw = headR * 0.36;
        const rh = headR * (isSun ? 0.27 : 0.24);
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.005, 0.005), frameMat);
        topBar.position.set(gx, eyeY + rh * 0.5, glassZ);
        topBar.rotation.y = side * 0.10;
        const botBar = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.0045, 0.005), frameMat);
        botBar.position.set(gx, eyeY - rh * 0.5, glassZ);
        botBar.rotation.y = side * 0.10;
        const inBar = new THREE.Mesh(new THREE.BoxGeometry(0.0045, rh, 0.005), frameMat);
        inBar.position.set(gx - side * rw * 0.5, eyeY, glassZ + 0.002);
        const outBar = new THREE.Mesh(new THREE.BoxGeometry(0.0045, rh, 0.005), frameMat);
        outBar.position.set(gx + side * rw * 0.5, eyeY, glassZ - 0.002);
        const lens = new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), isSun ? sunLensMat : clearLensMat);
        lens.position.set(gx, eyeY, glassZ - 0.001);
        lens.rotation.y = side * 0.10;
        headGroup.add(topBar, botBar, inBar, outBar, lens);
      } else {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(headR * (isRound ? 0.20 : 0.21), 0.0042, 6, 16), frameMat);
        rim.scale.set(isRound ? 1.0 : 1.12, isRound ? 1.0 : 0.92, 1.0);
        rim.position.set(gx, eyeY, glassZ);
        rim.rotation.y = side * 0.10;
        const lens = new THREE.Mesh(new THREE.CircleGeometry(headR * 0.19, 12), clearLensMat);
        lens.position.set(gx, eyeY, glassZ - 0.001);
        lens.rotation.y = side * 0.10;
        headGroup.add(rim, lens);
      }

      const temple = makeTaperedTube([
        new THREE.Vector3(gx + side * headR * 0.20, eyeY + 0.004, glassZ - 0.002),
        new THREE.Vector3(side * earBaseX, eyeY + 0.005, headR * 0.30),
        new THREE.Vector3(side * earBaseX, earY + 0.004, earZ)
      ], 0.0032, 0.0032, frameMat, 6);
      headGroup.add(temple);
    }

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(headR * 0.28, 0.0048, 0.0048), frameMat);
    bridge.position.set(0, eyeY + 0.003, glassZ);
    headGroup.add(bridge);
  }

  // --- Слот 2: Головний убір (щільна посадка без лисини + фата) ---
  if (p.hat === 'cap') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.10, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
      accMat
    );
    dome.scale.set(craniumScaleX * 1.03, craniumScaleY * 1.02, 1.03);
    dome.position.set(0, 0.012, -0.005);
    headGroup.add(dome);
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(headR * 0.92, headR * 0.95, 0.012, 12, 1, false, -Math.PI * 0.35, Math.PI * 0.70),
      accMat
    );
    visor.scale.set(1.0, 1.0, 1.25);
    visor.position.set(0, 0.020, headR * 0.55);
    visor.rotation.x = 0.16;
    headGroup.add(visor);
  } else if (p.hat === 'beanie') {
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(headR * 1.10, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.58),
      accMat
    );
    beanie.scale.set(craniumScaleX * 1.03, craniumScaleY * 1.04, 1.03);
    beanie.position.set(0, 0.016, -0.008);
    beanie.rotation.x = -0.18;
    headGroup.add(beanie);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.06, 0.018, 6, 18), accMat);
    cuff.rotation.x = Math.PI / 2 - 0.18;
    cuff.scale.set(craniumScaleX * 1.02, 1.0, 1.0);
    cuff.position.set(0, 0.018, -0.006);
    headGroup.add(cuff);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 7), accMat);
    pom.position.set(0, headR * 1.22, -0.026);
    headGroup.add(pom);
  } else if (p.hat === 'beret' && isFemale) {
    // Щільна посадка берета з обідком, що перекриває hairBase без голої смуги шкіри
    const beretGroup = new THREE.Group();
    beretGroup.position.set(-0.010, headR * 0.64, -0.008);
    beretGroup.rotation.z = 0.18;
    beretGroup.rotation.x = -0.12;
    headGroup.add(beretGroup);

    const beretBand = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.03, 0.015, 7, 20), accMat);
    beretBand.rotation.x = Math.PI / 2;
    beretBand.scale.set(craniumScaleX * 1.02, 1.0, 1.0);
    beretBand.position.set(0.008, -headR * 0.14, 0.002);
    beretGroup.add(beretBand);

    const beretCrown = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.15, 16, 10), accMat);
    beretCrown.scale.set(craniumScaleX * 1.12, 0.45, 1.10);
    beretCrown.position.set(-0.008, headR * 0.08, -0.004);
    beretGroup.add(beretCrown);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.022, 5), accMat);
    stem.position.set(-0.010, headR * 0.46, -0.006);
    beretGroup.add(stem);
  } else if ((p.hat === 'headband' || p.hat === 'bow_band') && isFemale) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.09, 0.010, 6, 18, Math.PI), accMat);
    band.rotation.x = -0.26;
    band.scale.set(craniumScaleX * 1.01, 1.0, 1.0);
    band.position.set(0, 0.018, 0.010);
    headGroup.add(band);

    if (p.hat === 'bow_band') {
      for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.034, 4), accMat);
        wing.rotation.z = side * (Math.PI / 2);
        wing.position.set(0.045 + side * 0.016, headR * 0.96, headR * 0.48);
        headGroup.add(wing);
      }
    }
  } else if (p.hat === 'veil' && isFemale) {
    const veilMat = new THREE.MeshStandardMaterial({
      color: '#fbf9f4',
      roughness: 0.72,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    disposables.push(veilMat);

    // Делікатний гребінець із перлинами
    const comb = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.005, 5, 12, Math.PI), goldMat);
    comb.rotation.x = -Math.PI * 0.35;
    comb.position.set(0, headR * 0.74, -headR * 0.64);
    headGroup.add(comb);

    // Напівпрозора фата позаду голови та плечей
    const veilGeo = new THREE.CylinderGeometry(0.068, 0.21, 0.56, 16, 1, true, Math.PI * 0.56, Math.PI * 0.88);
    const veilMesh = new THREE.Mesh(veilGeo, veilMat);
    veilMesh.position.set(0, -0.17, -0.095);
    veilMesh.rotation.x = 0.14;
    headGroup.add(veilMesh);
  }

  // --- Слот 3: Додаткові аксесуари (узгоджені з torsoFrontZ та earBaseX!) ---
  let backpackGroup = null;
  const ex = p.extraAccessory;
  if (ex === 'headphones_ear') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.15 * Math.max(1.0, craniumScaleX), 0.010, 7, 18, Math.PI), frameMat);
    band.position.set(0, 0.005, -0.005);
    headGroup.add(band);
    for (const side of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.024, 12), frameMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * (earBaseX + 0.015), earY, earZ);
      headGroup.add(cup);
      const pad = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.0085, 6, 12), accMat);
      pad.rotation.y = Math.PI / 2;
      pad.position.set(side * (earBaseX + 0.008), earY, earZ);
      headGroup.add(pad);
    }
  } else if (ex === 'headphones_neck') {
    const neckBand = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.009, 6, 14, Math.PI * 1.35), frameMat);
    neckBand.rotation.x = Math.PI / 2 + 0.15;
    neckBand.rotation.z = -Math.PI * 0.175;
    neckBand.position.set(0, 0.49, 0.004);
    torsoGroup.add(neckBand);
    for (const side of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.020, 10), accMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * 0.066, 0.46, 0.056);
      torsoGroup.add(cup);
    }
  } else if (ex === 'scarf') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.022, 7, 14), accMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.492, 0.006);
    torsoGroup.add(ring);
    torsoGroup.add(makeTaperedTube([
      new THREE.Vector3(0.024, 0.47, torsoFrontZ(0.47) + 0.012),
      new THREE.Vector3(0.032, 0.39, torsoFrontZ(0.39) + 0.014),
      new THREE.Vector3(0.034, 0.31, torsoFrontZ(0.31) + 0.012)
    ], 0.016, 0.014, accMat, 6));
  } else if (ex === 'watch') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(armR * 0.78, 0.0055, 5, 12), frameMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, -0.18, 0);
    leftArm.elbowPivot.add(band);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 10), goldMat);
    dial.position.set(-armR * 0.80, -0.18, 0.004);
    dial.rotation.z = Math.PI / 2;
    leftArm.elbowPivot.add(dial);
  } else if (ex === 'bracelet') {
    const brace = new THREE.Mesh(new THREE.TorusGeometry(armR * 0.78, 0.0055, 5, 12), accMat);
    brace.rotation.x = Math.PI / 2;
    brace.position.set(0, -0.18, 0);
    rightArm.elbowPivot.add(brace);
  } else if (ex === 'badge') {
    const bz = torsoFrontZ(0.36) * 0.90 + 0.008;
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.028, 0.006), innerShirtMat);
    card.position.set(-0.060, 0.36, bz);
    card.rotation.y = -0.24;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.008, 0.007), accMat);
    stripe.position.set(-0.060, 0.37, bz + 0.001);
    stripe.rotation.y = -0.24;
    torsoGroup.add(card, stripe);
  } else if (ex === 'backpack') {
    backpackGroup = new THREE.Group();
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.10), accMat);
    pack.position.set(0, 0.26, -0.145);
    pack.castShadow = true;
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.13, 0.03), topAccentMat);
    pocket.position.set(0, 0.19, -0.20);
    backpackGroup.add(pack, pocket);
    torsoGroup.add(backpackGroup);
  } else if (ex === 'tie_pin' && (p.outfitStyle === 'shirt_tie' || p.outfitStyle === 'business_suit' || p.outfitStyle === 'waistcoat_suit')) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.005, 0.006), goldMat);
    pin.position.set(0, 0.35, torsoFrontZ(0.35) + 0.015);
    torsoGroup.add(pin);
  } else if (ex === 'sport_band' && isMale) {
    const sBand = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.07, 0.011, 6, 18), accMat);
    sBand.rotation.x = Math.PI / 2 - 0.15;
    sBand.scale.set(craniumScaleX, 1.0, 1.0);
    sBand.position.set(0, 0.042, 0.0);
    headGroup.add(sBand);
  } else if ((ex === 'stud_earrings' || ex === 'hoop_earrings') && isFemale) {
    for (const side of [-1, 1]) {
      if (ex === 'stud_earrings') {
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 6, 5), goldMat);
        stud.position.set(side * (earBaseX + 0.005), earY - headR * 0.12, earZ + 0.002);
        headGroup.add(stud);
      } else {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0028, 5, 12), goldMat);
        hoop.rotation.y = Math.PI / 2;
        hoop.position.set(side * (earBaseX + 0.005), earY - headR * 0.18, earZ + 0.002);
        headGroup.add(hoop);
      }
    }
  } else if (ex === 'necklace' && isFemale) {
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0035, 5, 14), goldMat);
    chain.rotation.x = Math.PI / 2 + 0.32;
    chain.position.set(0, 0.455, 0.022);
    const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.011, 0), accMat);
    pendant.position.set(0, 0.428, torsoFrontZ(0.428) + 0.010);
    torsoGroup.add(chain, pendant);
  } else if (ex === 'hair_clip' && isFemale) {
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.034), goldMat);
    clip.position.set(headR * 0.88 * craniumScaleX, headR * 0.48, headR * 0.36);
    clip.rotation.z = -0.35;
    headGroup.add(clip);
  }

  // --- М'яке світлове кільце активного мікрофона ---
  const speakingRingMat = new THREE.MeshBasicMaterial({
    color: 0x34f5c5,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const speakingRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.205, 22), speakingRingMat);
  speakingRing.rotation.x = -Math.PI / 2;
  speakingRing.position.set(0, 0.015, 0);
  speakingRing.visible = false;
  root.add(speakingRing);
  disposables.push(speakingRingMat);

  // --- Якір для кришталево чіткого HTML-підпису ПІБ над головою ---
  const nameplateAnchor = new THREE.Object3D();
  nameplateAnchor.position.set(0, 0.90, 0);
  hipPivot.add(nameplateAnchor);

  let isSeated = false;
  let isWalking = false;
  let handRaised = false;
  let speaking = false;
  let nameplateBaseVisible = true;
  let seatedArmIK = { armX: -0.28, elbowX: -1.68 };

  let pulsePhase = 0;
  let walkPhase = 0;
  let breathPhase = Math.random() * Math.PI * 2;
  let blinkTimer = 2.0 + Math.random() * 4.0;
  let blinkDur = 0;

  let activeReaction = '';
  let reactionTimer = null;
  let nodPhase = 0;
  let targetHeadYaw = 0;
  let targetHeadPitch = 0;
  let targetTorsoYaw = 0;

  function setLookAngles(yaw = 0, pitch = 0) {
    targetHeadYaw = THREE.MathUtils.clamp(yaw, -1.10, 1.10);
    targetTorsoYaw = THREE.MathUtils.clamp(yaw * 0.25, -0.26, 0.26);
    targetHeadPitch = THREE.MathUtils.clamp(pitch, -0.45, 0.45);
  }

  function triggerReaction(emoji) {
    activeReaction = emoji || '';
    nodPhase = Math.PI * 2;
    clearTimeout(reactionTimer);
    reactionTimer = setTimeout(() => {
      activeReaction = '';
    }, 2500);
  }

  function setSeated(seated, seatObject = null) {
    isSeated = Boolean(seated);

    if (backpackGroup) {
      backpackGroup.visible = !isSeated;
    }

    if (isSeated && seatObject) {
      isWalking = false;
      root.position.set(seatObject.position.x, 0, seatObject.position.z);
      const dx = seatObject.lookAt.x - seatObject.position.x;
      const dz = seatObject.lookAt.z - seatObject.position.z;
      root.rotation.y = Math.atan2(dx, dz);

      const seatY = seatObject.position.y || 0.44;
      const deskTopY = seatObject.deskTopY || (seatObject.role === 'teacher' ? 0.76 : 0.74);

      const hipWorldY = seatY + 0.048;
      hipPivot.position.y = hipWorldY / scaleByAge;
      hipPivot.position.z = 0.015;

      // Трохи нахилений вперед корпус (робоча поза за партою)
      const torsoPitch = 0.09;
      torsoGroup.rotation.x = torsoPitch;

      const shoulderWorldY = hipWorldY + 0.422 * Math.cos(torsoPitch) * scaleByAge;
      const shoulderWorldZ = 0.015 * scaleByAge + 0.422 * Math.sin(torsoPitch) * scaleByAge;
      seatedArmIK = solveSeatedArmIK(shoulderWorldY, shoulderWorldZ, deskTopY, scaleByAge, torsoPitch);

      // Одразу фіксуємо руки поверх стільниці без затримки на перехідному кадрі
      leftArm.armPivot.rotation.set(seatedArmIK.armX, 0.20, 0.08);
      leftArm.elbowPivot.rotation.x = seatedArmIK.elbowX;
      if (!handRaised) {
        rightArm.armPivot.rotation.set(seatedArmIK.armX, -0.20, -0.08);
        rightArm.elbowPivot.rotation.x = seatedArmIK.elbowX;
      }

      // Ноги під партою
      leftLeg.thighPivot.rotation.x = -1.42;
      rightLeg.thighPivot.rotation.x = -1.42;
      leftLeg.kneePivot.rotation.x = 1.42;
      rightLeg.kneePivot.rotation.x = 1.42;

      if (skirtStandGroup) skirtStandGroup.visible = false;
      if (skirtSeatGroup) skirtSeatGroup.visible = true;
    } else {
      hipPivot.position.y = 0.79;
      hipPivot.position.z = 0;
      torsoGroup.rotation.x = 0;
      leftLeg.thighPivot.rotation.x = 0;
      rightLeg.thighPivot.rotation.x = 0;
      leftLeg.kneePivot.rotation.x = 0;
      rightLeg.kneePivot.rotation.x = 0;

      if (skirtStandGroup) skirtStandGroup.visible = true;
      if (skirtSeatGroup) skirtSeatGroup.visible = false;
    }
  }

  function setPosition(x, y, z, yaw = null) {
    root.position.set(x, y, z);
    if (yaw !== null && yaw !== undefined) {
      root.rotation.y = yaw;
    }
  }

  function setWalking(walking) {
    isWalking = Boolean(walking) && !isSeated;
  }

  function setHandRaised(raised) {
    handRaised = Boolean(raised);
  }

  function setSpeaking(active) {
    speaking = Boolean(active);
    speakingRing.visible = speaking;
  }

  function setVisible(visible) {
    root.visible = Boolean(visible);
  }

  function setNameplateVisible(visible) {
    nameplateBaseVisible = Boolean(visible);
  }

  function update(dt) {
    const t = 1 - Math.exp(-10 * dt);

    breathPhase += dt * 2.1;
    torsoGroup.position.y = Math.sin(breathPhase) * 0.0035;

    blinkTimer -= dt;
    if (blinkTimer <= 0) {
      blinkDur = 0.14;
      blinkTimer = 3.0 + Math.random() * 3.0;
    }
    let eyeScaleY = 1.0;
    if (blinkDur > 0) {
      blinkDur = Math.max(0, blinkDur - dt);
      const bPhase = 1 - blinkDur / 0.14;
      eyeScaleY = 1 - Math.sin(bPhase * Math.PI) * 0.88;
    }
    for (const eg of eyeGroups) {
      eg.scale.y = eyeScaleY;
    }

    if (isWalking && !isSeated) {
      walkPhase += dt * 8.5;
      const swing = Math.sin(walkPhase) * 0.44;
      leftLeg.thighPivot.rotation.x = swing;
      rightLeg.thighPivot.rotation.x = -swing;
      leftLeg.kneePivot.rotation.x = Math.max(0, -swing * 0.52);
      rightLeg.kneePivot.rotation.x = Math.max(0, swing * 0.52);

      leftArm.armPivot.rotation.x = -swing * 0.58;
      leftArm.armPivot.rotation.z = 0.06;
      leftArm.armPivot.rotation.y = 0;
      leftArm.elbowPivot.rotation.x = -0.22;
    } else if (!isSeated) {
      leftLeg.thighPivot.rotation.x = THREE.MathUtils.lerp(leftLeg.thighPivot.rotation.x, 0, t);
      rightLeg.thighPivot.rotation.x = THREE.MathUtils.lerp(rightLeg.thighPivot.rotation.x, 0, t);
      leftLeg.kneePivot.rotation.x = THREE.MathUtils.lerp(leftLeg.kneePivot.rotation.x, 0, t);
      rightLeg.kneePivot.rotation.x = THREE.MathUtils.lerp(rightLeg.kneePivot.rotation.x, 0, t);

      leftArm.armPivot.rotation.x = THREE.MathUtils.lerp(leftArm.armPivot.rotation.x, 0, t);
      leftArm.armPivot.rotation.z = THREE.MathUtils.lerp(leftArm.armPivot.rotation.z, 0.08, t);
      leftArm.armPivot.rotation.y = THREE.MathUtils.lerp(leftArm.armPivot.rotation.y, 0, t);
      leftArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(leftArm.elbowPivot.rotation.x, -0.14, t);
    } else {
      // Ліва рука завжди акуратно лежить НА стільниці парти (за точною ІК)
      leftArm.armPivot.rotation.x = THREE.MathUtils.lerp(leftArm.armPivot.rotation.x, seatedArmIK.armX, t);
      leftArm.armPivot.rotation.z = THREE.MathUtils.lerp(leftArm.armPivot.rotation.z, 0.08, t);
      leftArm.armPivot.rotation.y = THREE.MathUtils.lerp(leftArm.armPivot.rotation.y, 0.20, t);
      leftArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(leftArm.elbowPivot.rotation.x, seatedArmIK.elbowX, t);
    }

    const walkRightX = isWalking && !isSeated ? Math.sin(walkPhase) * 0.58 : 0;
    const targetRArmX = handRaised ? -2.28 : (isSeated ? seatedArmIK.armX : walkRightX);
    const targetRArmZ = handRaised ? -0.22 : (isSeated ? -0.08 : -0.08);
    const targetRArmY = handRaised ? 0.08 : (isSeated ? -0.20 : 0);
    const targetRElbowX = handRaised ? -0.46 : (isSeated ? seatedArmIK.elbowX : (isWalking ? -0.22 : -0.14));

    rightArm.armPivot.rotation.x = THREE.MathUtils.lerp(rightArm.armPivot.rotation.x, targetRArmX, t);
    rightArm.armPivot.rotation.z = THREE.MathUtils.lerp(rightArm.armPivot.rotation.z, targetRArmZ, t);
    rightArm.armPivot.rotation.y = THREE.MathUtils.lerp(rightArm.armPivot.rotation.y, targetRArmY, t);
    rightArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(rightArm.elbowPivot.rotation.x, targetRElbowX, t);

    let speakBobX = 0;
    let speakBobZ = 0;
    if (speaking) {
      pulsePhase += dt * 4.5;
      const s = 1 + Math.sin(pulsePhase) * 0.09;
      speakingRing.scale.set(s, s, 1);
      speakBobX = Math.sin(pulsePhase * 0.7) * 0.04;
      speakBobZ = Math.cos(pulsePhase * 0.5) * 0.035;
    }

    if (nodPhase > 0) {
      nodPhase = Math.max(0, nodPhase - dt * 10);
      headGroup.rotation.x = targetHeadPitch + Math.sin(nodPhase) * 0.16;
    } else {
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetHeadPitch + speakBobX, t);
    }
    headGroup.rotation.z = THREE.MathUtils.lerp(headGroup.rotation.z, speakBobZ, t);
    headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, targetHeadYaw, t);
    torsoGroup.rotation.y = THREE.MathUtils.lerp(torsoGroup.rotation.y, targetTorsoYaw, t);
  }

  function dispose() {
    clearTimeout(reactionTimer);
    root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
    disposables.forEach((m) => m.dispose());
    if (root.parent) root.parent.remove(root);
  }

  return {
    group: root,
    hitMeshes,
    profile: p,
    isHandRaised: () => handRaised,
    isSpeaking: () => speaking,
    isNameplateVisible: () => nameplateBaseVisible,
    getNameplateWorldPos: (outVec) => {
      root.updateWorldMatrix(true, false);
      return nameplateAnchor.getWorldPosition(outVec);
    },
    getLabelState: () => ({
      uid: p.uid,
      displayName: p.displayName,
      role: p.role,
      handRaised,
      speaking,
      reaction: activeReaction
    }),
    setSeated,
    setPosition,
    setWalking,
    setHandRaised,
    setSpeaking,
    triggerReaction,
    setLookAngles,
    setVisible,
    setNameplateVisible,
    update,
    dispose
  };
}

/**
 * Ініціалізує менеджер аватарів у сцені та HTML-шар чітких підписів ПІБ поверх canvas.
 */
export function initAvatars(scene, { onLabelClick, isTeacherViewer } = {}) {
  const activeAvatars = new Map();
  const labelEntries = new Map();
  const projVec = new THREE.Vector3();

  function getLayer() {
    return document.getElementById('avatar-labels-layer');
  }

  function removeLabel(uid) {
    const entry = labelEntries.get(uid);
    if (entry) {
      entry.el.remove();
      labelEntries.delete(uid);
    }
  }

  function ensureLabel(av) {
    const uid = av.profile.uid;
    let entry = labelEntries.get(uid);
    if (entry) return entry;

    const layer = getLayer();
    if (!layer) return null;

    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'avatar-label-pill';
    el.style.display = 'none';
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isTeacherViewer?.() && av.profile.role === 'student') {
        onLabelClick?.(uid);
      }
    });

    const iconSpan = document.createElement('span');
    iconSpan.className = 'avatar-label-icon';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'avatar-label-name';
    el.append(iconSpan, nameSpan);

    layer.appendChild(el);
    entry = {
      el,
      iconSpan,
      nameSpan,
      lastX: -9999,
      lastY: -9999,
      lastDisplay: 'none',
      lastOpacity: '-1',
      lastIcon: '',
      lastName: '',
      lastClass: '',
      lastTitle: ''
    };
    labelEntries.set(uid, entry);
    return entry;
  }

  function spawnAvatar(profile) {
    removeAvatar(profile.uid);
    const avatar = createAvatar(profile);
    scene.add(avatar.group);
    activeAvatars.set(profile.uid, avatar);
    ensureLabel(avatar);
    return avatar;
  }

  function removeAvatar(uid) {
    const existing = activeAvatars.get(uid);
    if (existing) {
      existing.dispose();
      activeAvatars.delete(uid);
    }
    removeLabel(uid);
  }

  function getHitMeshes() {
    const meshes = [];
    for (const av of activeAvatars.values()) {
      meshes.push(...av.hitMeshes);
    }
    return meshes;
  }

  function update(dt, camera = null, opts = {}) {
    const showNameplates = opts.showNameplates !== false;
    const isBoardFocus = Boolean(opts.hideNameplates);
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    const teacherMode = Boolean(isTeacherViewer?.());

    for (const av of activeAvatars.values()) {
      av.update(dt);

      const entry = ensureLabel(av);
      if (!entry) continue;

      const st = av.getLabelState();
      const canShowBase = showNameplates && av.isNameplateVisible() && av.group.visible && Boolean(camera);

      if (!canShowBase) {
        if (entry.lastDisplay !== 'none') {
          entry.el.style.display = 'none';
          entry.lastDisplay = 'none';
        }
        continue;
      }

      const hasActiveSignal = st.handRaised || st.speaking || Boolean(st.reaction);
      let targetOpacity = '1';
      if (isBoardFocus) {
        if (!hasActiveSignal) {
          if (entry.lastDisplay !== 'none') {
            entry.el.style.display = 'none';
            entry.lastDisplay = 'none';
          }
          continue;
        }
        targetOpacity = '0.15';
      }

      av.getNameplateWorldPos(projVec);
      projVec.project(camera);

      const behindOrOut =
        projVec.z > 1 ||
        projVec.z < -1 ||
        projVec.x < -1.08 ||
        projVec.x > 1.08 ||
        projVec.y < -1.12 ||
        projVec.y > 1.15;

      if (behindOrOut) {
        if (entry.lastDisplay !== 'none') {
          entry.el.style.display = 'none';
          entry.lastDisplay = 'none';
        }
        continue;
      }

      const px = (projVec.x * 0.5 + 0.5) * viewW;
      const py = (-projVec.y * 0.5 + 0.5) * viewH;

      let icon = '';
      if (st.speaking) icon += '🎙️';
      if (st.handRaised) icon += '✋';
      if (st.reaction) icon += st.reaction;
      if (st.role === 'teacher' && !icon) icon = '🎓';

      const shortName = formatShortName(st.displayName);
      const clickable = teacherMode && st.role === 'student' && !isBoardFocus;
      let cls = 'avatar-label-pill';
      if (st.role === 'teacher') cls += ' is-teacher';
      if (st.handRaised) cls += ' is-hand';
      if (st.speaking) cls += ' is-speaking';
      if (clickable) cls += ' is-clickable';

      if (entry.lastClass !== cls) {
        entry.el.className = cls;
        entry.lastClass = cls;
      }
      if (entry.lastTitle !== st.displayName) {
        entry.el.title = st.displayName;
        entry.lastTitle = st.displayName;
      }
      if (entry.lastIcon !== icon) {
        entry.iconSpan.textContent = icon;
        entry.iconSpan.style.display = icon ? 'inline' : 'none';
        entry.lastIcon = icon;
      }
      if (entry.lastName !== shortName) {
        entry.nameSpan.textContent = shortName;
        entry.lastName = shortName;
      }
      if (entry.lastOpacity !== targetOpacity) {
        entry.el.style.opacity = targetOpacity;
        entry.lastOpacity = targetOpacity;
      }
      if (entry.lastDisplay !== 'inline-flex') {
        entry.el.style.display = 'inline-flex';
        entry.lastDisplay = 'inline-flex';
      }
      if (Math.abs(px - entry.lastX) > 0.5 || Math.abs(py - entry.lastY) > 0.5) {
        entry.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%)`;
        entry.lastX = px;
        entry.lastY = py;
      }
    }
  }

  return {
    spawnAvatar,
    removeAvatar,
    getAvatar: (uid) => activeAvatars.get(uid) || null,
    getAllAvatars: () => Array.from(activeAvatars.values()),
    getHitMeshes,
    update
  };
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function populateSelect(selectEl, options, selectedValue) {
  if (!selectEl) return;
  selectEl.innerHTML = '';
  for (const opt of options) {
    const o = document.createElement('option');
    o.value = opt.id;
    o.textContent = opt.label;
    if (opt.id === selectedValue) o.selected = true;
    selectEl.appendChild(o);
  }
}

/**
 * Ініціалізує оновлений редактор персонажа з вкладками, суворим розділенням статі та великим планом обличчя.
 */
export function initAvatarEditor({ onEnter, onInspectWithoutAvatar } = {}) {
  const modal = document.getElementById('avatar-modal');
  const closeBtn = document.getElementById('avatar-modal-close');
  const previewCanvas = document.getElementById('avatar-preview-canvas');
  const randomBtn = document.getElementById('avatar-random-btn');
  const previewPoseBtns = document.querySelectorAll('[data-preview-pose]');

  const roleBtns = document.querySelectorAll('[data-role-choice]');
  const teacherEntryBox = document.getElementById('teacher-entry-mode');
  const teacherPosBtns = document.querySelectorAll('[data-teacher-pos]');

  const tabBtns = document.querySelectorAll('[data-editor-tab]');
  const tabPanels = document.querySelectorAll('[data-editor-panel]');

  const nameInput = document.getElementById('avatar-name');
  const nameError = document.getElementById('avatar-name-error');
  const genderBtns = document.querySelectorAll('[data-gender-choice]');
  const ageSelect = document.getElementById('avatar-age');

  const hairSelect = document.getElementById('avatar-hair');
  const facialHairWrap = document.getElementById('avatar-facial-hair-wrap');
  const facialHairSelect = document.getElementById('avatar-facial-hair');
  const faceShapeSelect = document.getElementById('avatar-face-shape');
  const chinShapeSelect = document.getElementById('avatar-chin-shape');
  const eyeShapeSelect = document.getElementById('avatar-eye-shape');
  const eyebrowShapeSelect = document.getElementById('avatar-eyebrow-shape');
  const noseShapeSelect = document.getElementById('avatar-nose-shape');
  const earShapeSelect = document.getElementById('avatar-ear-shape');
  const lipShapeSelect = document.getElementById('avatar-lip-shape');

  const outfitSelect = document.getElementById('avatar-outfit');
  const bottomWrap = document.getElementById('avatar-bottom-wrap');
  const bottomSelect = document.getElementById('avatar-bottom');
  const pantsSwatchRow = document.getElementById('swatch-pants-row');
  const shoeSelect = document.getElementById('avatar-shoes-style');

  const glassesSelect = document.getElementById('avatar-glasses');
  const hatSelect = document.getElementById('avatar-hat');
  const extraAccSelect = document.getElementById('avatar-extra-acc');

  const swatchContainers = {
    skinColor: { el: document.getElementById('swatch-skin'), palette: SKIN_PALETTE },
    hairColor: { el: document.getElementById('swatch-hair'), palette: HAIR_PALETTE },
    eyeColor: { el: document.getElementById('swatch-eyes'), palette: EYE_PALETTE },
    lipColor: { el: document.getElementById('swatch-lips'), palette: LIP_PALETTE.female },
    topColor: { el: document.getElementById('swatch-top'), palette: TOP_PALETTE },
    pantsColor: { el: document.getElementById('swatch-pants'), palette: PANTS_PALETTE },
    shoeColor: { el: document.getElementById('swatch-shoes'), palette: SHOE_PALETTE },
    accessoryColor: { el: document.getElementById('swatch-acc'), palette: ACC_PALETTE }
  };

  const enterBtn = document.getElementById('avatar-enter-btn');
  const inspectBtn = document.getElementById('avatar-inspect-btn');

  let profile = loadSavedProfile() || createDefaultProfile('male');

  let pRenderer = null;
  let pScene = null;
  let pCamera = null;
  let previewAvatar = null;
  let previewChair = null;
  let previewDesk = null;
  let previewRaf = null;

  let currentTab = 'profile';
  let previewPose = 'front'; // 'front' | 'face' | 'back' | 'sit'
  let manualPoseLocked = false;
  let previewYaw = 0.16;
  let previewAutoSpin = true;
  let dragPointerId = null;
  let dragLastX = 0;

  const camPosTarget = new THREE.Vector3(0, 0.96, 2.75);
  const camLookTarget = new THREE.Vector3(0, 0.84, 0);
  const camLookCurrent = new THREE.Vector3(0, 0.84, 0);

  function renderSwatches() {
    for (const [key, cfg] of Object.entries(swatchContainers)) {
      if (!cfg.el) continue;
      cfg.el.innerHTML = '';
      const palette = key === 'lipColor' ? LIP_PALETTE[profile.gender] : cfg.palette;
      const currentVal = (profile[key] || '').toLowerCase();

      for (const hex of palette) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `swatch-btn${currentVal === hex.toLowerCase() ? ' is-selected' : ''}`;
        btn.style.backgroundColor = hex;
        btn.title = hex;
        btn.setAttribute('aria-label', hex);
        btn.addEventListener('click', () => {
          profile[key] = hex;
          renderSwatches();
          rebuildPreviewAvatar();
        });
        cfg.el.appendChild(btn);
      }

      // Для чоловічої статі губи обмежуються природними тонами палітри
      if (key === 'lipColor' && profile.gender === 'male') continue;

      const customLabel = document.createElement('label');
      customLabel.className = 'swatch-btn swatch-custom';
      customLabel.title = 'Інший колір';
      customLabel.textContent = '+';
      const nativePicker = document.createElement('input');
      nativePicker.type = 'color';
      nativePicker.value = profile[key] || palette[0];
      nativePicker.addEventListener('input', () => {
        profile[key] = nativePicker.value;
        renderSwatches();
        rebuildPreviewAvatar();
      });
      customLabel.appendChild(nativePicker);
      cfg.el.appendChild(customLabel);
    }
  }

  function ensurePreviewRenderer() {
    if (pRenderer || !previewCanvas) return;
    pRenderer = new THREE.WebGLRenderer({ canvas: previewCanvas, antialias: true, alpha: true });
    pRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    pRenderer.setSize(240, 280, false);
    pRenderer.outputColorSpace = THREE.SRGBColorSpace;

    pScene = new THREE.Scene();
    pCamera = new THREE.PerspectiveCamera(36, 240 / 280, 0.1, 20);
    pCamera.position.copy(camPosTarget);
    pCamera.lookAt(camLookCurrent);

    pScene.add(new THREE.HemisphereLight(0xffffff, 0xb8c8c0, 1.35));
    const dir = new THREE.DirectionalLight(0xfffaf2, 1.15);
    dir.position.set(1.6, 2.4, 2.4);
    pScene.add(dir);
    const rim = new THREE.DirectionalLight(0xd9f0ff, 0.55);
    rim.position.set(-1.6, 1.8, -1.8);
    pScene.add(rim);

    // Студійні стілець та умовна стільниця парти для перевірки посадки «Сидить»
    previewChair = new THREE.Group();
    const cMat = new THREE.MeshStandardMaterial({ color: 0x5d656d, roughness: 0.5 });
    const cLegMat = new THREE.MeshStandardMaterial({ color: 0x3b4147, roughness: 0.4, metalness: 0.5 });
    const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.022, 0.34), cMat);
    cSeat.position.set(0, 0.44, 0);
    previewChair.add(cSeat);
    const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.022), cMat);
    cBack.position.set(0, 0.67, -0.16);
    previewChair.add(cBack);
    for (const lx of [-0.15, 0.15]) {
      for (const lz of [-0.13, 0.13]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.44, 0.022), cLegMat);
        leg.position.set(lx, 0.22, lz);
        previewChair.add(leg);
      }
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.02), cLegMat);
      post.position.set(lx, 0.60, -0.16);
      previewChair.add(post);
    }
    previewChair.visible = false;
    pScene.add(previewChair);

    previewDesk = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.025, 0.34),
      new THREE.MeshStandardMaterial({ color: 0x9ea3a7, roughness: 0.45 })
    );
    previewDesk.position.set(0, 0.7275, 0.37);
    previewDesk.visible = false;
    pScene.add(previewDesk);
  }

  function applyPreviewPose(snapCamera = false) {
    if (!previewAvatar) return;
    const isSit = previewPose === 'sit';
    if (previewChair) previewChair.visible = isSit;
    if (previewDesk) previewDesk.visible = isSit;

    if (isSit) {
      previewAvatar.setSeated(true, {
        role: 'student',
        deskTopY: 0.74,
        position: { x: 0, y: 0.44, z: 0 },
        lookAt: { x: 0, y: 0.44, z: 1 }
      });
      camPosTarget.set(0, 0.92, 2.38);
      camLookTarget.set(0, 0.70, 0.12);
    } else if (previewPose === 'face') {
      previewAvatar.setSeated(false);
      const scale = profile.ageGroup === 'teen' ? 0.94 : profile.ageGroup === 'adult' ? 1.04 : 1.0;
      const headY = 1.47 * scale;
      camPosTarget.set(0, headY + 0.025, 0.84);
      camLookTarget.set(0, headY + 0.01, 0);
    } else {
      previewAvatar.setSeated(false);
      camPosTarget.set(0, 0.96, 2.75);
      camLookTarget.set(0, 0.84, 0);
    }

    if (snapCamera && pCamera) {
      pCamera.position.copy(camPosTarget);
      camLookCurrent.copy(camLookTarget);
      pCamera.lookAt(camLookCurrent);
    }
    previewAvatar.group.rotation.y = previewYaw;
  }

  function setPreviewPose(mode, { snapCamera = false, userClick = false } = {}) {
    previewPose = mode;
    previewAutoSpin = false;
    if (userClick) {
      manualPoseLocked = mode === 'back' || mode === 'sit';
    }
    if (mode === 'front') previewYaw = 0.14;
    else if (mode === 'face') previewYaw = 0.16;
    else if (mode === 'back') previewYaw = Math.PI - 0.16;
    else if (mode === 'sit') previewYaw = 0.58;
    previewPoseBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.previewPose === mode));
    applyPreviewPose(snapCamera);
  }

  function rebuildPreviewAvatar() {
    ensurePreviewRenderer();
    if (!pScene) return;
    if (previewAvatar) {
      previewAvatar.dispose();
      previewAvatar = null;
    }
    previewAvatar = createAvatar({
      ...profile,
      displayName: profile.displayName || (profile.role === 'teacher' ? 'Вчитель' : 'Учень')
    });
    previewAvatar.setNameplateVisible(false);
    pScene.add(previewAvatar.group);
    applyPreviewPose(false);
  }

  function renderPreviewLoop() {
    if (modal && modal.hidden) {
      previewRaf = null;
      return;
    }
    previewRaf = requestAnimationFrame(renderPreviewLoop);
    if (pCamera) {
      const k = 0.18;
      pCamera.position.lerp(camPosTarget, k);
      camLookCurrent.lerp(camLookTarget, k);
      pCamera.lookAt(camLookCurrent);
    }
    if (previewAvatar) {
      if (previewAutoSpin && dragPointerId === null && previewPose !== 'face') {
        previewYaw += 0.008;
        previewAvatar.group.rotation.y = previewYaw;
      }
      previewAvatar.update(0.016);
    }
    pRenderer?.render(pScene, pCamera);
  }

  if (previewCanvas) {
    previewCanvas.addEventListener('pointerdown', (e) => {
      dragPointerId = e.pointerId;
      dragLastX = e.clientX;
      previewAutoSpin = false;
      previewCanvas.setPointerCapture?.(e.pointerId);
    });
    previewCanvas.addEventListener('pointermove', (e) => {
      if (dragPointerId !== e.pointerId) return;
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      previewYaw += dx * 0.014;
      if (previewAvatar) previewAvatar.group.rotation.y = previewYaw;
    });
    const endDrag = (e) => {
      if (dragPointerId === e.pointerId) dragPointerId = null;
    };
    previewCanvas.addEventListener('pointerup', endDrag);
    previewCanvas.addEventListener('pointercancel', endDrag);
  }

  previewPoseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setPreviewPose(btn.dataset.previewPose, { userClick: true });
    });
  });

  function switchTab(tabId) {
    currentTab = tabId;
    tabBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.editorTab === tabId));
    tabPanels.forEach((pEl) => {
      pEl.hidden = pEl.dataset.editorPanel !== tabId;
    });
    if (tabId === 'face') {
      manualPoseLocked = false;
      setPreviewPose('face');
    } else if (!manualPoseLocked || previewPose === 'face') {
      setPreviewPose('front');
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.editorTab));
  });

  function syncTeacherControls() {
    if (teacherEntryBox) {
      teacherEntryBox.hidden = profile.role !== 'teacher';
    }
    teacherPosBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.teacherPos === (profile.teacherEntryMode || 'sit'));
    });
  }

  function syncBottomVisibility() {
    const hideBottom = isOnePieceOutfit(profile.outfitStyle);
    if (bottomWrap) bottomWrap.hidden = hideBottom;
    if (pantsSwatchRow) pantsSwatchRow.hidden = hideBottom;
  }

  function syncGenderCatalogs() {
    profile = normalizeProfile(profile);
    const g = profile.gender;
    const isFemale = g === 'female';

    genderBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.genderChoice === g));

    populateSelect(hairSelect, HAIR_CATALOG[g], profile.hairStyle);
    populateSelect(facialHairSelect, FACIAL_HAIR_CATALOG, profile.facialHair);
    if (facialHairWrap) facialHairWrap.hidden = isFemale;

    populateSelect(faceShapeSelect, FACE_SHAPE_CATALOG, profile.faceShape);
    populateSelect(chinShapeSelect, CHIN_SHAPE_CATALOG, profile.chinShape);
    populateSelect(eyeShapeSelect, EYE_SHAPE_CATALOG, profile.eyeShape);
    populateSelect(eyebrowShapeSelect, EYEBROW_SHAPE_CATALOG, profile.eyebrowShape);
    populateSelect(noseShapeSelect, NOSE_SHAPE_CATALOG, profile.noseShape);
    populateSelect(earShapeSelect, EAR_SHAPE_CATALOG, profile.earShape);
    populateSelect(lipShapeSelect, LIP_SHAPE_CATALOG, profile.lipShape);

    populateSelect(outfitSelect, OUTFIT_CATALOG[g], profile.outfitStyle);
    populateSelect(bottomSelect, BOTTOM_CATALOG[g], profile.bottomStyle);
    syncBottomVisibility();

    populateSelect(shoeSelect, SHOE_CATALOG[g], profile.shoeStyle);
    populateSelect(glassesSelect, GLASSES_CATALOG, profile.glasses);
    populateSelect(hatSelect, HAT_CATALOG[g], profile.hat);
    populateSelect(extraAccSelect, EXTRA_ACC_CATALOG[g], profile.extraAccessory);
  }

  function syncInputsFromProfile() {
    roleBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.roleChoice === profile.role);
    });
    syncTeacherControls();
    syncGenderCatalogs();
    if (nameInput) nameInput.value = profile.displayName || '';
    if (ageSelect) ageSelect.value = profile.ageGroup;
    renderSwatches();
  }

  function readProfileFromInputs(changedEl = null) {
    const prevOutfit = profile.outfitStyle;
    profile.displayName = nameInput ? nameInput.value.trim() : profile.displayName;
    profile.accountName = profile.displayName || (profile.role === 'teacher' ? 'Вчитель' : 'Учень');
    if (ageSelect) profile.ageGroup = ageSelect.value;
    if (hairSelect) profile.hairStyle = hairSelect.value;
    if (facialHairSelect && profile.gender === 'male') profile.facialHair = facialHairSelect.value;
    if (faceShapeSelect) profile.faceShape = faceShapeSelect.value;
    if (chinShapeSelect) profile.chinShape = chinShapeSelect.value;
    if (eyeShapeSelect) profile.eyeShape = eyeShapeSelect.value;
    if (eyebrowShapeSelect) profile.eyebrowShape = eyebrowShapeSelect.value;
    if (noseShapeSelect) profile.noseShape = noseShapeSelect.value;
    if (earShapeSelect) profile.earShape = earShapeSelect.value;
    if (lipShapeSelect) profile.lipShape = lipShapeSelect.value;

    if (outfitSelect) profile.outfitStyle = outfitSelect.value;
    if (changedEl === outfitSelect && profile.outfitStyle === 'wedding_dress' && prevOutfit !== 'wedding_dress') {
      profile.topColor = '#f7f4ec';
      renderSwatches();
    }

    if (bottomSelect) profile.bottomStyle = bottomSelect.value;
    if (shoeSelect) profile.shoeStyle = shoeSelect.value;
    if (glassesSelect) profile.glasses = glassesSelect.value;
    if (hatSelect) profile.hat = hatSelect.value;
    if (extraAccSelect) profile.extraAccessory = extraAccSelect.value;
    profile = normalizeProfile(profile);
    syncBottomVisibility();
  }

  function randomizeProfile() {
    const g = pick(['male', 'female']);
    const outfit = pick(OUTFIT_CATALOG[g]).id;
    profile = normalizeProfile({
      ...profile,
      gender: g,
      hairStyle: pick(HAIR_CATALOG[g]).id,
      facialHair: g === 'male' ? pick(FACIAL_HAIR_CATALOG).id : 'none',
      faceShape: pick(FACE_SHAPE_CATALOG).id,
      chinShape: pick(CHIN_SHAPE_CATALOG).id,
      eyeShape: pick(EYE_SHAPE_CATALOG).id,
      eyebrowShape: pick(EYEBROW_SHAPE_CATALOG).id,
      noseShape: pick(NOSE_SHAPE_CATALOG).id,
      earShape: pick(EAR_SHAPE_CATALOG).id,
      lipShape: pick(LIP_SHAPE_CATALOG).id,
      lipColor: pick(LIP_PALETTE[g]),
      outfitStyle: outfit,
      bottomStyle: pick(BOTTOM_CATALOG[g]).id,
      shoeStyle: pick(SHOE_CATALOG[g]).id,
      glasses: pick(['none', 'none', ...GLASSES_CATALOG.map((x) => x.id)]),
      hat: pick(['none', 'none', ...HAT_CATALOG[g].map((x) => x.id)]),
      extraAccessory: pick(['none', ...EXTRA_ACC_CATALOG[g].map((x) => x.id)]),
      skinColor: pick(SKIN_PALETTE),
      topColor: outfit === 'wedding_dress' ? '#f7f4ec' : pick(TOP_PALETTE),
      pantsColor: pick(PANTS_PALETTE),
      hairColor: pick(HAIR_PALETTE),
      eyeColor: pick(EYE_PALETTE),
      shoeColor: pick(SHOE_PALETTE),
      accessoryColor: pick(ACC_PALETTE)
    });
    syncInputsFromProfile();
    rebuildPreviewAvatar();
  }

  function validateName() {
    const val = (nameInput?.value || '').trim();
    if (profile.role === 'teacher') {
      if (nameError) nameError.textContent = '';
      return true;
    }
    const parts = val.split(/\s+/).filter((w) => w.length >= 2);
    if (parts.length < 2) {
      if (nameError) nameError.textContent = 'Введіть Прізвище та Ім’я (мінімум 2 слова)';
      return false;
    }
    if (nameError) nameError.textContent = '';
    return true;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const isStudentInvite = urlParams.get('role') === 'student';
  if (isStudentInvite) {
    profile.role = 'student';
    roleBtns.forEach((btn) => {
      if (btn.dataset.roleChoice === 'teacher') {
        btn.hidden = true;
      }
    });
  }

  roleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      // TODO: у майбутньому реальна перевірка ролі вчителя перейде в правила безпеки Firebase
      if (isStudentInvite && btn.dataset.roleChoice === 'teacher') return;
      profile.role = btn.dataset.roleChoice;
      if (profile.role === 'teacher') {
        profile.ageGroup = 'adult';
        if (ageSelect) ageSelect.value = 'adult';
      } else if (profile.ageGroup === 'adult') {
        profile.ageGroup = 'teen';
        if (ageSelect) ageSelect.value = 'teen';
      }
      roleBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      syncTeacherControls();
      validateName();
      rebuildPreviewAvatar();
    });
  });

  genderBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextGender = btn.dataset.genderChoice === 'female' ? 'female' : 'male';
      if (profile.gender === nextGender) return;
      profile.gender = nextGender;
      Object.assign(profile, FACE_PRESETS[nextGender]);
      syncGenderCatalogs();
      renderSwatches();
      rebuildPreviewAvatar();
    });
  });

  teacherPosBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      profile.teacherEntryMode = btn.dataset.teacherPos;
      syncTeacherControls();
    });
  });

  randomBtn?.addEventListener('click', randomizeProfile);

  [
    nameInput, ageSelect, hairSelect, facialHairSelect,
    faceShapeSelect, chinShapeSelect, eyeShapeSelect, eyebrowShapeSelect,
    noseShapeSelect, earShapeSelect, lipShapeSelect,
    outfitSelect, bottomSelect, shoeSelect, glassesSelect, hatSelect, extraAccSelect
  ]
    .filter(Boolean)
    .forEach((el) => {
      el.addEventListener('input', () => {
        readProfileFromInputs(el);
        if (el === nameInput) validateName();
        rebuildPreviewAvatar();
      });
    });

  function open() {
    if (!modal) return;
    syncInputsFromProfile();
    if (nameError) nameError.textContent = '';
    manualPoseLocked = false;
    switchTab('profile');
    previewPose = 'front';
    previewYaw = 0.14;
    previewAutoSpin = true;
    previewPoseBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.previewPose === 'front'));
    modal.hidden = false;
    rebuildPreviewAvatar();
    applyPreviewPose(true);
    if (!previewRaf) renderPreviewLoop();
  }

  function close() {
    if (!modal) return;
    modal.hidden = true;
  }

  if (enterBtn) {
    enterBtn.addEventListener('click', () => {
      readProfileFromInputs();
      if (!validateName()) {
        switchTab('profile');
        nameInput?.focus();
        return;
      }
      if (profile.role === 'teacher' && !profile.displayName) {
        profile.displayName = 'Вчитель';
        profile.accountName = 'Вчитель';
      }
      saveProfile(profile);
      close();
      onEnter?.({ ...profile });
    });
  }

  if (inspectBtn) {
    inspectBtn.addEventListener('click', () => {
      close();
      onInspectWithoutAvatar?.();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', close);
  }

  return {
    open,
    close,
    getProfile: () => ({ ...profile })
  };
}
