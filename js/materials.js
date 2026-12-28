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
  const palette = ['#87613d', '#916943', '#997049', '#a27850', '#8d6641'];

  // Тонкі шви між планками ламінату (без грубих темних ліній)
  cCtx.fillStyle = '#6c4b2e';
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
 * Генерує текстури фактурних шпалер для стін із легким AO-градієнтом біля підлоги та стелі.
 */
function createWallTextures(anisotropy) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  // Базовий світло-сіро-бежевий тон
  cCtx.fillStyle = '#ccc7be';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let seed = 101;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Дрібне зерно вінілових шпалер
  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const alpha = 0.03 + rand() * 0.04;
    cCtx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(80,75,68,${alpha})`;
    cCtx.fillRect(x, y, 2, 2);

    const bv = Math.floor(110 + rand() * 40);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Тонке вертикальне затемнення біля стелі та підлоги (AO)
  const aoGrad = cCtx.createLinearGradient(0, 0, 0, size);
  aoGrad.addColorStop(0, 'rgba(60, 56, 50, 0.14)');
  aoGrad.addColorStop(0.08, 'rgba(60, 56, 50, 0.0)');
  aoGrad.addColorStop(0.90, 'rgba(60, 56, 50, 0.0)');
  aoGrad.addColorStop(1, 'rgba(60, 56, 50, 0.18)');
  cCtx.fillStyle = aoGrad;
  cCtx.fillRect(0, 0, size, size);

  const map = makeTexture(colorCanvas, { isColor: true, repeatX: 2, repeatY: 1, anisotropy });
  map.wrapT = THREE.ClampToEdgeWrapping;
  const bumpMap = makeTexture(bumpCanvas, { isColor: false, repeatX: 4, repeatY: 2, anisotropy });

  return { map, bumpMap };
}

/**
 * Генерує легку текстуру для матової стелі з тонкими стиками.
 */
function createCeilingTexture(anisotropy) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f1f1f1';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(180, 180, 180, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  return makeTexture(canvas, { isColor: true, repeatX: 6, repeatY: 8, anisotropy });
}

/**
 * Генерує текстуру ламінованої стільниці парт і спинок стільців (#9ea3a7).
 */
function createDeskTopTextures(anisotropy) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  colorCanvas.width = roughCanvas.width = size;
  colorCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  cCtx.fillStyle = '#9ea3a7';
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

/**
 * Створює матеріал для стенда-заглушки з чіткою українською назвою та standId.
 */
export function createStandMaterial(id, title, isPortrait = false, anisotropy = 4) {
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

  return new THREE.MeshStandardMaterial({
    map,
    roughness: 0.55,
    metalness: 0.02,
    envMapIntensity: 0.4
  });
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
      color: 0x6a482d,
      roughness: 0.55,
      metalness: 0.02,
      envMapIntensity: 0.45
    }),

    wall: new THREE.MeshStandardMaterial({
      map: wallTex.map,
      bumpMap: wallTex.bumpMap,
      bumpScale: 0.004,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.45
    }),

    ceiling: new THREE.MeshStandardMaterial({
      map: ceilingMap,
      roughness: 0.95,
      metalness: 0.0,
      envMapIntensity: 0.35
    }),

    deskTop: new THREE.MeshStandardMaterial({
      map: deskTex.map,
      roughnessMap: deskTex.roughnessMap,
      roughness: 1.0,
      metalness: 0.08,
      envMapIntensity: 1.0
    }),

    deskEdge: new THREE.MeshStandardMaterial({
      color: 0x82878c,
      roughness: 0.48,
      metalness: 0.05,
      envMapIntensity: 0.6
    }),

    deskMetal: new THREE.MeshStandardMaterial({
      color: 0x72777b,
      metalness: 0.55,
      roughness: 0.38,
      envMapIntensity: 0.9
    }),

    chairTop: new THREE.MeshStandardMaterial({
      color: 0x62686e,
      roughnessMap: deskTex.roughnessMap,
      roughness: 1.0,
      metalness: 0.08,
      envMapIntensity: 0.85
    }),

    chairMetal: new THREE.MeshStandardMaterial({
      color: 0x4b5056,
      metalness: 0.55,
      roughness: 0.4,
      envMapIntensity: 0.85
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
      emissive: new THREE.Color(0xeef6ff),
      emissiveIntensity: 0.38,
      envMapIntensity: 0.4
    }),

    windowGlass: new THREE.MeshStandardMaterial({
      color: 0xe6f2ff,
      emissive: new THREE.Color(0xdbeeff),
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.0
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
      opacity: 0.32
    })
  };
}
