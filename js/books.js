export const TEXTBOOKS = [
  {
    id: 'bio-10-zadorozhnij',
    grade: 10,
    title: 'Біологія і екологія (рівень стандарту) · 10 клас',
    shortTitle: '10 кл. · Задорожний К. М.',
    authors: 'К. М. Задорожний',
    publisher: 'Видавництво «Ранок», 2018',
    driveId: '1bc_7HWxfVE4qLda-bwRn2Lr9_WIU0zvx',
    coverUrl: './assets/books/bio-10-zadorozhnij.webp?v=65',
    spineColor: '#007cc2'
  },
  {
    id: 'bio-10-ostapchenko',
    grade: 10,
    title: 'Біологія і екологія (рівень стандарту) · 10 клас',
    shortTitle: '10 кл. · Остапченко Л. І. та ін.',
    authors: 'Л. І. Остапченко, П. Г. Балан, Т. А. Компанець, С. Р. Рушковський',
    publisher: 'Видавництво «Генеза», 2018',
    driveId: '1QVuYBXraXJ5mVZQt0PyNvKrT_GSj-0ik',
    coverUrl: './assets/books/bio-10-ostapchenko.webp?v=65',
    spineColor: '#1f8a3b'
  },
  {
    id: 'bio-10-sobol',
    grade: 10,
    title: 'Біологія і екологія (рівень стандарту) · 10 клас',
    shortTitle: '10 кл. · Соболь В. І.',
    authors: 'В. І. Соболь',
    publisher: 'Видавництво «Абетка», 2018',
    driveId: '1rQ1WjNSgRhebjawQuE6hn-wHbY3GDEKv',
    coverUrl: './assets/books/bio-10-sobol.webp?v=65',
    spineColor: '#008ed4'
  },
  {
    id: 'bio-11-zadorozhnij',
    grade: 11,
    title: 'Біологія і екологія (рівень стандарту) · 11 клас',
    shortTitle: '11 кл. · Задорожний К. М.',
    authors: 'К. М. Задорожний',
    publisher: 'Видавництво «Ранок», 2019',
    driveId: '1-_oAr1W2GoKPanbtHCnWcJ2JxdnWdBBc',
    coverUrl: './assets/books/bio-11-zadorozhnij.webp?v=65',
    spineColor: '#d65a28'
  },
  {
    id: 'bio-11-ostapchenko',
    grade: 11,
    title: 'Біологія і екологія (рівень стандарту) · 11 клас',
    shortTitle: '11 кл. · Остапченко Л. І. та ін.',
    authors: 'Л. І. Остапченко, П. Г. Балан, Т. А. Компанець, С. Р. Рушковський',
    publisher: 'Видавництво «Генеза», 2019',
    driveId: '1DM5nGY1Dd1X2WTtc6D3EeciBEXg8arVg',
    coverUrl: './assets/books/bio-11-ostapchenko.webp?v=65',
    spineColor: '#5ea832'
  },
  {
    id: 'bio-11-sobol',
    grade: 11,
    title: 'Біологія і екологія (рівень стандарту) · 11 клас',
    shortTitle: '11 кл. · Соболь В. І.',
    authors: 'В. І. Соболь',
    publisher: 'Видавництво «Абетка», 2019',
    driveId: '1UBTNQwj_ySjeQeq4Nd_JpZPZcBotR9Ke',
    coverUrl: './assets/books/bio-11-sobol.webp?v=65',
    spineColor: '#00877a'
  }
].map((book) => ({
  ...book,
  previewUrl: `https://drive.google.com/file/d/${encodeURIComponent(book.driveId)}/preview`,
  viewUrl: `https://drive.google.com/file/d/${encodeURIComponent(book.driveId)}/view?usp=drive_link`
}));

export function getTextbookById(bookId) {
  return TEXTBOOKS.find((b) => b.id === bookId) || null;
}

/**
 * Ініціалізує бібліотеку підручників і незалежний плеєр перегляду (працює в усіх режимах).
 */
export function initTextbooks({ onOpenChange } = {}) {
  const libraryModal = document.getElementById('textbooks-modal');
  const libraryClose = document.getElementById('textbooks-modal-close');
  const libraryGrid = document.getElementById('textbooks-grid');
  const filterBtns = Array.from(document.querySelectorAll('[data-book-grade]'));

  const playerModal = document.getElementById('textbook-player-modal');
  const playerClose = document.getElementById('textbook-player-close');
  const playerBackBtn = document.getElementById('textbook-player-back');
  const playerCoverImg = document.getElementById('textbook-player-cover');
  const playerBadge = document.getElementById('textbook-player-badge');
  const playerTitle = document.getElementById('textbook-player-title');
  const playerSub = document.getElementById('textbook-player-sub');
  const playerSelect = document.getElementById('textbook-player-select');
  const playerNewTab = document.getElementById('textbook-player-newtab');
  const playerLoading = document.getElementById('textbook-player-loading');
  const playerIframe = document.getElementById('textbook-player-iframe');

  let activeGradeFilter = 'all';
  let activeBookId = null;

  function notifyChange() {
    const isLibOpen = Boolean(libraryModal && !libraryModal.hidden);
    const isPlayerOpen = Boolean(playerModal && !playerModal.hidden);
    onOpenChange?.({ isLibraryOpen: isLibOpen, isPlayerOpen, isAnyOpen: isLibOpen || isPlayerOpen });
  }

  function populateSelect() {
    if (!playerSelect) return;
    playerSelect.innerHTML = '';
    for (const book of TEXTBOOKS) {
      const opt = document.createElement('option');
      opt.value = book.id;
      opt.textContent = book.shortTitle;
      playerSelect.appendChild(opt);
    }
  }

  function renderLibrary() {
    if (!libraryGrid) return;
    libraryGrid.innerHTML = '';

    const items =
      activeGradeFilter === 'all'
        ? TEXTBOOKS
        : TEXTBOOKS.filter((b) => String(b.grade) === String(activeGradeFilter));

    for (const book of items) {
      const card = document.createElement('article');
      card.className = 'textbook-card';

      const coverBtn = document.createElement('button');
      coverBtn.type = 'button';
      coverBtn.className = 'textbook-card-cover-btn';
      coverBtn.setAttribute('aria-label', `Відкрити підручник: ${book.shortTitle}`);

      const img = document.createElement('img');
      img.className = 'textbook-card-cover';
      img.src = book.coverUrl;
      img.alt = book.shortTitle;
      img.loading = 'lazy';

      const gradePill = document.createElement('span');
      gradePill.className = 'textbook-grade-pill';
      gradePill.textContent = `${book.grade} клас`;

      coverBtn.append(img, gradePill);
      coverBtn.addEventListener('click', () => openBook(book.id));

      const body = document.createElement('div');
      body.className = 'textbook-card-body';

      const titleEl = document.createElement('h3');
      titleEl.className = 'textbook-card-title';
      titleEl.textContent = 'Біологія і екологія';

      const authorEl = document.createElement('div');
      authorEl.className = 'textbook-card-author';
      authorEl.textContent = book.authors;

      const pubEl = document.createElement('div');
      pubEl.className = 'textbook-card-pub';
      pubEl.textContent = book.publisher;

      const actions = document.createElement('div');
      actions.className = 'textbook-card-actions';

      const readBtn = document.createElement('button');
      readBtn.type = 'button';
      readBtn.className = 'hud-btn is-active textbook-read-btn';
      readBtn.textContent = '📖 Читати';
      readBtn.addEventListener('click', () => openBook(book.id));

      const driveLink = document.createElement('a');
      driveLink.className = 'hud-btn textbook-ext-btn';
      driveLink.href = book.viewUrl;
      driveLink.target = '_blank';
      driveLink.rel = 'noopener noreferrer';
      driveLink.title = 'Відкрити на Google Диску в новій вкладці';
      driveLink.textContent = '↗';

      actions.append(readBtn, driveLink);
      body.append(titleEl, authorEl, pubEl, actions);
      card.append(coverBtn, body);
      libraryGrid.appendChild(card);
    }
  }

  function openLibrary() {
    if (!libraryModal) return;
    if (playerModal && !playerModal.hidden) {
      closePlayer({ silent: true });
    }
    renderLibrary();
    libraryModal.hidden = false;
    notifyChange();
  }

  function closeLibrary({ silent = false } = {}) {
    if (!libraryModal) return;
    libraryModal.hidden = true;
    if (!silent) notifyChange();
  }

  function openBook(bookId) {
    const book = getTextbookById(bookId) || TEXTBOOKS[0];
    if (!book || !playerModal) return;

    activeBookId = book.id;
    closeLibrary({ silent: true });

    if (playerCoverImg) {
      playerCoverImg.src = book.coverUrl;
      playerCoverImg.alt = book.shortTitle;
    }
    if (playerBadge) playerBadge.textContent = `📚 ${book.grade} клас`;
    if (playerTitle) playerTitle.textContent = book.title;
    if (playerSub) playerSub.textContent = `${book.authors} · ${book.publisher}`;
    if (playerSelect) playerSelect.value = book.id;
    if (playerNewTab) playerNewTab.href = book.viewUrl;

    if (playerLoading) playerLoading.hidden = false;
    if (playerIframe) {
      playerIframe.title = book.title;
      playerIframe.src = book.previewUrl;
    }

    playerModal.hidden = false;
    notifyChange();
  }

  function closePlayer({ silent = false } = {}) {
    if (!playerModal) return;
    playerModal.hidden = true;
    activeBookId = null;
    if (playerIframe) {
      playerIframe.src = 'about:blank';
    }
    if (playerLoading) playerLoading.hidden = true;
    if (!silent) notifyChange();
  }

  function closeAll() {
    closePlayer({ silent: true });
    closeLibrary({ silent: true });
    notifyChange();
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGradeFilter = btn.dataset.bookGrade || 'all';
      filterBtns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      renderLibrary();
    });
  });

  playerSelect?.addEventListener('change', () => {
    if (playerSelect.value) {
      openBook(playerSelect.value);
    }
  });

  playerIframe?.addEventListener('load', () => {
    if (playerLoading && playerIframe.getAttribute('src') !== 'about:blank') {
      playerLoading.hidden = true;
    }
  });

  libraryClose?.addEventListener('click', () => closeLibrary());
  libraryModal?.addEventListener('click', (e) => {
    if (e.target === libraryModal) closeLibrary();
  });

  playerClose?.addEventListener('click', () => closePlayer());
  playerBackBtn?.addEventListener('click', () => openLibrary());
  playerModal?.addEventListener('click', (e) => {
    if (e.target === playerModal) closePlayer();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (playerModal && !playerModal.hidden) {
      closePlayer();
    } else if (libraryModal && !libraryModal.hidden) {
      closeLibrary();
    }
  });

  populateSelect();
  renderLibrary();

  return {
    books: TEXTBOOKS,
    openLibrary,
    closeLibrary,
    openBook,
    closePlayer,
    closeAll,
    getActiveBookId: () => activeBookId,
    isOpen: () => Boolean((libraryModal && !libraryModal.hidden) || (playerModal && !playerModal.hidden))
  };
}
