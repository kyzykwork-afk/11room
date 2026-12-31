import * as THREE from 'three';
import { RESOURCE_TYPE_MAP } from './sessions.js?v=45';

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

  // --- 3. Проєкційний екран на тринозі (1024×768) ---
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

  function setScreenPlaceholder() {
    const w = screenCanvas.width;
    const h = screenCanvas.height;

    const grad = sCtx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#f7faf8');
    grad.addColorStop(1, '#e4efe9');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, w, h);

    sCtx.fillStyle = '#2e7d57';
    sCtx.fillRect(0, 0, w, 24);

    sCtx.fillStyle = 'rgba(46, 125, 87, 0.12)';
    sCtx.beginPath();
    sCtx.arc(w / 2, h * 0.40, 110, 0, Math.PI * 2);
    sCtx.fill();

    sCtx.fillStyle = '#1b3b2b';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.font = '800 56px system-ui, -apple-system, sans-serif';
    sCtx.fillText('11room', w / 2, h * 0.38);

    sCtx.fillStyle = '#1f6343';
    sCtx.font = '700 32px system-ui, -apple-system, sans-serif';
    sCtx.fillText('Екран презентацій', w / 2, h * 0.49);

    sCtx.fillStyle = '#2c4237';
    sCtx.font = '600 24px system-ui, -apple-system, sans-serif';
    sCtx.fillText('Готовий до показу слайдів, зображень та демонстрації екрана', w / 2, h * 0.61);

    screenTex.needsUpdate = true;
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
    update(_delta) {}
  };
}
