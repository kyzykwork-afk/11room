import * as THREE from 'three';
import { RESOURCE_TYPE_MAP } from './sessions.js?v=72';

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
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

function truncateText(ctx, text, maxWidth) {
  const str = String(text || '');
  if (ctx.measureText(str).width <= maxWidth) return str;
  let cut = str;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) {
    cut = cut.slice(0, -1);
  }
  return `${cut}…`;
}

function drawPill(ctx, x, y, w, h, r, fill, stroke, lineWidth = 1.5) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function getSystemDateLabel() {
  return new Date().toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

/**
 * Ініціалізує інтерактивну зелену дошку, проєкційний екран на тринозі та монітор учителя.
 *
 * @param {{
 *   chalkboardMesh?: THREE.Mesh,
 *   projectionScreenMesh?: THREE.Mesh,
 *   teacherMonitorScreenMesh?: THREE.Mesh
 * }} meshes
 * @param {number} maxAnisotropy
 */
export function initBoard(meshes = {}, maxAnisotropy = 4) {
  const { chalkboardMesh, projectionScreenMesh, teacherMonitorScreenMesh } = meshes;
  const anisotropy = Math.min(maxAnisotropy, 4);

  // --- 1. Зелена класна дошка (1024×384) — лише системна дата, тема уроку та нотатки ---
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 1024;
  boardCanvas.height = 384;
  const bCtx = boardCanvas.getContext('2d');

  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  boardTex.anisotropy = anisotropy;

  if (chalkboardMesh?.material) {
    chalkboardMesh.material.map = boardTex;
    chalkboardMesh.material.needsUpdate = true;
  }

  let lastBoardState = {
    date: getSystemDateLabel(),
    topic: '11room • Онлайн-кабінет біології та екології',
    notes: 'Підготувати зошити. Сьогодні вивчаємо будову клітини та екологічні системи.',
    raisedHandsCount: 0,
    classroomUrl: '',
    boardLinks: [],
    mode: 'lesson',
    viewerRole: 'student'
  };
  let clickableRegions = [];

  function updateChalkboard(state = {}) {
    lastBoardState = {
      ...lastBoardState,
      ...state
    };
    const {
      date = getSystemDateLabel(),
      topic = '11room • Онлайн-кабінет біології та екології',
      notes = '',
      raisedHandsCount = 0,
      classroomUrl = '',
      boardLinks = [],
      mode = 'lesson',
      viewerRole = 'student'
    } = lastBoardState;

    const isBreak = mode === 'break';
    const isIndependent = mode === 'independent';
    const canInteractBoard = !isBreak && (viewerRole === 'teacher' || isIndependent);

    const w = boardCanvas.width;
    const h = boardCanvas.height;
    clickableRegions = [];

    // Глибоко-зелений матовий фон (#2e4f3b)
    bCtx.fillStyle = '#2e4f3b';
    bCtx.fillRect(0, 0, w, h);

    // Легкі розводи від крейди та вологої ганчірки
    const smudges = [
      [180, 140, 140], [360, 240, 110], [680, 120, 150], [820, 260, 130]
    ];
    for (const [sx, sy, sr] of smudges) {
      const grad = bCtx.createRadialGradient(sx, sy, 10, sx, sy, sr);
      grad.addColorStop(0, 'rgba(225, 240, 230, 0.055)');
      grad.addColorStop(1, 'rgba(46, 79, 59, 0.0)');
      bCtx.fillStyle = grad;
      bCtx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    }

    // Увесь текст і інтерактив розміщуються строго у правій відкритій половині дошки (X >= 544)
    const leftX = 576;
    const contentW = w - leftX - 24;
    let y = 34;

    // Системна дата уроку + компактний лічильник піднятих рук справа
    bCtx.fillStyle = 'rgba(235, 245, 238, 0.92)';
    bCtx.font = '600 18px system-ui, -apple-system, sans-serif';
    bCtx.textAlign = 'left';
    bCtx.fillText(`Дата: ${date}`, leftX, y);

    if (raisedHandsCount > 0 && !isBreak) {
      bCtx.fillStyle = '#ffe082';
      bCtx.font = '700 18px system-ui, -apple-system, sans-serif';
      bCtx.textAlign = 'right';
      bCtx.fillText(`✋ ${raisedHandsCount}`, w - 28, y);
      bCtx.textAlign = 'left';
    }

    // Розділювач крейдою
    y += 12;
    bCtx.strokeStyle = 'rgba(235, 245, 238, 0.28)';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(leftX, y);
    bCtx.lineTo(w - 28, y);
    bCtx.stroke();

    if (isBreak) {
      y += 42;
      bCtx.fillStyle = '#ffe082';
      bCtx.font = '700 22px system-ui, -apple-system, sans-serif';
      bCtx.fillText('☕ ПЕРЕРВА', leftX, y);
      y += 32;
      bCtx.fillStyle = 'rgba(235, 245, 238, 0.9)';
      bCtx.font = '500 17px system-ui, -apple-system, sans-serif';
      const breakLines = wrapLines(
        bCtx,
        'Відпочинок і спілкування у класі. Навчальні матеріали та екран тимчасово вимкнено.',
        contentW
      );
      for (const line of breakLines) {
        bCtx.fillText(line, leftX, y);
        y += 24;
      }
      boardTex.needsUpdate = true;
      return;
    }

    // Тема уроку / самостійної роботи
    y += 26;
    bCtx.fillStyle = isIndependent ? '#ffe082' : '#c8ebd5';
    bCtx.font = '700 14px system-ui, -apple-system, sans-serif';
    bCtx.fillText(isIndependent ? 'САМОСТІЙНА РОБОТА:' : 'ТЕМА УРОКУ:', leftX, y);

    y += 25;
    bCtx.fillStyle = '#ffffff';
    bCtx.font = '700 21px system-ui, -apple-system, sans-serif';
    const linksList = Array.isArray(boardLinks) ? boardLinks : [];
    const maxTopicLines = linksList.length > 0 ? 2 : 3;
    const topicLines = wrapLines(bCtx, topic, contentW).slice(0, maxTopicLines);
    for (const line of topicLines) {
      bCtx.fillText(line, leftX, y);
      y += 25;
    }

    // Нотатки
    if (notes) {
      y += 4;
      bCtx.fillStyle = 'rgba(235, 245, 238, 0.88)';
      bCtx.font = '500 15px system-ui, -apple-system, sans-serif';
      const maxNoteLines = linksList.length > 0 ? 2 : 3;
      const noteLines = wrapLines(bCtx, `Нотатки: ${notes}`, contentW).slice(0, maxNoteLines);
      for (const line of noteLines) {
        bCtx.fillText(line, leftX, y);
        y += 20;
      }
    }

    // Посилання на дошці (активні для вчителя завжди, для учнів — лише у «Самостійній роботі»)
    const classroomBtnH = 34;
    const classroomBtnY = h - 54;
    const maxLinksBottom = classroomBtnY - 8;
    if (linksList.length > 0 && y + 48 <= maxLinksBottom) {
      y += 14;
      bCtx.fillStyle = canInteractBoard ? '#b9e3ca' : 'rgba(200, 224, 210, 0.72)';
      bCtx.font = '700 13px system-ui, -apple-system, sans-serif';
      bCtx.fillText(
        canInteractBoard
          ? (isIndependent ? 'МАТЕРІАЛИ ДЛЯ ОПРАЦЮВАННЯ (НАТИСНІТЬ):' : 'МАТЕРІАЛИ УРОКУ (НАТИСНІТЬ):')
          : 'МАТЕРІАЛИ УРОКУ (ВМИКАЄ ВЧИТЕЛЬ):',
        leftX,
        y
      );
      y += 10;

      const rowH = 26;
      const rowStep = 31;
      const maxRows = Math.max(1, Math.floor((maxLinksBottom - y + 5) / rowStep));
      const overflow = linksList.length > maxRows;
      const visibleCount = overflow ? Math.max(1, maxRows - 1) : linksList.length;

      for (let i = 0; i < visibleCount; i++) {
        const res = linksList[i];
        const rowY = y + i * rowStep;
        const typeMeta = RESOURCE_TYPE_MAP[res.type] || RESOURCE_TYPE_MAP.link;
        const isTest = res.type === 'test';
        const fill = canInteractBoard
          ? (isTest ? 'rgba(42, 74, 114, 0.88)' : 'rgba(24, 58, 41, 0.86)')
          : 'rgba(24, 48, 36, 0.56)';
        const stroke = canInteractBoard
          ? (isTest ? 'rgba(148, 200, 255, 0.78)' : 'rgba(138, 232, 179, 0.68)')
          : 'rgba(175, 208, 189, 0.34)';

        drawPill(bCtx, leftX, rowY, contentW, rowH, 7, fill, stroke, 1.5);
        bCtx.font = '600 14px system-ui, -apple-system, sans-serif';
        bCtx.fillStyle = canInteractBoard ? '#f3fbf7' : 'rgba(235, 245, 238, 0.78)';
        const label = truncateText(bCtx, `${typeMeta.icon} ${res.title}`, contentW - 102);
        bCtx.fillText(label, leftX + 10, rowY + 18);

        bCtx.textAlign = 'right';
        bCtx.fillStyle = canInteractBoard ? (isTest ? '#bfe0ff' : '#9eecc0') : 'rgba(200, 224, 210, 0.65)';
        bCtx.fillText(
          canInteractBoard ? (isTest ? 'Тест ↗' : 'Відкрити ↗') : '🔒 Вчитель',
          leftX + contentW - 10,
          rowY + 18
        );
        bCtx.textAlign = 'left';

        if (canInteractBoard) {
          clickableRegions.push({
            x: leftX,
            y: rowY,
            w: contentW,
            h: rowH,
            kind: 'resource',
            label: res.title,
            url: res.url,
            resource: res
          });
        }
      }

      if (overflow && canInteractBoard) {
        const moreY = y + visibleCount * rowStep;
        drawPill(bCtx, leftX, moreY, contentW, rowH, 7, 'rgba(30, 68, 49, 0.92)', 'rgba(190, 235, 209, 0.6)', 1.5);
        bCtx.font = '700 14px system-ui, -apple-system, sans-serif';
        bCtx.fillStyle = '#e7f9ef';
        bCtx.textAlign = 'center';
        bCtx.fillText(`📂 Усі матеріали на дошці (${linksList.length})`, leftX + contentW / 2, moreY + 18);
        bCtx.textAlign = 'left';

        clickableRegions.push({
          x: leftX,
          y: moreY,
          w: contentW,
          h: rowH,
          kind: 'all_resources',
          label: `Усі матеріали (${linksList.length})`
        });
      }
    }

    // Кнопка «Домашнє завдання в Classroom» внизу дошки (активна для вчителя або в «Самостійній роботі»)
    if (canInteractBoard) {
      const hasClassroom = Boolean(classroomUrl);
      const crFill = hasClassroom ? '#1d6944' : 'rgba(34, 62, 47, 0.72)';
      const crStroke = hasClassroom ? '#7beaa8' : 'rgba(200, 235, 213, 0.42)';
      drawPill(bCtx, leftX, classroomBtnY, contentW, classroomBtnH, 8, crFill, crStroke, 1.8);
      bCtx.font = '700 15px system-ui, -apple-system, sans-serif';
      bCtx.fillStyle = hasClassroom ? '#ffffff' : 'rgba(224, 240, 231, 0.8)';
      bCtx.textAlign = 'center';
      bCtx.fillText(
        hasClassroom ? '📘 Домашнє завдання в Classroom ↗' : '📘 Домашнє завдання в Classroom',
        leftX + contentW / 2,
        classroomBtnY + 22
      );
      bCtx.textAlign = 'left';

      clickableRegions.push({
        x: leftX,
        y: classroomBtnY,
        w: contentW,
        h: classroomBtnH,
        kind: 'classroom',
        label: 'Домашнє завдання в Classroom',
        url: classroomUrl || ''
      });
    }

    boardTex.needsUpdate = true;
  }

  function hitTestChalkboard(uv) {
    if (!uv || !clickableRegions.length) return null;
    const cx = uv.x * boardCanvas.width;
    const cy = (1 - uv.y) * boardCanvas.height;
    return (
      clickableRegions.find(
        (r) => cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h
      ) || null
    );
  }

  // --- 2. Монітор учителя (512×320) — статистика відвідування та підняті руки ---
  const monitorCanvas = document.createElement('canvas');
  monitorCanvas.width = 512;
  monitorCanvas.height = 320;
  const mCtx = monitorCanvas.getContext('2d');

  const monitorTex = new THREE.CanvasTexture(monitorCanvas);
  monitorTex.colorSpace = THREE.SRGBColorSpace;
  monitorTex.anisotropy = anisotropy;

  if (teacherMonitorScreenMesh) {
    teacherMonitorScreenMesh.material = new THREE.MeshStandardMaterial({
      map: monitorTex,
      emissiveMap: monitorTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.7,
      roughness: 0.16,
      metalness: 0.08,
      envMapIntensity: 0.7
    });
  }

  function updateTeacherMonitor(state = {}) {
    const {
      visits = 0,
      raisedHands = [],
      speakingName = null
    } = state;

    const w = monitorCanvas.width;
    const h = monitorCanvas.height;

    // Темна панель вчителя
    const bg = mCtx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#131d19');
    bg.addColorStop(1, '#1a2722');
    mCtx.fillStyle = bg;
    mCtx.fillRect(0, 0, w, h);

    // Верхня панель
    mCtx.fillStyle = '#233830';
    mCtx.fillRect(0, 0, w, 46);

    mCtx.fillStyle = '#a7e3c2';
    mCtx.font = '700 18px system-ui, -apple-system, sans-serif';
    mCtx.textAlign = 'left';
    mCtx.fillText('11room · Панель вчителя', 18, 29);

    mCtx.fillStyle = '#cfe2d8';
    mCtx.font = '500 14px system-ui, -apple-system, sans-serif';
    mCtx.textAlign = 'right';
    mCtx.fillText(new Date().toLocaleDateString('uk-UA'), w - 18, 28);
    mCtx.textAlign = 'left';

    // Картка 1: Відвідування
    mCtx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    mCtx.fillRect(18, 64, 210, 108);
    mCtx.strokeStyle = 'rgba(129, 201, 149, 0.35)';
    mCtx.lineWidth = 2;
    mCtx.strokeRect(18, 64, 210, 108);

    mCtx.fillStyle = '#9fc5b2';
    mCtx.font = '600 15px system-ui, -apple-system, sans-serif';
    mCtx.fillText('ВІДВІДУВАННЯ', 32, 92);

    mCtx.fillStyle = '#ffffff';
    mCtx.font = '800 44px system-ui, -apple-system, sans-serif';
    mCtx.fillText(String(visits), 32, 148);

    // Картка 2: Підняті руки
    mCtx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    mCtx.fillRect(244, 64, 250, 236);
    mCtx.strokeStyle = 'rgba(255, 224, 130, 0.38)';
    mCtx.strokeRect(244, 64, 250, 236);

    mCtx.fillStyle = '#ffe082';
    mCtx.font = '700 15px system-ui, -apple-system, sans-serif';
    mCtx.fillText(`ПІДНЯТІ РУКИ (${raisedHands.length})`, 258, 92);

    mCtx.fillStyle = '#edf5f0';
    mCtx.font = '500 16px system-ui, -apple-system, sans-serif';
    if (raisedHands.length === 0) {
      mCtx.fillStyle = 'rgba(237, 245, 240, 0.55)';
      mCtx.fillText('Немає активних запитів', 258, 130);
    } else {
      let ry = 128;
      for (const name of raisedHands.slice(0, 6)) {
        mCtx.fillText(`• ${name}`, 258, ry);
        ry += 26;
      }
    }

    // Нижній блок: В ефірі або статус уроку
    if (speakingName) {
      mCtx.fillStyle = 'rgba(52, 245, 197, 0.16)';
      mCtx.fillRect(18, 188, 210, 112);
      mCtx.strokeStyle = '#34f5c5';
      mCtx.lineWidth = 2;
      mCtx.strokeRect(18, 188, 210, 112);

      mCtx.fillStyle = '#34f5c5';
      mCtx.font = '700 14px system-ui, -apple-system, sans-serif';
      mCtx.fillText('🎤 В ЕФІРІ:', 30, 216);

      mCtx.fillStyle = '#ffffff';
      mCtx.font = '700 17px system-ui, -apple-system, sans-serif';
      const sLines = wrapLines(mCtx, speakingName, 186).slice(0, 2);
      sLines.forEach((line, i) => mCtx.fillText(line, 30, 248 + i * 24));
    } else {
      mCtx.fillStyle = 'rgba(207, 226, 216, 0.65)';
      mCtx.font = '500 14px system-ui, -apple-system, sans-serif';
      mCtx.fillText('Онлайн-урок активний', 18, 286);
    }

    monitorTex.needsUpdate = true;
  }

  // --- 3. Проєкційний екран на тринозі (1024×768) + скрінсейвер ДНК (правило Чаргафа) ---
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1024;
  screenCanvas.height = 768;
  const sCtx = screenCanvas.getContext('2d');

  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = anisotropy;

  if (projectionScreenMesh?.material) {
    projectionScreenMesh.material.map = screenTex;
    projectionScreenMesh.material.needsUpdate = true;
  }

  // 10 пар основ (20 нуклеотидів): A=6 (30%), T=6 (30%), G=4 (20%), C=4 (20%) → A+G = T+C = 50%
  const DNA_PAIRS = [
    ['A', 'T'],
    ['G', 'C'],
    ['T', 'A'],
    ['A', 'T'],
    ['C', 'G'],
    ['A', 'T'],
    ['G', 'C'],
    ['T', 'A'],
    ['G', 'C'],
    ['A', 'T']
  ];
  const BASE_INFO = {
    A: { kind: 'purine', color: '#f4b844', stroke: '#ffe08a', text: '#241604' },
    G: { kind: 'purine', color: '#ef6f56', stroke: '#ffb5a6', text: '#260a05' },
    T: { kind: 'pyrimidine', color: '#39c6be', stroke: '#9bf3ee', text: '#042220' },
    C: { kind: 'pyrimidine', color: '#5897ff', stroke: '#b4d1ff', text: '#061633' }
  };

  let dnaPhase = 0.35;
  let dnaRedrawAccum = 0;

  function drawRoundedCapsule(ctx, x1, y1, x2, y2, radius) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.roundRect(0, -radius, len, radius * 2, radius);
    ctx.restore();
  }

  function drawHexRing(ctx, cx, cy, r) {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 3) * k + Math.PI / 6;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawPentRing(ctx, cx, cy, r, rot = 0) {
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (Math.PI * 2 * k) / 5 + rot;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawNucleotideHalf(ctx, baseCode, x, yStart, yEnd, depthAlpha, scale) {
    const info = BASE_INFO[baseCode];
    const span = Math.abs(yEnd - yStart);
    const dir = yEnd >= yStart ? 1 : -1;
    const halfW = 19 * scale;

    ctx.save();
    ctx.globalAlpha = depthAlpha;

    // Заповнена форма нуклеотиду (пурин довший — 2 кільця, піримідин коротший — 1 кільце)
    drawRoundedCapsule(ctx, x, yStart, x, yEnd, halfW);
    ctx.fillStyle = info.color;
    ctx.fill();
    ctx.lineWidth = 2.2 * scale;
    ctx.strokeStyle = info.stroke;
    ctx.stroke();

    // Структурні кільця всередині, якщо пара не повернута строго ребром
    if (span > 42) {
      ctx.strokeStyle = 'rgba(10, 22, 18, 0.42)';
      ctx.lineWidth = 2 * scale;
      if (info.kind === 'purine') {
        const cy1 = yStart + dir * (span * 0.31);
        const cy2 = yStart + dir * (span * 0.69);
        drawHexRing(ctx, x, cy1, 11.5 * scale);
        ctx.stroke();
        drawPentRing(ctx, x, cy2, 9.5 * scale, dir > 0 ? Math.PI / 2 : -Math.PI / 2);
        ctx.stroke();
      } else {
        const cy = yStart + dir * (span * 0.50);
        drawHexRing(ctx, x, cy, 11.5 * scale);
        ctx.stroke();
      }
    }

    // Літера азотистої основи (A, T, G, C)
    if (span > 28) {
      const labelY = yStart + dir * (span * 0.50);
      ctx.fillStyle = info.text;
      ctx.font = `900 ${Math.round(21 * scale)}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(baseCode, x, labelY + 1);
    }
    ctx.restore();
  }

  function drawDnaScreensaver(phase = dnaPhase) {
    const w = screenCanvas.width;
    const h = screenCanvas.height;

    const bgGrad = sCtx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#091814');
    bgGrad.addColorStop(0.55, '#0f2720');
    bgGrad.addColorStop(1, '#081512');
    sCtx.fillStyle = bgGrad;
    sCtx.fillRect(0, 0, w, h);

    // М'яке центральне світіння за молекулою ДНК
    const radGrad = sCtx.createRadialGradient(w * 0.5, 325, 20, w * 0.5, 325, 440);
    radGrad.addColorStop(0, 'rgba(64, 214, 156, 0.14)');
    radGrad.addColorStop(1, 'rgba(64, 214, 156, 0)');
    sCtx.fillStyle = radGrad;
    sCtx.fillRect(0, 0, w, h);

    // Верхній заголовок скрінсейвера
    sCtx.fillStyle = 'rgba(12, 30, 24, 0.92)';
    sCtx.fillRect(0, 0, w, 64);
    sCtx.fillStyle = '#38d399';
    sCtx.fillRect(0, 62, w, 2);

    sCtx.textBaseline = 'middle';
    sCtx.textAlign = 'left';
    sCtx.fillStyle = '#dff7ec';
    sCtx.font = '800 24px system-ui, -apple-system, sans-serif';
    sCtx.fillText('🧬 11room · Молекула ДНК', 28, 33);

    sCtx.textAlign = 'right';
    sCtx.fillStyle = '#9be8c7';
    sCtx.font = '700 21px system-ui, -apple-system, sans-serif';
    sCtx.fillText('Скрінсейвер · Правило Чаргафа', w - 28, 33);

    // Обчислення 3D-точок подвійної спіралі (10 пар основ)
    const startX = 114;
    const stepX = 88.5;
    const centerY = 326;
    const amp = 152;
    const nodes = DNA_PAIRS.map(([topBase, botBase], i) => {
      const theta = phase + i * 0.54;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      return {
        i,
        x: startX + i * stepX,
        y1: centerY + sinT * amp,
        y2: centerY - sinT * amp,
        z1: cosT,
        z2: -cosT,
        topBase,
        botBase
      };
    });

    // Сортування сходинок і сегментів цукрофосфатного остову за глибиною Z (алгоритм художника)
    const drawQueue = [];

    for (const n of nodes) {
      const avgZ = (n.z1 + n.z2) * 0.5;
      drawQueue.push({ z: avgZ - 0.05, kind: 'rung', node: n });
    }

    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      drawQueue.push({
        z: (a.z1 + b.z1) * 0.5,
        kind: 'backbone',
        strand: 1,
        x1: a.x,
        y1: a.y1,
        x2: b.x,
        y2: b.y1,
        zVal: (a.z1 + b.z1) * 0.5
      });
      drawQueue.push({
        z: (a.z2 + b.z2) * 0.5,
        kind: 'backbone',
        strand: 2,
        x1: a.x,
        y1: a.y2,
        x2: b.x,
        y2: b.y2,
        zVal: (a.z2 + b.z2) * 0.5
      });
    }

    drawQueue.sort((p, q) => p.z - q.z);

    for (const item of drawQueue) {
      if (item.kind === 'rung') {
        const n = item.node;
        const dy = n.y2 - n.y1;
        const absDy = Math.abs(dy);
        const dir = dy >= 0 ? 1 : -1;
        const zAvg = (n.z1 + n.z2) * 0.5;
        const depthAlpha = 0.55 + (zAvg + 1) * 0.22;
        const scale1 = 0.84 + (n.z1 + 1) * 0.12;
        const scale2 = 0.84 + (n.z2 + 1) * 0.12;
        const alpha1 = 0.48 + (n.z1 + 1) * 0.26;
        const alpha2 = 0.48 + (n.z2 + 1) * 0.26;

        const frac1 = BASE_INFO[n.topBase].kind === 'purine' ? 0.48 : 0.32;
        const frac2 = BASE_INFO[n.botBase].kind === 'purine' ? 0.48 : 0.32;
        const end1Y = n.y1 + dir * absDy * frac1;
        const end2Y = n.y2 - dir * absDy * frac2;

        // Водневі зв'язки між пурином і піримідином: A=T (2 зв'язки), G≡C (3 зв'язки)
        const bonds = (n.topBase === 'G' || n.topBase === 'C') ? 3 : 2;
        if (absDy > 20) {
          sCtx.save();
          sCtx.globalAlpha = depthAlpha;
          sCtx.strokeStyle = bonds === 3 ? '#c6dcff' : '#ffe8a3';
          sCtx.lineWidth = 2.6;
          sCtx.setLineDash([6, 5]);
          const offsets = bonds === 3 ? [-8, 0, 8] : [-5, 5];
          for (const ox of offsets) {
            sCtx.beginPath();
            sCtx.moveTo(n.x + ox, end1Y);
            sCtx.lineTo(n.x + ox, end2Y);
            sCtx.stroke();
          }
          sCtx.restore();
        }

        drawNucleotideHalf(sCtx, n.topBase, n.x, n.y1, end1Y, alpha1, scale1);
        drawNucleotideHalf(sCtx, n.botBase, n.x, n.y2, end2Y, alpha2, scale2);
      } else {
        const depthNorm = (item.zVal + 1) * 0.5;
        sCtx.save();
        sCtx.globalAlpha = 0.38 + depthNorm * 0.62;
        sCtx.strokeStyle = item.strand === 1 ? '#44e5a4' : '#5bc4ff';
        sCtx.lineWidth = 7 + depthNorm * 5;
        sCtx.lineCap = 'round';
        sCtx.beginPath();
        sCtx.moveTo(item.x1, item.y1);
        sCtx.lineTo(item.x2, item.y2);
        sCtx.stroke();
        sCtx.restore();
      }
    }

    // Вузли цукрофосфатного остову (дезоксирибоза + фосфат)
    for (const n of nodes) {
      for (const [yy, zz, col] of [
        [n.y1, n.z1, '#7cf7c4'],
        [n.y2, n.z2, '#8ed8ff']
      ]) {
        const dn = (zz + 1) * 0.5;
        sCtx.save();
        sCtx.globalAlpha = 0.48 + dn * 0.52;
        sCtx.fillStyle = col;
        sCtx.beginPath();
        sCtx.arc(n.x, yy, 7 + dn * 4, 0, Math.PI * 2);
        sCtx.fill();
        sCtx.lineWidth = 2;
        sCtx.strokeStyle = '#091814';
        sCtx.stroke();
        sCtx.restore();
      }
    }

    // Позначення антипаралельних ланцюгів 5' ↔ 3'
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    sCtx.font = '800 22px system-ui, -apple-system, sans-serif';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillStyle = '#7cf7c4';
    sCtx.fillText("5'", first.x - 44, first.y1);
    sCtx.fillText("3'", last.x + 44, last.y1);
    sCtx.fillStyle = '#8ed8ff';
    sCtx.fillText("3'", first.x - 44, first.y2);
    sCtx.fillText("5'", last.x + 44, last.y2);

    // Нижня легенда: Пурини (2 кільця), Піримідини (1 кільце), Правило Чаргафа
    const cardY = 562;
    const cardH = 180;
    const cards = [
      { x: 24, w: 288, border: 'rgba(244, 184, 68, 0.55)', title: 'ПУРИНИ (2 кільця)', kind: 'purines' },
      { x: 328, w: 306, border: 'rgba(57, 198, 190, 0.55)', title: 'ПІРИМІДИНИ (1 кільце)', kind: 'pyrimidines' },
      { x: 650, w: 350, border: 'rgba(112, 232, 166, 0.55)', title: 'ПРАВИЛО ЧАРГАФА', kind: 'chargaff' }
    ];

    for (const c of cards) {
      sCtx.fillStyle = 'rgba(12, 28, 22, 0.90)';
      sCtx.beginPath();
      sCtx.roundRect(c.x, cardY, c.w, cardH, 16);
      sCtx.fill();
      sCtx.lineWidth = 2;
      sCtx.strokeStyle = c.border;
      sCtx.stroke();

      sCtx.textAlign = 'left';
      sCtx.fillStyle = '#e8f6ef';
      sCtx.font = '800 16px system-ui, -apple-system, sans-serif';
      sCtx.fillText(c.title, c.x + 16, cardY + 28);

      if (c.kind === 'purines') {
        // Іконка 2 кілець
        sCtx.strokeStyle = '#ffd573';
        sCtx.lineWidth = 2.4;
        drawHexRing(sCtx, c.x + 242, cardY + 28, 10.5);
        sCtx.stroke();
        drawPentRing(sCtx, c.x + 260, cardY + 28, 8.5, 0);
        sCtx.stroke();

        sCtx.fillStyle = '#f4b844';
        sCtx.beginPath();
        sCtx.roundRect(c.x + 16, cardY + 52, 42, 42, 10);
        sCtx.fill();
        sCtx.fillStyle = '#241604';
        sCtx.textAlign = 'center';
        sCtx.font = '900 22px system-ui, sans-serif';
        sCtx.fillText('A', c.x + 37, cardY + 74);

        sCtx.textAlign = 'left';
        sCtx.fillStyle = '#f7efe0';
        sCtx.font = '700 18.5px system-ui, sans-serif';
        sCtx.fillText('Аденін · 30%', c.x + 70, cardY + 74);

        sCtx.fillStyle = '#ef6f56';
        sCtx.beginPath();
        sCtx.roundRect(c.x + 16, cardY + 110, 42, 42, 10);
        sCtx.fill();
        sCtx.fillStyle = '#260a05';
        sCtx.textAlign = 'center';
        sCtx.font = '900 22px system-ui, sans-serif';
        sCtx.fillText('G', c.x + 37, cardY + 132);

        sCtx.textAlign = 'left';
        sCtx.fillStyle = '#ffeae4';
        sCtx.font = '700 18.5px system-ui, sans-serif';
        sCtx.fillText('Гуанін · 20%', c.x + 70, cardY + 132);
      } else if (c.kind === 'pyrimidines') {
        // Іконка 1 кільця
        sCtx.strokeStyle = '#8ef0ea';
        sCtx.lineWidth = 2.4;
        drawHexRing(sCtx, c.x + 278, cardY + 28, 10.5);
        sCtx.stroke();

        sCtx.fillStyle = '#39c6be';
        sCtx.beginPath();
        sCtx.roundRect(c.x + 16, cardY + 52, 42, 42, 10);
        sCtx.fill();
        sCtx.fillStyle = '#042220';
        sCtx.textAlign = 'center';
        sCtx.font = '900 22px system-ui, sans-serif';
        sCtx.fillText('T', c.x + 37, cardY + 74);

        sCtx.textAlign = 'left';
        sCtx.fillStyle = '#e0fbf9';
        sCtx.font = '700 18.5px system-ui, sans-serif';
        sCtx.fillText('Тимін · 30%', c.x + 70, cardY + 74);

        sCtx.fillStyle = '#5897ff';
        sCtx.beginPath();
        sCtx.roundRect(c.x + 16, cardY + 110, 42, 42, 10);
        sCtx.fill();
        sCtx.fillStyle = '#061633';
        sCtx.textAlign = 'center';
        sCtx.font = '900 22px system-ui, sans-serif';
        sCtx.fillText('C', c.x + 37, cardY + 132);

        sCtx.textAlign = 'left';
        sCtx.fillStyle = '#e2eeff';
        sCtx.font = '700 18.5px system-ui, sans-serif';
        sCtx.fillText('Цитозин · 20%', c.x + 70, cardY + 132);
      } else {
        sCtx.textAlign = 'left';
        sCtx.fillStyle = '#ffe8a3';
        sCtx.font = '800 19px system-ui, sans-serif';
        sCtx.fillText('A = T   (2 водневі зв’язки)', c.x + 16, cardY + 68);

        sCtx.fillStyle = '#b4d1ff';
        sCtx.font = '800 19px system-ui, sans-serif';
        sCtx.fillText('G ≡ C   (3 водневі зв’язки)', c.x + 16, cardY + 104);

        sCtx.fillStyle = '#8ef0bc';
        sCtx.font = '800 16.5px system-ui, sans-serif';
        sCtx.fillText('Пурини (A+G) = Піримідини (T+C)', c.x + 16, cardY + 144);
      }
    }

    screenTex.needsUpdate = true;
  }

  function setScreenPlaceholder() {
    dnaRedrawAccum = 0;
    drawDnaScreensaver(dnaPhase);
  }

  function setScreenImage(urlOrCanvas) {
    if (!urlOrCanvas) {
      setScreenPlaceholder();
      return;
    }

    if (typeof urlOrCanvas === 'string') {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        sCtx.fillStyle = '#ffffff';
        sCtx.fillRect(0, 0, screenCanvas.width, screenCanvas.height);
        sCtx.drawImage(img, 0, 0, screenCanvas.width, screenCanvas.height);
        screenTex.needsUpdate = true;
      };
      img.src = urlOrCanvas;
    } else {
      sCtx.fillStyle = '#ffffff';
      sCtx.fillRect(0, 0, screenCanvas.width, screenCanvas.height);
      sCtx.drawImage(urlOrCanvas, 0, 0, screenCanvas.width, screenCanvas.height);
      screenTex.needsUpdate = true;
    }
  }

  // Початковий стан при завантаженні
  updateChalkboard();
  updateTeacherMonitor();
  setScreenPlaceholder();

  return {
    updateChalkboard,
    hitTestChalkboard,
    updateTeacherMonitor,
    setScreenPlaceholder,
    setScreenImage,
    update(delta, isProjectorIdle = false) {
      if (!isProjectorIdle) return;
      if (projectionScreenMesh?.material && projectionScreenMesh.material.map !== screenTex) return;
      dnaPhase = (dnaPhase + delta * 0.72) % (Math.PI * 20);
      dnaRedrawAccum += delta;
      if (dnaRedrawAccum >= 1 / 24) {
        dnaRedrawAccum = 0;
        drawDnaScreensaver(dnaPhase);
      }
    }
  };
}
