/**
 * Модуль Google-аутентифікації (Firebase Auth) та живого мультиплеєру (Firebase Realtime Database)
 * для кабінету №11 («11room»).
 *
 * Працює через чисті ES-модулі з gstatic CDN без збірки.
 * Якщо конфігурація відсутня або користувач у локальному офлайн-режимі — безпечно деградує у fallback.
 */
import {
  FIREBASE_CONFIG,
  hasValidFirebaseConfig,
  isTeacherEmail
} from './firebase-config.js?v=71';

const FIREBASE_SDK_VERSION = '11.6.0';
const APP_CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-app.js`;
const AUTH_CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-auth.js`;
const DB_CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-database.js`;

let sdkPromise = null;
let appInstance = null;
let authInstance = null;
let dbInstance = null;
let authModCache = null;
let dbModCache = null;

let authInitialized = false;
let currentAuthUser = null;
const authListeners = new Set();
const authReadyResolvers = [];

function stripUndefined(obj) {
  if (Array.isArray(obj)) {
    return obj.map((v) => stripUndefined(v)).filter((v) => v !== undefined);
  }
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v === undefined) continue;
      out[k] = stripUndefined(v);
    }
    return out;
  }
  return obj;
}

function normalizeFirebaseUser(user) {
  if (!user) return null;
  const email = String(user.email || '').trim();
  const emailVerified = Boolean(user.emailVerified);
  return {
    uid: user.uid,
    email,
    emailVerified,
    displayName: String(user.displayName || '').trim() || email.split('@')[0] || 'Користувач',
    photoURL: user.photoURL || '',
    isTeacher: emailVerified && isTeacherEmail(email)
  };
}

export function isFirebaseEnabled() {
  return hasValidFirebaseConfig(FIREBASE_CONFIG);
}

export function getCurrentAuthUser() {
  return currentAuthUser;
}

export async function getAuthIdToken() {
  try {
    if (!authInstance?.currentUser) return null;
    return await authInstance.currentUser.getIdToken();
  } catch {
    return null;
  }
}

export async function initCloudServices() {
  if (!isFirebaseEnabled()) {
    authInitialized = true;
    return { enabled: false, auth: null, db: null };
  }
  if (sdkPromise) return sdkPromise;

  sdkPromise = (async () => {
    try {
      const [appMod, authMod, dbMod] = await Promise.all([
        import(APP_CDN),
        import(AUTH_CDN),
        import(DB_CDN)
      ]);
      authModCache = authMod;
      dbModCache = dbMod;

      const existing = appMod.getApps?.() || [];
      appInstance = existing.length ? existing[0] : appMod.initializeApp(FIREBASE_CONFIG);
      authInstance = authMod.getAuth(appInstance);
      dbInstance = dbMod.getDatabase(appInstance);

      try {
        await authMod.setPersistence(authInstance, authMod.browserLocalPersistence);
      } catch {
        // Ігноруємо обмеження приватного режиму браузера
      }

      authMod.getRedirectResult(authInstance).catch(() => {});

      await new Promise((resolve) => {
        let settled = false;
        const timeout = setTimeout(() => {
          if (!settled) {
            settled = true;
            authInitialized = true;
            resolve();
          }
        }, 3500);

        authMod.onAuthStateChanged(authInstance, (rawUser) => {
          currentAuthUser = normalizeFirebaseUser(rawUser);
          authInitialized = true;
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            resolve();
          }
          while (authReadyResolvers.length) {
            const fn = authReadyResolvers.shift();
            fn(currentAuthUser);
          }
          for (const cb of authListeners) {
            try {
              cb(currentAuthUser);
            } catch (err) {
              console.warn('Auth listener error:', err);
            }
          }
        });
      });

      return { enabled: true, auth: authInstance, db: dbInstance };
    } catch (err) {
      console.warn('Firebase SDK unavailable, falling back to local mode:', err);
      authInitialized = true;
      currentAuthUser = null;
      while (authReadyResolvers.length) {
        const fn = authReadyResolvers.shift();
        fn(null);
      }
      return { enabled: false, auth: null, db: null, error: err };
    }
  })();

  return sdkPromise;
}

export async function waitForAuthReady() {
  const ctx = await initCloudServices();
  if (!ctx.enabled) return null;
  if (authInitialized) return currentAuthUser;
  return new Promise((resolve) => {
    authReadyResolvers.push(resolve);
  });
}

export function onAuthChange(cb) {
  if (typeof cb !== 'function') return () => {};
  authListeners.add(cb);
  if (authInitialized) {
    try {
      cb(currentAuthUser);
    } catch {
      // ігноруємо
    }
  } else {
    initCloudServices();
  }
  return () => {
    authListeners.delete(cb);
  };
}

export async function signInWithGoogle() {
  const ctx = await initCloudServices();
  if (!ctx.enabled || !authInstance || !authModCache) {
    throw new Error('Firebase Auth недоступний у цьому середовищі');
  }
  const provider = new authModCache.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const res = await authModCache.signInWithPopup(authInstance, provider);
    currentAuthUser = normalizeFirebaseUser(res.user);
    return currentAuthUser;
  } catch (err) {
    const code = err?.code || '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await authModCache.signInWithRedirect(authInstance, provider);
      return null;
    }
    throw err;
  }
}

export async function signOutGoogle() {
  const ctx = await initCloudServices();
  if (!ctx.enabled || !authInstance || !authModCache) return;
  await authModCache.signOut(authInstance);
  currentAuthUser = null;
}

/* ==================== ПРОФІЛЬ КОРИСТУВАЧА (/users/{uid}) ==================== */

export async function loadCloudUserProfile(uid) {
  const ctx = await initCloudServices();
  if (!ctx.enabled || !dbInstance || !dbModCache || !currentAuthUser || !uid) return null;
  try {
    const snap = await dbModCache.get(dbModCache.ref(dbInstance, `users/${uid}`));
    return snap.exists() ? snap.val() : null;
  } catch (err) {
    console.warn('loadCloudUserProfile failed:', err?.message || err);
    return null;
  }
}

export async function saveCloudUserProfile(profile, extraPatch = {}) {
  const ctx = await initCloudServices();
  if (!ctx.enabled || !dbInstance || !dbModCache || !currentAuthUser) return false;
  const uid = currentAuthUser.uid;
  const allowedRole =
    profile?.role === 'teacher' && currentAuthUser.isTeacher ? 'teacher' : 'student';
  const displayName =
    String(profile?.displayName || currentAuthUser.displayName || (allowedRole === 'teacher' ? 'Вчитель' : 'Учень')).trim();
  const safeName = displayName.length >= 2 ? displayName.slice(0, 80) : `${displayName} 11room`.slice(0, 80);

  const payload = stripUndefined({
    ...profile,
    ...extraPatch,
    uid,
    displayName: safeName,
    accountName: currentAuthUser.displayName || safeName,
    role: allowedRole,
    updatedAt: Date.now()
  });

  try {
    await dbModCache.update(dbModCache.ref(dbInstance, `users/${uid}`), payload);
    return true;
  } catch (err) {
    console.warn('saveCloudUserProfile failed:', err?.message || err);
    return false;
  }
}

export async function loadCloudTeacherFavorites() {
  if (!currentAuthUser?.isTeacher) return null;
  const data = await loadCloudUserProfile(currentAuthUser.uid);
  if (!data || !data.favorites) return null;
  return Array.isArray(data.favorites) ? data.favorites : Object.values(data.favorites);
}

export async function saveCloudTeacherFavorites(favorites = [], fallbackProfile = null) {
  if (!currentAuthUser?.isTeacher) return false;
  const baseProfile = fallbackProfile || {
    displayName: currentAuthUser.displayName || 'Вчитель',
    role: 'teacher'
  };
  return saveCloudUserProfile(
    { ...baseProfile, role: 'teacher' },
    { favorites: Array.isArray(favorites) ? favorites : [] }
  );
}

/* ==================== СЕСІЇ ТА УРОКИ (/sessions) ==================== */

function toCloudSessionPayload(session) {
  const resourcesObj = {};
  (Array.isArray(session.resources) ? session.resources : []).forEach((res, index) => {
    if (!res?.id) return;
    resourcesObj[res.id] = stripUndefined({
      id: res.id,
      title: String(res.title || 'Навчальний матеріал'),
      type: res.type || 'link',
      url: String(res.url || ''),
      note: String(res.note || ''),
      onBoard: Boolean(res.onBoard),
      order: index
    });
  });

  return stripUndefined({
    id: session.id,
    group: String(session.group || 'Група'),
    scheduledAt: String(session.scheduledAt || ''),
    topic: String(session.topic || 'Тема уроку'),
    boardNotes: String(session.boardNotes || ''),
    classroomUrl: String(session.classroomUrl || ''),
    resources: resourcesObj,
    status: session.status || 'scheduled',
    mode: session.mode || 'lesson',
    activeResourceId: session.activeResourceId || null,
    startedAt: session.startedAt || null,
    endedAt: session.endedAt || null,
    createdAt: session.createdAt || new Date().toISOString(),
    updatedAt: Date.now()
  });
}

function fromCloudSessionSnapshot(raw) {
  if (!raw || typeof raw !== 'object' || !raw.id) return null;
  let resources = [];
  if (Array.isArray(raw.resources)) {
    resources = raw.resources.filter(Boolean);
  } else if (raw.resources && typeof raw.resources === 'object') {
    resources = Object.values(raw.resources)
      .filter(Boolean)
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  }
  return {
    ...raw,
    resources
  };
}

export function subscribeCloudSessions(onSessions) {
  let unsub = null;
  let stopped = false;

  (async () => {
    const ctx = await initCloudServices();
    if (stopped || !ctx.enabled || !dbInstance || !dbModCache || !currentAuthUser) return;

    const sessionsRef = dbModCache.ref(dbInstance, 'sessions');
    unsub = dbModCache.onValue(
      sessionsRef,
      (snap) => {
        if (stopped) return;
        const val = snap.val() || {};
        const list = Object.values(val)
          .filter((item) => item && item.id && item.id !== 'standalone_break')
          .map(fromCloudSessionSnapshot)
          .filter(Boolean);
        onSessions?.(list, val);
      },
      (err) => {
        console.warn('subscribeCloudSessions error:', err?.message || err);
      }
    );
  })();

  return () => {
    stopped = true;
    if (typeof unsub === 'function') unsub();
  };
}

export async function upsertCloudSession(session) {
  const ctx = await initCloudServices();
  if (!ctx.enabled || !dbInstance || !dbModCache || !currentAuthUser?.isTeacher || !session?.id) {
    return false;
  }
  try {
    const refPath = dbModCache.ref(dbInstance, `sessions/${session.id}`);
    const snap = await dbModCache.get(refPath);
    const prev = snap.exists() ? snap.val() : {};
    const next = stripUndefined({
      ...prev,
      ...toCloudSessionPayload(session)
    });
    await dbModCache.set(refPath, next);
    return true;
  } catch (err) {
    console.warn('upsertCloudSession failed:', err?.message || err);
    return false;
  }
}

export async function patchCloudSession(sessionId, patch = {}) {
  const ctx = await initCloudServices();
  if (!ctx.enabled || !dbInstance || !dbModCache || !currentAuthUser?.isTeacher || !sessionId) {
    return false;
  }
  try {
    const clean = stripUndefined({ ...patch, updatedAt: Date.now() });
    await dbModCache.update(dbModCache.ref(dbInstance, `sessions/${sessionId}`), clean);
    return true;
  } catch (err) {
    console.warn('patchCloudSession failed:', err?.message || err);
    return false;
  }
}

export async function deleteCloudSession(sessionId) {
  const ctx = await initCloudServices();
  if (!ctx.enabled || !dbInstance || !dbModCache || !currentAuthUser?.isTeacher || !sessionId) {
    return false;
  }
  try {
    await dbModCache.remove(dbModCache.ref(dbInstance, `sessions/${sessionId}`));
    return true;
  } catch (err) {
    console.warn('deleteCloudSession failed:', err?.message || err);
    return false;
  }
}

export async function ensureStandaloneBreakSessionDoc() {
  const ctx = await initCloudServices();
  if (!ctx.enabled || !dbInstance || !dbModCache || !currentAuthUser?.isTeacher) return false;
  try {
    const refPath = dbModCache.ref(dbInstance, 'sessions/standalone_break');
    await dbModCache.update(refPath, {
      id: 'standalone_break',
      group: 'Перерва',
      topic: 'Вільна перерва у кабінеті №11',
      status: 'scheduled',
      mode: 'break',
      updatedAt: Date.now()
    });
    return true;
  } catch {
    return false;
  }
}

/* ==================== ЖИВИЙ МУЛЬТИПЛЕЄР У КІМНАТІ (RTDB) ==================== */

export function initNetwork() {
  let activeRoomKey = null;
  let activeUid = null;
  let activeProfile = null;
  let currentSeatId = null;
  let lastWalkPos = null;
  let unsubscribers = [];
  let onDisconnectHandles = [];
  let lastWalkPushAt = 0;
  let pendingWalkTimer = null;

  const remoteAvatarsInterpolated = new Map(); // uid -> { targetX, targetZ, targetYaw }

  function clearAllListeners() {
    for (const unsub of unsubscribers) {
      try {
        unsub?.();
      } catch {
        // ігноруємо
      }
    }
    unsubscribers = [];
  }

  async function cancelDisconnectHooks() {
    for (const h of onDisconnectHandles) {
      try {
        await h.cancel();
      } catch {
        // ігноруємо
      }
    }
    onDisconnectHandles = [];
  }

  async function connectRoom({
    roomKey,
    profile,
    initialSeatId = null,
    initialStealth = false,
    initialHandRaised = false,
    onPresenceMap,
    onSeatsMap,
    onHandsMap,
    onSessionData,
    onJournalData,
    onVoiceStateMap,
    onScreenShareMeta,
    onWebRtcSignal
  } = {}) {
    await disconnectRoom();
    const ctx = await initCloudServices();
    if (!ctx.enabled || !dbInstance || !dbModCache || !currentAuthUser || !roomKey || !profile) {
      return { connected: false };
    }

    activeRoomKey = roomKey;
    activeUid = currentAuthUser.uid;
    activeProfile = profile;
    currentSeatId = initialSeatId;

    const { ref, onValue, onChildAdded, set, update, remove, onDisconnect, runTransaction } = dbModCache;

    if (profile.role === 'teacher' && roomKey === 'standalone_break') {
      await ensureStandaloneBreakSessionDoc();
    }

    // 1. Підписки на кімнату: presence, seats, raisedHands, session, journal
    const presenceRootRef = ref(dbInstance, `presence/${roomKey}`);
    unsubscribers.push(
      onValue(
        presenceRootRef,
        (snap) => onPresenceMap?.(snap.val() || {}),
        (err) => console.warn('presence listener error:', err?.message || err)
      )
    );

    const seatsRootRef = ref(dbInstance, `seats/${roomKey}`);
    unsubscribers.push(
      onValue(
        seatsRootRef,
        (snap) => onSeatsMap?.(snap.val() || {}),
        (err) => console.warn('seats listener error:', err?.message || err)
      )
    );

    const handsRootRef = ref(dbInstance, `raisedHands/${roomKey}`);
    unsubscribers.push(
      onValue(
        handsRootRef,
        (snap) => onHandsMap?.(snap.val() || {}),
        (err) => console.warn('raisedHands listener error:', err?.message || err)
      )
    );

    const sessionRef = ref(dbInstance, `sessions/${roomKey}`);
    unsubscribers.push(
      onValue(
        sessionRef,
        (snap) => {
          if (snap.exists()) {
            onSessionData?.(fromCloudSessionSnapshot(snap.val()), snap.val());
          }
        },
        (err) => console.warn('session listener error:', err?.message || err)
      )
    );

    if (roomKey !== 'standalone_break') {
      const journalPath =
        profile.role === 'teacher'
          ? `journal/${roomKey}`
          : `journal/${roomKey}/entries/${activeUid}`;
      const journalRef = ref(dbInstance, journalPath);
      unsubscribers.push(
        onValue(
          journalRef,
          (snap) => onJournalData?.(snap.val(), profile.role === 'teacher'),
          (err) => console.warn('journal listener error:', err?.message || err)
        )
      );
    }

    // 1b. Підписки на WebRTC: голос, демонстрація екрана та вхідні сигнали
    const voiceStateRootRef = ref(dbInstance, `webrtc/${roomKey}/voiceState`);
    unsubscribers.push(
      onValue(
        voiceStateRootRef,
        (snap) => onVoiceStateMap?.(snap.val() || {}),
        (err) => console.warn('voiceState listener error:', err?.message || err)
      )
    );

    const screenShareMetaRef = ref(dbInstance, `webrtc/${roomKey}/screenShare`);
    unsubscribers.push(
      onValue(
        screenShareMetaRef,
        (snap) => onScreenShareMeta?.(snap.exists() ? snap.val() : null),
        (err) => console.warn('screenShare listener error:', err?.message || err)
      )
    );

    const mySignalsRef = ref(dbInstance, `webrtc/${roomKey}/signals/${activeUid}`);
    await remove(mySignalsRef).catch(() => {});
    if (typeof onChildAdded === 'function') {
      unsubscribers.push(
        onChildAdded(
          mySignalsRef,
          (snap) => {
            const msg = snap.val();
            remove(snap.ref).catch(() => {});
            if (!msg || !msg.fromUid || msg.fromUid === activeUid) return;
            if (msg.ts && Date.now() - msg.ts > 30000) return;
            onWebRtcSignal?.(msg);
          },
          (err) => console.warn('signals listener error:', err?.message || err)
        )
      );
    }

    // 2. Реєструємо власну присутність та авто-очищення при відключенні
    const myPresenceRef = ref(dbInstance, `presence/${roomKey}/${activeUid}`);
    const presenceDisc = onDisconnect(myPresenceRef);
    await presenceDisc.remove().catch(() => {});
    onDisconnectHandles.push(presenceDisc);

    const myVoiceRef = ref(dbInstance, `webrtc/${roomKey}/voiceState/${activeUid}`);
    const voiceDisc = onDisconnect(myVoiceRef);
    await voiceDisc.remove().catch(() => {});
    onDisconnectHandles.push(voiceDisc);

    const signalsDisc = onDisconnect(mySignalsRef);
    await signalsDisc.remove().catch(() => {});
    onDisconnectHandles.push(signalsDisc);

    if (profile.role === 'teacher' && currentAuthUser.isTeacher) {
      const tpRef = ref(dbInstance, `sessions/${roomKey}/teacherPresence`);
      const tpDisc = onDisconnect(tpRef);
      await tpDisc.set({ inRoom: false, stealth: false, updatedAt: Date.now() }).catch(() => {});
      onDisconnectHandles.push(tpDisc);

      const ssDisc = onDisconnect(screenShareMetaRef);
      await ssDisc.set({ active: false, senderUid: activeUid, title: '', updatedAt: Date.now() }).catch(() => {});
      onDisconnectHandles.push(ssDisc);
    }

    const myHandRef = ref(dbInstance, `raisedHands/${roomKey}/${activeUid}`);
    const handDisc = onDisconnect(myHandRef);
    await handDisc.remove().catch(() => {});
    onDisconnectHandles.push(handDisc);

    if (initialStealth && profile.role === 'teacher') {
      await remove(myPresenceRef).catch(() => {});
    } else {
      await publishPresence({
        seatId: initialSeatId,
        stealth: false,
        avatar: profile
      });
    }

    await set(myVoiceRef, {
      uid: activeUid,
      micOn: false,
      grantedByTeacher: false,
      updatedAt: Date.now()
    }).catch(() => {});

    if (profile.role === 'student') {
      await set(myHandRef, {
        uid: activeUid,
        displayName: profile.displayName || 'Учень',
        raised: Boolean(initialHandRaised),
        updatedAt: Date.now()
      }).catch(() => {});
    }

    if (profile.role === 'teacher' && currentAuthUser.isTeacher) {
      await update(ref(dbInstance, `sessions/${roomKey}`), {
        teacherPresence: {
          inRoom: true,
          stealth: Boolean(initialStealth),
          updatedAt: Date.now()
        }
      }).catch(() => {});
    }

    return { connected: true, uid: activeUid };
  }

  async function publishPresence({ seatId = currentSeatId, walkPos = undefined, stealth = false, avatar = activeProfile, reaction = null } = {}) {
    if (!dbInstance || !dbModCache || !activeRoomKey || !activeUid || !activeProfile) return false;
    const { ref, set, remove } = dbModCache;
    const myPresenceRef = ref(dbInstance, `presence/${activeRoomKey}/${activeUid}`);

    if (stealth && activeProfile.role === 'teacher') {
      await remove(myPresenceRef).catch(() => {});
      return true;
    }

    if (seatId && seatId !== '__walking__') {
      lastWalkPos = null;
    }
    const effectiveWalkPos =
      walkPos && typeof walkPos === 'object' && Number.isFinite(walkPos.x) && Number.isFinite(walkPos.z)
        ? {
            x: Number(walkPos.x),
            z: Number(walkPos.z),
            yaw: Number.isFinite(walkPos.yaw) ? Number(walkPos.yaw) : 0
          }
        : walkPos === undefined && seatId === '__walking__'
          ? lastWalkPos
          : null;
    if (effectiveWalkPos) {
      lastWalkPos = effectiveWalkPos;
    }

    const cleanName = String(activeProfile.displayName || 'Користувач').trim();
    const safeName = cleanName.length >= 2 ? cleanName.slice(0, 80) : `${cleanName} 11room`.slice(0, 80);
    const safeRole = activeProfile.role === 'teacher' && currentAuthUser?.isTeacher ? 'teacher' : 'student';

    const payload = stripUndefined({
      uid: activeUid,
      displayName: safeName,
      group: String(activeProfile.group || ''),
      role: safeRole,
      online: true,
      stealth: false,
      seatId: seatId || null,
      walkPos: effectiveWalkPos,
      reaction: reaction || null,
      avatar: avatar ? stripUndefined(avatar) : null,
      lastSeen: Date.now()
    });

    try {
      await set(myPresenceRef, payload);
      return true;
    } catch (err) {
      console.warn('publishPresence failed:', err?.message || err);
      return false;
    }
  }

  function publishWalkPosition(x, z, yaw, seatId = '__walking__') {
    if (!activeRoomKey || !activeUid) return;
    let px = x;
    let pz = z;
    let pyaw = yaw;
    let pSeat = seatId;
    if (x && typeof x === 'object') {
      px = x.x;
      pz = x.z;
      pyaw = x.yaw;
      pSeat = x.seatId || '__walking__';
    }
    if (!Number.isFinite(px) || !Number.isFinite(pz)) return;
    const cleanYaw = Number.isFinite(pyaw) ? pyaw : 0;
    const walkPos = {
      x: Number(px.toFixed(3)),
      z: Number(pz.toFixed(3)),
      yaw: Number(cleanYaw.toFixed(3))
    };
    currentSeatId = pSeat;
    lastWalkPos = walkPos;

    const now = performance.now();
    const send = () => {
      lastWalkPushAt = performance.now();
      publishPresence({
        seatId: pSeat,
        walkPos: lastWalkPos,
        stealth: false,
        avatar: activeProfile
      });
    };

    if (now - lastWalkPushAt >= 120) {
      clearTimeout(pendingWalkTimer);
      send();
    } else {
      clearTimeout(pendingWalkTimer);
      pendingWalkTimer = setTimeout(send, 120);
    }
  }

  async function publishReaction(emoji) {
    if (!activeRoomKey || !activeUid) return;
    await publishPresence({
      seatId: currentSeatId,
      walkPos: undefined,
      stealth: false,
      avatar: activeProfile,
      reaction: { emoji: String(emoji || ''), ts: Date.now() }
    });
  }

  async function claimSeat(seatId, prevSeatId = currentSeatId) {
    if (!dbInstance || !dbModCache || !activeRoomKey || !activeUid || !activeProfile) {
      return { ok: true, localOnly: true };
    }
    if (seatId === 'seat-teacher' && !currentAuthUser?.isTeacher) {
      return { ok: false, reason: 'Місце викладача недоступне' };
    }

    const { ref, runTransaction, remove, onDisconnect } = dbModCache;
    if (prevSeatId && prevSeatId !== seatId) {
      const prevRef = ref(dbInstance, `seats/${activeRoomKey}/${prevSeatId}`);
      await remove(prevRef).catch(() => {});
    }

    const seatRef = ref(dbInstance, `seats/${activeRoomKey}/${seatId}`);
    const cleanName = String(activeProfile.displayName || 'Учень').trim().slice(0, 80);

    try {
      const txRes = await runTransaction(seatRef, (existing) => {
        if (existing && existing.uid && existing.uid !== activeUid && !currentAuthUser?.isTeacher) {
          return;
        }
        return {
          uid: activeUid,
          displayName: cleanName.length >= 2 ? cleanName : `${cleanName} 11room`,
          role: currentAuthUser?.isTeacher && activeProfile.role === 'teacher' ? 'teacher' : 'student',
          updatedAt: Date.now()
        };
      });

      if (!txRes.committed) {
        return { ok: false, reason: '⛔ Це місце вже зайняте' };
      }

      const disc = onDisconnect(seatRef);
      await disc.remove().catch(() => {});
      onDisconnectHandles.push(disc);

      currentSeatId = seatId;
      return { ok: true };
    } catch (err) {
      console.warn('claimSeat failed:', err?.message || err);
      return { ok: false, reason: 'Не вдалося зайняти місце в базі' };
    }
  }

  async function releaseSeat(seatId = currentSeatId) {
    if (!dbInstance || !dbModCache || !activeRoomKey || !seatId) return;
    try {
      await dbModCache.remove(dbModCache.ref(dbInstance, `seats/${activeRoomKey}/${seatId}`));
      if (currentSeatId === seatId) currentSeatId = null;
    } catch {
      // ігноруємо
    }
  }

  async function publishHandRaised(raised) {
    if (!dbInstance || !dbModCache || !activeRoomKey || !activeUid || !activeProfile) return false;
    try {
      await dbModCache.set(dbModCache.ref(dbInstance, `raisedHands/${activeRoomKey}/${activeUid}`), {
        uid: activeUid,
        displayName: String(activeProfile.displayName || 'Учень').slice(0, 80),
        raised: Boolean(raised),
        updatedAt: Date.now()
      });
      return true;
    } catch {
      return false;
    }
  }

  async function publishSessionRuntimePatch(patch = {}) {
    if (!activeRoomKey || !currentAuthUser?.isTeacher) return false;
    return patchCloudSession(activeRoomKey, patch);
  }

  async function publishJournalMeta(meta = {}) {
    if (!dbInstance || !dbModCache || !activeRoomKey || activeRoomKey === 'standalone_break' || !currentAuthUser?.isTeacher) {
      return false;
    }
    try {
      await dbModCache.set(dbModCache.ref(dbInstance, `journal/${activeRoomKey}/meta`), stripUndefined({
        sessionId: activeRoomKey,
        group: String(meta.group || ''),
        date: String(meta.date || ''),
        topic: String(meta.topic || ''),
        notes: String(meta.notes || ''),
        updatedAt: Date.now()
      }));
      return true;
    } catch {
      return false;
    }
  }

  async function publishJournalEntry(uid, entry = {}) {
    if (!dbInstance || !dbModCache || !activeRoomKey || activeRoomKey === 'standalone_break' || !currentAuthUser || !uid) {
      return false;
    }
    if (uid !== currentAuthUser.uid && !currentAuthUser.isTeacher) return false;

    const cleanName = String(entry.fullName || 'Учень').trim();
    const safeName = cleanName.length >= 2 ? cleanName.slice(0, 80) : `${cleanName} 11room`.slice(0, 80);
    const safeRole = entry.role === 'teacher' && currentAuthUser.isTeacher ? 'teacher' : 'student';

    try {
      await dbModCache.set(
        dbModCache.ref(dbInstance, `journal/${activeRoomKey}/entries/${uid}`),
        stripUndefined({
          uid,
          fullName: safeName,
          role: safeRole,
          seatLabel: String(entry.seatLabel || '—'),
          seatId: entry.seatId || null,
          joinedAt: String(entry.joinedAt || ''),
          events: Array.isArray(entry.events) ? entry.events : [],
          updatedAt: Date.now()
        })
      );
      return true;
    } catch (err) {
      console.warn('publishJournalEntry failed:', err?.message || err);
      return false;
    }
  }

  async function removeCloudJournalEntry(uid) {
    if (!dbInstance || !dbModCache || !activeRoomKey || activeRoomKey === 'standalone_break' || !currentAuthUser?.isTeacher || !uid) {
      return false;
    }
    try {
      await dbModCache.remove(dbModCache.ref(dbInstance, `journal/${activeRoomKey}/entries/${uid}`));
      return true;
    } catch {
      return false;
    }
  }

  async function publishVoiceState({ micOn = false, grantedByTeacher = false } = {}) {
    if (!dbInstance || !dbModCache || !activeRoomKey || !activeUid) return false;
    try {
      await dbModCache.set(dbModCache.ref(dbInstance, `webrtc/${activeRoomKey}/voiceState/${activeUid}`), {
        uid: activeUid,
        micOn: Boolean(micOn),
        grantedByTeacher: Boolean(grantedByTeacher),
        updatedAt: Date.now()
      });
      return true;
    } catch {
      return false;
    }
  }

  async function publishScreenShareMeta({
    active = false,
    title = 'Екран викладача',
    mode = 'p2p',
    sfuSessionId = null,
    trackNames = null
  } = {}) {
    if (!dbInstance || !dbModCache || !activeRoomKey || !activeUid || !currentAuthUser?.isTeacher) {
      return false;
    }
    try {
      await dbModCache.set(
        dbModCache.ref(dbInstance, `webrtc/${activeRoomKey}/screenShare`),
        stripUndefined({
          active: Boolean(active),
          senderUid: activeUid,
          title: String(title || 'Екран викладача').slice(0, 100),
          mode: mode === 'sfu' ? 'sfu' : 'p2p',
          sfuSessionId: sfuSessionId || null,
          trackNames: Array.isArray(trackNames) ? trackNames : null,
          startedAt: active ? Date.now() : null,
          updatedAt: Date.now()
        })
      );
      return true;
    } catch {
      return false;
    }
  }

  async function sendWebRtcSignal(toUid, payload = {}) {
    if (!dbInstance || !dbModCache || !activeRoomKey || !activeUid || !toUid || toUid === activeUid) {
      return false;
    }
    const { ref, push, set } = dbModCache;
    try {
      const targetRef = ref(dbInstance, `webrtc/${activeRoomKey}/signals/${toUid}`);
      const msgRef = push(targetRef);
      await set(
        msgRef,
        stripUndefined({
          ...payload,
          fromUid: activeUid,
          ts: Date.now()
        })
      );
      return true;
    } catch (err) {
      console.warn('sendWebRtcSignal failed:', err?.message || err);
      return false;
    }
  }

  async function disconnectRoom() {
    clearTimeout(pendingWalkTimer);
    clearAllListeners();

    if (dbInstance && dbModCache && activeRoomKey && activeUid) {
      const { ref, remove, update, set } = dbModCache;
      await remove(ref(dbInstance, `presence/${activeRoomKey}/${activeUid}`)).catch(() => {});
      await remove(ref(dbInstance, `raisedHands/${activeRoomKey}/${activeUid}`)).catch(() => {});
      await remove(ref(dbInstance, `webrtc/${activeRoomKey}/voiceState/${activeUid}`)).catch(() => {});
      await remove(ref(dbInstance, `webrtc/${activeRoomKey}/signals/${activeUid}`)).catch(() => {});
      if (currentSeatId) {
        await remove(ref(dbInstance, `seats/${activeRoomKey}/${currentSeatId}`)).catch(() => {});
      }
      if (activeProfile?.role === 'teacher' && currentAuthUser?.isTeacher) {
        await update(ref(dbInstance, `sessions/${activeRoomKey}/teacherPresence`), {
          inRoom: false,
          stealth: false,
          updatedAt: Date.now()
        }).catch(() => {});
        await set(ref(dbInstance, `webrtc/${activeRoomKey}/screenShare`), {
          active: false,
          senderUid: activeUid,
          title: '',
          updatedAt: Date.now()
        }).catch(() => {});
      }
    }

    await cancelDisconnectHooks();
    activeRoomKey = null;
    activeUid = null;
    activeProfile = null;
    currentSeatId = null;
    lastWalkPos = null;
    remoteAvatarsInterpolated.clear();
  }

  function setRemoteWalkTarget(uid, x, z, yaw, avatar) {
    if (!avatar) return;
    const prev = remoteAvatarsInterpolated.get(uid);
    if (!prev) {
      avatar.setPosition(x, 0, z, yaw);
      remoteAvatarsInterpolated.set(uid, { avatar, targetX: x, targetZ: z, targetYaw: yaw });
    } else {
      prev.avatar = avatar;
      prev.targetX = x;
      prev.targetZ = z;
      prev.targetYaw = yaw;
    }
  }

  function clearRemoteWalkTarget(uid) {
    remoteAvatarsInterpolated.delete(uid);
  }

  function update(delta) {
    const t = 1 - Math.exp(-10 * delta);
    for (const item of remoteAvatarsInterpolated.values()) {
      const { avatar, targetX, targetZ, targetYaw } = item;
      if (!avatar?.group) continue;
      const curX = avatar.group.position.x;
      const curZ = avatar.group.position.z;
      const dx = targetX - curX;
      const dz = targetZ - curZ;
      const dist = Math.hypot(dx, dz);
      const nextX = dist < 0.01 ? targetX : curX + dx * t;
      const nextZ = dist < 0.01 ? targetZ : curZ + dz * t;

      let dYaw = targetYaw - avatar.group.rotation.y;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      const nextYaw = avatar.group.rotation.y + dYaw * t;

      avatar.setPosition(nextX, 0, nextZ, nextYaw);
      avatar.setWalking(dist > 0.03);
    }
  }

  async function publishViewState(viewState) {
    if (!dbInstance || !dbModCache || !activeRoomKey || !activeUid || !viewState) return false;
    try {
      const clean = stripUndefined({
        ...viewState,
        ts: Date.now()
      });
      await dbModCache.set(
        dbModCache.ref(dbInstance, `presence/${activeRoomKey}/${activeUid}/viewState`),
        clean
      );
      return true;
    } catch {
      return false;
    }
  }

  return {
    connectRoom,
    disconnectRoom,
    publishPresence,
    publishWalkPosition,
    publishReaction,
    publishViewState,
    claimSeat,
    releaseSeat,
    publishHandRaised,
    publishSessionRuntimePatch,
    publishJournalMeta,
    publishJournalEntry,
    removeCloudJournalEntry,
    publishVoiceState,
    publishScreenShareMeta,
    sendWebRtcSignal,
    getAuthUid: () => activeUid,
    setRemoteWalkTarget,
    clearRemoteWalkTarget,
    isConnected: () => Boolean(activeRoomKey && activeUid),
    update
  };
}
