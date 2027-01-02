import * as THREE from 'three';
import { CSS3DObject, CSS3DRenderer } from 'three/addons/renderers/CSS3DRenderer.js';
import {
  RESOURCE_TYPE_MAP,
  addFavorite,
  buildResourceEmbed,
  detectResourceType,
  extractGoogleDriveFileId,
  extractYouTubeId,
  findFavoriteByUrl,
  getFavorites,
  getResourceDomain,
  getSessionRuntime,
  makeId,
  saveSessionRuntime,
  setSessionActiveResource,
  updateSession
} from './sessions.js?v=73';

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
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
}

const PDFJS_MODULE_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
const PDFJS_WORKER_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
let pdfJsLoadPromise = null;

function isPdfFile(file) {
  return file?.type === 'application/pdf' || /\.pdf$/i.test(file?.name || '');
}

function isPresentationFile(file) {
  const type = (file?.type || '').toLowerCase();
  return (
    type.includes('presentation') ||
    type.includes('powerpoint') ||
    /\.(pptx?|odp)$/i.test(file?.name || '')
  );
}

function isImageFile(file) {
  return (file?.type || '').startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(file?.name || '');
}

async function getPdfJs() {
  if (!pdfJsLoadPromise) {
    pdfJsLoadPromise = import(PDFJS_MODULE_URL)
      .then((mod) => {
        if (mod?.GlobalWorkerOptions) {
          mod.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
        }
        return mod;
      })
      .catch((err) => {
        pdfJsLoadPromise = null;
        throw err;
      });
  }
  return pdfJsLoadPromise;
}

function canvasToSlideBlobUrl(canvas) {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
          } else {
            resolve(canvas.toDataURL('image/png'));
          }
        },
        'image/webp',
        0.92
      );
    } else {
      resolve(canvas.toDataURL('image/png'));
    }
  });
}

async function renderPdfFileToSlides(file, { maxPages = 60, onProgress } = {}) {
  const pdfjs = await getPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data });
  const pdf = await loadingTask.promise;
  const totalPages = Math.min(pdf.numPages || 0, maxPages);
  const slides = [];

  try {
    for (let pageNum = 1; pageNum <= totalPages; pageNum += 1) {
      onProgress?.(pageNum, totalPages);
      const page = await pdf.getPage(pageNum);
      const baseVp = page.getViewport({ scale: 1 });
      const scale = Math.min(2, Math.max(0.75, 1360 / Math.max(1, baseVp.width)));
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(2, Math.round(viewport.width));
      canvas.height = Math.max(2, Math.round(viewport.height));
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport }).promise;
      page.cleanup?.();

      const url = await canvasToSlideBlobUrl(canvas);
      slides.push({
        name: `${file.name} · стор. ${pageNum}/${pdf.numPages}`,
        url,
        img: canvas
      });
    }
  } finally {
    await pdf.destroy?.().catch?.(() => {});
  }

  return { slides, totalDocPages: pdf.numPages || totalPages };
}

export function initProjector({
  projectionScreenMesh,
  maxAnisotropy = 4,
  getSession,
  getRole,
  isScreenPresetActive = () => false,
  canInteractWithScreen = () => true,
  onSessionChange,
  onStudentFocusScreen,
  onPlaybackSync,
  onScreenAudioBlocked,
  cloudRtc = null,
  showToast
} = {}) {
  const defaultScreenMap = projectionScreenMesh?.material?.map || null;

  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = 1024;
  cardCanvas.height = 768;
  const cardCtx = cardCanvas.getContext('2d');
  const cardTex = new THREE.CanvasTexture(cardCanvas);
  cardTex.colorSpace = THREE.SRGBColorSpace;
  cardTex.anisotropy = Math.min(4, maxAnisotropy);

  // CSS3D-шар для живого відео / презентацій / симуляторів безпосередньо на 3D-екрані проєктора
  const cssScene = new THREE.Scene();
  const cssRenderer = new CSS3DRenderer();
  cssRenderer.setSize(window.innerWidth, window.innerHeight);
  cssRenderer.domElement.className = 'css3d-layer';
  cssRenderer.domElement.hidden = true;

  const labelsLayer = document.getElementById('avatar-labels-layer');
  if (labelsLayer?.parentNode) {
    labelsLayer.parentNode.insertBefore(cssRenderer.domElement, labelsLayer);
  } else {
    document.body.appendChild(cssRenderer.domElement);
  }

  const cssCardEl = document.createElement('div');
  cssCardEl.id = 'css3d-screen-card';
  cssCardEl.className = 'css3d-screen-card';

  const cssHead = document.createElement('div');
  cssHead.className = 'css3d-screen-head';

  const cssMetaWrap = document.createElement('div');
  cssMetaWrap.className = 'css3d-screen-meta';
  const cssBadgeEl = document.createElement('span');
  cssBadgeEl.className = 'resource-overlay-badge';
  const cssTitleEl = document.createElement('span');
  cssTitleEl.className = 'css3d-screen-title';
  cssMetaWrap.append(cssBadgeEl, cssTitleEl);

  const cssActions = document.createElement('div');
  cssActions.className = 'css3d-screen-actions';

  const cssAltBtn = document.createElement('button');
  cssAltBtn.type = 'button';
  cssAltBtn.id = 'css3d-alt-btn';
  cssAltBtn.className = 'hud-btn css3d-alt-btn';
  cssAltBtn.hidden = true;
  cssAltBtn.title = 'Перемкнути режим вбудовування (Slides / Drive Preview / Viewer)';

  const cssExpandBtn = document.createElement('button');
  cssExpandBtn.type = 'button';
  cssExpandBtn.id = 'css3d-expand-btn';
  cssExpandBtn.className = 'hud-btn is-active';
  cssExpandBtn.textContent = '⤢ Розгорнути';

  const cssNewTabLink = document.createElement('a');
  cssNewTabLink.id = 'css3d-newtab-btn';
  cssNewTabLink.className = 'hud-btn';
  cssNewTabLink.target = '_blank';
  cssNewTabLink.rel = 'noopener noreferrer';
  cssNewTabLink.textContent = '↗';
  cssNewTabLink.title = 'Відкрити в новій вкладці';

  const cssStopBtn = document.createElement('button');
  cssStopBtn.type = 'button';
  cssStopBtn.id = 'css3d-stop-btn';
  cssStopBtn.className = 'hud-btn resource-stop-btn';
  cssStopBtn.textContent = '⏹️';
  cssStopBtn.title = 'Зупинити показ';

  cssActions.append(cssAltBtn, cssExpandBtn, cssNewTabLink, cssStopBtn);
  cssHead.append(cssMetaWrap, cssActions);

  const cssBody = document.createElement('div');
  cssBody.className = 'css3d-screen-body';

  cssCardEl.append(cssHead, cssBody);

  const cssObject = new CSS3DObject(cssCardEl);
  const screenWorldPos = new THREE.Vector3(-0.65, 1.62, -3.603);
  if (projectionScreenMesh) {
    projectionScreenMesh.updateWorldMatrix(true, false);
    projectionScreenMesh.getWorldPosition(screenWorldPos);
    screenWorldPos.z += 0.004;
  }
  cssObject.position.copy(screenWorldPos);
  cssObject.scale.setScalar(1.8 / 720);
  cssScene.add(cssObject);

  // Depth-cutout у WebGL для коректної 3D-оклюзії (щоб аватари й меблі перед екраном перекривали CSS3D-шар)
  let cutoutMesh = null;
  if (projectionScreenMesh) {
    const cutoutMat = new THREE.ShaderMaterial({
      transparent: false,
      depthTest: true,
      depthWrite: true,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      vertexShader: `
        void main() {
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        void main() {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
        }
      `
    });
    cutoutMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.35), cutoutMat);
    cutoutMesh.position.set(0, 0, 0.004);
    cutoutMesh.renderOrder = 999;
    cutoutMesh.visible = false;
    projectionScreenMesh.add(cutoutMesh);
  }

  // Проєктована 2D-панель над 3D-екраном (завжди чітка й клікабельна без 3D-оклюзії)
  const floatBar = document.createElement('div');
  floatBar.id = 'css3d-float-bar';
  floatBar.className = 'css3d-float-bar';
  floatBar.hidden = true;

  const floatTitle = document.createElement('span');
  floatTitle.className = 'css3d-float-title';

  const floatAltBtn = document.createElement('button');
  floatAltBtn.type = 'button';
  floatAltBtn.id = 'css3d-float-alt';
  floatAltBtn.className = 'hud-btn css3d-alt-btn';
  floatAltBtn.hidden = true;
  floatAltBtn.title = 'Перемкнути режим вбудовування (Slides / Drive Preview / Viewer)';

  const floatExpandBtn = document.createElement('button');
  floatExpandBtn.type = 'button';
  floatExpandBtn.id = 'css3d-float-expand';
  floatExpandBtn.className = 'hud-btn is-active';
  floatExpandBtn.textContent = '⤢ Розгорнути';

  const floatNewTabLink = document.createElement('a');
  floatNewTabLink.id = 'css3d-float-newtab';
  floatNewTabLink.className = 'hud-btn';
  floatNewTabLink.target = '_blank';
  floatNewTabLink.rel = 'noopener noreferrer';
  floatNewTabLink.textContent = '↗';
  floatNewTabLink.title = 'Відкрити в новій вкладці';

  const floatStopBtn = document.createElement('button');
  floatStopBtn.type = 'button';
  floatStopBtn.id = 'css3d-float-stop';
  floatStopBtn.className = 'hud-btn resource-stop-btn';
  floatStopBtn.textContent = '⏹️';
  floatStopBtn.title = 'Зупинити показ';

  floatBar.append(floatTitle, floatAltBtn, floatExpandBtn, floatNewTabLink, floatStopBtn);
  document.body.appendChild(floatBar);

  const screenTopWorldPos = screenWorldPos.clone().add(new THREE.Vector3(0, 0.72, 0));
  const screenProjVec = new THREE.Vector3();
  const screenCornerTL = screenWorldPos.clone().add(new THREE.Vector3(-0.90, 0.675, 0));
  const screenCornerBR = screenWorldPos.clone().add(new THREE.Vector3(0.90, -0.675, 0));
  const projTL = new THREE.Vector3();
  const projBR = new THREE.Vector3();

  const projectorModal = document.getElementById('projector-modal');
  const projectorClose = document.getElementById('projector-modal-close');
  const projectorList = document.getElementById('projector-resources-list');
  const projectorStopBtn = document.getElementById('projector-stop-btn');
  const projectorFavBtn = document.getElementById('projector-add-fav-btn');
  const projectorFavBox = document.getElementById('projector-fav-box');
  const projectorSlidesInput = document.getElementById('projector-slides-input');
  const projectorScreenShareBtn = document.getElementById('projector-screenshare-btn');
  const projectorLocalHint = document.getElementById('projector-local-hint');
  const projectorQuickUrl = document.getElementById('projector-quick-url');
  const projectorQuickPlayBtn = document.getElementById('projector-quick-play-btn');
  const defaultLocalHintHtml = projectorLocalHint ? projectorLocalHint.innerHTML : '';

  function setLocalHint(text = '', isWarn = false) {
    if (!projectorLocalHint) return;
    projectorLocalHint.classList.toggle('is-warn', Boolean(isWarn));
    if (!text) {
      projectorLocalHint.innerHTML = defaultLocalHintHtml;
    } else {
      projectorLocalHint.textContent = text;
    }
  }

  const overlay = document.getElementById('resource-overlay');
  const overlayBadge = document.getElementById('resource-overlay-badge');
  const overlayTitle = document.getElementById('resource-overlay-title');
  const overlayBody = document.getElementById('resource-overlay-body');
  const overlayMinimizeBtn = document.getElementById('resource-overlay-minimize');
  const overlayNewTabBtn = document.getElementById('resource-overlay-newtab');
  const overlayStopBtn = document.getElementById('resource-overlay-stop');
  const overlaySlideNav = document.getElementById('resource-slide-nav');
  const overlaySlidePrev = document.getElementById('resource-slide-prev');
  const overlaySlideNext = document.getElementById('resource-slide-next');
  const overlaySlideCounter = document.getElementById('resource-slide-counter');

  let currentResource = null;
  let localOpenResource = null;
  let overlayMinimized = false;

  // CSS3D живий плеєр ('screen3d' | 'expanded')
  let cssActiveResource = null;
  let cssIsLocalOnly = false;
  let cssDisplayMode = 'screen3d';
  let cssAlternatives = [];
  let cssAltIndex = 0;
  let cssIframeEl = null;

  // Локальні слайди (зберігаються лише в пам'яті)
  let localSlides = [];
  let localSlideIndex = 0;
  let localPdfBlobUrl = null;

  // Демонстрація екрана (WebRTC getDisplayMedia в пам'яті + локальний міст для вкладок)
  let screenStream = null;
  let screenVideoEl = null;
  let screenVideoTex = null;
  let isRemoteScreenShare = false;

  const MODAL_IDS_BLOCKING_CSS3D = [
    'avatar-modal',
    'projector-modal',
    'journal-modal',
    'stand-modal',
    'session-gate-modal',
    'end-lesson-modal',
    'board-links-modal',
    'help-modal'
  ];

  function hasBlockingModalOpen() {
    if (overlay && !overlay.hidden) return true;
    for (const id of MODAL_IDS_BLOCKING_CSS3D) {
      const el = document.getElementById(id);
      if (el && !el.hidden) return true;
    }
    return false;
  }

  let cssVideoEl = null;
  let lastSavedPlaybackAt = 0;

  function getSavedPlayback(resourceId) {
    const sessionId = getSession?.()?.id;
    if (!sessionId || !resourceId) return null;
    const rt = getSessionRuntime(sessionId);
    const entry = rt?.playback?.[resourceId];
    return entry && typeof entry === 'object' ? entry : null;
  }

  function persistPlayback(resourceId, { currentTime = 0, playing = false } = {}, force = false) {
    const sessionId = getSession?.()?.id;
    if (!sessionId || !resourceId) return;
    const now = Date.now();
    if (!force && now - lastSavedPlaybackAt < 1800) return;
    lastSavedPlaybackAt = now;
    const entry = {
      currentTime: Math.max(0, Number(currentTime) || 0),
      playing: Boolean(playing),
      updatedAt: now
    };
    const prevRt = getSessionRuntime(sessionId) || {};
    const prevMap = prevRt.playback && typeof prevRt.playback === 'object' ? prevRt.playback : {};
    saveSessionRuntime(sessionId, {
      playback: {
        ...prevMap,
        [resourceId]: entry
      }
    });
    if (getRole?.() === 'teacher') {
      onPlaybackSync?.(resourceId, entry);
    }
  }

  let lastAppliedPlayState = null;
  let lastAppliedTime = null;
  let lastAppliedResId = null;
  function applyRemotePlayback(resourceId, entry) {
    if (!entry || typeof entry !== 'object' || getRole?.() === 'teacher') return;
    const sessionId = getSession?.()?.id;
    if (!sessionId || !resourceId) return;
    const prevRt = getSessionRuntime(sessionId) || {};
    const prevMap = prevRt.playback && typeof prevRt.playback === 'object' ? prevRt.playback : {};
    saveSessionRuntime(sessionId, {
      playback: {
        ...prevMap,
        [resourceId]: entry
      }
    });
    if (!cssIframeEl || !cssActiveResource || cssActiveResource.id !== resourceId) return;
    if (!/youtube\.com\/embed\//i.test(cssIframeEl.src || '')) return;

    const elapsed = entry.playing && entry.updatedAt ? Math.max(0, (Date.now() - entry.updatedAt) / 1000) : 0;
    const expectedSec = Math.max(0, (Number(entry.currentTime) || 0) + elapsed);
    const resChanged = lastAppliedResId !== resourceId;
    const stateChanged = lastAppliedPlayState !== Boolean(entry.playing);
    const bigJump = lastAppliedTime !== null && Math.abs(expectedSec - lastAppliedTime) > 6;

    lastAppliedResId = resourceId;
    lastAppliedPlayState = Boolean(entry.playing);
    lastAppliedTime = expectedSec;

    if (!resChanged && !stateChanged && !bigJump) return;

    try {
      if (resChanged || bigJump) {
        cssIframeEl.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'seekTo', args: [expectedSec, true] }),
          '*'
        );
      }
      if (entry.playing) {
        cssIframeEl.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: [] }),
          '*'
        );
      } else {
        cssIframeEl.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
          '*'
        );
      }
    } catch {
      // ігноруємо postMessage помилки
    }
  }

  function clearSavedPlayback(resourceId = null) {
    const sessionId = getSession?.()?.id;
    if (!sessionId) return;
    const prevRt = getSessionRuntime(sessionId) || {};
    const prevMap = prevRt.playback && typeof prevRt.playback === 'object' ? { ...prevRt.playback } : {};
    if (resourceId) {
      delete prevMap[resourceId];
    }
    saveSessionRuntime(sessionId, { playback: resourceId ? prevMap : {} });
  }

  window.addEventListener('message', (event) => {
    if (!cssIframeEl || event.source !== cssIframeEl.contentWindow || !cssActiveResource) return;
    if (typeof event.data !== 'string' || !event.data.startsWith('{')) return;
    try {
      const msg = JSON.parse(event.data);
      if (msg?.event === 'infoDelivery' && msg.info) {
        const prev = getSavedPlayback(cssActiveResource.id) || {};
        const nextTime =
          typeof msg.info.currentTime === 'number' ? msg.info.currentTime : prev.currentTime || 0;
        const nextState =
          typeof msg.info.playerState === 'number'
            ? msg.info.playerState === 1 || msg.info.playerState === 3
            : Boolean(prev.playing);
        const stateChanged = typeof msg.info.playerState === 'number' && nextState !== Boolean(prev.playing);
        persistPlayback(cssActiveResource.id, { currentTime: nextTime, playing: nextState }, stateChanged);
      }
    } catch {
      // ігноруємо сторонні postMessage
    }
  });

  function applyScreenTexture(tex) {
    if (!projectionScreenMesh?.material) return;
    projectionScreenMesh.material.map = tex;
    projectionScreenMesh.material.needsUpdate = true;
  }

  function restoreDefaultScreen() {
    if (defaultScreenMap) {
      applyScreenTexture(defaultScreenMap);
    }
  }

  function drawResourcePreviewCard(resource) {
    const W = cardCanvas.width;
    const H = cardCanvas.height;
    const typeMeta = RESOURCE_TYPE_MAP[resource.type] || RESOURCE_TYPE_MAP.link;
    const domain = getResourceDomain(resource.url);
    const isTest = resource.type === 'test';

    const renderBaseCard = (thumbImg = null) => {
      const grad = cardCtx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#12261e');
      grad.addColorStop(1, '#0b1511');
      cardCtx.fillStyle = grad;
      cardCtx.fillRect(0, 0, W, H);

      if (thumbImg) {
        cardCtx.save();
        cardCtx.globalAlpha = 0.34;
        const scale = Math.max(W / thumbImg.width, H / thumbImg.height);
        const dw = thumbImg.width * scale;
        const dh = thumbImg.height * scale;
        cardCtx.drawImage(thumbImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
        cardCtx.restore();
      }

      cardCtx.strokeStyle = 'rgba(112, 232, 166, 0.35)';
      cardCtx.lineWidth = 4;
      drawRoundedRect(cardCtx, 28, 28, W - 56, H - 56, 26);
      cardCtx.stroke();

      cardCtx.fillStyle = '#89b79f';
      cardCtx.font = '600 24px system-ui, sans-serif';
      cardCtx.textAlign = 'left';
      cardCtx.fillText('11room · Проєкційний екран', 64, 86);

      const badgeText = `${typeMeta.icon} ${typeMeta.label}`;
      cardCtx.font = '700 26px system-ui, sans-serif';
      const badgeW = Math.min(440, cardCtx.measureText(badgeText).width + 52);
      cardCtx.fillStyle = 'rgba(46, 139, 87, 0.36)';
      drawRoundedRect(cardCtx, 64, 120, badgeW, 54, 27);
      cardCtx.fill();
      cardCtx.strokeStyle = '#70e8a6';
      cardCtx.lineWidth = 2;
      cardCtx.stroke();
      cardCtx.fillStyle = '#d9ffea';
      cardCtx.fillText(badgeText, 90, 156);

      cardCtx.fillStyle = '#ffffff';
      cardCtx.font = '800 46px system-ui, sans-serif';
      const titleLines = wrapCanvasText(cardCtx, resource.title, W - 128).slice(0, 4);
      let y = 265;
      for (const line of titleLines) {
        cardCtx.fillText(line, 64, y);
        y += 60;
      }

      cardCtx.fillStyle = '#9ac6af';
      cardCtx.font = '500 26px system-ui, sans-serif';
      cardCtx.fillText(`Джерело: ${domain}`, 64, Math.max(y + 24, 495));

      if (resource.note) {
        cardCtx.fillStyle = '#cfe5d9';
        cardCtx.font = '400 24px system-ui, sans-serif';
        const noteLines = wrapCanvasText(cardCtx, resource.note, W - 128).slice(0, 2);
        let ny = Math.max(y + 72, 545);
        for (const nl of noteLines) {
          cardCtx.fillText(nl, 64, ny);
          ny += 34;
        }
      }

      cardCtx.fillStyle = isTest ? 'rgba(37, 92, 130, 0.92)' : 'rgba(46, 139, 87, 0.9)';
      drawRoundedRect(cardCtx, 64, H - 118, isTest ? 680 : 540, 54, 27);
      cardCtx.fill();
      cardCtx.fillStyle = '#ffffff';
      cardCtx.font = '700 24px system-ui, sans-serif';
      cardCtx.fillText(
        isTest
          ? '📝 Індивідуальний тест — натисніть на екран, щоб відкрити'
          : '● Натисніть ⤢ або екран, щоб розгорнути',
        90,
        H - 82
      );

      cardTex.needsUpdate = true;
      applyScreenTexture(cardTex);
    };

    renderBaseCard(null);

    if (resource.type === 'youtube') {
      const ytId = extractYouTubeId(resource.url);
      if (ytId) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (currentResource?.id === resource.id || localOpenResource?.id === resource.id) {
            renderBaseCard(img);
          }
        };
        img.src = `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg`;
      }
    }
  }

  function drawLocalSlideOnScreen(slide) {
    if (!slide?.img) return;
    const W = cardCanvas.width;
    const H = cardCanvas.height;
    cardCtx.fillStyle = '#0d1512';
    cardCtx.fillRect(0, 0, W, H);

    const iw = slide.img.naturalWidth || slide.img.width || W;
    const ih = slide.img.naturalHeight || slide.img.height || H;
    const scale = Math.min(W / iw, H / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    cardCtx.drawImage(slide.img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    cardTex.needsUpdate = true;
    applyScreenTexture(cardTex);
  }

  /* ==================== CSS3D ЖИВЕ ВІКНО НА 3D-ЕКРАНІ ==================== */

  function updateCss3dInteractivity() {
    const isExp = cssDisplayMode === 'expanded';
    const canInteract = Boolean(canInteractWithScreen?.());
    const screenInteractive = Boolean(isScreenPresetActive?.()) && canInteract;
    cssRenderer.domElement.classList.toggle('is-screen-interactive', screenInteractive);
    cssRenderer.domElement.classList.toggle('is-readonly-body', !canInteract);
    cssCardEl.style.pointerEvents = isExp || screenInteractive ? 'auto' : 'none';
    cssAltBtn.hidden = !(cssAlternatives.length > 1 && canInteract);
    floatAltBtn.hidden = !(cssAlternatives.length > 1 && canInteract && !isExp && cssActiveResource);
  }

  function setCss3dMode(mode) {
    cssDisplayMode = mode === 'expanded' ? 'expanded' : 'screen3d';
    const isExp = cssDisplayMode === 'expanded';

    cssRenderer.domElement.classList.toggle('is-expanded', isExp);
    cssExpandBtn.textContent = isExp ? '⤡ Згорнути на 3D-екран' : '⤢ Розгорнути';
    floatBar.hidden = isExp || !cssActiveResource;
    updateCss3dInteractivity();

    if (isExp) {
      cssCardEl.style.visibility = 'visible';
    } else {
      cssRenderer.setSize(window.innerWidth, window.innerHeight);
    }
  }

  function updateAltButtons() {
    const hasAlts = cssAlternatives.length > 1;
    cssAltBtn.hidden = !hasAlts;
    floatAltBtn.hidden = !hasAlts;
    if (hasAlts) {
      const current = cssAlternatives[cssAltIndex % cssAlternatives.length];
      const next = cssAlternatives[(cssAltIndex + 1) % cssAlternatives.length];
      cssAltBtn.textContent = `🔄 ${current.label}`;
      cssAltBtn.title = `Перемкнути на: ${next.label}`;
      floatAltBtn.textContent = `🔄 ${current.label}`;
      floatAltBtn.title = `Перемкнути на: ${next.label}`;
    }
  }

  function cycleCss3dAlternative(e) {
    e?.stopPropagation?.();
    if (!cssIframeEl || cssAlternatives.length <= 1) return;
    cssAltIndex = (cssAltIndex + 1) % cssAlternatives.length;
    const chosen = cssAlternatives[cssAltIndex];
    if (chosen?.src) {
      cssIframeEl.src = chosen.src;
      updateAltButtons();
      showToast?.(`Режим перегляду: ${chosen.label}`);
    }
  }

  function unmountCss3d() {
    cssActiveResource = null;
    cssIsLocalOnly = false;
    cssDisplayMode = 'screen3d';
    cssAlternatives = [];
    cssAltIndex = 0;
    cssIframeEl = null;
    cssVideoEl = null;
    cssAltBtn.hidden = true;
    floatAltBtn.hidden = true;
    floatBar.hidden = true;
    if (cutoutMesh) cutoutMesh.visible = false;
    cssRenderer.domElement.classList.remove('is-expanded', 'is-screen-2d');
    cssRenderer.domElement.hidden = true;
    cssBody.innerHTML = '';
  }

  function mountCss3dResource(resource, { isLocalOnly = false, startExpanded = false, remotePlayback = null } = {}) {
    if (!resource) return;
    const isSameMounted =
      cssActiveResource &&
      cssActiveResource.id === resource.id &&
      cssActiveResource.url === resource.url &&
      cssIsLocalOnly === isLocalOnly &&
      cssBody.childElementCount > 0;

    if (isSameMounted) {
      if (startExpanded) setCss3dMode('expanded');
      cssRenderer.domElement.hidden = false;
      return;
    }

    const typeMeta = RESOURCE_TYPE_MAP[resource.type] || RESOURCE_TYPE_MAP.link;
    const savedPlay = remotePlayback || getSavedPlayback(resource.id);
    const elapsedPlaySec =
      savedPlay?.playing && savedPlay?.updatedAt
        ? Math.max(0, (Date.now() - savedPlay.updatedAt) / 1000)
        : 0;
    const resumeSec = savedPlay
      ? Math.max(0, Math.floor((savedPlay.currentTime || 0) + elapsedPlaySec))
      : 0;
    const isStudentLesson = getRole?.() !== 'teacher' && getSession?.()?.mode === 'lesson';
    const shouldAutoplay = Boolean(savedPlay?.playing || (isStudentLesson && resource.type === 'youtube'));

    const embed = resource.isLocalPdfBlob
      ? {
          kind: 'iframe',
          src: resource.url,
          fallbackUrl: resource.url,
          domain: 'локальний PDF',
          alternatives: []
        }
      : buildResourceEmbed(resource, { startSec: resumeSec, autoplay: shouldAutoplay });
    const isTeacher = getRole?.() === 'teacher';

    cssActiveResource = resource;
    cssIsLocalOnly = isLocalOnly;
    cssAlternatives = Array.isArray(embed.alternatives) ? embed.alternatives : [];
    cssAltIndex = 0;
    cssIframeEl = null;
    cssVideoEl = null;
    updateAltButtons();

    cssBadgeEl.textContent = `${typeMeta.icon} ${typeMeta.label}`;
    cssTitleEl.textContent = resource.title;
    floatTitle.textContent = `${typeMeta.icon} ${resource.title}`;

    if (embed.fallbackUrl) {
      cssNewTabLink.href = embed.fallbackUrl;
      cssNewTabLink.hidden = false;
      floatNewTabLink.href = embed.fallbackUrl;
      floatNewTabLink.hidden = false;
    } else {
      cssNewTabLink.hidden = true;
      floatNewTabLink.hidden = true;
    }

    if (isLocalOnly) {
      cssStopBtn.hidden = false;
      cssStopBtn.textContent = '✕';
      cssStopBtn.title = 'Закрити матеріал';
      floatStopBtn.hidden = false;
      floatStopBtn.textContent = '✕';
      floatStopBtn.title = 'Закрити матеріал';
    } else if (isTeacher) {
      cssStopBtn.hidden = false;
      cssStopBtn.textContent = '⏹️';
      cssStopBtn.title = 'Зупинити показ для всіх';
      floatStopBtn.hidden = false;
      floatStopBtn.textContent = '⏹️';
      floatStopBtn.title = 'Зупинити показ для всіх';
    } else {
      cssStopBtn.hidden = true;
      floatStopBtn.hidden = true;
    }

    cssBody.innerHTML = '';

    if (embed.kind === 'iframe' && embed.src) {
      const iframe = document.createElement('iframe');
      iframe.className = 'css3d-iframe';
      iframe.src = embed.src;
      iframe.title = resource.title;
      iframe.setAttribute(
        'allow',
        'fullscreen; accelerometer; gyroscope; autoplay; clipboard-write; encrypted-media; picture-in-picture'
      );
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute(
        'sandbox',
        'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation allow-downloads'
      );
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      if (resource.type === 'youtube') {
        if (isStudentLesson && shouldAutoplay) {
          onScreenAudioBlocked?.(true);
        }
        iframe.addEventListener('load', () => {
          try {
            iframe.contentWindow?.postMessage(
              JSON.stringify({ event: 'listening', id: resource.id }),
              '*'
            );
            iframe.contentWindow?.postMessage(
              JSON.stringify({
                event: 'command',
                func: 'addEventListener',
                args: ['onStateChange']
              }),
              '*'
            );
          } catch {
            // ігноруємо
          }
        });
      }
      cssIframeEl = iframe;
      cssBody.appendChild(iframe);
    } else if (embed.kind === 'video' && embed.src) {
      const video = document.createElement('video');
      video.className = 'css3d-video';
      video.src = embed.src;
      video.controls = true;
      video.playsInline = true;
      video.addEventListener('loadedmetadata', () => {
        if (resumeSec > 1 && Number.isFinite(video.duration)) {
          video.currentTime = Math.min(resumeSec, Math.max(0, video.duration - 1));
        }
        if (shouldAutoplay) {
          video.play().catch(() => {});
        }
      });
      video.addEventListener('play', () => {
        persistPlayback(resource.id, { currentTime: video.currentTime, playing: true }, true);
      });
      video.addEventListener('pause', () => {
        persistPlayback(resource.id, { currentTime: video.currentTime, playing: false }, true);
      });
      video.addEventListener('timeupdate', () => {
        persistPlayback(resource.id, { currentTime: video.currentTime, playing: !video.paused }, false);
      });
      cssVideoEl = video;
      cssBody.appendChild(video);
    } else {
      const fallback = document.createElement('div');
      fallback.className = 'resource-fallback-box';
      const p = document.createElement('p');
      p.textContent = 'Цей матеріал відкривається за прямим посиланням:';
      const btn = document.createElement('a');
      btn.className = 'hud-btn is-active';
      btn.href = embed.fallbackUrl || '#';
      btn.target = '_blank';
      btn.rel = 'noopener noreferrer';
      btn.textContent = 'Відкрити матеріал ↗';
      fallback.append(p, btn);
      cssBody.appendChild(fallback);
    }

    cssRenderer.domElement.hidden = false;
    setCss3dMode(startExpanded ? 'expanded' : 'screen3d');
  }

  function handleCssStopClick(e) {
    e?.stopPropagation?.();
    if (cssIsLocalOnly) {
      localOpenResource = null;
      unmountCss3d();
      if (currentResource) {
        drawResourcePreviewCard(currentResource);
      } else {
        restoreDefaultScreen();
      }
      showToast?.('Матеріал закрито');
    } else {
      stopAllForClass();
      showToast?.('Показ матеріалу зупинено для всіх');
    }
  }

  cssAltBtn.addEventListener('click', cycleCss3dAlternative);
  floatAltBtn.addEventListener('click', cycleCss3dAlternative);
  cssExpandBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setCss3dMode(cssDisplayMode === 'expanded' ? 'screen3d' : 'expanded');
  });
  floatExpandBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setCss3dMode('expanded');
  });

  cssStopBtn.addEventListener('click', handleCssStopClick);
  floatStopBtn.addEventListener('click', handleCssStopClick);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cssActiveResource && cssDisplayMode === 'expanded') {
      setCss3dMode('screen3d');
    }
  });

  /* ==================== 2D ОВЕРЛЕЙ (ДЛЯ ТЕСТІВ, СЛАЙДІВ І ДЕМОНСТРАЦІЇ ЕКРАНА) ==================== */

  function clearOverlayMedia() {
    if (overlayBody) overlayBody.innerHTML = '';
  }

  function updateOverlayTeacherControls(isLocalOnly = false) {
    const isTeacher = getRole?.() === 'teacher';
    if (overlayStopBtn) overlayStopBtn.hidden = !isTeacher || isLocalOnly;
    if (overlayMinimizeBtn) {
      overlayMinimizeBtn.textContent = 'Згорнути на 3D-екран';
    }
  }

  function openResourceOverlay(resource, { isLocalOnly = false } = {}) {
    if (!overlay || !overlayBody || !resource) return;
    const typeMeta = RESOURCE_TYPE_MAP[resource.type] || RESOURCE_TYPE_MAP.link;
    const embed = buildResourceEmbed(resource);

    if (overlayBadge) overlayBadge.textContent = `${typeMeta.icon} ${typeMeta.label}`;
    if (overlayTitle) overlayTitle.textContent = resource.title;
    if (overlaySlideNav) overlaySlideNav.hidden = true;
    if (overlayNewTabBtn) {
      overlayNewTabBtn.href = embed.fallbackUrl || resource.url || '#';
      overlayNewTabBtn.hidden = !embed.fallbackUrl;
    }
    updateOverlayTeacherControls(isLocalOnly);

    clearOverlayMedia();

    if (resource.type === 'test') {
      const testBar = document.createElement('div');
      testBar.className = 'resource-test-banner';
      const testMsg = document.createElement('span');
      testMsg.textContent = '📝 Індивідуальне тестове завдання: ви виконуєте його окремо на своєму пристрої.';
      const testBtn = document.createElement('a');
      testBtn.className = 'hud-btn is-active';
      testBtn.href = embed.fallbackUrl || '#';
      testBtn.target = '_blank';
      testBtn.rel = 'noopener noreferrer';
      testBtn.textContent = 'Відкрити тест у новій вкладці ↗';
      testBar.append(testMsg, testBtn);
      overlayBody.appendChild(testBar);
    }

    if (embed.kind === 'iframe' && embed.src) {
      const wrap = document.createElement('div');
      wrap.className = 'resource-frame-wrap';

      const iframe = document.createElement('iframe');
      iframe.className = 'resource-iframe';
      iframe.src = embed.src;
      iframe.title = resource.title;
      iframe.setAttribute(
        'allow',
        'fullscreen; accelerometer; gyroscope; autoplay; clipboard-write; encrypted-media; picture-in-picture'
      );
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute(
        'sandbox',
        'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation allow-downloads'
      );
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';

      const hint = document.createElement('p');
      hint.className = 'resource-embed-hint';
      hint.textContent =
        'Якщо сайт обмежує вбудовування у вікні, скористайтесь кнопкою «Відкрити в новій вкладці ↗» угорі.';

      wrap.append(iframe, hint);
      overlayBody.appendChild(wrap);
    } else if (embed.kind === 'video' && embed.src) {
      const video = document.createElement('video');
      video.className = 'resource-video';
      video.src = embed.src;
      video.controls = true;
      video.playsInline = true;
      overlayBody.appendChild(video);
    } else {
      const fallback = document.createElement('div');
      fallback.className = 'resource-fallback-box';
      const p = document.createElement('p');
      p.textContent = 'Цей матеріал відкривається за прямим посиланням:';
      const btn = document.createElement('a');
      btn.className = 'hud-btn is-active';
      btn.href = embed.fallbackUrl || '#';
      btn.target = '_blank';
      btn.rel = 'noopener noreferrer';
      btn.textContent = 'Відкрити матеріал у новій вкладці ↗';
      fallback.append(p, btn);
      overlayBody.appendChild(fallback);
    }

    overlayMinimized = false;
    overlay.hidden = false;
  }

  function renderLocalSlideOverlay(openExpanded = true) {
    if (!localSlides.length) return;
    const slide = localSlides[localSlideIndex];
    drawLocalSlideOnScreen(slide);

    if (!openExpanded) return;
    if (!overlay || !overlayBody) return;

    if (overlayBadge) overlayBadge.textContent = '🖼️ Локальний слайд';
    if (overlayTitle) overlayTitle.textContent = slide.name || `Слайд ${localSlideIndex + 1}`;
    if (overlayNewTabBtn) overlayNewTabBtn.hidden = true;
    if (overlaySlideNav) overlaySlideNav.hidden = localSlides.length <= 1;
    if (overlaySlideCounter) {
      overlaySlideCounter.textContent = `${localSlideIndex + 1} / ${localSlides.length}`;
    }
    updateOverlayTeacherControls(false);

    clearOverlayMedia();
    const img = document.createElement('img');
    img.className = 'resource-local-img';
    img.src = slide.url;
    img.alt = slide.name || 'Локальний слайд';
    overlayBody.appendChild(img);

    overlayMinimized = false;
    overlay.hidden = false;
  }

  function releaseLocalSlides() {
    for (const s of localSlides) {
      if (s?.url?.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(s.url);
        } catch {
          // ігноруємо
        }
      }
    }
    if (localPdfBlobUrl) {
      try {
        URL.revokeObjectURL(localPdfBlobUrl);
      } catch {
        // ігноруємо
      }
      localPdfBlobUrl = null;
    }
    localSlides = [];
    localSlideIndex = 0;
  }

  const rtcTabId = makeId('rtctab');
  const rtcChannel =
    typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('11room_screenshare_rtc') : null;
  const senderPeers = new Map(); // viewerTabId -> RTCPeerConnection
  let receiverPeer = null;
  let activeSenderTabId = null;

  function closeSenderPeers(notifyStop = false) {
    for (const pc of senderPeers.values()) {
      try {
        pc.close();
      } catch {
        // ігноруємо
      }
    }
    senderPeers.clear();
    if (notifyStop && rtcChannel) {
      rtcChannel.postMessage({
        type: 'share-stopped',
        from: rtcTabId,
        sessionId: getSession?.()?.id || null
      });
    }
  }

  function closeReceiverPeer() {
    if (receiverPeer) {
      try {
        receiverPeer.close();
      } catch {
        // ігноруємо
      }
      receiverPeer = null;
    }
    activeSenderTabId = null;
  }

  function stopScreenShareOnly({ notifyStop = true } = {}) {
    const wasLocalSender = Boolean(screenStream) && !isRemoteScreenShare;
    if (wasLocalSender) {
      closeSenderPeers(notifyStop);
      cloudRtc?.onStopShare?.();
    } else {
      closeReceiverPeer();
    }
    if (screenStream) {
      screenStream.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ігноруємо
        }
      });
      screenStream = null;
    }
    if (screenVideoTex) {
      screenVideoTex.dispose();
      screenVideoTex = null;
    }
    disposeScreenVideoEl();
    isRemoteScreenShare = false;
  }

  function disposeScreenVideoEl() {
    if (!screenVideoEl) return;
    const prevEl = screenVideoEl;
    screenVideoEl = null;
    try {
      prevEl.pause();
    } catch {
      // ігноруємо
    }
    try {
      prevEl.srcObject = null;
      prevEl.load();
    } catch {
      // ігноруємо
    }
    if (prevEl.parentNode) {
      prevEl.parentNode.removeChild(prevEl);
    }
  }

  function mountScreenShareStream(stream, { isRemote = false, title = 'Екран викладача' } = {}) {
    if (!stream) return;
    if (screenVideoEl && screenVideoEl.srcObject === stream) {
      if (screenVideoEl.paused) {
        screenVideoEl.play().catch(() => {});
      }
      return;
    }
    if (screenVideoTex) {
      screenVideoTex.dispose();
      screenVideoTex = null;
    }
    disposeScreenVideoEl();

    screenStream = stream;
    isRemoteScreenShare = Boolean(isRemote);

    const video = document.createElement('video');
    video.className = 'css3d-video';
    video.autoplay = true;
    video.muted = true;
    video.volume = 1;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.setAttribute('muted', '');
    video.srcObject = stream;
    const tryPlayVideo = () => {
      if (screenVideoEl !== video) return;
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    };
    video.addEventListener('loadedmetadata', tryPlayVideo, { once: true });
    video.addEventListener('canplay', tryPlayVideo, { once: true });
    const vTrack = stream.getVideoTracks?.()[0];
    if (vTrack && typeof vTrack.addEventListener === 'function') {
      vTrack.addEventListener('unmute', tryPlayVideo);
    }
    screenVideoEl = video;

    // Не прив'язуємо той самий віддалений WebRTC <video> одночасно до WebGL VideoTexture і CSS3D DOM —
    // на смартфонах це спричиняє чорний кадр у апаратному декодері.
    if (!isRemote) {
      screenVideoTex = new THREE.VideoTexture(video);
      screenVideoTex.colorSpace = THREE.SRGBColorSpace;
      applyScreenTexture(screenVideoTex);
    }

    const isTeacher = getRole?.() === 'teacher';
    cssActiveResource = {
      id: '__screenshare__',
      title,
      type: 'screenshare',
      url: ''
    };
    cssIsLocalOnly = false;
    cssAlternatives = [];
    cssAltIndex = 0;
    cssIframeEl = null;
    cssAltBtn.hidden = true;
    floatAltBtn.hidden = true;

    cssBadgeEl.textContent = '🖥️ Демонстрація екрана';
    cssTitleEl.textContent = title;
    floatTitle.textContent = `🖥️ ${title}`;
    if (isRemote) {
      const clearDiag = () => {
        if (cssActiveResource?.id === '__screenshare__' && video.videoWidth > 0) {
          cssTitleEl.textContent = title;
          floatTitle.textContent = `🖥️ ${title}`;
        }
      };
      video.addEventListener('playing', clearDiag);
      video.addEventListener('resize', clearDiag);
      setTimeout(() => {
        if (screenVideoEl === video && video.videoWidth === 0) {
          const trackState = video.srcObject?.getVideoTracks?.()[0]?.readyState || 'none';
          const tag = `${title} [0x0·${video.readyState}·${trackState}]`;
          cssTitleEl.textContent = tag;
          floatTitle.textContent = `🖥️ ${tag}`;
        }
      }, 3000);
    }
    cssNewTabLink.hidden = true;
    floatNewTabLink.hidden = true;

    if (isTeacher && !isRemote) {
      cssStopBtn.hidden = false;
      cssStopBtn.textContent = '⏹️';
      cssStopBtn.title = 'Зупинити демонстрацію екрана';
      floatStopBtn.hidden = false;
      floatStopBtn.textContent = '⏹️';
      floatStopBtn.title = 'Зупинити демонстрацію екрана';
    } else {
      cssStopBtn.hidden = true;
      floatStopBtn.hidden = true;
    }

    cssBody.innerHTML = '';
    cssBody.appendChild(video);
    tryPlayVideo();

    if (overlay) overlay.hidden = true;
    overlayMinimized = true;
    clearOverlayMedia();

    cssRenderer.domElement.hidden = false;
    setCss3dMode('screen3d');

    if (isRemote) {
      onStudentFocusScreen?.({ title });
    }
  }

  function clearRemoteScreenShare() {
    if (!isRemoteScreenShare) return;
    stopScreenShareOnly({ notifyStop: false });
    unmountCss3d();
    if (currentResource && currentResource.type !== 'test') {
      drawResourcePreviewCard(currentResource);
      mountCss3dResource(currentResource, { isLocalOnly: false, startExpanded: false });
    } else {
      restoreDefaultScreen();
    }
    renderProjectorModal();
  }

  async function sendWebRtcOfferToViewer(viewerTabId) {
    if (!rtcChannel || !screenStream || isRemoteScreenShare || getRole?.() !== 'teacher') return;
    if (typeof RTCPeerConnection === 'undefined') return;

    const prev = senderPeers.get(viewerTabId);
    if (prev) {
      try {
        prev.close();
      } catch {
        // ігноруємо
      }
    }

    const pc = new RTCPeerConnection({ iceServers: [] });
    senderPeers.set(viewerTabId, pc);
    for (const track of screenStream.getTracks()) {
      pc.addTrack(track, screenStream);
    }
    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        rtcChannel.postMessage({
          type: 'ice',
          from: rtcTabId,
          to: viewerTabId,
          candidate: ev.candidate.toJSON()
        });
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        if (senderPeers.get(viewerTabId) === pc) senderPeers.delete(viewerTabId);
      }
    };

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      rtcChannel.postMessage({
        type: 'offer',
        from: rtcTabId,
        to: viewerTabId,
        sessionId: getSession?.()?.id || null,
        sdp: pc.localDescription.toJSON()
      });
    } catch {
      senderPeers.delete(viewerTabId);
    }
  }

  if (rtcChannel) {
    rtcChannel.addEventListener('message', async (event) => {
      const msg = event.data;
      if (!msg || msg.from === rtcTabId) return;
      const mySessionId = getSession?.()?.id || null;
      const sameSession = !mySessionId || !msg.sessionId || mySessionId === msg.sessionId;
      if (!sameSession) return;

      if (msg.type === 'viewer-ready' || msg.type === 'viewer-hello') {
        if (getRole?.() === 'teacher' && screenStream && !isRemoteScreenShare) {
          sendWebRtcOfferToViewer(msg.from);
        }
      } else if (msg.type === 'share-started') {
        if (getRole?.() !== 'teacher' && typeof RTCPeerConnection !== 'undefined') {
          rtcChannel.postMessage({
            type: 'viewer-ready',
            from: rtcTabId,
            sessionId: mySessionId
          });
        }
      } else if (msg.type === 'share-stopped') {
        if (isRemoteScreenShare && (!activeSenderTabId || activeSenderTabId === msg.from)) {
          clearRemoteScreenShare();
          showToast?.('Викладач завершив демонстрацію екрана');
        }
      } else if (msg.type === 'offer' && msg.to === rtcTabId && getRole?.() !== 'teacher') {
        if (typeof RTCPeerConnection === 'undefined') return;
        closeReceiverPeer();
        activeSenderTabId = msg.from;
        const pc = new RTCPeerConnection({ iceServers: [] });
        receiverPeer = pc;

        pc.ontrack = (ev) => {
          const remoteStream = ev.streams?.[0] || new MediaStream([ev.track]);
          mountScreenShareStream(remoteStream, { isRemote: true, title: 'Екран викладача' });
          showToast?.('Викладач демонструє екран (натисніть ⤢, щоб розгорнути)');
        };
        pc.onicecandidate = (ev) => {
          if (ev.candidate) {
            rtcChannel.postMessage({
              type: 'ice',
              from: rtcTabId,
              to: msg.from,
              candidate: ev.candidate.toJSON()
            });
          }
        };

        try {
          await pc.setRemoteDescription(msg.sdp);
          const ans = await pc.createAnswer();
          await pc.setLocalDescription(ans);
          rtcChannel.postMessage({
            type: 'answer',
            from: rtcTabId,
            to: msg.from,
            sdp: pc.localDescription.toJSON()
          });
        } catch {
          closeReceiverPeer();
        }
      } else if (msg.type === 'answer' && msg.to === rtcTabId) {
        const pc = senderPeers.get(msg.from);
        if (pc) {
          await pc.setRemoteDescription(msg.sdp).catch(() => {});
        }
      } else if (msg.type === 'ice' && msg.to === rtcTabId && msg.candidate) {
        const pc = getRole?.() === 'teacher' ? senderPeers.get(msg.from) : receiverPeer;
        if (pc) {
          await pc.addIceCandidate(msg.candidate).catch(() => {});
        }
      }
    });

    if (getRole?.() !== 'teacher') {
      setTimeout(() => {
        rtcChannel.postMessage({
          type: 'viewer-hello',
          from: rtcTabId,
          sessionId: getSession?.()?.id || null
        });
      }, 250);
    }

    window.addEventListener('pagehide', () => {
      if (screenStream && !isRemoteScreenShare) {
        closeSenderPeers(true);
      }
    });
  }

  function closeOverlayOnly(clearMedia = true) {
    if (overlay) overlay.hidden = true;
    if (clearMedia) clearOverlayMedia();
  }

  function stopLocalProjection() {
    releaseLocalSlides();
    stopScreenShareOnly();
    unmountCss3d();
    currentResource = null;
    localOpenResource = null;
    overlayMinimized = false;
    closeOverlayOnly(true);
    restoreDefaultScreen();
  }

  function stopAllForClass() {
    const session = getSession?.();
    clearSavedPlayback(session?.activeResourceId || currentResource?.id || null);
    if (session && session.activeResourceId) {
      const updated = setSessionActiveResource(session.id, null);
      if (updated) onSessionChange?.(updated);
    }
    stopLocalProjection();
    renderProjectorModal();
  }

  function openLocalResource(resource) {
    if (!resource) return;
    localOpenResource = resource;
    drawResourcePreviewCard(resource);

    if (resource.type === 'test') {
      unmountCss3d();
      openResourceOverlay(resource, { isLocalOnly: true });
      return;
    }

    closeOverlayOnly(true);
    mountCss3dResource(resource, { isLocalOnly: true, startExpanded: false });
    showToast?.(`Показано на 3D-екрані: ${resource.title} (натисніть ⤢, щоб розгорнути)`);
  }

  function showSessionResource(resource) {
    if (!resource) return;
    releaseLocalSlides();
    stopScreenShareOnly();
    localOpenResource = null;

    const session = getSession?.();
    if (session) {
      const updated = setSessionActiveResource(session.id, resource.id);
      if (updated) onSessionChange?.(updated);
    }
    currentResource = resource;
    drawResourcePreviewCard(resource);

    if (resource.type === 'test') {
      unmountCss3d();
      openResourceOverlay(resource, { isLocalOnly: false });
    } else {
      closeOverlayOnly(true);
      mountCss3dResource(resource, { isLocalOnly: false, startExpanded: false });
    }

    if (projectorModal) projectorModal.hidden = true;
  }

  function syncFromSession(session, { isInitial = false } = {}) {
    if (session?.mode === 'break') {
      stopLocalProjection();
      renderProjectorModal();
      return;
    }
    if (screenStream || localSlides.length) return;
    if (session?.mode === 'independent' && localOpenResource && getRole?.() !== 'teacher') {
      renderProjectorModal();
      return;
    }
    const resId = session?.activeResourceId || null;
    const nextRes = resId ? (session.resources || []).find((r) => r.id === resId) || null : null;

    if (!nextRes) {
      if (currentResource) {
        currentResource = null;
        overlayMinimized = false;
        if (!localOpenResource) {
          unmountCss3d();
          closeOverlayOnly(true);
          restoreDefaultScreen();
        }
      }
      renderProjectorModal();
      return;
    }

    localOpenResource = null;
    const isSame = currentResource && currentResource.id === nextRes.id && currentResource.url === nextRes.url;
    currentResource = nextRes;
    drawResourcePreviewCard(nextRes);

    if (nextRes.type === 'test') {
      unmountCss3d();
      if (!isSame || (!overlayMinimized && overlay?.hidden)) {
        openResourceOverlay(nextRes, { isLocalOnly: false });
      }
    } else {
      closeOverlayOnly(true);
      const remotePlay = session?.playback?.[nextRes.id] || null;
      mountCss3dResource(nextRes, { isLocalOnly: false, startExpanded: false, remotePlayback: remotePlay });
      if (remotePlay && session?.mode === 'lesson') {
        applyRemotePlayback(nextRes.id, remotePlay);
      }
      if (!isInitial && !isSame) {
        onStudentFocusScreen?.(nextRes);
      }
    }
    renderProjectorModal();
  }

  function minimizeOverlay() {
    overlayMinimized = true;
    if (overlay) overlay.hidden = true;
    showToast?.('Згорнуто — клікніть по 3D-екрану проєктора, щоб розгорнути знову');
  }

  function toggleOverlayFrom3DScreen() {
    if (localSlides.length) {
      if (overlay && !overlay.hidden) {
        minimizeOverlay();
      } else {
        renderLocalSlideOverlay(true);
      }
      return true;
    }
    if (cssActiveResource) {
      setCss3dMode(cssDisplayMode === 'expanded' ? 'screen3d' : 'expanded');
      return true;
    }
    if (localOpenResource) {
      if (overlay && !overlay.hidden) {
        minimizeOverlay();
      } else {
        openResourceOverlay(localOpenResource, { isLocalOnly: true });
      }
      return true;
    }
    if (currentResource) {
      if (overlay && !overlay.hidden) {
        minimizeOverlay();
      } else {
        openResourceOverlay(currentResource, { isLocalOnly: false });
      }
      return true;
    }
    return false;
  }

  overlayMinimizeBtn?.addEventListener('click', minimizeOverlay);
  overlayStopBtn?.addEventListener('click', () => {
    stopAllForClass();
    showToast?.('Показ матеріалу зупинено для всіх');
  });

  overlaySlidePrev?.addEventListener('click', () => {
    if (!localSlides.length) return;
    localSlideIndex = (localSlideIndex - 1 + localSlides.length) % localSlides.length;
    renderLocalSlideOverlay(true);
  });
  overlaySlideNext?.addEventListener('click', () => {
    if (!localSlides.length) return;
    localSlideIndex = (localSlideIndex + 1) % localSlides.length;
    renderLocalSlideOverlay(true);
  });

  /* ==================== ВІКНО ПРОЄКТОРА (ДЛЯ ВЧИТЕЛЯ) ==================== */

  function renderProjectorModal() {
    if (!projectorList) return;
    const session = getSession?.();
    const resources = session?.resources || [];

    if (projectorStopBtn) {
      projectorStopBtn.disabled =
        !currentResource && !localOpenResource && !localSlides.length && !screenStream;
    }

    projectorList.innerHTML = '';
    if (!session) {
      projectorList.innerHTML =
        '<div class="projector-empty">Зараз не вибрано активний урок. Ви можете запустити локальні слайди/PDF або демонстрацію екрана вище, або створити урок у <a href="./teacher.html?open=1" style="color:#8fd9af;">Консолі вчителя</a>.</div>';
      return;
    }

    if (!resources.length) {
      projectorList.innerHTML =
        '<div class="projector-empty">У цьому уроці ще немає підготовлених ресурсів. Натисніть «+ З улюблених» вище.</div>';
      return;
    }

    for (const res of resources) {
      const typeMeta = RESOURCE_TYPE_MAP[res.type] || RESOURCE_TYPE_MAP.link;
      const isShowing = currentResource?.id === res.id;

      const row = document.createElement('div');
      row.className = `projector-res-row${isShowing ? ' is-showing' : ''}`;

      const info = document.createElement('div');
      info.className = 'projector-res-info';
      const titleEl = document.createElement('div');
      titleEl.className = 'projector-res-title';
      titleEl.textContent = `${typeMeta.icon} ${res.title}`;
      const metaEl = document.createElement('div');
      metaEl.className = 'projector-res-meta';
      metaEl.textContent = `${typeMeta.label} · ${getResourceDomain(res.url)}${
        res.note ? ` · ${res.note}` : ''
      }`;
      info.append(titleEl, metaEl);

      const btnWrap = document.createElement('div');
      btnWrap.className = 'projector-row-btns';

      const boardBtn = document.createElement('button');
      boardBtn.type = 'button';
      boardBtn.className = `hud-btn${res.onBoard ? ' is-active' : ''}`;
      boardBtn.textContent = res.onBoard ? '📌 На дошці' : '📌 На дошку';
      boardBtn.title = res.onBoard ? 'Прибрати з зеленої дошки' : 'Вивести посилання на зелену дошку';
      boardBtn.addEventListener('click', () => {
        const nextResources = resources.map((item) =>
          item.id === res.id ? { ...item, onBoard: !item.onBoard } : item
        );
        const updated = updateSession(session.id, { resources: nextResources });
        if (updated) {
          onSessionChange?.(updated);
          renderProjectorModal();
          showToast?.(
            !res.onBoard
              ? `Додано на дошку: ${res.title}`
              : `Прибрано з дошки: ${res.title}`
          );
        }
      });

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hud-btn${isShowing ? ' is-active' : ''}`;
      btn.textContent = isShowing ? 'Зупинити' : res.type === 'test' ? 'Запустити тест' : 'Показати';
      btn.addEventListener('click', () => {
        if (isShowing) {
          stopAllForClass();
          showToast?.('Показ матеріалу зупинено');
        } else {
          showSessionResource(res);
          showToast?.(
            res.type === 'test'
              ? `Запущено тест для учнів: ${res.title}`
              : `Показано на 3D-екрані: ${res.title}`
          );
        }
      });

      btnWrap.append(boardBtn, btn);
      row.append(info, btnWrap);
      projectorList.appendChild(row);
    }
  }

  function renderFavoritesQuickPicker() {
    if (!projectorFavBox) return;
    const favs = getFavorites();
    projectorFavBox.innerHTML = '';
    if (!favs.length) {
      projectorFavBox.innerHTML = '<div class="projector-empty">Улюблених ресурсів поки немає.</div>';
      return;
    }
    const session = getSession?.();
    for (const fav of favs) {
      const typeMeta = RESOURCE_TYPE_MAP[fav.type] || RESOURCE_TYPE_MAP.link;
      const row = document.createElement('div');
      row.className = 'projector-res-row';
      const info = document.createElement('div');
      info.className = 'projector-res-info';
      const titleEl = document.createElement('div');
      titleEl.className = 'projector-res-title';
      titleEl.textContent = `${typeMeta.icon} ${fav.title}`;
      const metaEl = document.createElement('div');
      metaEl.className = 'projector-res-meta';
      metaEl.textContent = `${typeMeta.label} · ${getResourceDomain(fav.url)}`;
      info.append(titleEl, metaEl);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hud-btn';
      btn.textContent = session ? '+ До уроку' : 'Показати';
      btn.addEventListener('click', () => {
        const clone = {
          id: makeId('r'),
          title: fav.title,
          type: fav.type,
          url: fav.url,
          note: fav.note || '',
          onBoard: false
        };
        if (session) {
          const updated = updateSession(session.id, {
            resources: [...(session.resources || []), clone]
          });
          if (updated) {
            onSessionChange?.(updated);
            projectorFavBox.hidden = true;
            renderProjectorModal();
            showToast?.(`Додано до уроку: ${fav.title}`);
          }
        } else {
          projectorFavBox.hidden = true;
          showSessionResource(clone);
        }
      });
      row.append(info, btn);
      projectorFavBox.appendChild(row);
    }
  }

  projectorFavBtn?.addEventListener('click', () => {
    if (!projectorFavBox) return;
    const willOpen = projectorFavBox.hidden;
    if (willOpen) renderFavoritesQuickPicker();
    projectorFavBox.hidden = !willOpen;
  });

  projectorStopBtn?.addEventListener('click', () => {
    stopAllForClass();
    showToast?.('Показ матеріалу зупинено');
  });

  projectorSlidesInput?.addEventListener('change', async (e) => {
    const allFiles = Array.from(e.target.files || []);
    projectorSlidesInput.value = '';
    if (!allFiles.length) return;

    const presFiles = allFiles.filter(isPresentationFile);
    const pdfFiles = allFiles.filter(isPdfFile);
    const imageFiles = allFiles.filter((f) => isImageFile(f) && !isPdfFile(f) && !isPresentationFile(f));

    if (!pdfFiles.length && !imageFiles.length) {
      if (presFiles.length) {
        const names = presFiles.map((f) => f.name).join(', ');
        const msg = `⚠️ Файл презентації (${names}) браузер не може відкрити напряму. Збережіть його як PDF (Файл → Зберегти як → PDF), додайте посилання на Google Презентації або запустіть «🖥️ Демонстрація екрана».`;
        setLocalHint(msg, true);
        showToast?.('Збережіть .pptx як PDF або увімкніть «Демонстрація екрана»');
      } else {
        setLocalHint('⚠️ Підтримуються зображення (PNG/JPG/WebP) та файли PDF.', true);
        showToast?.('Оберіть зображення або PDF-файл');
      }
      return;
    }

    setLocalHint('');
    stopAllForClass();

    const loaded = [];
    let pdfFallbackFile = null;
    let truncatedPages = false;

    for (const file of imageFiles) {
      const url = URL.createObjectURL(file);
      const img = await new Promise((resolve) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = url;
      });
      if (img) loaded.push({ name: file.name, url, img });
      else URL.revokeObjectURL(url);
    }

    for (const file of pdfFiles) {
      try {
        setLocalHint(`⏳ Завантаження PDF «${file.name}»...`);
        const { slides, totalDocPages } = await renderPdfFileToSlides(file, {
          maxPages: 60,
          onProgress: (p, total) => {
            setLocalHint(`⏳ Рендеринг PDF «${file.name}»: сторінка ${p} з ${total}...`);
          }
        });
        if (totalDocPages > 60) truncatedPages = true;
        loaded.push(...slides);
      } catch {
        if (!pdfFallbackFile) pdfFallbackFile = file;
      }
    }

    if (loaded.length) {
      localSlides = loaded;
      localSlideIndex = 0;
      if (projectorModal) projectorModal.hidden = true;
      setLocalHint('');
      renderLocalSlideOverlay(false);
      renderProjectorModal();
      const extraWarn = presFiles.length
        ? ` (файл ${presFiles[0].name} пропущено — збережіть у PDF)`
        : truncatedPages
          ? ' (показано перші 60 сторінок)'
          : '';
      showToast?.(
        `Слайди на 3D-екрані (${loaded.length} стор.)${extraWarn} — клікніть по екрану, щоб розгорнути`
      );
      return;
    }

    if (pdfFallbackFile) {
      localPdfBlobUrl = URL.createObjectURL(pdfFallbackFile);
      if (projectorModal) projectorModal.hidden = true;
      setLocalHint('');
      openLocalResource({
        id: makeId('localpdf'),
        title: pdfFallbackFile.name,
        type: 'slides',
        url: localPdfBlobUrl,
        isLocalPdfBlob: true,
        note: 'Локальний PDF-документ'
      });
      renderProjectorModal();
      return;
    }

    setLocalHint('⚠️ Не вдалося відкрити вибрані файли. Перевірте формат (PNG/JPG/WebP або PDF).', true);
    showToast?.('Не вдалося відкрити вибрані файли');
  });

  projectorScreenShareBtn?.addEventListener('click', async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      showToast?.('Демонстрація екрана не підтримується в цьому браузері');
      return;
    }
    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: { ideal: 15, max: 24 } },
          audio: true
        });
      } catch {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      }
      stopAllForClass();
      mountScreenShareStream(stream, { isRemote: false, title: 'Екран викладача' });

      if (projectorModal) projectorModal.hidden = true;

      if (rtcChannel) {
        rtcChannel.postMessage({
          type: 'share-started',
          from: rtcTabId,
          sessionId: getSession?.()?.id || null
        });
      }
      cloudRtc?.onStartShare?.(stream, 'Екран викладача');

      const [track] = stream.getVideoTracks();
      if (track) {
        track.addEventListener('ended', () => {
          stopLocalProjection();
          renderProjectorModal();
          showToast?.('Демонстрацію екрана завершено');
        });
      }
      renderProjectorModal();
      showToast?.('Екран транслюється на 3D-проєктор (натисніть ⤢, щоб розгорнути)');
    } catch {
      showToast?.('Демонстрацію екрана скасовано');
    }
  });

  function launchQuickUrl() {
    const raw = (projectorQuickUrl?.value || '').trim();
    if (!raw) {
      setLocalHint('⚠️ Вставте посилання з Google Диску, Google Slides, YouTube або сайту.', true);
      projectorQuickUrl?.focus();
      return;
    }
    let parsed;
    try {
      parsed = new URL(raw);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('protocol');
    } catch {
      setLocalHint('⚠️ Некоректне посилання. Починайте з https:// або http://', true);
      projectorQuickUrl?.focus();
      return;
    }

    const url = parsed.href;
    const type = detectResourceType(url);
    const driveInfo = extractGoogleDriveFileId(url);
    const title = driveInfo
      ? 'Презентація з Google Диску'
      : type === 'youtube'
        ? 'Відео YouTube'
        : `Матеріал (${getResourceDomain(url)})`;

    setLocalHint('');
    if (projectorQuickUrl) projectorQuickUrl.value = '';

    const session = getSession?.();
    if (session) {
      const existing = (session.resources || []).find((r) => r.url === url);
      if (existing) {
        showSessionResource(existing);
        showToast?.(`Показано на 3D-екрані: ${existing.title}`);
        return;
      }
      const nextRes = {
        id: makeId('r'),
        title,
        type,
        url,
        note: '',
        onBoard: false
      };
      const updated = updateSession(session.id, {
        resources: [...(session.resources || []), nextRes]
      });
      if (updated) onSessionChange?.(updated);
      showSessionResource(nextRes);
      showToast?.(`Показано на 3D-екрані: ${nextRes.title}`);
    } else {
      if (projectorModal) projectorModal.hidden = true;
      stopAllForClass();
      openLocalResource({
        id: makeId('quick'),
        title,
        type,
        url,
        note: ''
      });
    }
  }

  projectorQuickPlayBtn?.addEventListener('click', launchQuickUrl);
  projectorQuickUrl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      launchQuickUrl();
    }
  });

  function openProjectorModal() {
    if (!projectorModal) return;
    if (projectorFavBox) projectorFavBox.hidden = true;
    setLocalHint('');
    renderProjectorModal();
    projectorModal.hidden = false;
  }

  function closeProjectorModal() {
    if (projectorModal) projectorModal.hidden = true;
  }

  projectorClose?.addEventListener('click', closeProjectorModal);
  projectorModal?.addEventListener('click', (e) => {
    if (e.target === projectorModal) closeProjectorModal();
  });

  function resize(width, height) {
    if (cssDisplayMode !== 'expanded') {
      cssRenderer.setSize(width, height);
    }
  }

  function prepareRender(camera) {
    if (!cutoutMesh) return;
    const isExp = cssDisplayMode === 'expanded';
    const isScreenInteractive2D =
      Boolean(isScreenPresetActive?.()) && Boolean(canInteractWithScreen?.());
    cutoutMesh.visible =
      Boolean(cssActiveResource) &&
      !isExp &&
      !isScreenInteractive2D &&
      Boolean(camera && camera.position.z > screenWorldPos.z + 0.08) &&
      !hasBlockingModalOpen();
  }

  function render3D(camera) {
    if (!cssActiveResource || !camera) {
      if (cutoutMesh) cutoutMesh.visible = false;
      cssRenderer.domElement.classList.remove('is-screen-2d');
      floatBar.hidden = true;
      return;
    }
    if (!cssCardEl.parentNode) {
      cssRenderer.render(cssScene, camera);
    }
    updateCss3dInteractivity();
    if (cssDisplayMode === 'expanded') {
      if (cutoutMesh) cutoutMesh.visible = false;
      cssRenderer.domElement.classList.remove('is-screen-2d');
      cssCardEl.style.left = '';
      cssCardEl.style.top = '';
      cssCardEl.style.width = '';
      cssCardEl.style.height = '';
      cssCardEl.style.visibility = 'visible';
      floatBar.hidden = true;
      return;
    }
    const visible = camera.position.z > screenWorldPos.z + 0.08 && !hasBlockingModalOpen();
    cssCardEl.style.visibility = visible ? 'visible' : 'hidden';
    if (!visible) {
      if (cutoutMesh) cutoutMesh.visible = false;
      cssRenderer.domElement.classList.remove('is-screen-2d');
      floatBar.hidden = true;
      return;
    }

    const isScreen2D = Boolean(isScreenPresetActive?.());
    cssRenderer.domElement.classList.toggle('is-screen-2d', isScreen2D);

    let barTargetX = null;
    let barTargetY = null;

    if (isScreen2D) {
      projTL.copy(screenCornerTL).project(camera);
      projBR.copy(screenCornerBR).project(camera);
      const x1 = (projTL.x * 0.5 + 0.5) * window.innerWidth;
      const y1 = (-projTL.y * 0.5 + 0.5) * window.innerHeight;
      const x2 = (projBR.x * 0.5 + 0.5) * window.innerWidth;
      const y2 = (-projBR.y * 0.5 + 0.5) * window.innerHeight;
      const boxW = Math.max(200, Math.round(x2 - x1));
      const boxH = Math.max(150, Math.round(y2 - y1));
      cssCardEl.style.left = `${Math.round(x1)}px`;
      cssCardEl.style.top = `${Math.round(y1)}px`;
      cssCardEl.style.width = `${boxW}px`;
      cssCardEl.style.height = `${boxH}px`;
      barTargetX = (x1 + x2) * 0.5;
      barTargetY = y1;
      updateCss3dInteractivity();
    } else {
      cssCardEl.style.left = '';
      cssCardEl.style.top = '';
      cssCardEl.style.width = '';
      cssCardEl.style.height = '';
      cssRenderer.render(cssScene, camera);
      updateCss3dInteractivity();
    }

    // Проєктуємо 2D-панель керування над верхнім краєм 3D-екрана
    const isPortraitPhone = window.innerWidth <= 640 && window.innerHeight > window.innerWidth;
    const minBarY = isPortraitPhone ? 84 : 42;
    if (barTargetX !== null && barTargetY !== null) {
      const px = Math.min(Math.max(barTargetX, 130), window.innerWidth - 130);
      const py = Math.min(Math.max(barTargetY - 6, minBarY), window.innerHeight - 60);
      floatBar.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%)`;
      floatBar.hidden = false;
    } else {
      screenProjVec.copy(screenTopWorldPos).project(camera);
      if (screenProjVec.z >= -1 && screenProjVec.z <= 1) {
        const rawX = (screenProjVec.x * 0.5 + 0.5) * window.innerWidth;
        const rawY = (-screenProjVec.y * 0.5 + 0.5) * window.innerHeight;
        const px = Math.min(Math.max(rawX, 130), window.innerWidth - 130);
        const py = Math.min(Math.max(rawY - 6, minBarY), window.innerHeight - 60);
        floatBar.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -100%)`;
        floatBar.hidden = false;
      } else {
        floatBar.hidden = true;
      }
    }
  }

  return {
    openModal: openProjectorModal,
    closeModal: closeProjectorModal,
    showSessionResource,
    openLocalResource,
    applyRemotePlayback,
    getLocalOpenResource: () => (localOpenResource ? { ...localOpenResource } : null),
    syncFromSession,
    toggleOverlayFrom3DScreen,
    stopLocalProjection,
    stopAllForClass,
    updateCss3dInteractivity,
    setRemoteScreenStream: (stream, opts = {}) =>
      mountScreenShareStream(stream, { ...opts, isRemote: true }),
    clearRemoteScreenStream: clearRemoteScreenShare,
    unmuteRemoteScreen: () => {
      let didUnmute = false;
      if (screenVideoEl && isRemoteScreenShare) {
        screenVideoEl.muted = false;
        screenVideoEl.volume = 1;
        screenVideoEl.play().catch(() => {});
        onScreenAudioBlocked?.(false);
        didUnmute = true;
      }
      if (cssIframeEl && /youtube\.com\/embed\//i.test(cssIframeEl.src || '')) {
        try {
          cssIframeEl.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'unMute', args: [] }),
            '*'
          );
          cssIframeEl.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'setVolume', args: [100] }),
            '*'
          );
          didUnmute = true;
        } catch {
          // ігноруємо
        }
      }
      return didUnmute;
    },
    prepareRender,
    render3D,
    resize,
    getPersistenceSnapshot: () => ({
      expanded: Boolean(cssActiveResource && cssDisplayMode === 'expanded'),
      localOpenResource:
        localOpenResource && !localOpenResource.isLocalPdfBlob ? { ...localOpenResource } : null
    }),
    restorePersistenceSnapshot: (snap) => {
      if (!snap || typeof snap !== 'object') return;
      if (snap.localOpenResource && !currentResource && getSession?.()?.mode !== 'break') {
        openLocalResource(snap.localOpenResource);
      }
      if (snap.expanded && cssActiveResource) {
        setCss3dMode('expanded');
      }
    },
    hasActiveProjection: () =>
      Boolean(currentResource || localOpenResource || cssActiveResource || localSlides.length || screenStream)
  };
}
