import * as THREE from 'three';

const PROFILE_STORAGE_KEY = '11room_profile_v1';
const STUDENT_PROFILE_STORAGE_KEY = '11room_student_profile_v1';
const TEACHER_PROFILE_STORAGE_KEY = '11room_teacher_profile_v1';

export const SKIN_PALETTE = ['#fde2c8', '#f5cba7', '#e5b288', '#c88c5c', '#9c643b', '#6d4328'];
export const HAIR_PALETTE = ['#1c1917', '#3b261d', '#633c24', '#8b5e3c', '#d4a762', '#b84a27', '#9ca3af', '#7c6552'];
export const TOP_PALETTE = ['#2e7d57', '#3a6b8c', '#4f5d95', '#b85364', '#c97a3b', '#6e588a', '#37474f', '#8c3b4a', '#557153', '#d8dee2', '#f7f4ec'];
export const PANTS_PALETTE = ['#2f3e4e', '#22262c', '#3d4854', '#5c5346', '#c2b29b', '#6b2d38', '#1f3050'];
export const SHOE_PALETTE = ['#202428', '#4a3529', '#e5e7eb', '#2b3b4e', '#5a6065'];
export const EYE_PALETTE = ['#3b281e', '#2e6da4', '#2f7d4e', '#7a5c2e', '#546e7a', '#24292f'];
export const ACC_PALETTE = ['#22272c', '#2f5d8a', '#8c3b4a', '#2e7d57', '#6e588a', '#b58938', '#d8dee2'];
export const LIP_PALETTE = {
  male: ['#b07e74', '#9e6e65', '#8a5e55'],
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
  { id: 'rounded', label: 'Заокруглене' },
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
  { id: 'button', label: 'Кирпатий' },
  { id: 'wide', label: 'Широкий' },
  { id: 'prominent', label: 'З виразним переніссям' }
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
    noseShape: 'prominent',
    earShape: 'medium',
    lipShape: 'neutral',
    lipColor: '#b07e74'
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
    { id: 'beanie', label: 'Шапка-біні' },
    { id: 'bandana', label: 'Бандана' },
    { id: 'hat', label: 'Капелюх' },
    { id: 'top_hat', label: 'Циліндр' },
    { id: 'bike_helmet', label: 'Велосипедний шолом' }
  ],
  female: [
    { id: 'none', label: 'Немає' },
    { id: 'cap', label: 'Кепка' },
    { id: 'beanie', label: 'Шапка-біні' },
    { id: 'beret', label: 'Берет' },
    { id: 'bandana', label: 'Бандана' },
    { id: 'hat', label: 'Капелюх' },
    { id: 'top_hat', label: 'Циліндр' },
    { id: 'bike_helmet', label: 'Велосипедний шолом' },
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

/**
 * Повертає максимальний боковий радіус одягу в зоні стегон/кистей (метри, відносно центру тазу).
 */
export function getOutfitHipRadius(profile = {}) {
  const isFemale = profile.gender === 'female';
  const outfit = profile.outfitStyle || (isFemale ? 'blouse' : 'classic_shirt');
  const bottom = profile.bottomStyle || 'trousers';
  const dressMode = isFemale && isDressOutfit(outfit);
  const skirtMode = isFemale && (dressMode || isSkirtBottom(bottom));

  if (outfit === 'wedding_dress' && isFemale) return 0.215;
  if (skirtMode) {
    if (bottom === 'pleated_skirt' && !dressMode) return 0.186;
    if (bottom === 'pencil_skirt' && !dressMode) return 0.160;
    return 0.178; // sarafan, a_line_skirt, dress_classic, dress_shirt, dress_sweater
  }
  if (outfit === 'labcoat') return isFemale ? 0.152 : 0.166;
  if (['business_suit', 'tracksuit', 'blazer', 'cardigan'].includes(outfit)) {
    return isFemale ? 0.136 : 0.154;
  }
  return isFemale ? 0.126 : 0.144;
}

export function createDefaultProfile(gender = 'male', role = 'student') {
  const isF = gender === 'female';
  const gKey = isF ? 'female' : 'male';
  const rKey = role === 'teacher' ? 'teacher' : 'student';
  return {
    uid: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    displayName: '',
    accountName: '',
    group: '',
    role: rKey,
    teacherEntryMode: 'sit',
    gender: gKey,
    ageGroup: rKey === 'teacher' ? 'adult' : 'teen',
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
  if (p.chinShape === 'round') p.chinShape = 'rounded';
  if (p.noseShape === 'upturned') p.noseShape = 'button';
  if (p.noseShape === 'bridge') p.noseShape = 'prominent';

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

export function loadSavedProfile(expectedRole = null) {
  try {
    if (expectedRole === 'teacher') {
      const tRaw = localStorage.getItem(TEACHER_PROFILE_STORAGE_KEY);
      if (tRaw) {
        const parsed = normalizeProfile({ ...JSON.parse(tRaw), role: 'teacher' });
        return parsed;
      }
      const legacy = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (legacy) {
        const p = normalizeProfile(JSON.parse(legacy));
        if (p.role === 'teacher') return p;
      }
      return null;
    }
    if (expectedRole === 'student') {
      const sRaw = localStorage.getItem(STUDENT_PROFILE_STORAGE_KEY);
      if (sRaw) {
        return normalizeProfile({ ...JSON.parse(sRaw), role: 'student' });
      }
      const legacy = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (legacy) {
        const p = normalizeProfile(JSON.parse(legacy));
        if (p.role !== 'teacher') return p;
      }
      return null;
    }
    const raw =
      localStorage.getItem(PROFILE_STORAGE_KEY) ||
      localStorage.getItem(STUDENT_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    return normalizeProfile(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  const normalized = normalizeProfile(profile);
  try {
    const roleKey =
      normalized.role === 'teacher' ? TEACHER_PROFILE_STORAGE_KEY : STUDENT_PROFILE_STORAGE_KEY;
    const json = JSON.stringify(normalized);
    localStorage.setItem(roleKey, json);
    localStorage.setItem(PROFILE_STORAGE_KEY, json);
  } catch {
    // Ігноруємо помилки localStorage
  }
  return normalized;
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
 * Процедурна CanvasTexture (512×256) для єдиної геометрії голови:
 * - u=0.5 (+Z обличчя), u=0.25/0.75 (вуха -X/+X), u=0/1 (-Z потилиця)
 * - лінія росту волосся строго вище брів та навколо вух (чисті щоки/підборіддя!)
 * - легкий рум'янець, підборідна тінь і передня щетина (без кліпінгу й Z-fighting)
 */
function createHeadTexture(profile) {
  const W = 512;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Базовий тон шкіри
  ctx.fillStyle = profile.skinColor || '#f5cba7';
  ctx.fillRect(0, 0, W, H);

  // Легке затінення нижньої частини підборіддя/шиї
  const chinShade = ctx.createLinearGradient(0, H * 0.74, 0, H);
  chinShade.addColorStop(0, 'rgba(70, 32, 20, 0)');
  chinShade.addColorStop(1, 'rgba(70, 32, 20, 0.16)');
  ctx.fillStyle = chinShade;
  ctx.fillRect(0, H * 0.74, W, H * 0.26);

  // Легкий теплий рум'янець на щоках (u ≈ 0.425 і 0.575, yFrac ≈ 0.57)
  const blushAlpha = profile.gender === 'female' ? 0.17 : (profile.ageGroup === 'teen' ? 0.06 : 0.02);
  if (blushAlpha > 0.01) {
    for (const bu of [0.425, 0.575]) {
      const bx = bu * W;
      const by = 0.575 * H;
      const rg = ctx.createRadialGradient(bx, by, 2, bx, by, 20);
      rg.addColorStop(0, `rgba(225, 108, 108, ${blushAlpha})`);
      rg.addColorStop(1, 'rgba(225, 108, 108, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(bx, by, 20, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Делікатні контурні тіні над повіками та під носом
  for (const eu of [0.445, 0.555]) {
    const ex = eu * W;
    const ey = 0.485 * H;
    const eg = ctx.createRadialGradient(ex, ey, 1, ex, ey, 13);
    eg.addColorStop(0, 'rgba(95, 50, 35, 0.08)');
    eg.addColorStop(1, 'rgba(95, 50, 35, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(ex, ey, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  const underNose = ctx.createRadialGradient(0.5 * W, 0.585 * H, 1, 0.5 * W, 0.585 * H, 11);
  underNose.addColorStop(0, 'rgba(95, 50, 35, 0.09)');
  underNose.addColorStop(1, 'rgba(95, 50, 35, 0)');
  ctx.fillStyle = underNose;
  ctx.beginPath();
  ctx.arc(0.5 * W, 0.585 * H, 11, 0, Math.PI * 2);
  ctx.fill();

  const smooth = (edge0, edge1, x) => {
    const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // 2. Лінія росту волосся (скальп) — строго вище брів і позаду вух
  if (profile.hairStyle !== 'bald') {
    const hCol = new THREE.Color(profile.hairColor || '#3b261d');
    const hr = Math.round(hCol.r * 255);
    const hg = Math.round(hCol.g * 255);
    const hb = Math.round(hCol.b * 255);
    const isFade = profile.hairStyle === 'buzz' || profile.hairStyle === 'short_fade';
    const isSidePart = profile.hairStyle === 'side_part';
    const isHighForehead = profile.hairStyle === 'quiff' || profile.hairStyle === 'slick_back';

    const hairlineY = (u) => {
      const d = Math.abs(u - 0.5); // 0 = центр лоба (+Z), 0.25 = вухо (±X), 0.5 = потилиця (-Z)
      if (d <= 0.16) {
        const t = d / 0.16;
        let yF = (isHighForehead ? 0.215 : 0.235) + t * t * 0.040;
        if (isSidePart) {
          const partDist = Math.abs(u - 0.435);
          if (partDist < 0.03) {
            yF -= (1 - partDist / 0.03) * 0.020;
          }
        }
        return yF;
      }
      if (d <= 0.28) {
        // Плавний підйом над скронею та за вухо — щоки й зона перед вухом чисті!
        return THREE.MathUtils.lerp(0.275, 0.355, smooth(0.16, 0.28, d));
      }
      // Задня потилична зона (до рівня шиї yFrac ≈ 0.62)
      return THREE.MathUtils.lerp(0.355, 0.620, smooth(0.28, 0.50, d));
    };

    const maxDensity = profile.hairStyle === 'buzz' ? 0.88 : 1.0;

    // Плавний згладжений контур лінії росту волосся (без піксельних сходинок)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    for (let x = W; x >= 0; x -= 2) {
      const u = x / W;
      ctx.lineTo(x, hairlineY(u) * H);
    }
    ctx.closePath();
    ctx.fillStyle = `rgba(${hr}, ${hg}, ${hb}, ${maxDensity})`;
    ctx.fill();

    // М'яке розтушування межі (особливо на скронях для фейду)
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${hr}, ${hg}, ${hb}, ${(maxDensity * 0.38).toFixed(2)})`;
    ctx.lineWidth = isFade ? 8 : 2.5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 2) {
      const u = x / W;
      const yy = hairlineY(u) * H - (isFade && Math.abs(u - 0.5) > 0.16 ? 3 : 0.5);
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
    ctx.restore();

    // Дрібна текстура їжачка для buzz
    if (profile.hairStyle === 'buzz') {
      let seed = 107;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < 1600; i++) {
        const x = rand() * W;
        const u = x / W;
        const maxY = hairlineY(u) * H - 4;
        const y = rand() * Math.max(1, maxY);
        ctx.fillStyle = `rgba(${Math.max(0, hr - 18)}, ${Math.max(0, hg - 18)}, ${Math.max(0, hb - 18)}, 0.25)`;
        ctx.fillRect(x, y, 1.4, 1.4);
      }
    }
  }

  // 3. Легка щетина (stubble) строго спереду u ∈ [0.39..0.61], без потилиці!
  if (profile.gender === 'male' && profile.facialHair === 'stubble') {
    const hCol = new THREE.Color(profile.hairColor || '#2b1e16');
    const r = Math.round(hCol.r * 255);
    const g = Math.round(hCol.g * 255);
    const b = Math.round(hCol.b * 255);

    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Нижня щелепа і підборіддя
    for (let i = 0; i < 1100; i++) {
      const u = 0.395 + rand() * 0.21;
      const yFrac = 0.645 + rand() * 0.23;
      const dx = Math.abs(u - 0.5) / 0.105;
      const dy = Math.abs(yFrac - 0.76) / 0.115;
      if (dx * dx + dy * dy > 1.05) continue;
      const alpha = (0.20 + rand() * 0.28) * Math.max(0, 1 - dx * dx * 0.85);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
      ctx.fillRect(u * W, yFrac * H, 1.5, 1.5);
    }

    // Над верхньою губою
    for (let i = 0; i < 160; i++) {
      const u = 0.46 + rand() * 0.08;
      const yFrac = 0.585 + rand() * 0.032;
      const alpha = 0.22 + rand() * 0.22;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
      ctx.fillRect(u * W, yFrac * H, 1.3, 1.3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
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
 * Будує гладку поверхню лофтингу по масиву перерізів (кільця з однаковою кількістю точок, нормалі назовні).
 */
function buildLoftSurface(rings, mat) {
  const rowCount = rings.length;
  const colCount = rings[0].length;
  const positions = new Float32Array(rowCount * colCount * 3);
  const indices = [];

  for (let i = 0; i < rowCount; i++) {
    for (let j = 0; j < colCount; j++) {
      const idx = (i * colCount + j) * 3;
      const v = rings[i][j];
      positions[idx] = v.x;
      positions[idx + 1] = v.y;
      positions[idx + 2] = v.z;
    }
  }

  for (let i = 0; i < rowCount - 1; i++) {
    for (let j = 0; j < colCount - 1; j++) {
      const p00 = i * colCount + j;
      const p01 = p00 + 1;
      const p10 = (i + 1) * colCount + j;
      const p11 = p10 + 1;
      indices.push(p00, p10, p11, p00, p11, p01);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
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

  // Двофазна спідниця / поділ сукні (стоячи — нормалі назовні знизу-вгору; сидячи — таз + драпірування на стегна, коліна й гомілки)
  let skirtStandGroup = null;
  let skirtSeatGroup = null;
  let coatHemStanding = null;
  let coatHemSeated = null;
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

    // 2. СИДЯЧА СПІДНИЦЯ (параметризований лофт: таз строго над сидінням, коліна повністю закриті, wedding_dress — до щиколоток!)
    skirtSeatGroup = new THREE.Group();
    skirtSeatGroup.visible = false;
    hipPivot.add(skirtSeatGroup);

    // Тазова обгортка строго >= -0.032 (над верхом сидіння стільця!)
    const seatPelvisPts = [
      new THREE.Vector2(0.001, -0.032),
      new THREE.Vector2(0.140, -0.032),
      new THREE.Vector2(0.142, 0.012),
      new THREE.Vector2(0.122, 0.076),
      new THREE.Vector2(0.001, 0.076)
    ];
    const seatPelvisGeo = new THREE.LatheGeometry(seatPelvisPts, 20);
    seatPelvisGeo.computeVertexNormals();
    const seatPelvisWrap = new THREE.Mesh(seatPelvisGeo, skirtMat);
    seatPelvisWrap.scale.set(1.09, 1.0, 0.86);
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

    const baseHw = isWeddingDress ? 0.168 : isPencil ? 0.146 : 0.158;
    const baseThick = isWeddingDress ? 0.088 : 0.082;
    const skirtStations = [
      { cy: -0.010, cz: 0.042, alpha: 0.00, hw: baseHw, thick: 0.076, backWrap: 0.014 },
      { cy: -0.028, cz: 0.185, alpha: 0.06, hw: baseHw + 0.004, thick: 0.078, backWrap: 0.018 },
      { cy: -0.050, cz: 0.305, alpha: 0.14, hw: baseHw + 0.006, thick: 0.080, backWrap: 0.024 },
      { cy: -0.056, cz: 0.342, alpha: 0.78, hw: baseHw + 0.008, thick: baseThick + 0.012, backWrap: 0.038 },
      { cy: -0.105, cz: 0.341, alpha: Math.PI / 2, hw: baseHw + 0.009, thick: baseThick + 0.008, backWrap: 0.048 }
    ];

    if (isWeddingDress) {
      skirtStations.push(
        { cy: -0.245, cz: 0.341, alpha: Math.PI / 2, hw: 0.184, thick: 0.098, backWrap: 0.062 },
        { cy: -0.395, cz: 0.341, alpha: Math.PI / 2, hw: 0.194, thick: 0.102, backWrap: 0.078 }
      );
    } else {
      skirtStations.push({
        cy: isPencil ? -0.175 : -0.155,
        cz: 0.341,
        alpha: Math.PI / 2,
        hw: isPencil ? 0.148 : 0.168,
        thick: isPencil ? 0.084 : 0.092,
        backWrap: 0.046
      });
    }

    const colSegs = 17;
    const rings = skirtStations.map((st) => {
      const ring = [];
      const cosA = Math.cos(st.alpha);
      const sinA = Math.sin(st.alpha);
      for (let j = 0; j < colSegs; j++) {
        const t = (j / (colSegs - 1)) * 2 - 1; // -1 .. +1
        const absT = Math.abs(t);
        const px = st.hw * Math.sin(t * Math.PI * 0.50);
        let py;
        if (absT <= 0.85) {
          const normT = absT / 0.85;
          py = st.thick * Math.pow(Math.max(0, Math.cos(normT * Math.PI * 0.5)), 0.44);
        } else {
          const edgeT = (absT - 0.85) / 0.15;
          py = -st.backWrap * Math.sin(edgeT * Math.PI * 0.5);
        }
        const y = st.cy + py * cosA;
        const z = st.cz + py * sinA;
        ring.push(new THREE.Vector3(px, y, z));
      }
      return ring;
    });

    const seatedDrape = buildLoftSurface(rings, skirtMat);
    tagHit(seatedDrape);
    skirtSeatGroup.add(seatedDrape);

    if (isPleated) {
      for (let pr = -3; pr <= 3; pr++) {
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0048, 0.28, 5), topAccentMat);
        rib.rotation.x = Math.PI / 2 - 0.08;
        rib.position.set(pr * 0.036, 0.050 - Math.abs(pr) * 0.004, 0.17);
        skirtSeatGroup.add(rib);
      }
    }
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
    coatHemStanding = new THREE.Mesh(coatSkirtGeo, coatWhiteMat);
    coatHemStanding.scale.set(isMale ? 1.12 : 1.03, 1, 0.74);
    coatHemStanding.castShadow = true;
    tagHit(coatHemStanding);
    torsoGroup.add(coatHemStanding);

    // Сидячий поділ халата (строго y >= -0.028 над сидінням стільця, з зазором над спідницею)
    coatHemSeated = new THREE.Group();
    coatHemSeated.visible = false;
    hipPivot.add(coatHemSeated);

    const coatSeatedMat = new THREE.MeshStandardMaterial({
      color: '#f6f8fa',
      roughness: 0.80,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    disposables.push(coatSeatedMat);

    const seatWrapR = skirtMode ? 0.160 : 0.140;
    const seatCoatTopY = skirtMode ? 0.084 : 0.060;
    const coatSeatPelvisPts = [
      new THREE.Vector2(0.001, -0.028),
      new THREE.Vector2(seatWrapR, -0.028),
      new THREE.Vector2(seatWrapR + 0.003, 0.012),
      new THREE.Vector2(isFemale ? 0.128 : 0.126, seatCoatTopY),
      new THREE.Vector2(0.001, seatCoatTopY)
    ];
    const coatSeatPelvisGeo = new THREE.LatheGeometry(coatSeatPelvisPts, 18);
    coatSeatPelvisGeo.computeVertexNormals();
    const coatSeatWrap = new THREE.Mesh(coatSeatPelvisGeo, coatWhiteMat);
    coatSeatWrap.scale.set(isMale ? 1.15 : 1.12, 1.0, 0.90);
    coatSeatWrap.castShadow = true;
    tagHit(coatSeatWrap);
    coatHemSeated.add(coatSeatWrap);

    // Ліві та праві розкриті поли халата уздовж стегон (~70% довжини стегна, вище сидіння та спідниці)
    const flapLift = skirtMode ? 0.014 : 0.000;
    const flapOuter = skirtMode ? 0.172 : (isMale ? 0.164 : 0.152);
    for (const side of [-1, 1]) {
      const flapStations = [
        { z: 0.025, yBase: 0.004 + flapLift, yPeak: 0.066 + flapLift, xIn: 0.016, xOut: flapOuter },
        { z: 0.140, yBase: -0.006 + flapLift, yPeak: 0.052 + flapLift, xIn: 0.022, xOut: flapOuter + 0.004 },
        { z: 0.255, yBase: -0.016 + flapLift, yPeak: 0.038 + flapLift, xIn: 0.032, xOut: flapOuter + 0.006 }
      ];
      const flapRings = flapStations.map((st) => {
        const ring = [];
        const cols = 7;
        for (let j = 0; j < cols; j++) {
          // u від лівого (-X) краю до правого (+X), щоб нормалі завжди дивилися вгору (+Y)
          const u = j / (cols - 1);
          const localU = side < 0 ? (1 - u) : u; // 0 = внутрішній край, 1 = зовнішній бік
          const px = side * THREE.MathUtils.lerp(st.xIn, st.xOut, localU);
          const arch = Math.sin(localU * Math.PI * 0.88);
          const py = THREE.MathUtils.lerp(st.yBase, st.yPeak, Math.pow(Math.max(0, arch), 0.55));
          ring.push(new THREE.Vector3(px, py, st.z));
        }
        return ring;
      });
      const flapMesh = buildLoftSurface(flapRings, coatSeatedMat);
      tagHit(flapMesh);
      coatHemSeated.add(flapMesh);
    }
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

  // Динамічний відступ опущених рук у стоячій позі на основі реальної ширини спідниці/халата
  const outfitHipR = getOutfitHipRadius(p);
  const minPalmX = outfitHipR + armR * 0.90 + 0.024;
  const neededOut = Math.max(0.038, minPalmX - shoulderX);
  const standAbductZ = THREE.MathUtils.clamp(Math.asin(Math.min(0.48, neededOut / 0.435)), 0.10, 0.36);
  const standElbowX = isWeddingDress ? -0.22 : (skirtMode || p.outfitStyle === 'labcoat') ? -0.17 : -0.14;

  leftArm.armPivot.rotation.set(0, 0, -standAbductZ);
  leftArm.elbowPivot.rotation.x = standElbowX;
  rightArm.armPivot.rotation.set(0, 0, standAbductZ);
  rightArm.elbowPivot.rotation.x = standElbowX;

  // --- Шия ---
  const neckRadius = isMale ? 0.048 : 0.038;
  const neck = new THREE.Mesh(new THREE.CapsuleGeometry(neckRadius, 0.065, 5, 10), skinMat);
  neck.position.set(0, 0.525, 0.002);
  torsoGroup.add(neck);

  // --- Голова (`headR = 0.126`, +Z — обличчя, -Z — потилиця, процедурна 512×256 CanvasTexture) ---
  const headR = 0.126;
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.68, 0.005);
  torsoGroup.add(headGroup);

  const faceCfgMap = {
    oval: { sx: 0.90, sy: 1.07, sz: 0.95, jawNarrow: 0.17, cheekBoost: 0.00, jawCorner: 0.00 },
    round: { sx: 1.05, sy: 0.98, sz: 0.97, jawNarrow: 0.05, cheekBoost: 0.09, jawCorner: 0.02 },
    square: { sx: 0.98, sy: 1.03, sz: 0.95, jawNarrow: -0.02, cheekBoost: 0.01, jawCorner: 0.14 },
    heart: { sx: 0.96, sy: 1.05, sz: 0.95, jawNarrow: 0.34, cheekBoost: 0.07, jawCorner: -0.03 },
    diamond: { sx: 0.91, sy: 1.06, sz: 0.95, jawNarrow: 0.26, cheekBoost: 0.15, jawCorner: -0.02 }
  };
  const chinCfgMap = {
    soft: { drop: 0.000, narrowMod: 0.03, fwd: 0.004, pointTip: 0.00 },
    rounded: { drop: 0.014, narrowMod: -0.03, fwd: 0.007, pointTip: 0.00 },
    defined: { drop: 0.024, narrowMod: -0.10, fwd: 0.015, pointTip: 0.00 },
    pointed: { drop: 0.044, narrowMod: 0.15, fwd: 0.012, pointTip: 0.10 }
  };
  const fCfg = faceCfgMap[p.faceShape] || faceCfgMap.oval;
  const cCfg = chinCfgMap[p.chinShape] || chinCfgMap.soft;
  const craniumScaleX = fCfg.sx * (isMale ? 1.00 : 0.97);
  const craniumScaleY = fCfg.sy;
  const craniumScaleZ = fCfg.sz;

  function deformHeadPoint(x, y, z) {
    const ny = y / headR;
    const nz = z / headR;
    // Вилиці (особливо виразно для ромбоподібного, круглого й серцеподібного обличчя)
    if (fCfg.cheekBoost > 0 && ny > -0.32 && ny < 0.20) {
      const wCheek = 1 - Math.abs(ny + 0.06) / 0.26;
      x *= 1 + fCfg.cheekBoost * Math.max(0, wCheek);
    }
    // Кути нижньої щелепи (квадратне обличчя)
    if (fCfg.jawCorner > 0 && ny < -0.22 && ny > -0.78) {
      const wJaw = Math.sin(THREE.MathUtils.clamp((-ny - 0.22) / 0.56, 0, 1) * Math.PI);
      x *= 1 + fCfg.jawCorner * wJaw;
    }
    // Підборіддя та звуження нижньої щелепи
    if (ny < -0.20) {
      const tChin = (-ny - 0.20) / 0.80;
      const jawFactor = THREE.MathUtils.clamp(fCfg.jawNarrow + cCfg.narrowMod + (isFemale ? 0.04 : -0.02), -0.06, 0.44);
      x *= 1 - tChin * jawFactor;
      y -= tChin * headR * cCfg.drop;
      if (nz > 0) z += tChin * cCfg.fwd * Math.min(1, nz * 1.4);
      if (cCfg.pointTip > 0 && ny < -0.60) {
        const tTip = (-ny - 0.60) / 0.40;
        x *= 1 - tTip * cCfg.pointTip;
      }
    }
    x *= craniumScaleX;
    y *= craniumScaleY;
    z *= craniumScaleZ;
    return [x, y, z];
  }

  function getHeadSurfacePoint(dirX, dirY, dirZ, extraOffset = 0) {
    const len = Math.hypot(dirX, dirY, dirZ) || 1;
    const nx = dirX / len;
    const ny = dirY / len;
    const nz = dirZ / len;
    const [sx, sy, sz] = deformHeadPoint(nx * headR, ny * headR, nz * headR);
    return new THREE.Vector3(sx + nx * extraOffset, sy + ny * extraOffset, sz + nz * extraOffset);
  }

  // UV-орієнтація phiStart = -PI/2: u=0.5 (+Z обличчя), u=0.25 (-X ліве вухо), u=0.75 (+X праве вухо), u=0/1 (-Z потилиця)
  const headGeo = new THREE.SphereGeometry(headR, 28, 20, -Math.PI / 2, Math.PI * 2);
  const hPos = headGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    const [dx, dy, dz] = deformHeadPoint(hPos.getX(i), hPos.getY(i), hPos.getZ(i));
    hPos.setXYZ(i, dx, dy, dz);
  }
  headGeo.computeVertexNormals();

  const headTex = createHeadTexture(p);
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: headTex,
    roughness: 0.68,
    metalness: 0.0
  });
  const skinInnerEarMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(p.skinColor || '#f2c9a6').multiplyScalar(0.80),
    roughness: 0.85,
    metalness: 0.0
  });
  disposables.push(headTex, headMat, skinInnerEarMat);

  const head = new THREE.Mesh(headGeo, headMat);
  head.castShadow = true;
  tagHit(head);
  headGroup.add(head);

  // Вуха (прив'язані до зовнішньої точки голови через getHeadSurfacePoint — гарантовано видимі й щільно прилягають!)
  const earCfgMap = {
    small: { scale: 0.78, out: 0.000, yaw: 0.16 },
    medium: { scale: 1.00, out: 0.002, yaw: 0.22 },
    large: { scale: 1.28, out: 0.005, yaw: 0.28 },
    protruding: { scale: 1.08, out: 0.009, yaw: 0.62 }
  };
  const eCfg = earCfgMap[p.earShape] || earCfgMap.medium;
  const earAnchorRight = getHeadSurfacePoint(0.99, -0.06, -0.04, -0.003 + eCfg.out);
  const earBaseX = Math.abs(earAnchorRight.x);
  const earY = earAnchorRight.y;
  const earZ = earAnchorRight.z;
  const earTopAttach = new THREE.Vector3(earBaseX + 0.004, earY + headR * 0.14 * eCfg.scale, earZ + 0.002);

  for (const side of [-1, 1]) {
    const earGrp = new THREE.Group();
    earGrp.position.set(side * earBaseX, earY, earZ);
    earGrp.rotation.y = side * -eCfg.yaw;
    headGroup.add(earGrp);

    const outerEar = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.21 * eCfg.scale, 10, 8), skinMat);
    outerEar.scale.set(0.46, 1.16, 0.76);
    outerEar.position.set(side * 0.004, 0, 0);
    earGrp.add(outerEar);

    const innerEar = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.125 * eCfg.scale, 8, 6), skinInnerEarMat);
    innerEar.scale.set(0.30, 0.92, 0.60);
    innerEar.position.set(side * 0.007, 0, 0.003);
    earGrp.add(innerEar);
  }

  // Ніс (прив'язаний через getHeadSurfacePoint, виразний у фас і в 3/4 профілі)
  const nShape = p.noseShape || 'straight';
  const noseBridgePt = getHeadSurfacePoint(0, -0.04, 0.99, 0.003);
  const noseTipPt = getHeadSurfacePoint(0, -0.17, 0.98, 0.006);
  if (nShape === 'button') {
    const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(headR * 0.056, headR * 0.068, 4, 7), skinWarmMat);
    bridge.rotation.x = 0.50;
    bridge.position.set(0, (noseBridgePt.y + noseTipPt.y) * 0.5 + 0.004, noseBridgePt.z + 0.004);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.088, 8, 7), skinWarmMat);
    tip.scale.set(1.06, 0.92, 1.12);
    tip.position.set(0, noseTipPt.y + 0.004, noseTipPt.z + 0.011);
    headGroup.add(bridge, tip);
  } else if (nShape === 'prominent') {
    const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(headR * 0.072, headR * 0.145, 5, 8), skinWarmMat);
    bridge.rotation.x = 0.24;
    bridge.position.set(0, (noseBridgePt.y + noseTipPt.y) * 0.5 + 0.003, noseBridgePt.z + 0.010);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.086, 8, 7), skinWarmMat);
    tip.scale.set(0.95, 1.04, 1.24);
    tip.position.set(0, noseTipPt.y - 0.003, noseTipPt.z + 0.014);
    headGroup.add(bridge, tip);
  } else {
    const noseR = nShape === 'small' ? headR * 0.058 : nShape === 'wide' ? headR * 0.098 : headR * 0.076;
    const noseLen = nShape === 'small' ? headR * 0.068 : headR * 0.105;
    const nose = new THREE.Mesh(new THREE.CapsuleGeometry(noseR, noseLen, 5, 8), skinWarmMat);
    nose.rotation.x = 0.34;
    if (nShape === 'wide') nose.scale.set(1.36, 0.96, 1.02);
    else if (nShape === 'small') nose.scale.set(0.84, 0.88, 0.92);
    nose.position.set(0, (noseBridgePt.y + noseTipPt.y) * 0.5, noseTipPt.z + 0.007);
    headGroup.add(nose);
  }

  // Темніший контрастний колір брів (ніколи не зливаються зі світлим/сивим волоссям)
  const browColorObj = new THREE.Color(p.hairColor || '#4a3525');
  const browLum = browColorObj.r * 0.299 + browColorObj.g * 0.587 + browColorObj.b * 0.114;
  if (browLum > 0.32) browColorObj.multiplyScalar(0.58);
  else browColorObj.multiplyScalar(0.84);
  const browMat = new THREE.MeshStandardMaterial({ color: browColorObj, roughness: 0.78, metalness: 0.0 });
  disposables.push(browMat);

  // Очі та брови (eyeShape + eyebrowShape)
  const eyeSocketSample = getHeadSurfacePoint(0.35, -0.03, 0.93, -0.002);
  const eyeX = Math.abs(eyeSocketSample.x);
  const eyeY = eyeSocketSample.y;
  const eyeZ = eyeSocketSample.z;
  const eyeGroups = [];

  const eyeCfgMap = {
    standard: { sx: 1.00, sy: 1.00, tilt: 0.00 },
    large: { sx: 1.16, sy: 1.22, tilt: 0.00 },
    almond: { sx: 1.18, sy: 0.84, tilt: 0.16 },
    narrow: { sx: 1.14, sy: 0.64, tilt: 0.00 },
    upturned: { sx: 1.08, sy: 0.94, tilt: 0.28 },
    downturned: { sx: 1.08, sy: 0.94, tilt: -0.26 }
  };
  const eyeCfg = eyeCfgMap[p.eyeShape] || eyeCfgMap.standard;
  const browShape = p.eyebrowShape || (isFemale ? 'arched' : 'thick');

  for (const side of [-1, 1]) {
    const eyePos = getHeadSurfacePoint(side * 0.35, -0.03, 0.93, -0.002);
    const eyeGrp = new THREE.Group();
    eyeGrp.position.copy(eyePos);
    eyeGrp.rotation.y = side * 0.18;
    eyeGrp.rotation.z = side * eyeCfg.tilt;
    headGroup.add(eyeGrp);

    const eyeInner = new THREE.Group();
    eyeInner.scale.set(eyeCfg.sx, eyeCfg.sy, 1.0);
    eyeGrp.add(eyeInner);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.152, 10, 8), scleraMat);
    sclera.scale.set(1.0, 1.06, 0.48);
    eyeInner.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.100, 10, 8), eyeIrisMat);
    iris.scale.set(1.0, 1.04, 0.45);
    iris.position.set(0, 0, headR * 0.048);
    eyeInner.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.054, 8, 6), pupilMat);
    pupil.scale.set(1, 1, 0.45);
    pupil.position.set(0, 0, headR * 0.072);
    eyeInner.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.024, 6, 5), glintMat);
    glint.position.set(headR * 0.034, headR * 0.036, headR * 0.088);
    eyeInner.add(glint);

    // Чітка верхня повіка (виразні вії у жіночого стилю, акуратна лінія повіки у чоловічого)
    const lidArc = new THREE.Mesh(
      new THREE.TorusGeometry(headR * 0.154, isFemale ? 0.0032 : 0.0022, 5, 10, Math.PI * 0.68),
      pupilMat
    );
    lidArc.rotation.z = Math.PI * 0.16;
    lidArc.position.set(0, headR * 0.022, headR * 0.042);
    eyeInner.add(lidArc);

    eyeGroups.push(eyeGrp);

    // Брови (суворо поверх деформованого чола, нижче лінії росту волосся!)
    const browAnchor = getHeadSurfacePoint(side * 0.35, 0.20, 0.91, 0.011);
    if (browShape === 'arched' || browShape === 'thin') {
      const archR = browShape === 'thin' ? 0.0026 : 0.0038;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.185, archR, 5, 10, Math.PI * 0.66), browMat);
      arch.rotation.z = Math.PI * 0.17 + side * -0.08;
      arch.position.set(browAnchor.x, browAnchor.y - headR * 0.095, browAnchor.z);
      arch.rotation.y = side * 0.16;
      headGroup.add(arch);
    } else if (browShape === 'angled') {
      const innerSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.0040, 0.016, 4, 6), browMat);
      innerSeg.rotation.z = Math.PI / 2 + side * -0.28;
      innerSeg.position.set(browAnchor.x - side * 0.006, browAnchor.y + 0.002, browAnchor.z + 0.002);
      const outerSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.0034, 0.013, 4, 6), browMat);
      outerSeg.rotation.z = Math.PI / 2 + side * 0.28;
      outerSeg.position.set(browAnchor.x + side * 0.011, browAnchor.y - 0.001, browAnchor.z - 0.002);
      headGroup.add(innerSeg, outerSeg);
    } else {
      const bThick = browShape === 'thick' ? 0.0062 : 0.0042;
      const bTilt = browShape === 'furrowed' ? 0.22 : browShape === 'straight' ? 0.0 : -0.08;
      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(bThick, 0.026, 4, 6), browMat);
      brow.rotation.z = Math.PI / 2 + side * bTilt;
      brow.rotation.y = side * 0.14;
      brow.position.set(browAnchor.x, browAnchor.y + (browShape === 'furrowed' ? -0.002 : 0), browAnchor.z);
      headGroup.add(brow);
    }
  }

  // Губи / рот (lipShape + lipColor, прив'язані через getHeadSurfacePoint; рум'янець уже в headTex!)
  const lipMat = new THREE.MeshStandardMaterial({
    color: p.lipColor || (isFemale ? '#c85c6b' : '#b07e74'),
    roughness: 0.52
  });
  disposables.push(lipMat);
  const mouthAnchor = getHeadSurfacePoint(0, -0.41, 0.89, 0.007);
  const lShape = p.lipShape || (isFemale ? 'smile' : 'neutral');

  if (lShape === 'neutral' || lShape === 'thin' || lShape === 'full') {
    const lipR = lShape === 'thin' ? 0.0030 : lShape === 'full' ? 0.0062 : 0.0043;
    const lipLen = lShape === 'thin' ? headR * 0.21 : headR * 0.18;
    const mainLip = new THREE.Mesh(new THREE.CapsuleGeometry(lipR, lipLen, 5, 8), lipMat);
    mainLip.rotation.z = Math.PI / 2;
    mainLip.position.copy(mouthAnchor);
    headGroup.add(mainLip);

    if (lShape === 'full') {
      const upperLip = new THREE.Mesh(new THREE.CapsuleGeometry(lipR * 0.84, lipLen * 0.86, 5, 8), lipMat);
      upperLip.rotation.z = Math.PI / 2;
      upperLip.position.set(0, mouthAnchor.y + lipR * 1.15, mouthAnchor.z + 0.001);
      headGroup.add(upperLip);
    }
  } else if (lShape === 'serious') {
    const seriousMouth = new THREE.Mesh(
      new THREE.TorusGeometry(headR * 0.135, 0.0038, 6, 12, Math.PI * 0.58),
      lipMat
    );
    seriousMouth.rotation.z = Math.PI * 0.21;
    seriousMouth.rotation.x = 0.20;
    seriousMouth.position.set(0, mouthAnchor.y - headR * 0.055, mouthAnchor.z);
    headGroup.add(seriousMouth);
  } else {
    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(headR * 0.145, isFemale ? 0.0048 : 0.0040, 6, 12, Math.PI * 0.78),
      lipMat
    );
    mouth.rotation.z = Math.PI + Math.PI * 0.11;
    mouth.rotation.x = 0.26;
    mouth.position.copy(mouthAnchor);
    headGroup.add(mouth);
  }

  // --- Рослинність на обличчі (stubble вже намальовано в headTex; вуса й борода строго на +Z через getHeadSurfacePoint!) ---
  if (isMale && p.facialHair !== 'none' && p.facialHair !== 'stubble') {
    const fhGroup = new THREE.Group();
    headGroup.add(fhGroup);

    const fhType = p.facialHair;
    if (fhType === 'mustache' || fhType === 'goatee' || fhType === 'short_beard' || fhType === 'full_beard') {
      const mR = fhType === 'full_beard' ? 0.0085 : 0.0068;
      for (const side of [-1, 1]) {
        const mustArc = makeTaperedTube([
          getHeadSurfacePoint(0, -0.29, 0.94, 0.008),
          getHeadSurfacePoint(side * 0.15, -0.31, 0.92, 0.007),
          getHeadSurfacePoint(side * 0.29, -0.36, 0.85, 0.006)
        ], mR, mR * 0.55, hairMat, 6);
        fhGroup.add(mustArc);
      }
    }

    if (fhType === 'goatee') {
      const chinAnchor = getHeadSurfacePoint(0, -0.72, 0.68, 0.008);
      const chinBeard = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.23, 10, 8), hairMat);
      chinBeard.scale.set(0.95, 1.30, 0.72);
      chinBeard.position.copy(chinAnchor);
      fhGroup.add(chinBeard);
    }

    if (fhType === 'short_beard' || fhType === 'full_beard') {
      const isFull = fhType === 'full_beard';
      const beardR = isFull ? 0.021 : 0.014;
      const off = isFull ? 0.004 : 0.001;
      const beardCurve = [
        getHeadSurfacePoint(-0.88, -0.18, 0.24, off * 0.6),
        getHeadSurfacePoint(-0.68, -0.46, 0.54, off * 0.8),
        getHeadSurfacePoint(-0.34, -0.72, 0.68, off),
        getHeadSurfacePoint(0, -0.80, 0.70, off * 1.1),
        getHeadSurfacePoint(0.34, -0.72, 0.68, off),
        getHeadSurfacePoint(0.68, -0.46, 0.54, off * 0.8),
        getHeadSurfacePoint(0.88, -0.18, 0.24, off * 0.6)
      ];
      fhGroup.add(makeTaperedTube(beardCurve, beardR * 0.65, beardR * 0.65, hairMat, 14));

      // Плавне з'єднання бороди з кутиками вусів без зазору на щоках
      for (const side of [-1, 1]) {
        fhGroup.add(makeTaperedTube([
          getHeadSurfacePoint(side * 0.78, -0.22, 0.42, 0.002),
          getHeadSurfacePoint(side * 0.48, -0.42, 0.74, 0.003),
          getHeadSurfacePoint(side * 0.26, -0.36, 0.86, 0.004)
        ], isFull ? 0.010 : 0.007, 0.006, hairMat, 6));
      }

      const chinCapPos = getHeadSurfacePoint(0, -0.78, 0.68, isFull ? 0.006 : 0.002);
      const chinCap = new THREE.Mesh(new THREE.SphereGeometry(isFull ? 0.036 : 0.026, 10, 8), hairMat);
      chinCap.scale.set(1.10, isFull ? 1.16 : 0.90, 0.80);
      chinCap.position.copy(chinCapPos);
      fhGroup.add(chinCap);
    }
  }

  // --- 2-шарова система 3D-волосся (лінія росту на шкірі — у headTex! hairTop3D ховається під головними уборами, hairLower3D лишається видимим) ---
  const hasTopHat = ['cap', 'beanie', 'beret', 'bandana', 'hat', 'top_hat', 'bike_helmet'].includes(p.hat);
  const hs = p.hairStyle;

  if (hs !== 'bald') {
    const hairGroup = new THREE.Group();
    const hairTop3D = new THREE.Group();
    const hairLower3D = new THREE.Group();
    hairGroup.add(hairTop3D, hairLower3D);
    headGroup.add(hairGroup);

    const addHairCrownDome = (radiusScale = 1.03, yShift = 0.006, phiTheta = Math.PI * 0.42, tiltX = -0.18) => {
      const crownGeo = new THREE.SphereGeometry(headR * radiusScale, 16, 10, 0, Math.PI * 2, 0, phiTheta);
      const crown = new THREE.Mesh(crownGeo, hairMat);
      crown.scale.set(craniumScaleX, craniumScaleY * 1.02, craniumScaleZ);
      crown.rotation.x = tiltX;
      crown.position.set(0, yShift, -0.003);
      crown.castShadow = true;
      hairTop3D.add(crown);
    };

    const addHairNapeLower = (radiusScale = 1.028) => {
      // Строго задня півсфера -Z (phi ∈ [1.06π .. 1.94π]) — ніколи не заходить на щоки й скроні!
      const lowerBackCap = new THREE.Mesh(
        new THREE.SphereGeometry(headR * radiusScale, 14, 8, Math.PI * 1.06, Math.PI * 0.88, Math.PI * 0.34, Math.PI * 0.44),
        hairMat
      );
      lowerBackCap.scale.set(craniumScaleX, craniumScaleY, craniumScaleZ);
      lowerBackCap.position.set(0, 0, -0.005);
      hairLower3D.add(lowerBackCap);
    };

    if (hs === 'buzz') {
      // Тільки текстурний їжачок на headTex — жодних 3D-шоломів, вуха й череп максимально чисті!
    } else if (hs === 'short_fade') {
      // Фейд по боках (у headTex) + щільно посаджений текстурований верх на маківці без щілини
      const fadeTop = new THREE.Mesh(
        new THREE.SphereGeometry(headR * 1.032, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.34),
        hairMat
      );
      fadeTop.scale.set(0.95 * craniumScaleX, 1.06 * craniumScaleY, 1.02 * craniumScaleZ);
      fadeTop.position.set(0, 0.010, -0.002);
      fadeTop.rotation.x = -0.12;
      hairTop3D.add(fadeTop);
      const frontEdge = makeTaperedTube([
        getHeadSurfacePoint(-0.44, 0.72, 0.66, 0.008),
        getHeadSurfacePoint(0, 0.76, 0.74, 0.012),
        getHeadSurfacePoint(0.44, 0.72, 0.66, 0.008)
      ], 0.014, 0.014, hairMat, 7);
      hairTop3D.add(frontEdge);
    } else if (hs === 'side_part') {
      addHairCrownDome(1.028, 0.004, Math.PI * 0.40, -0.22);
      // Яскраво виражений проділ зліва + асиметрична хвиля вправо
      hairTop3D.add(makeTaperedTube([
        getHeadSurfacePoint(-0.26, 0.80, 0.56, 0.014),
        getHeadSurfacePoint(0.28, 0.72, 0.72, 0.022),
        getHeadSurfacePoint(0.76, 0.46, 0.48, 0.014)
      ], 0.024, 0.013, hairMat, 8));
      hairTop3D.add(makeTaperedTube([
        getHeadSurfacePoint(-0.34, 0.76, 0.54, 0.011),
        getHeadSurfacePoint(-0.68, 0.56, 0.50, 0.013),
        getHeadSurfacePoint(-0.88, 0.30, 0.30, 0.008)
      ], 0.017, 0.011, hairMat, 7));
      addHairNapeLower(1.024);
    } else if (hs === 'quiff') {
      addHairCrownDome(1.024, 0.002, Math.PI * 0.38, -0.24);
      // Високий (+4.5–5.5 см) виразний кок/чуб спереду вгору-назад
      const quiffCrest = makeTaperedTube([
        getHeadSurfacePoint(0, 0.64, 0.78, 0.022),
        getHeadSurfacePoint(0, 0.96, 0.46, 0.048),
        getHeadSurfacePoint(0, 0.98, -0.10, 0.032),
        getHeadSurfacePoint(0, 0.78, -0.62, 0.016)
      ], 0.032, 0.024, hairMat, 9);
      quiffCrest.scale.set(1.24, 1.0, 1.0);
      hairTop3D.add(quiffCrest);
      addHairNapeLower(1.022);
    } else if (hs === 'textured_crop') {
      addHairCrownDome(1.035, 0.004, Math.PI * 0.42, -0.20);
      // 5 чітких рваних пасом чубчика на верхній третині чола (суворо вище брів!)
      const lockOffsets = [-0.46, -0.23, 0.0, 0.24, 0.46];
      lockOffsets.forEach((lx, idx) => {
        const dropY = idx % 2 === 0 ? 0.46 : 0.52;
        const lock = makeTaperedTube([
          getHeadSurfacePoint(lx * 0.9, 0.80, 0.56, 0.014),
          getHeadSurfacePoint(lx, 0.62, 0.76, 0.016),
          getHeadSurfacePoint(lx * 1.05, dropY, 0.86, 0.012)
        ], 0.017, 0.010, hairMat, 6);
        hairTop3D.add(lock);
      });
      addHairNapeLower(1.024);
    } else if (hs === 'curly_short') {
      // 22 різнорозмірних кучерів на верхівці та верхній потилиці, вуха та брови відкриті
      const curlCoords = [
        [0, 0.96, 0.34, 0.032], [-0.36, 0.88, 0.40, 0.030], [0.36, 0.88, 0.40, 0.030],
        [-0.64, 0.68, 0.36, 0.028], [0.64, 0.68, 0.36, 0.028],
        [0, 0.72, 0.70, 0.029], [-0.32, 0.66, 0.68, 0.026], [0.32, 0.66, 0.68, 0.026],
        [0, 0.99, -0.10, 0.034], [-0.42, 0.90, -0.12, 0.030], [0.42, 0.90, -0.12, 0.030],
        [-0.76, 0.62, -0.05, 0.027], [0.76, 0.62, -0.05, 0.027],
        [0, 0.84, -0.54, 0.032], [-0.44, 0.72, -0.52, 0.029], [0.44, 0.72, -0.52, 0.029],
        [-0.22, 0.86, 0.56, 0.024], [0.22, 0.86, 0.56, 0.024]
      ];
      for (const [dx, dy, dz, cr] of curlCoords) {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(cr, 8, 6), hairMat);
        curl.position.copy(getHeadSurfacePoint(dx, dy, dz, cr * 0.42));
        hairTop3D.add(curl);
      }
      for (const [dx, dy, dz, cr] of [
        [0, 0.46, -0.88, 0.028], [-0.46, 0.40, -0.78, 0.026],
        [0.46, 0.40, -0.78, 0.026], [-0.78, 0.36, -0.44, 0.022], [0.78, 0.36, -0.44, 0.022]
      ]) {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(cr, 7, 6), hairMat);
        curl.position.copy(getHeadSurfacePoint(dx, dy, dz, cr * 0.38));
        hairLower3D.add(curl);
      }
    } else if (hs === 'slick_back') {
      // Відкритий лоб + поздовжні зачесані назад гребені до потилиці
      for (const rx of [-0.48, -0.24, 0.0, 0.24, 0.48]) {
        const rRad = rx === 0 ? 0.025 : 0.020;
        hairTop3D.add(makeTaperedTube([
          getHeadSurfacePoint(rx * 0.9, 0.66, 0.74, 0.014),
          getHeadSurfacePoint(rx, 0.98, 0.14, 0.018),
          getHeadSurfacePoint(rx * 0.92, 0.68, -0.72, 0.014)
        ], rRad, rRad * 0.85, hairMat, 8));
        hairLower3D.add(makeTaperedTube([
          getHeadSurfacePoint(rx * 0.92, 0.68, -0.72, 0.013),
          getHeadSurfacePoint(rx * 0.75, 0.15, -0.96, 0.010),
          getHeadSurfacePoint(rx * 0.55, -0.28, -0.92, 0.008)
        ], rRad * 0.85, 0.009, hairMat, 6));
      }
    } else if (hs === 'pixie') {
      addHairCrownDome(1.032, 0.005, Math.PI * 0.43, -0.22);
      hairTop3D.add(makeTaperedTube([
        getHeadSurfacePoint(-0.52, 0.68, 0.60, 0.013),
        getHeadSurfacePoint(0.05, 0.66, 0.78, 0.016),
        getHeadSurfacePoint(0.62, 0.54, 0.58, 0.012)
      ], 0.018, 0.014, hairMat, 8));
      addHairNapeLower(1.028);
      for (const side of [-1, 1]) {
        hairLower3D.add(makeTaperedTube([
          getHeadSurfacePoint(side * 0.76, 0.48, 0.24, 0.012),
          getHeadSurfacePoint(side * 0.98, 0.08, 0.04, 0.014),
          getHeadSurfacePoint(side * 0.90, -0.24, 0.02, 0.010)
        ], 0.016, 0.009, hairMat, 6));
      }
    } else if (hs === 'bob' || hs === 'curly_bob') {
      const isCurlyBob = hs === 'curly_bob';
      addHairCrownDome(1.038, 0.006, Math.PI * 0.45, -0.20);
      addHairNapeLower(1.032);
      for (const side of [-1, 1]) {
        const sAnchorTop = getHeadSurfacePoint(side * 0.62, 0.56, 0.22, 0.014);
        const sAnchorMid = getHeadSurfacePoint(side * 0.98, 0.0, 0.02, 0.018);
        hairLower3D.add(makeTaperedTube([
          sAnchorTop,
          sAnchorMid,
          new THREE.Vector3(sAnchorMid.x * 0.98, -headR * 0.78, 0.01),
          new THREE.Vector3(sAnchorMid.x * 0.84, -headR * 0.98, -0.02)
        ], 0.025, isCurlyBob ? 0.027 : 0.019, hairMat, 10));

        const sBackMid = getHeadSurfacePoint(side * 0.94, -0.04, -0.38, 0.016);
        hairLower3D.add(makeTaperedTube([
          getHeadSurfacePoint(side * 0.58, 0.46, -0.22, 0.012),
          sBackMid,
          new THREE.Vector3(sBackMid.x * 0.86, -headR * 0.90, -headR * 0.46)
        ], 0.028, 0.022, hairMat, 8));
      }
      for (let i = -2; i <= 2; i++) {
        const bTop = getHeadSurfacePoint(i * 0.25, 0.42, -0.88, 0.014);
        const bMid = getHeadSurfacePoint(i * 0.28, -0.04, -0.96, 0.016);
        hairLower3D.add(makeTaperedTube([
          bTop,
          bMid,
          new THREE.Vector3(i * 0.032, -headR * 0.88, -headR * 0.82)
        ], 0.026, 0.020, hairMat, 8));
      }
      if (isCurlyBob) {
        for (const side of [-1, 1]) {
          for (let c = 0; c < 3; c++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(0.026, 7, 6), hairMat);
            puff.position.set(side * (earBaseX + 0.012 - c * 0.007), -0.03 - c * 0.042, -0.01 - c * 0.015);
            hairLower3D.add(puff);
          }
        }
      }
    } else if (hs === 'long_straight' || hs === 'long_wavy') {
      const waveAmp = hs === 'long_wavy' ? 0.014 : 0.004;
      addHairCrownDome(1.038, 0.006, Math.PI * 0.45, -0.20);
      addHairNapeLower(1.032);
      for (const side of [-1, 1]) {
        const topP = getHeadSurfacePoint(side * 0.64, 0.54, 0.20, 0.014);
        const midP = getHeadSurfacePoint(side * 0.99, -0.02, -0.04, 0.018);
        hairLower3D.add(makeTaperedTube([
          topP,
          midP,
          new THREE.Vector3(midP.x + side * waveAmp, -0.14, -0.03),
          new THREE.Vector3(midP.x * 0.96, -0.26, -0.07)
        ], 0.023, 0.015, hairMat, 10));
      }
      for (let i = -2; i <= 2; i++) {
        const bTop = getHeadSurfacePoint(i * 0.26, 0.40, -0.88, 0.014);
        const bMid = getHeadSurfacePoint(i * 0.30, -0.06, -0.95, 0.018);
        hairLower3D.add(makeTaperedTube([
          bTop,
          bMid,
          new THREE.Vector3(i * 0.044 + (i % 2 ? waveAmp : -waveAmp), -0.18, -0.136),
          new THREE.Vector3(i * 0.042, -0.31, -0.128)
        ], 0.029, 0.017, hairMat, 10));
      }
    } else if (hs === 'ponytail' || hs === 'low_ponytail') {
      addHairCrownDome(1.034, 0.005, Math.PI * 0.44, -0.22);
      addHairNapeLower(1.032);
      const isHigh = hs === 'ponytail' && !hasTopHat;
      const tailOrigin = getHeadSurfacePoint(0, isHigh ? 0.28 : -0.42, isHigh ? -0.96 : -0.90, 0.010);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 6, 12), accMat);
      tie.rotation.x = Math.PI / 2 - 0.5;
      tie.position.copy(tailOrigin);
      hairLower3D.add(tie);

      hairLower3D.add(makeTaperedTube([
        tailOrigin,
        new THREE.Vector3(0, tailOrigin.y - 0.03, tailOrigin.z - 0.036),
        new THREE.Vector3(0, tailOrigin.y - 0.14, tailOrigin.z - 0.048),
        new THREE.Vector3(0, tailOrigin.y - 0.25, tailOrigin.z - 0.034)
      ], 0.030, 0.012, hairMat, 10));
    } else if (hs === 'bun') {
      addHairCrownDome(1.034, 0.005, Math.PI * 0.44, -0.22);
      addHairNapeLower(1.032);
      const bunOrigin = getHeadSurfacePoint(0, hasTopHat ? -0.34 : 0.72, hasTopHat ? -0.92 : -0.68, 0.028);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0075, 6, 14), accMat);
      tie.rotation.x = Math.PI / 2 - 0.75;
      tie.position.set(0, bunOrigin.y - 0.010, bunOrigin.z + 0.012);
      hairLower3D.add(tie);

      const bunMain = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 9), hairMat);
      bunMain.scale.set(1.06, 0.92, 0.96);
      bunMain.position.copy(bunOrigin);
      bunMain.castShadow = true;
      hairLower3D.add(bunMain);
    } else if (hs === 'braids' || hs === 'single_braid') {
      addHairCrownDome(1.034, 0.005, Math.PI * 0.44, -0.22);
      addHairNapeLower(1.032);

      const addWovenBraid = (ctrlPts, startR, endR, segCount, bandColorMat) => {
        const curve = new THREE.CatmullRomCurve3(ctrlPts);
        const topTiePt = curve.getPointAt(0.05);
        const topTan = curve.getTangentAt(0.05);
        const topTie = new THREE.Mesh(new THREE.TorusGeometry(startR * 0.92, 0.0038, 6, 12), bandColorMat);
        topTie.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), topTan);
        topTie.position.copy(topTiePt);
        hairLower3D.add(topTie);

        const botTieT = 0.87;
        const botTiePt = curve.getPointAt(botTieT);
        const botTan = curve.getTangentAt(botTieT);
        const botTie = new THREE.Mesh(new THREE.TorusGeometry(THREE.MathUtils.lerp(startR, endR, botTieT) * 0.98, 0.0035, 6, 12), bandColorMat);
        botTie.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), botTan);
        botTie.position.copy(botTiePt);
        hairLower3D.add(botTie);

        const upRef = new THREE.Vector3(0, 0, 1);
        for (let s = 0; s < segCount; s++) {
          const t = (s / (segCount - 1)) * botTieT;
          const pt = curve.getPointAt(t);
          const tan = curve.getTangentAt(t).normalize();
          const r = THREE.MathUtils.lerp(startR, endR, t);
          const lat = new THREE.Vector3().crossVectors(tan, upRef);
          if (lat.lengthSq() < 0.001) lat.set(1, 0, 0);
          else lat.normalize();

          for (const strandSide of [-1, 1]) {
            const lobe = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), hairMat);
            lobe.scale.set(1.06, 0.72, 0.76);
            lobe.position.copy(pt).addScaledVector(lat, strandSide * r * 0.34);
            lobe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
            lobe.rotateZ(strandSide * 0.42);
            hairLower3D.add(lobe);
          }
        }

        // М'який звужений пензлик на кінчику нижче резинки
        const tipEnd = curve.getPointAt(1.0);
        const tassel = makeTaperedTube([botTiePt, curve.getPointAt(0.94), tipEnd], endR * 0.92, endR * 0.25, hairMat, 5);
        hairLower3D.add(tassel);
      };

      if (hs === 'braids') {
        for (const side of [-1, 1]) {
          // Корінь суворо ПОЗАДУ вух (z << earZ) та ближче до центру на потиличній зоні
          const bStart = getHeadSurfacePoint(side * 0.56, -0.32, -0.76, 0.010);
          addWovenBraid([
            bStart,
            new THREE.Vector3(side * 0.088, bStart.y - 0.068, bStart.z + 0.028),
            new THREE.Vector3(side * 0.100, bStart.y - 0.145, -0.012),
            new THREE.Vector3(side * 0.095, bStart.y - 0.228, 0.036)
          ], 0.016, 0.0095, 11, accMat);
        }
      } else {
        const bStart = getHeadSurfacePoint(0, -0.34, -0.94, 0.010);
        addWovenBraid([
          bStart,
          new THREE.Vector3(0, bStart.y - 0.075, bStart.z - 0.018),
          new THREE.Vector3(0, bStart.y - 0.165, bStart.z - 0.022),
          new THREE.Vector3(0, bStart.y - 0.255, bStart.z - 0.012)
        ], 0.021, 0.011, 12, accMat);
      }
    }

    // Під кепкою/біні/беретом ховаємо ТІЛЬКИ hairTop3D; лінія росту у headTex та hairLower3D лишаються суцільними!
    if (hasTopHat) {
      hairTop3D.visible = false;
      hairLower3D.position.y = -0.008;
    }
  }

  // --- Слот 1: Окуляри (лінзи й дужки прив'язані до eyePos та earTopAttach!) ---
  if (p.glasses !== 'none') {
    const isSun = p.glasses === 'sunglasses';
    const isRound = p.glasses === 'round';
    const isRect = p.glasses === 'rect';
    const glassZ = eyeZ + headR * 0.145;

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

      const templeMid = getHeadSurfacePoint(side * 0.95, 0.05, 0.30, 0.010);
      const temple = makeTaperedTube([
        new THREE.Vector3(gx + side * headR * 0.19, eyeY + 0.004, glassZ - 0.002),
        templeMid,
        new THREE.Vector3(side * (earTopAttach.x - 0.002), earTopAttach.y, earTopAttach.z)
      ], 0.0032, 0.0030, frameMat, 6);
      headGroup.add(temple);
    }

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(headR * 0.28, 0.0048, 0.0048), frameMat);
    bridge.position.set(0, eyeY + 0.003, glassZ);
    headGroup.add(bridge);
  }

  // --- Слот 2: Головний убір (суворо вище брів і окулярів за реальними точками поверхні голови!) ---
  const browFrontAnchor = getHeadSurfacePoint(0, 0.21, 0.98, 0.012);
  const browTopY = browFrontAnchor.y + 0.008;
  const hatRimY = Math.max(browTopY + 0.018, headR * 0.44 * craniumScaleY);
  const hatCrownY = getHeadSurfacePoint(0, 1.0, 0, 0).y;
  const hatRx = Math.abs(getHeadSurfacePoint(1.0, 0.35, 0, 0.014).x);
  const hatRz = Math.abs(getHeadSurfacePoint(0, 0.35, 1.0, 0.014).z);

  if (p.hat === 'cap') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
      accMat
    );
    dome.scale.set(hatRx * 1.01, hatCrownY - hatRimY + 0.018, hatRz * 1.02);
    dome.position.set(0, hatRimY - 0.001, -0.004);
    dome.rotation.x = -0.10;
    headGroup.add(dome);

    const topBtn = new THREE.Mesh(new THREE.SphereGeometry(0.008, 7, 6), accMat);
    topBtn.position.set(0, hatCrownY + 0.016, -0.012);
    headGroup.add(topBtn);

    // Вигнутий округлий козирок суворо вище брів та окулярів
    const visorGeo = new THREE.BoxGeometry(hatRx * 1.88, 0.008, 0.106, 14, 1, 6);
    const vPos = visorGeo.attributes.position;
    for (let i = 0; i < vPos.count; i++) {
      let vx = vPos.getX(i);
      let vy = vPos.getY(i);
      let vz = vPos.getZ(i);
      const nx = THREE.MathUtils.clamp(vx / (hatRx * 0.94), -1, 1);
      vy -= nx * nx * 0.013;
      if (vz > 0) {
        vz *= 0.22 + 0.78 * Math.cos(nx * Math.PI * 0.46);
      }
      vPos.setXYZ(i, vx, vy, vz);
    }
    visorGeo.computeVertexNormals();
    const visor = new THREE.Mesh(visorGeo, accMat);
    visor.position.set(0, hatRimY + 0.011, hatRz * 0.76);
    visor.rotation.x = -0.06;
    headGroup.add(visor);
  } else if (p.hat === 'beanie') {
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.50),
      accMat
    );
    beanie.scale.set(hatRx * 1.00, hatCrownY - hatRimY + 0.022, hatRz * 1.01);
    beanie.position.set(0, hatRimY + 0.002, -0.006);
    beanie.rotation.x = -0.14;
    headGroup.add(beanie);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.013, 7, 22), accMat);
    cuff.rotation.x = Math.PI / 2 - 0.14;
    cuff.scale.set(hatRx * 1.01, hatRz * 1.02, 1.0);
    cuff.position.set(0, hatRimY + 0.014, -0.006);
    headGroup.add(cuff);

    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.026, 9, 7), accMat);
    pom.position.set(0, hatCrownY + 0.030, -0.026);
    headGroup.add(pom);
  } else if (p.hat === 'beret' && isFemale) {
    const beretGroup = new THREE.Group();
    beretGroup.position.set(-0.010, hatRimY + 0.028, -0.008);
    beretGroup.rotation.z = 0.16;
    beretGroup.rotation.x = -0.14;
    headGroup.add(beretGroup);

    const beretBand = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.013, 7, 22), accMat);
    beretBand.rotation.x = Math.PI / 2;
    beretBand.scale.set(hatRx * 0.99, hatRz * 0.99, 1.0);
    beretBand.position.set(0.006, -0.016, 0.002);
    beretGroup.add(beretBand);

    const beretCrown = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10), accMat);
    beretCrown.scale.set(hatRx * 1.15, 0.056, hatRz * 1.13);
    beretCrown.position.set(-0.008, 0.010, -0.004);
    beretGroup.add(beretCrown);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.020, 5), accMat);
    stem.position.set(-0.010, 0.058, -0.006);
    beretGroup.add(stem);
  } else if (p.hat === 'bandana') {
    const kerchief = new THREE.Mesh(
      new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.46),
      accMat
    );
    kerchief.scale.set(hatRx * 0.96, hatCrownY - hatRimY + 0.008, hatRz * 0.97);
    kerchief.position.set(0, hatRimY + 0.002, -0.003);
    kerchief.rotation.x = -0.12;
    headGroup.add(kerchief);

    const frontBand = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.011, 7, 22), accMat);
    frontBand.rotation.x = Math.PI / 2 - 0.12;
    frontBand.scale.set(hatRx * 0.97, hatRz * 0.98, 1.0);
    frontBand.position.set(0, hatRimY + 0.008, -0.003);
    headGroup.add(frontBand);

    // Вузол і два короткі кінці тканини ззаду на потилиці (-Z)
    const knotPos = new THREE.Vector3(0, hatRimY - 0.016, -(hatRz * 0.98 + 0.004));
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 7), accMat);
    knot.scale.set(1.15, 0.95, 0.85);
    knot.position.copy(knotPos);
    headGroup.add(knot);

    for (const side of [-1, 1]) {
      const tail = makeTaperedTube([
        knotPos,
        new THREE.Vector3(side * 0.018, knotPos.y - 0.032, knotPos.z - 0.010),
        new THREE.Vector3(side * 0.030, knotPos.y - 0.068, knotPos.z - 0.006)
      ], 0.011, 0.006, accMat, 5);
      headGroup.add(tail);
    }
  } else if (p.hat === 'hat') {
    const hatGrp = new THREE.Group();
    hatGrp.position.set(0, hatRimY + 0.012, -0.004);
    hatGrp.rotation.x = -0.08;
    headGroup.add(hatGrp);

    // Широкі фігурні поля (нормалі назовні: від внутрішнього краю до зовнішнього вигину)
    const brimPts = [
      new THREE.Vector2(0.92, 0.000),
      new THREE.Vector2(1.24, -0.004),
      new THREE.Vector2(1.48, 0.006),
      new THREE.Vector2(1.50, 0.013),
      new THREE.Vector2(1.24, 0.004),
      new THREE.Vector2(0.92, 0.006)
    ];
    const brimGeo = new THREE.LatheGeometry(brimPts, 24);
    brimGeo.computeVertexNormals();
    const brim = new THREE.Mesh(brimGeo, accMat);
    brim.scale.set(hatRx, 1, hatRz);
    hatGrp.add(brim);

    // Тулія федори (знизу вгору)
    const crownPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.96, 0.000),
      new THREE.Vector2(0.86, 0.072),
      new THREE.Vector2(0.76, 0.098),
      new THREE.Vector2(0.001, 0.092)
    ];
    const crownGeo = new THREE.LatheGeometry(crownPts, 22);
    crownGeo.computeVertexNormals();
    const crown = new THREE.Mesh(crownGeo, accMat);
    crown.scale.set(hatRx, 1, hatRz);
    hatGrp.add(crown);

    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(hatRx * 0.94, hatRx * 0.97, 0.018, 22, 1, true),
      frameMat
    );
    ribbon.scale.set(1, 1, hatRz / hatRx);
    ribbon.position.set(0, 0.013, 0);
    hatGrp.add(ribbon);
  } else if (p.hat === 'top_hat') {
    const topHatGrp = new THREE.Group();
    topHatGrp.position.set(0, hatRimY + 0.012, -0.004);
    topHatGrp.rotation.x = -0.06;
    headGroup.add(topHatGrp);

    const tBrimPts = [
      new THREE.Vector2(0.92, 0.000),
      new THREE.Vector2(1.20, -0.002),
      new THREE.Vector2(1.33, 0.014),
      new THREE.Vector2(1.32, 0.020),
      new THREE.Vector2(1.18, 0.006),
      new THREE.Vector2(0.92, 0.006)
    ];
    const tBrimGeo = new THREE.LatheGeometry(tBrimPts, 24);
    tBrimGeo.computeVertexNormals();
    const tBrim = new THREE.Mesh(tBrimGeo, accMat);
    tBrim.scale.set(hatRx, 1, hatRz);
    topHatGrp.add(tBrim);

    const cylH = 0.175;
    const cylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(hatRx * 1.03, hatRx * 0.93, cylH, 24),
      accMat
    );
    cylinder.scale.set(1, 1, hatRz / hatRx);
    cylinder.position.set(0, cylH * 0.5, 0);
    topHatGrp.add(cylinder);

    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(hatRx * 0.95, hatRx * 0.94, 0.024, 24, 1, true),
      frameMat
    );
    ribbon.scale.set(1, 1, hatRz / hatRx);
    ribbon.position.set(0, 0.016, 0);
    topHatGrp.add(ribbon);
  } else if (p.hat === 'bike_helmet') {
    const helmetGrp = new THREE.Group();
    helmetGrp.position.set(0, hatRimY + 0.004, -0.008);
    helmetGrp.rotation.x = -0.08;
    headGroup.add(helmetGrp);

    const shellH = hatCrownY - hatRimY + 0.030;
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.49),
      accMat
    );
    shell.scale.set(hatRx * 1.12, shellH, hatRz * 1.22);
    helmetGrp.add(shell);

    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.010, 6, 22), frameMat);
    innerRim.rotation.x = Math.PI / 2;
    innerRim.scale.set(hatRx * 1.10, hatRz * 1.20, 1);
    helmetGrp.add(innerRim);

    // Вентиляційні темні прорізи/смуги зверху шолома
    for (const vx of [-0.046, 0, 0.046]) {
      const vent = new THREE.Mesh(
        new THREE.TorusGeometry(1.0, 0.0055, 5, 14, Math.PI * 0.58),
        frameMat
      );
      vent.rotation.y = Math.PI / 2;
      vent.rotation.z = Math.PI * 0.21;
      const archScale = 1 - Math.abs(vx) * 2.1;
      vent.scale.set(hatRz * 1.20 * archScale, shellH * 1.015 * archScale, 1);
      vent.position.set(vx, 0.002, 0);
      helmetGrp.add(vent);
    }

    // Короткий захисний козирок шолома вище брів та окулярів
    const hVisorGeo = new THREE.BoxGeometry(hatRx * 1.56, 0.008, 0.052, 10, 1, 4);
    const hvPos = hVisorGeo.attributes.position;
    for (let i = 0; i < hvPos.count; i++) {
      let vx = hvPos.getX(i);
      let vy = hvPos.getY(i);
      let vz = hvPos.getZ(i);
      const nx = THREE.MathUtils.clamp(vx / (hatRx * 0.78), -1, 1);
      vy -= nx * nx * 0.008;
      if (vz > 0) vz *= 0.28 + 0.72 * Math.cos(nx * Math.PI * 0.46);
      hvPos.setXYZ(i, vx, vy, vz);
    }
    hVisorGeo.computeVertexNormals();
    const hVisor = new THREE.Mesh(hVisorGeo, frameMat);
    hVisor.position.set(0, 0.008, hatRz * 1.12);
    hVisor.rotation.x = 0.04;
    helmetGrp.add(hVisor);

    // Бокові Y-ремінці позаду окулярів/вусів та застібка під підборіддям
    const beardPad = p.facialHair === 'full_beard' ? 0.022 : p.facialHair === 'short_beard' ? 0.015 : 0.009;
    const chinBucklePt = getHeadSurfacePoint(0, -0.96, 0.26, beardPad);
    for (const side of [-1, 1]) {
      const templeFront = new THREE.Vector3(side * hatRx * 1.00, hatRimY + 0.004, hatRz * 0.22);
      const templeBack = new THREE.Vector3(side * hatRx * 0.96, hatRimY + 0.004, -hatRz * 0.34);
      const yJoin = getHeadSurfacePoint(side * 0.90, -0.36, 0.32, 0.012);
      const jawUnder = getHeadSurfacePoint(side * 0.56, -0.76, 0.36, beardPad * 0.95);

      headGroup.add(makeTaperedTube([templeFront, yJoin], 0.0036, 0.0036, frameMat, 5));
      headGroup.add(makeTaperedTube([templeBack, yJoin], 0.0036, 0.0036, frameMat, 5));
      headGroup.add(makeTaperedTube([yJoin, jawUnder, chinBucklePt], 0.0038, 0.0038, frameMat, 6));
    }
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.010, 0.014), frameMat);
    buckle.position.copy(chinBucklePt);
    headGroup.add(buckle);
  } else if ((p.hat === 'headband' || p.hat === 'bow_band') && isFemale) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.010, 6, 18, Math.PI), accMat);
    band.rotation.x = -0.22;
    band.scale.set(hatRx * 0.95, hatRz * 0.94, 1.0);
    band.position.set(0, hatRimY + 0.005, 0.006);
    headGroup.add(band);

    if (p.hat === 'bow_band') {
      for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.034, 4), accMat);
        wing.rotation.z = side * (Math.PI / 2);
        wing.position.set(0.045 + side * 0.016, hatCrownY + 0.010, hatRz * 0.44);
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

    const comb = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.005, 5, 12, Math.PI), goldMat);
    comb.rotation.x = -Math.PI * 0.35;
    comb.position.set(0, headR * 0.74, -headR * 0.64);
    headGroup.add(comb);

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
    const band = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.14 * Math.max(1.0, craniumScaleX), 0.010, 7, 18, Math.PI), frameMat);
    band.position.set(0, 0.005, -0.005);
    headGroup.add(band);
    for (const side of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.024, 12), frameMat);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(side * (earBaseX + 0.016), earY, earZ);
      headGroup.add(cup);
      const pad = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.0085, 6, 12), accMat);
      pad.rotation.y = Math.PI / 2;
      pad.position.set(side * (earBaseX + 0.009), earY, earZ);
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
    const sBand = new THREE.Mesh(new THREE.TorusGeometry(headR * 1.05, 0.011, 6, 18), accMat);
    sBand.rotation.x = Math.PI / 2 - 0.15;
    sBand.scale.set(craniumScaleX, craniumScaleZ, 1.0);
    sBand.position.set(0, 0.040, 0.0);
    headGroup.add(sBand);
  } else if ((ex === 'stud_earrings' || ex === 'hoop_earrings') && isFemale) {
    for (const side of [-1, 1]) {
      if (ex === 'stud_earrings') {
        const stud = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 6, 5), goldMat);
        stud.position.set(side * (earBaseX + 0.004), earY - headR * 0.14, earZ + 0.003);
        headGroup.add(stud);
      } else {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0028, 5, 12), goldMat);
        hoop.rotation.y = Math.PI / 2;
        hoop.position.set(side * (earBaseX + 0.004), earY - headR * 0.20, earZ + 0.003);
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
    const clipPos = getHeadSurfacePoint(0.76, 0.56, 0.36, 0.012);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.034), goldMat);
    clip.position.copy(clipPos);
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
  const nameplateAnchorY = p.hat === 'top_hat'
    ? 1.07
    : ['hat', 'beanie', 'bike_helmet'].includes(p.hat)
      ? 0.96
      : 0.90;
  nameplateAnchor.position.set(0, nameplateAnchorY, 0);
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
    }, 5000);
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
      if (coatHemStanding) coatHemStanding.visible = false;
      if (coatHemSeated) coatHemSeated.visible = true;
    } else {
      hipPivot.position.y = 0.79;
      hipPivot.position.z = 0;
      torsoGroup.rotation.x = 0;
      leftLeg.thighPivot.rotation.x = 0;
      rightLeg.thighPivot.rotation.x = 0;
      leftLeg.kneePivot.rotation.x = 0;
      rightLeg.kneePivot.rotation.x = 0;

      leftArm.armPivot.rotation.set(0, 0, -standAbductZ);
      leftArm.elbowPivot.rotation.x = standElbowX;
      if (!handRaised) {
        rightArm.armPivot.rotation.set(0, 0, standAbductZ);
        rightArm.elbowPivot.rotation.x = standElbowX;
      }

      if (skirtStandGroup) skirtStandGroup.visible = true;
      if (skirtSeatGroup) skirtSeatGroup.visible = false;
      if (coatHemStanding) coatHemStanding.visible = true;
      if (coatHemSeated) coatHemSeated.visible = false;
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
      leftArm.armPivot.rotation.z = -standAbductZ;
      leftArm.armPivot.rotation.y = 0;
      leftArm.elbowPivot.rotation.x = Math.min(standElbowX, -0.22);
    } else if (!isSeated) {
      leftLeg.thighPivot.rotation.x = THREE.MathUtils.lerp(leftLeg.thighPivot.rotation.x, 0, t);
      rightLeg.thighPivot.rotation.x = THREE.MathUtils.lerp(rightLeg.thighPivot.rotation.x, 0, t);
      leftLeg.kneePivot.rotation.x = THREE.MathUtils.lerp(leftLeg.kneePivot.rotation.x, 0, t);
      rightLeg.kneePivot.rotation.x = THREE.MathUtils.lerp(rightLeg.kneePivot.rotation.x, 0, t);

      leftArm.armPivot.rotation.x = THREE.MathUtils.lerp(leftArm.armPivot.rotation.x, 0, t);
      leftArm.armPivot.rotation.z = THREE.MathUtils.lerp(leftArm.armPivot.rotation.z, -standAbductZ, t);
      leftArm.armPivot.rotation.y = THREE.MathUtils.lerp(leftArm.armPivot.rotation.y, 0, t);
      leftArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(leftArm.elbowPivot.rotation.x, standElbowX, t);
    } else {
      // Ліва рука завжди акуратно лежить НА стільниці парти (за точною ІК)
      leftArm.armPivot.rotation.x = THREE.MathUtils.lerp(leftArm.armPivot.rotation.x, seatedArmIK.armX, t);
      leftArm.armPivot.rotation.z = THREE.MathUtils.lerp(leftArm.armPivot.rotation.z, 0.08, t);
      leftArm.armPivot.rotation.y = THREE.MathUtils.lerp(leftArm.armPivot.rotation.y, 0.20, t);
      leftArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(leftArm.elbowPivot.rotation.x, seatedArmIK.elbowX, t);
    }

    const walkRightX = isWalking && !isSeated ? Math.sin(walkPhase) * 0.58 : 0;
    const targetRArmX = handRaised ? -2.28 : (isSeated ? seatedArmIK.armX : walkRightX);
    const targetRArmZ = handRaised ? -0.22 : (isSeated ? -0.08 : standAbductZ);
    const targetRArmY = handRaised ? 0.08 : (isSeated ? -0.20 : 0);
    const targetRElbowX = handRaised
      ? -0.46
      : isSeated
        ? seatedArmIK.elbowX
        : isWalking
          ? Math.min(standElbowX, -0.22)
          : standElbowX;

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
      const hasActiveSignal = st.handRaised || st.speaking || Boolean(st.reaction);
      const canShowBase = ((showNameplates && av.isNameplateVisible()) || hasActiveSignal) && av.group.visible && Boolean(camera);

      if (!canShowBase) {
        if (entry.lastDisplay !== 'none') {
          entry.el.style.display = 'none';
          entry.lastDisplay = 'none';
        }
        continue;
      }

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
      if (st.reaction) cls += ' is-reaction';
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
export function initAvatarEditor({
  fixedRole = null,
  saveLabel = '',
  hideInspect = false,
  onEnter,
  onInspectWithoutAvatar
} = {}) {
  const modal = document.getElementById('avatar-modal');
  const closeBtn = document.getElementById('avatar-modal-close');
  const previewCanvas = document.getElementById('avatar-preview-canvas');
  const randomBtn = document.getElementById('avatar-random-btn');
  const previewPoseBtns = document.querySelectorAll('[data-preview-pose]');

  const roleSwitchWrap = document.querySelector('.avatar-role-switch');
  const roleBtns = document.querySelectorAll('[data-role-choice]');
  const teacherEntryBox = document.getElementById('teacher-entry-mode');
  const teacherPosBtns = document.querySelectorAll('[data-teacher-pos]');

  const tabBtns = document.querySelectorAll('[data-editor-tab]');
  const tabPanels = document.querySelectorAll('[data-editor-panel]');

  const nameInput = document.getElementById('avatar-name');
  const groupInput = document.getElementById('avatar-group');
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
  if (enterBtn && saveLabel) {
    enterBtn.textContent = saveLabel;
  }
  if (inspectBtn && hideInspect) {
    inspectBtn.hidden = true;
  }

  let profile =
    loadSavedProfile(fixedRole) ||
    createDefaultProfile('male', fixedRole || 'student');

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

    pScene.add(new THREE.HemisphereLight(0xffffff, 0xb8c8c0, 0.82));
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.45);
    keyLight.position.set(2.1, 2.0, 2.1);
    pScene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xeef6ff, 0.45);
    fillLight.position.set(-1.8, 0.8, 1.8);
    pScene.add(fillLight);
    const rim = new THREE.DirectionalLight(0xd9f0ff, 0.75);
    rim.position.set(-1.6, 1.7, -2.1);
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

    const isTopHat = profile.hat === 'top_hat';
    const isMidHat = ['beanie', 'hat', 'bike_helmet'].includes(profile.hat);

    if (isSit) {
      previewAvatar.setSeated(true, {
        role: 'student',
        deskTopY: 0.74,
        position: { x: 0, y: 0.44, z: 0 },
        lookAt: { x: 0, y: 0.44, z: 1 }
      });
      camPosTarget.set(0, isTopHat ? 0.96 : 0.92, isTopHat ? 2.62 : 2.38);
      camLookTarget.set(0, isTopHat ? 0.74 : 0.70, 0.12);
    } else if (previewPose === 'face') {
      previewAvatar.setSeated(false);
      const scale = profile.ageGroup === 'teen' ? 0.94 : profile.ageGroup === 'adult' ? 1.04 : 1.0;
      const headY = 1.47 * scale;
      const extraY = isTopHat ? 0.075 * scale : isMidHat ? 0.025 * scale : 0;
      const faceDist = isTopHat ? 1.06 : isMidHat ? 0.92 : 0.82;
      camPosTarget.set(0, headY - 0.01 + extraY, faceDist);
      camLookTarget.set(0, headY - 0.01 + extraY, 0);
    } else {
      previewAvatar.setSeated(false);
      const bodyY = isTopHat ? 1.02 : isMidHat ? 0.98 : 0.96;
      const lookY = isTopHat ? 0.90 : isMidHat ? 0.86 : 0.84;
      const bodyDist = isTopHat ? 3.06 : isMidHat ? 2.86 : 2.75;
      camPosTarget.set(0, bodyY, bodyDist);
      camLookTarget.set(0, lookY, 0);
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
    else if (mode === 'face') previewYaw = 0.28;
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
    if (groupInput) groupInput.value = profile.group || '';
    if (ageSelect) ageSelect.value = profile.ageGroup;
    renderSwatches();
  }

  function readProfileFromInputs(changedEl = null) {
    const prevOutfit = profile.outfitStyle;
    profile.displayName = nameInput ? nameInput.value.trim() : profile.displayName;
    profile.accountName = profile.displayName || (profile.role === 'teacher' ? 'Вчитель' : 'Учень');
    if (groupInput) profile.group = groupInput.value.trim();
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
  const urlRole = urlParams.get('role');
  const isStudentInvite = fixedRole === 'student' || urlRole === 'student';
  const isTeacherInvite = fixedRole === 'teacher' || urlRole === 'teacher';
  if (fixedRole && roleSwitchWrap) {
    roleSwitchWrap.hidden = true;
  }
  if (isStudentInvite) {
    profile.role = 'student';
    if (profile.ageGroup === 'adult') profile.ageGroup = 'teen';
    roleBtns.forEach((btn) => {
      if (btn.dataset.roleChoice === 'teacher') {
        btn.hidden = true;
      }
    });
  } else if (isTeacherInvite) {
    profile.role = 'teacher';
    profile.ageGroup = 'adult';
  } else if (urlParams.get('session')) {
    profile.role = 'student';
    if (profile.ageGroup === 'adult') profile.ageGroup = 'teen';
  }
  roleBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.roleChoice === profile.role));
  syncTeacherControls();

  roleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (fixedRole) return;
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
    nameInput, groupInput, ageSelect, hairSelect, facialHairSelect,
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

  let allowModalClose = true;

  function open({ allowClose = true } = {}) {
    if (!modal) return;
    allowModalClose = Boolean(allowClose);
    if (closeBtn) closeBtn.hidden = !allowModalClose;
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
      const saved = saveProfile(profile);
      profile = saved;
      close();
      onEnter?.({ ...saved });
    });
  }

  if (inspectBtn) {
    inspectBtn.addEventListener('click', () => {
      close();
      onInspectWithoutAvatar?.();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (allowModalClose) close();
    });
  }

  return {
    open,
    close,
    getProfile: () => ({ ...profile }),
    hasSavedProfile: () => Boolean(loadSavedProfile(fixedRole))
  };
}
