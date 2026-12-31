import * as THREE from 'three';
import {
  RESOURCE_TYPE_MAP,
  addFavorite,
  buildResourceEmbed,
  findFavoriteByUrl,
  getFavorites,
  getResourceDomain,
  makeId,
  setSessionActiveResource,
  updateSession
} from './sessions.js?v=39';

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

export function initProjector({
  projectionScreenMesh,
  maxAnisotropy = 4,
  getSession,
  getRole,
  onSessionChange,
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

  const projectorModal = document.getElementById('projector-modal');
  const projectorClose = document.getElementById('projector-modal-close');
  const projectorList = document.getElementById('projector-resources-list');
  const projectorStopBtn = document.getElementById('projector-stop-btn');
  const projectorFavBtn = document.getElementById('projector-add-fav-btn');
  const projectorFavBox = document.getElementById('projector-fav-box');
  const projectorSlidesInput = document.getElementById('projector-slides-input');
  const projectorScreenShareBtn = document.getElementById('projector-screenshare-btn');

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

  // Локальні слайди (зберігаються лише в пам'яті)
  let localSlides = []; // { name, url, img }
  let localSlideIndex = 0;

  // Демонстрація екрана (WebRTC getDisplayMedia в пам'яті)
  let screenStream = null;
  let screenVideoEl = null;
  let screenVideoTex = null;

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

    const grad = cardCtx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#12261e');
    grad.addColorStop(1, '#0b1511');
    cardCtx.fillStyle = grad;
    cardCtx.fillRect(0, 0, W, H);

    // Декоративна рамка
    cardCtx.strokeStyle = 'rgba(112, 232, 166, 0.35)';
    cardCtx.lineWidth = 4;
    drawRoundedRect(cardCtx, 28, 28, W - 56, H - 56, 26);
    cardCtx.stroke();

    // Верхній заголовок
    cardCtx.fillStyle = '#89b79f';
    cardCtx.font = '600 24px system-ui, sans-serif';
    cardCtx.textAlign = 'left';
    cardCtx.fillText('11room · Проєкційний екран', 64, 86);

    // Бейдж типу ресурсу
    const badgeText = `${typeMeta.icon} ${typeMeta.label}`;
    cardCtx.font = '700 26px system-ui, sans-serif';
    const badgeW = Math.min(420, cardCtx.measureText(badgeText).width + 52);
    cardCtx.fillStyle = 'rgba(46, 139, 87, 0.36)';
    drawRoundedRect(cardCtx, 64, 120, badgeW, 54, 27);
    cardCtx.fill();
    cardCtx.strokeStyle = '#70e8a6';
    cardCtx.lineWidth = 2;
    cardCtx.stroke();
    cardCtx.fillStyle = '#d9ffea';
    cardCtx.fillText(badgeText, 90, 156);

    // Велика назва матеріалу
    cardCtx.fillStyle = '#ffffff';
    cardCtx.font = '800 48px system-ui, sans-serif';
    const titleLines = wrapCanvasText(cardCtx, resource.title, W - 128).slice(0, 4);
    let y = 265;
    for (const line of titleLines) {
      cardCtx.fillText(line, 64, y);
      y += 62;
    }

    // Джерело / домен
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

    // Статус-бейдж внизу
    const isTest = resource.type === 'test';
    cardCtx.fillStyle = isTest ? 'rgba(37, 92, 130, 0.92)' : 'rgba(46, 139, 87, 0.9)';
    drawRoundedRect(cardCtx, 64, H - 118, isTest ? 640 : 430, 54, 27);
    cardCtx.fill();
    cardCtx.fillStyle = '#ffffff';
    cardCtx.font = '700 24px system-ui, sans-serif';
    cardCtx.fillText(
      isTest ? '📝 Індивідуальний тест — кожен виконує окремо' : '● Відкрито на екранах учнів',
      90,
      H - 82
    );

    cardTex.needsUpdate = true;
    applyScreenTexture(cardTex);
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

  function clearOverlayMedia() {
    if (overlayBody) overlayBody.innerHTML = '';
  }

  function updateOverlayTeacherControls(isLocalOnly = false) {
    const isTeacher = getRole?.() === 'teacher';
    if (overlayStopBtn) overlayStopBtn.hidden = !isTeacher || isLocalOnly;
    if (overlayMinimizeBtn) {
      overlayMinimizeBtn.textContent = isLocalOnly ? 'Закрити' : 'Згорнути до кабінету';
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
      iframe.setAttribute('allow', 'fullscreen; accelerometer; gyroscope; autoplay; clipboard-write; encrypted-media; picture-in-picture');
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms allow-presentation');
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
      fallback.innerHTML = `<p>Цей матеріал відкривається за прямим посиланням:</p>`;
      const btn = document.createElement('a');
      btn.className = 'hud-btn is-active';
      btn.href = embed.fallbackUrl || '#';
      btn.target = '_blank';
      btn.rel = 'noopener noreferrer';
      btn.textContent = 'Відкрити матеріал у новій вкладці ↗';
      fallback.appendChild(btn);
      overlayBody.appendChild(fallback);
    }

    overlayMinimized = false;
    overlay.hidden = false;
  }

  function renderLocalSlideOverlay() {
    if (!overlay || !overlayBody || !localSlides.length) return;
    const slide = localSlides[localSlideIndex];
    drawLocalSlideOnScreen(slide);

    if (overlayBadge) overlayBadge.textContent = '🖼️ Локальний слайд';
    if (overlayTitle) overlayTitle.textContent = slide.name || `Слайд ${localSlideIndex + 1}`;
    if (overlayNewTabBtn) overlayNewTabBtn.hidden = true;
    if (overlaySlideNav) overlaySlideNav.hidden = localSlides.length <= 1;
    if (overlaySlideCounter) {
      overlaySlideCounter.textContent = `${localSlideIndex + 1} / ${localSlides.length}`;
    }
    updateOverlayTeacherControls();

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
      try {
        URL.revokeObjectURL(s.url);
      } catch {
        // ігноруємо
      }
    }
    localSlides = [];
    localSlideIndex = 0;
  }

  function stopScreenShareOnly() {
    if (screenStream) {
      screenStream.getTracks().forEach((t) => t.stop());
      screenStream = null;
    }
    if (screenVideoTex) {
      screenVideoTex.dispose();
      screenVideoTex = null;
    }
    if (screenVideoEl) {
      screenVideoEl.srcObject = null;
      screenVideoEl = null;
    }
  }

  function closeOverlayOnly(clearMedia = true) {
    if (overlay) overlay.hidden = true;
    if (clearMedia) clearOverlayMedia();
  }

  function stopLocalProjection() {
    releaseLocalSlides();
    stopScreenShareOnly();
    currentResource = null;
    overlayMinimized = false;
    closeOverlayOnly(true);
    restoreDefaultScreen();
  }

  function stopAllForClass() {
    const session = getSession?.();
    if (session && session.activeResourceId) {
      setSessionActiveResource(session.id, null);
    }
    stopLocalProjection();
    renderProjectorModal();
  }

  function openLocalResource(resource) {
    if (!resource) return;
    localOpenResource = resource;
    openResourceOverlay(resource, { isLocalOnly: true });
  }

  function showSessionResource(resource) {
    if (!resource) return;
    releaseLocalSlides();
    stopScreenShareOnly();
    localOpenResource = null;

    const session = getSession?.();
    if (session) {
      setSessionActiveResource(session.id, resource.id);
    }
    currentResource = resource;
    drawResourcePreviewCard(resource);
    openResourceOverlay(resource, { isLocalOnly: false });
    if (projectorModal) projectorModal.hidden = true;
  }

  function syncFromSession(session) {
    if (screenStream || localSlides.length) return;
    const resId = session?.activeResourceId || null;
    const nextRes = resId ? (session.resources || []).find((r) => r.id === resId) || null : null;

    if (!nextRes) {
      if (currentResource) {
        currentResource = null;
        overlayMinimized = false;
        if (!localOpenResource) {
          closeOverlayOnly(true);
        }
        restoreDefaultScreen();
      }
      renderProjectorModal();
      return;
    }

    localOpenResource = null;
    const isSame = currentResource && currentResource.id === nextRes.id && currentResource.url === nextRes.url;
    currentResource = nextRes;
    drawResourcePreviewCard(nextRes);
    if (!isSame || (!overlayMinimized && overlay?.hidden)) {
      openResourceOverlay(nextRes, { isLocalOnly: false });
    }
    renderProjectorModal();
  }

  function minimizeOverlay() {
    if (localOpenResource && !currentResource) {
      localOpenResource = null;
      closeOverlayOnly(true);
      return;
    }
    overlayMinimized = true;
    if (overlay) overlay.hidden = true;
    showToast?.('Матеріал згорнуто — клікніть по 3D-екрану, щоб розгорнути знову');
  }

  function toggleOverlayFrom3DScreen() {
    if (screenStream && screenVideoEl) {
      if (overlay && !overlay.hidden) {
        minimizeOverlay();
      } else {
        overlayMinimized = false;
        if (overlay) overlay.hidden = false;
      }
      return true;
    }
    if (localSlides.length) {
      if (overlay && !overlay.hidden) {
        minimizeOverlay();
      } else {
        renderLocalSlideOverlay();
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
    renderLocalSlideOverlay();
  });
  overlaySlideNext?.addEventListener('click', () => {
    if (!localSlides.length) return;
    localSlideIndex = (localSlideIndex + 1) % localSlides.length;
    renderLocalSlideOverlay();
  });

  /* ==================== ВІКНО ПРОЄКТОРА (ДЛЯ ВЧИТЕЛЯ) ==================== */

  function renderProjectorModal() {
    if (!projectorList) return;
    const session = getSession?.();
    const resources = session?.resources || [];

    if (projectorStopBtn) {
      projectorStopBtn.disabled = !currentResource && !localSlides.length && !screenStream;
    }

    projectorList.innerHTML = '';
    if (!session) {
      projectorList.innerHTML =
        '<div class="projector-empty">Зараз не вибрано активний урок. Ви можете запустити локальні слайди або демонстрацію екрана нижче, або створити урок у <a href="./teacher.html" style="color:#8fd9af;">Консолі вчителя</a>.</div>';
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
              : `Показано на екранах: ${res.title}`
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
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    stopAllForClass();
    const loaded = [];
    for (const file of files) {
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
    projectorSlidesInput.value = '';
    if (!loaded.length) {
      showToast?.('Не вдалося відкрити вибрані зображення');
      return;
    }
    localSlides = loaded;
    localSlideIndex = 0;
    if (projectorModal) projectorModal.hidden = true;
    renderLocalSlideOverlay();
    showToast?.(`Завантажено слайдів у пам’ять: ${loaded.length}`);
  });

  projectorScreenShareBtn?.addEventListener('click', async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      showToast?.('Демонстрація екрана не підтримується в цьому браузері');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      stopAllForClass();
      screenStream = stream;

      const video = document.createElement('video');
      video.className = 'resource-video';
      video.autoplay = true;
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      await video.play().catch(() => {});
      screenVideoEl = video;

      screenVideoTex = new THREE.VideoTexture(video);
      screenVideoTex.colorSpace = THREE.SRGBColorSpace;
      applyScreenTexture(screenVideoTex);

      if (overlayBadge) overlayBadge.textContent = '🖥️ Демонстрація екрана';
      if (overlayTitle) overlayTitle.textContent = 'Екран викладача';
      if (overlaySlideNav) overlaySlideNav.hidden = true;
      if (overlayNewTabBtn) overlayNewTabBtn.hidden = true;
      updateOverlayTeacherControls(false);
      clearOverlayMedia();
      overlayBody?.appendChild(video);

      if (projectorModal) projectorModal.hidden = true;
      overlayMinimized = false;
      if (overlay) overlay.hidden = false;

      const [track] = stream.getVideoTracks();
      if (track) {
        track.addEventListener('ended', () => {
          stopLocalProjection();
          renderProjectorModal();
          showToast?.('Демонстрацію екрана завершено');
        });
      }
      renderProjectorModal();
    } catch {
      showToast?.('Демонстрацію екрана скасовано');
    }
  });

  function openProjectorModal() {
    if (!projectorModal) return;
    if (projectorFavBox) projectorFavBox.hidden = true;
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

  return {
    openModal: openProjectorModal,
    closeModal: closeProjectorModal,
    showSessionResource,
    openLocalResource,
    syncFromSession,
    toggleOverlayFrom3DScreen,
    stopAllForClass,
    hasActiveProjection: () => Boolean(currentResource || localSlides.length || screenStream)
  };
}
