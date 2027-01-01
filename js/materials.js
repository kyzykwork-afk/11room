import * as THREE from 'three';

/**
 * Допоміжна функція для створення CanvasTexture з потрібними параметрами фільтрації та колірного простору.
 */
function makeTexture(canvas, {
  isColor = true,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 4
} = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Генерує процедурні карти (map, bumpMap, roughnessMap) для теплого ламінату під дерево.
 */
function createWoodFloorTextures(anisotropy) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  const cols = 4;
  const rows = 6;
  const plankW = size / cols;
  const plankH = size / rows;
  const palette = ['#785233', '#825a39', '#8a613f', '#926742', '#7d5636'];

  // Тонкі шви між планками ламінату
  cCtx.fillStyle = '#5c3d24';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#555555';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#c8c8c8'; // ~0.78 шорсткість швів
  rCtx.fillRect(0, 0, size, size);

  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let row = 0; row < rows; row++) {
    const offset = (row % 2) * (plankW * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * plankW + offset;
      const y = row * plankH;
      const color = palette[Math.floor(rand() * palette.length)];

      // Колір дошки
      cCtx.fillStyle = color;
      cCtx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

      // Висота дошки для bump
      bCtx.fillStyle = '#c8c8c8';
      bCtx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

      // Сатинова шорсткість ламінату (~0.38–0.46)
      const rVal = Math.floor(96 + rand() * 22);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

      // Волокна деревини
      for (let g = 0; g < 12; g++) {
        const gy = y + 3 + rand() * (plankH - 6);
        cCtx.fillStyle = rand() > 0.5 ? 'rgba(65, 40, 20, 0.10)' : 'rgba(230, 190, 140, 0.08)';
        cCtx.fillRect(x + 1, gy, plankW - 2, 1.5);

        bCtx.fillStyle = 'rgba(155, 155, 155, 0.30)';
        bCtx.fillRect(x + 1, gy, plankW - 2, 1);
      }
    }
  }

  return {
    map: makeTexture(colorCanvas, { isColor: true, repeatX: 3.5, repeatY: 4.5, anisotropy }),
    bumpMap: makeTexture(bumpCanvas, { isColor: false, repeatX: 3.5, repeatY: 4.5, anisotropy }),
    roughnessMap: makeTexture(roughCanvas, { isColor: false, repeatX: 3.5, repeatY: 4.5, anisotropy })
  };
}

/**
 * Генерує текстури фактурних вінілових шпалер (теплий сіро-бежевий відтінок як у кабінеті №11)
 * із рельєфним зерном і легким AO-градієнтом біля підлоги та стелі.
 */
function createWallTextures(anisotropy) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  // Базовий теплий сіро-бежевий тон із комфортним контрастом до білої стелі та рам
  cCtx.fillStyle = '#b3aa9c';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let seed = 101;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // М'які плямисті волокна вінілових шпалер
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 2 + rand() * 5;
    const h = 1 + rand() * 3;
    const alpha = 0.05 + rand() * 0.07;
    cCtx.fillStyle = rand() > 0.48
      ? `rgba(224, 217, 206, ${alpha})`
      : `rgba(108, 99, 88, ${alpha})`;
    cCtx.fillRect(x, y, w, h);

    const bv = Math.floor(96 + rand() * 64);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Тонкі вертикальні волокнисті штрихи рельєфу
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 4 + rand() * 10;
    cCtx.fillStyle = rand() > 0.5 ? 'rgba(95, 86, 76, 0.06)' : 'rgba(235, 230, 220, 0.05)';
    cCtx.fillRect(x, y, 1, len);
  }

  // Чіткіше вертикальне затемнення біля стелі та підлоги (AO) для об'єму кутів
  const aoGrad = cCtx.createLinearGradient(0, 0, 0, size);
  aoGrad.addColorStop(0, 'rgba(42, 38, 32, 0.22)');
  aoGrad.addColorStop(0.08, 'rgba(42, 38, 32, 0.0)');
  aoGrad.addColorStop(0.91, 'rgba(42, 38, 32, 0.0)');
  aoGrad.addColorStop(1, 'rgba(42, 38, 32, 0.24)');
  cCtx.fillStyle = aoGrad;
  cCtx.fillRect(0, 0, size, size);

  const map = makeTexture(colorCanvas, { isColor: true, repeatX: 5, repeatY: 1, anisotropy });
  map.wrapT = THREE.ClampToEdgeWrapping;
  const bumpMap = makeTexture(bumpCanvas, { isColor: false, repeatX: 6, repeatY: 2, anisotropy });

  return { map, bumpMap };
}

/**
 * Генерує деталізовану текстуру клавіатури з клавішами, пробілом, стрілками та цифровим блоком.
 */
function createKeyboardTextures(anisotropy) {
  const w = 512;
  const h = 192;
  const cCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  cCanvas.width = bCanvas.width = w;
  cCanvas.height = bCanvas.height = h;

  const cCtx = cCanvas.getContext('2d');
  const bCtx = bCanvas.getContext('2d');

  // Корпус клавіатури
  cCtx.fillStyle = '#1b1e22';
  cCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#303030';
  bCtx.fillRect(0, 0, w, h);

  const drawKey = (x, y, kw, kh) => {
    cCtx.fillStyle = '#343940';
    cCtx.fillRect(x, y, kw, kh);
    cCtx.fillStyle = 'rgba(255,255,255,0.14)';
    cCtx.fillRect(x + 2, y + 2, kw - 4, 2);
    cCtx.fillStyle = 'rgba(215,222,230,0.45)';
    cCtx.fillRect(x + 4, y + 6, Math.min(8, kw - 8), 2);

    bCtx.fillStyle = '#d8d8d8';
    bCtx.fillRect(x, y, kw, kh);
  };

  // Основний блок клавіш (5 рядів)
  const startX = 14;
  const rowY = [16, 48, 78, 108, 138];
  const rowH = [22, 24, 24, 24, 26];

  // Функціональний ряд (Esc + F1..F12)
  drawKey(startX, rowY[0], 22, rowH[0]);
  for (let i = 0; i < 12; i++) {
    const gap = Math.floor(i / 4) * 8;
    drawKey(startX + 34 + i * 24 + gap, rowY[0], 20, rowH[0]);
  }

  // Цифровий і літерні ряди
  for (let r = 1; r <= 3; r++) {
    let x = startX;
    const count = r === 1 ? 14 : r === 2 ? 13 : 12;
    for (let c = 0; c < count; c++) {
      let kw = 22;
      if (r === 1 && c === count - 1) kw = 36; // Backspace
      if (r === 2 && c === 0) kw = 32; // Tab
      if (r === 3 && c === 0) kw = 38; // Caps
      if (r === 3 && c === count - 1) kw = 42; // Enter
      drawKey(x, rowY[r], kw, rowH[r]);
      x += kw + 4;
    }
  }

  // Нижній ряд з довгим пробілом
  drawKey(startX, rowY[4], 30, rowH[4]);
  drawKey(startX + 34, rowY[4], 26, rowH[4]);
  drawKey(startX + 64, rowY[4], 26, rowH[4]);
  drawKey(startX + 94, rowY[4], 138, rowH[4]); // Spacebar
  drawKey(startX + 236, rowY[4], 26, rowH[4]);
  drawKey(startX + 266, rowY[4], 26, rowH[4]);
  drawKey(startX + 296, rowY[4], 34, rowH[4]);

  // Стрілки
  drawKey(386, rowY[3], 22, rowH[3]);
  drawKey(360, rowY[4], 22, rowH[4]);
  drawKey(386, rowY[4], 22, rowH[4]);
  drawKey(412, rowY[4], 22, rowH[4]);

  // Цифровий блок (Numpad)
  for (let r = 1; r <= 4; r++) {
    for (let c = 0; c < 3; c++) {
      drawKey(444 + c * 20, rowY[r], 16, rowH[r]);
    }
  }

  // Індикатори Caps/Num Lock
  cCtx.fillStyle = '#4caf50';
  cCtx.fillRect(450, 22, 6, 4);
  cCtx.fillStyle = '#78909c';
  cCtx.fillRect(462, 22, 6, 4);

  return {
    map: makeTexture(cCanvas, { isColor: true, repeatX: 1, repeatY: 1, anisotropy }),
    bumpMap: makeTexture(bCanvas, { isColor: false, repeatX: 1, repeatY: 1, anisotropy })
  };
}

/**
 * Генерує легку текстуру для матової стелі з тонкими стиками.
 */
function createCeilingTexture(anisotropy) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f5f7f8';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(150, 160, 170, 0.36)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  return makeTexture(canvas, { isColor: true, repeatX: 6, repeatY: 8, anisotropy });
}

/**
 * Генерує легку процедурну текстуру денного неба та силуетів дерев за вікнами.
 */
function createWindowSkyTexture(anisotropy) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  const skyGrad = ctx.createLinearGradient(0, 0, 0, size);
  skyGrad.addColorStop(0, '#a8d5f7');
  skyGrad.addColorStop(0.62, '#dcf0ff');
  skyGrad.addColorStop(1, '#eef7f2');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, size, size);

  // М'які хмарки
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  for (const [cx, cy, rx, ry] of [
    [55, 58, 36, 14],
    [175, 48, 44, 15],
    [120, 86, 30, 11]
  ]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Силуети зелених крон дерев внизу
  ctx.fillStyle = '#89b88a';
  for (const [tx, ty, r] of [
    [25, 222, 42],
    [78, 212, 50],
    [140, 224, 40],
    [195, 210, 48],
    [242, 224, 38]
  ]) {
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6f9e73';
  ctx.fillRect(0, 228, size, 28);

  return makeTexture(canvas, { isColor: true, repeatX: 1, repeatY: 1, anisotropy });
}

/**
 * Генерує текстуру ламінованої стільниці парт (#858c92).
 */
function createDeskTopTextures(anisotropy) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = roughCanvas.width = size;
  colorCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  cCtx.fillStyle = '#858c92';
  cCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#484848'; // ~0.28 напівглянцевий блиск пофарбованої стільниці
  rCtx.fillRect(0, 0, size, size);

  let seed = 77;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    cCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(40,45,50,0.045)';
    cCtx.fillRect(x, y, 2, 2);

    const rv = Math.floor(62 + rand() * 26); // 0.24 - 0.34
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, 3, 3);
  }

  return {
    map: makeTexture(colorCanvas, { isColor: true, repeatX: 1, repeatY: 1, anisotropy }),
    roughnessMap: makeTexture(roughCanvas, { isColor: false, repeatX: 1, repeatY: 1, anisotropy })
  };
}

/**
 * Генерує текстуру вертикальних білих жалюзі.
 */
function createBlindsTexture(anisotropy) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  const slats = 16;
  const slatW = size / slats;

  for (let i = 0; i < slats; i++) {
    const grad = ctx.createLinearGradient(i * slatW, 0, (i + 1) * slatW, 0);
    grad.addColorStop(0, '#d8dfe6');
    grad.addColorStop(0.2, '#f6f9fc');
    grad.addColorStop(0.85, '#eef3f8');
    grad.addColorStop(1, '#c3ccd6');
    ctx.fillStyle = grad;
    ctx.fillRect(i * slatW, 0, slatW, size);
  }

  return makeTexture(canvas, { isColor: true, repeatX: 2, repeatY: 1, anisotropy });
}

/**
 * Генерує текстуру для проєкційного полотна з легким тканинним мікрорельєфом.
 */
function createScreenFabricBump(anisotropy) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#929292';
  for (let y = 0; y < size; y += 4) {
    ctx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 4) {
    ctx.fillRect(x, 0, 1, size);
  }

  return makeTexture(canvas, { isColor: false, repeatX: 4, repeatY: 3, anisotropy });
}

/**
 * Генерує м'яку градієнтну текстуру для контактних тіней під меблями.
 */
function createContactShadowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    size / 2, size / 2, size * 0.08,
    size / 2, size / 2, size * 0.5
  );
  grad.addColorStop(0, 'rgba(15, 18, 22, 0.55)');
  grad.addColorStop(0.55, 'rgba(15, 18, 22, 0.22)');
  grad.addColorStop(1, 'rgba(15, 18, 22, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Переносить рядок на кілька рядків для Canvas 2D.
 */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export const READY_STAND_TEXTURES = new Set([
  'front-leaflet',
  'bio-safety',
  'bio-plant-cell',
  'bio-carbon-cycle',
  'bio-animal-cell',
  'bio-evolution',
  'bio-genetics',
  'bio-bacteria',
  'bio-mitosis',
  'bio-kingdoms',
  'chem-periodic',
  'chem-molar',
  'chem-solubility',
  'chem-reactions',
  'chem-quantities',
  'chem-safety'
]);

export function getStandTextureUrl(id) {
  return READY_STAND_TEXTURES.has(id) ? `./assets/textures/${id}.webp?v=55` : null;
}

const standTextureLoader = new THREE.TextureLoader();

/**
 * Створює матеріал для стенда (завантажує реальну текстуру з assets/textures/ або генерує заглушку).
 */
export function createStandMaterial(id, title, isPortrait = false, anisotropy = 4) {
  const realUrl = getStandTextureUrl(id);
  if (realUrl) {
    const tex = standTextureLoader.load(realUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = anisotropy;

    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.48,
      metalness: 0.02,
      envMapIntensity: 0.45
    });
    mat.userData.textureUrl = realUrl;
    return mat;
  }

  const width = isPortrait ? 384 : 512;
  const height = isPortrait ? 512 : 384;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Світлий ламінований фон
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#f8faf8');
  bg.addColorStop(1, '#e9f0ec');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Декоративна верхня смуга
  ctx.fillStyle = '#2e6b4e';
  ctx.fillRect(0, 0, width, 16);

  // Внутрішня тонка рамка
  ctx.strokeStyle = '#c5d6cc';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 28, width - 28, height - 42);

  // Заголовок стенда українською
  ctx.fillStyle = '#1b2b22';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = isPortrait ? 28 : 32;
  ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;

  const lines = wrapText(ctx, title, width - 64);
  const lineHeight = fontSize * 1.28;
  const totalH = lines.length * lineHeight;
  let startY = height * 0.46 - totalH / 2 + lineHeight / 2;

  for (const line of lines) {
    ctx.fillText(line, width / 2, startY);
    startY += lineHeight;
  }

  // Підпис заглушки унизу
  ctx.fillStyle = '#5c7266';
  ctx.font = '500 16px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Заглушка • ${id}`, width / 2, height - 34);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;
  map.needsUpdate = true;

  const mat = new THREE.MeshStandardMaterial({
    map,
    roughness: 0.55,
    metalness: 0.02,
    envMapIntensity: 0.4
  });
  mat.userData.fallbackCanvas = canvas;
  return mat;
}

/**
 * Створює повну бібліотеку PBR-матеріалів для кабінету №11.
 * @param {number} maxAnisotropy
 */
export function createMaterials(maxAnisotropy = 4) {
  const anisotropy = Math.min(maxAnisotropy, 4);

  const floorTex = createWoodFloorTextures(anisotropy);
  const wallTex = createWallTextures(anisotropy);
  const ceilingMap = createCeilingTexture(anisotropy);
  const deskTex = createDeskTopTextures(anisotropy);
  const keyboardTex = createKeyboardTextures(anisotropy);
  const blindsMap = createBlindsTexture(anisotropy);
  const screenBump = createScreenFabricBump(anisotropy);
  const contactShadowMap = createContactShadowTexture();

  return {
    anisotropy,

    floor: new THREE.MeshStandardMaterial({
      map: floorTex.map,
      bumpMap: floorTex.bumpMap,
      bumpScale: 0.008,
      roughnessMap: floorTex.roughnessMap,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.6
    }),

    baseboard: new THREE.MeshStandardMaterial({
      color: 0x54361f,
      roughness: 0.55,
      metalness: 0.02,
      envMapIntensity: 0.35
    }),

    wall: new THREE.MeshStandardMaterial({
      map: wallTex.map,
      bumpMap: wallTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.3
    }),

    keyboardTop: new THREE.MeshStandardMaterial({
      map: keyboardTex.map,
      bumpMap: keyboardTex.bumpMap,
      bumpScale: 0.008,
      roughness: 0.55,
      metalness: 0.08,
      envMapIntensity: 0.5
    }),

    ceiling: new THREE.MeshStandardMaterial({
      map: ceilingMap,
      roughness: 0.95,
      metalness: 0.0,
      envMapIntensity: 0.25
    }),

    deskTop: new THREE.MeshStandardMaterial({
      map: deskTex.map,
      roughnessMap: deskTex.roughnessMap,
      roughness: 1.0,
      metalness: 0.06,
      envMapIntensity: 0.72
    }),

    deskEdge: new THREE.MeshStandardMaterial({
      color: 0x5b6168,
      roughness: 0.5,
      metalness: 0.05,
      envMapIntensity: 0.5
    }),

    deskMetal: new THREE.MeshStandardMaterial({
      color: 0x565c63,
      metalness: 0.55,
      roughness: 0.4,
      envMapIntensity: 0.75
    }),

    chairTop: new THREE.MeshStandardMaterial({
      color: 0x4b5158,
      roughnessMap: deskTex.roughnessMap,
      roughness: 1.0,
      metalness: 0.08,
      envMapIntensity: 0.68
    }),

    chairMetal: new THREE.MeshStandardMaterial({
      color: 0x373c42,
      metalness: 0.55,
      roughness: 0.42,
      envMapIntensity: 0.7
    }),

    aluminum: new THREE.MeshStandardMaterial({
      color: 0xc9cfd4,
      metalness: 0.78,
      roughness: 0.3,
      envMapIntensity: 1.0
    }),

    teacherBurgundy: new THREE.MeshStandardMaterial({
      color: 0x963632,
      roughness: 0.52,
      metalness: 0.03,
      envMapIntensity: 0.55
    }),

    monitorBody: new THREE.MeshStandardMaterial({
      color: 0x222528,
      roughness: 0.65,
      metalness: 0.1,
      envMapIntensity: 0.5
    }),

    monitorScreen: new THREE.MeshStandardMaterial({
      color: 0x10151c,
      roughness: 0.12,
      metalness: 0.15,
      envMapIntensity: 1.0
    }),

    screenBorder: new THREE.MeshStandardMaterial({
      color: 0x1a1c1e,
      roughness: 0.75,
      metalness: 0.05,
      envMapIntensity: 0.4
    }),

    screenFabricBump: screenBump,

    doorWhite: new THREE.MeshStandardMaterial({
      color: 0xf4f5f6,
      roughness: 0.42,
      metalness: 0.02,
      envMapIntensity: 0.55
    }),

    enamelWhite: new THREE.MeshStandardMaterial({
      color: 0xf5f6f7,
      roughness: 0.3,
      metalness: 0.15,
      envMapIntensity: 0.8
    }),

    blinds: new THREE.MeshStandardMaterial({
      map: blindsMap,
      roughness: 0.6,
      metalness: 0.02,
      transparent: true,
      opacity: 0.86,
      emissive: new THREE.Color(0xeef6ff),
      emissiveIntensity: 0.38,
      envMapIntensity: 0.4
    }),

    windowGlass: (() => {
      const skyMap = createWindowSkyTexture(anisotropy);
      return new THREE.MeshStandardMaterial({
        map: skyMap,
        emissiveMap: skyMap,
        color: 0xffffff,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.72,
        roughness: 0.25,
        metalness: 0.0
      });
    })(),

    terracottaPot: new THREE.MeshStandardMaterial({
      color: 0xb86544,
      roughness: 0.78,
      metalness: 0.02
    }),

    soil: new THREE.MeshStandardMaterial({
      color: 0x3d2b1f,
      roughness: 0.94
    }),

    plantLeaf: new THREE.MeshStandardMaterial({
      color: 0x3d7a47,
      roughness: 0.58,
      metalness: 0.02,
      side: THREE.DoubleSide
    }),

    plantLeafDark: new THREE.MeshStandardMaterial({
      color: 0x2c5e35,
      roughness: 0.62,
      metalness: 0.02,
      side: THREE.DoubleSide
    }),

    microscopeBody: new THREE.MeshStandardMaterial({
      color: 0xe6ebf0,
      roughness: 0.32,
      metalness: 0.28,
      envMapIntensity: 0.85
    }),

    notebookBlue: new THREE.MeshStandardMaterial({
      color: 0x356b8c,
      roughness: 0.65
    }),

    notebookGreen: new THREE.MeshStandardMaterial({
      color: 0x2f7553,
      roughness: 0.65
    }),

    standFrame: new THREE.MeshStandardMaterial({
      color: 0xf2f3f5,
      roughness: 0.38,
      metalness: 0.05,
      envMapIntensity: 0.6
    }),

    ledDiffuser: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.25,
      roughness: 0.3
    }),

    projectorBody: new THREE.MeshStandardMaterial({
      color: 0xe8eaed,
      roughness: 0.45,
      metalness: 0.1,
      envMapIntensity: 0.6
    }),

    projectorLens: new THREE.MeshStandardMaterial({
      color: 0x161e29,
      roughness: 0.1,
      metalness: 0.35,
      envMapIntensity: 1.0
    }),

    contactShadow: new THREE.MeshBasicMaterial({
      map: contactShadowMap,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      opacity: 0.32
    })
  };
}
