import * as THREE from 'three';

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

/**
 * Ініціалізує інтерактивну зелену дошку та проєкційний екран на тринозі.
 *
 * @param {{ chalkboardMesh?: THREE.Mesh, projectionScreenMesh?: THREE.Mesh }} meshes
 * @param {number} maxAnisotropy
 */
export function initBoard(meshes = {}, maxAnisotropy = 4) {
  const { chalkboardMesh, projectionScreenMesh } = meshes;
  const anisotropy = Math.min(maxAnisotropy, 4);

  // --- 1. Зелена класна дошка (1024×384) ---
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

  function updateChalkboard(state = {}) {
    const {
      date = new Date().toLocaleDateString('uk-UA'),
      topic = '11room • Онлайн-кабінет біології та екології',
      raisedHands = [],
      notes = 'Підготувати зошити. Сьогодні вивчаємо будову клітини та екосистеми.',
      visits = 1
    } = state;

    const w = boardCanvas.width;
    const h = boardCanvas.height;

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

    // Увесь текст розміщується строго у правій відкритій половині дошки (X >= 540)
    const leftX = 544;
    const contentW = w - leftX - 28;
    let y = 38;

    // Дата та лічильник відвідувань в один рядок
    bCtx.fillStyle = 'rgba(235, 245, 238, 0.82)';
    bCtx.font = '500 18px system-ui, -apple-system, sans-serif';
    bCtx.textAlign = 'left';
    bCtx.fillText(`Дата: ${date}`, leftX, y);

    bCtx.textAlign = 'right';
    bCtx.fillText(`Відвідувань: ${visits}`, w - 28, y);
    bCtx.textAlign = 'left';

    // Розділювач крейдою
    y += 12;
    bCtx.strokeStyle = 'rgba(235, 245, 238, 0.25)';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(leftX, y);
    bCtx.lineTo(w - 28, y);
    bCtx.stroke();

    // Тема уроку
    y += 30;
    bCtx.fillStyle = '#d9f2e1';
    bCtx.font = '700 17px system-ui, -apple-system, sans-serif';
    bCtx.fillText('ТЕМА УРОКУ:', leftX, y);

    y += 26;
    bCtx.fillStyle = '#f6fbf7';
    bCtx.font = '600 22px system-ui, -apple-system, sans-serif';
    const topicLines = wrapLines(bCtx, topic, contentW).slice(0, 3);
    for (const line of topicLines) {
      bCtx.fillText(line, leftX, y);
      y += 28;
    }

    // Підняті руки
    y += 10;
    bCtx.fillStyle = '#ffe8a3';
    bCtx.font = '600 18px system-ui, -apple-system, sans-serif';
    const handsText = raisedHands.length
      ? `Підняті руки (${raisedHands.length}): ${raisedHands.join(', ')}`
      : 'Підняті руки: 0';
    const handsLines = wrapLines(bCtx, handsText, contentW).slice(0, 2);
    for (const line of handsLines) {
      bCtx.fillText(line, leftX, y);
      y += 24;
    }

    // Нотатки
    y += 10;
    bCtx.fillStyle = 'rgba(235, 245, 238, 0.9)';
    bCtx.font = '500 17px system-ui, -apple-system, sans-serif';
    const noteLines = wrapLines(bCtx, `Нотатки: ${notes}`, contentW).slice(0, 3);
    for (const line of noteLines) {
      bCtx.fillText(line, leftX, y);
      y += 23;
    }

    boardTex.needsUpdate = true;
  }

  // --- 2. Проєкційний екран на тринозі (1024×768) ---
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

    // Акцентна біо/еко смуга
    sCtx.fillStyle = '#2e7d57';
    sCtx.fillRect(0, 0, w, 24);

    // Стилізований логотип-коло
    sCtx.fillStyle = 'rgba(46, 125, 87, 0.12)';
    sCtx.beginPath();
    sCtx.arc(w / 2, h * 0.40, 110, 0, Math.PI * 2);
    sCtx.fill();

    sCtx.fillStyle = '#1b3b2b';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.font = '800 54px system-ui, -apple-system, sans-serif';
    sCtx.fillText('11room', w / 2, h * 0.39);

    sCtx.fillStyle = '#2e7d57';
    sCtx.font = '600 30px system-ui, -apple-system, sans-serif';
    sCtx.fillText('Екран презентацій', w / 2, h * 0.50);

    sCtx.fillStyle = '#536b5f';
    sCtx.font = '500 22px system-ui, -apple-system, sans-serif';
    sCtx.fillText('Готовий до показу слайдів, зображень та демонстрації екрана', w / 2, h * 0.62);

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
  setScreenPlaceholder();

  return {
    updateChalkboard,
    setScreenPlaceholder,
    setScreenImage,
    update(_delta) {}
  };
}
