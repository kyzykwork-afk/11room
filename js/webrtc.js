/**
 * Модуль WebRTC для голосового зв'язку та міжпристроєвої демонстрації екрана
 * у кабінеті №11 («11room») поверх сигналізації Firebase Realtime Database.
 */

const RTC_CONFIG = {
  iceServers: [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
    {
      urls: [
        'turn:openrelay.metered.ca:80',
        'turn:openrelay.metered.ca:443',
        'turn:openrelay.metered.ca:443?transport=tcp'
      ],
      username: 'openrelayproject',
      credential: 'openrelayproject'
    }
  ]
};

export function initWebRtc({
  getMyUid = () => null,
  getRole = () => 'student',
  getMode = () => 'lesson',
  isStealth = () => false,
  getSpeakingUid = () => null,
  isConnected = () => false,
  sfuWorkerUrl = '',
  getIdToken = async () => null,
  sendSignal = async () => false,
  publishVoiceState = async () => false,
  publishScreenShareMeta = async () => false,
  onRemoteScreenStream = () => {},
  onRemoteScreenClear = () => {},
  onStateChange = () => {},
  showToast = () => {}
} = {}) {
  const cleanWorkerUrl = String(sfuWorkerUrl || '').trim().replace(/\/+$/, '');
  let cachedIceConfig = null;
  let cachedIceExp = 0;
  let sfuHealth = null;
  let sfuHealthCheckedAt = 0;

  let sfuPushPc = null;
  let sfuPushSessionId = null;
  let sfuPushTrackNames = [];
  let sfuPullPc = null;
  let sfuPullSessionId = null;

  async function sfuFetch(path, { method = 'GET', body = undefined, requireAuth = true } = {}) {
    if (!cleanWorkerUrl) throw new Error('SFU worker URL not configured');
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (requireAuth) {
      const token = await getIdToken?.();
      if (!token) throw new Error('Missing Firebase Auth ID token');
      headers.Authorization = `Bearer ${token}`;
    }
    const init = { method, headers };
    if (body !== undefined) init.body = JSON.stringify(body);
    return fetch(`${cleanWorkerUrl}${path}`, init);
  }

  async function checkSfuHealth() {
    if (!cleanWorkerUrl) return { ok: false, sfuConfigured: false, turnConfigured: false };
    const now = Date.now();
    if (sfuHealth && now - sfuHealthCheckedAt < 60000) return sfuHealth;
    try {
      const res = await sfuFetch('/health', { method: 'GET', requireAuth: false });
      const text = await res.text();
      if (!res.ok || !text.startsWith('{')) {
        sfuHealth = { ok: false, sfuConfigured: false, turnConfigured: false };
      } else {
        sfuHealth = JSON.parse(text);
      }
    } catch {
      sfuHealth = { ok: false, sfuConfigured: false, turnConfigured: false };
    }
    sfuHealthCheckedAt = now;
    return sfuHealth;
  }

  async function getRtcConfig() {
    const now = Date.now();
    if (cachedIceConfig && now < cachedIceExp) return cachedIceConfig;
    if (cleanWorkerUrl) {
      try {
        const health = await checkSfuHealth();
        if (health?.ok && health?.turnConfigured) {
          const res = await sfuFetch('/ice', { method: 'GET', requireAuth: true });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data?.iceServers) && data.iceServers.length) {
              cachedIceConfig = { iceServers: data.iceServers };
              cachedIceExp = now + 30 * 60 * 1000;
              return cachedIceConfig;
            }
          }
        }
      } catch (err) {
        console.warn('CF TURN fetch failed, falling back to STUN/OpenRelay:', err?.message || err);
      }
    }
    cachedIceConfig = RTC_CONFIG;
    cachedIceExp = now + 2 * 60 * 1000;
    return cachedIceConfig;
  }

  let micOn = false;
  let micStream = null;
  let micBusy = false;
  let audioBlocked = false;

  let localScreenStream = null;
  let localScreenTitle = 'Екран викладача';
  let screenShareMeta = null;
  let activeRemoteScreenSender = null;

  const onlineUids = new Set();
  let remoteVoiceMap = {}; // uid -> { uid, micOn, grantedByTeacher }

  // peerKey -> { pc, pendingIce: [], remoteDescSet: boolean }
  const voiceSenders = new Map();
  const voiceReceivers = new Map();
  const screenSenders = new Map();
  let screenReceiver = null;

  const remoteAudioEls = new Map(); // uid -> HTMLAudioElement
  let audioBin = document.getElementById('webrtc-audio-bin');
  if (!audioBin) {
    audioBin = document.createElement('div');
    audioBin.id = 'webrtc-audio-bin';
    audioBin.setAttribute('aria-hidden', 'true');
    audioBin.style.cssText =
      'position:fixed;width:1px;height:1px;bottom:0;right:0;overflow:hidden;pointer-events:none;z-index:-1;';
    document.body.appendChild(audioBin);
  }

  function isWebRtcSupported() {
    return typeof RTCPeerConnection !== 'undefined';
  }

  function canSpeakNow() {
    const role = getRole?.();
    const mode = getMode?.();
    const myUid = getMyUid?.();
    if (isStealth?.()) return false;
    if (role === 'teacher') return true;
    if (mode === 'independent' || mode === 'break') return true;
    return Boolean(myUid && getSpeakingUid?.() === myUid);
  }

  function closePeerRecord(rec) {
    if (!rec?.pc) return;
    try {
      rec.pc.ontrack = null;
      rec.pc.onicecandidate = null;
      rec.pc.onconnectionstatechange = null;
      rec.pc.close();
    } catch {
      // ігноруємо
    }
  }

  function removeRemoteAudio(uid) {
    const el = remoteAudioEls.get(uid);
    if (el) {
      try {
        el.pause();
        el.srcObject = null;
        el.remove();
      } catch {
        // ігноруємо
      }
      remoteAudioEls.delete(uid);
    }
  }

  function attachRemoteAudio(uid, stream) {
    let el = remoteAudioEls.get(uid);
    if (!el) {
      el = document.createElement('audio');
      el.autoplay = true;
      el.playsInline = true;
      el.dataset.peerUid = uid;
      audioBin.appendChild(el);
      remoteAudioEls.set(uid, el);
    }
    el.srcObject = stream;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        if (err?.name === 'NotAllowedError') {
          audioBlocked = true;
          onStateChange(getSnapshot());
        } else {
          console.warn('WebRTC audio play error:', err?.message || err);
        }
      });
    }
  }

  async function unlockAudio({ silent = false } = {}) {
    let stillBlocked = false;
    for (const el of remoteAudioEls.values()) {
      try {
        await el.play();
      } catch {
        stillBlocked = true;
      }
    }
    audioBlocked = stillBlocked;
    onStateChange(getSnapshot());
    if (!stillBlocked && !silent) {
      showToast('🔊 Звук увімкнено');
    }
  }

  async function createAndSendVoiceOffer(toUid) {
    if (!micOn || !micStream || !isConnected?.() || !isWebRtcSupported()) return;
    const myUid = getMyUid?.();
    if (!myUid || !toUid || toUid === myUid) return;

    const prev = voiceSenders.get(toUid);
    if (prev) closePeerRecord(prev);

    const pc = new RTCPeerConnection(await getRtcConfig());
    const rec = { pc, pendingIce: [], remoteDescSet: false };
    voiceSenders.set(toUid, rec);

    for (const track of micStream.getAudioTracks()) {
      pc.addTrack(track, micStream);
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        sendSignal(toUid, {
          kind: 'voice',
          type: 'ice',
          candidate: ev.candidate.toJSON()
        });
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        if (pc.connectionState === 'failed') {
          console.warn('WebRTC voice sender failed for peer:', toUid);
        }
        if (voiceSenders.get(toUid) === rec) {
          closePeerRecord(rec);
          voiceSenders.delete(toUid);
        }
      }
    };

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      const ok = await sendSignal(toUid, {
        kind: 'voice',
        type: 'offer',
        sdp: pc.localDescription.toJSON()
      });
      if (ok === false) {
        console.warn('WebRTC voice offer rejected by Firebase rules');
        showToast('⚠️ Firebase заблокував сигнал голосу — перевір правила database.rules.json');
      }
    } catch (err) {
      console.warn('WebRTC voice offer error:', err?.message || err);
      if (voiceSenders.get(toUid) === rec) {
        closePeerRecord(rec);
        voiceSenders.delete(toUid);
      }
    }
  }

  async function createAndSendScreenOffer(toUid) {
    if (!localScreenStream || !isConnected?.() || !isWebRtcSupported() || getRole?.() !== 'teacher') return;
    const myUid = getMyUid?.();
    if (!myUid || !toUid || toUid === myUid) return;

    const prev = screenSenders.get(toUid);
    if (prev) closePeerRecord(prev);

    const pc = new RTCPeerConnection(await getRtcConfig());
    const rec = { pc, pendingIce: [], remoteDescSet: false };
    screenSenders.set(toUid, rec);

    for (const track of localScreenStream.getTracks()) {
      pc.addTrack(track, localScreenStream);
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        sendSignal(toUid, {
          kind: 'screen',
          type: 'ice',
          candidate: ev.candidate.toJSON()
        });
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        if (screenSenders.get(toUid) === rec) {
          closePeerRecord(rec);
          screenSenders.delete(toUid);
        }
      }
    };

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await sendSignal(toUid, {
        kind: 'screen',
        type: 'offer',
        title: localScreenTitle,
        sdp: pc.localDescription.toJSON()
      });
    } catch {
      if (screenSenders.get(toUid) === rec) {
        closePeerRecord(rec);
        screenSenders.delete(toUid);
      }
    }
  }

  async function flushPendingIce(rec) {
    if (!rec?.pc || !rec.remoteDescSet) return;
    while (rec.pendingIce.length) {
      const cand = rec.pendingIce.shift();
      await rec.pc.addIceCandidate(cand).catch(() => {});
    }
  }

  async function handleIncomingSignal(msg) {
    if (!msg || !msg.fromUid || !msg.kind || !msg.type || !isWebRtcSupported()) return;
    const fromUid = msg.fromUid;

    if (msg.kind === 'voice') {
      if (msg.type === 'bye') {
        const rec = voiceReceivers.get(fromUid);
        if (rec) {
          closePeerRecord(rec);
          voiceReceivers.delete(fromUid);
        }
        removeRemoteAudio(fromUid);
        return;
      }

      if (msg.type === 'offer' && msg.sdp) {
        const prev = voiceReceivers.get(fromUid);
        if (prev) closePeerRecord(prev);

        const pc = new RTCPeerConnection(await getRtcConfig());
        const rec = { pc, pendingIce: [], remoteDescSet: false };
        voiceReceivers.set(fromUid, rec);

        pc.ontrack = (ev) => {
          const remoteStream = ev.streams?.[0] || new MediaStream([ev.track]);
          attachRemoteAudio(fromUid, remoteStream);
        };

        pc.onicecandidate = (ev) => {
          if (ev.candidate) {
            sendSignal(fromUid, {
              kind: 'voice',
              type: 'ice',
              candidate: ev.candidate.toJSON()
            });
          }
        };

        pc.onconnectionstatechange = () => {
          if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
            if (voiceReceivers.get(fromUid) === rec) {
              closePeerRecord(rec);
              voiceReceivers.delete(fromUid);
              removeRemoteAudio(fromUid);
            }
          }
        };

        try {
          await pc.setRemoteDescription(msg.sdp);
          rec.remoteDescSet = true;
          await flushPendingIce(rec);
          const ans = await pc.createAnswer();
          await pc.setLocalDescription(ans);
          await sendSignal(fromUid, {
            kind: 'voice',
            type: 'answer',
            sdp: pc.localDescription.toJSON()
          });
        } catch {
          closePeerRecord(rec);
          voiceReceivers.delete(fromUid);
        }
        return;
      }

      if (msg.type === 'answer' && msg.sdp) {
        const rec = voiceSenders.get(fromUid);
        if (rec?.pc) {
          await rec.pc.setRemoteDescription(msg.sdp).catch(() => {});
          rec.remoteDescSet = true;
          await flushPendingIce(rec);
        }
        return;
      }

      if (msg.type === 'ice' && msg.candidate) {
        // Сигнал ICE може належати або нашому sender-у (відповідь слухача), або receiver-у (відправника)
        const targets = [voiceSenders.get(fromUid), voiceReceivers.get(fromUid)].filter(Boolean);
        for (const rec of targets) {
          if (rec.remoteDescSet) {
            await rec.pc.addIceCandidate(msg.candidate).catch(() => {});
          } else {
            rec.pendingIce.push(msg.candidate);
          }
        }
      }
      return;
    }

    if (msg.kind === 'screen') {
      if (msg.type === 'viewer-ready') {
        if (localScreenStream && getRole?.() === 'teacher') {
          createAndSendScreenOffer(fromUid);
        }
        return;
      }

      if (msg.type === 'bye') {
        if (activeRemoteScreenSender === fromUid) {
          closeScreenReceiver();
          onRemoteScreenClear?.();
        }
        return;
      }

      if (msg.type === 'offer' && msg.sdp && getRole?.() !== 'teacher') {
        closeScreenReceiver();
        activeRemoteScreenSender = fromUid;
        const pc = new RTCPeerConnection(await getRtcConfig());
        const rec = { pc, pendingIce: [], remoteDescSet: false };
        screenReceiver = rec;

        const p2pVideoStream = new MediaStream();
        pc.ontrack = (ev) => {
          if (!ev.track) return;
          if (ev.track.kind === 'video') {
            p2pVideoStream.addTrack(ev.track);
            onRemoteScreenStream?.(p2pVideoStream, { title: msg.title || 'Екран викладача' });
          } else if (ev.track.kind === 'audio') {
            attachRemoteAudio('__screenshare_audio__', new MediaStream([ev.track]));
          }
        };

        pc.onicecandidate = (ev) => {
          if (ev.candidate) {
            sendSignal(fromUid, {
              kind: 'screen',
              type: 'ice',
              candidate: ev.candidate.toJSON()
            });
          }
        };

        pc.onconnectionstatechange = () => {
          if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
            if (screenReceiver === rec) {
              closeScreenReceiver();
            }
          }
        };

        try {
          await pc.setRemoteDescription(msg.sdp);
          rec.remoteDescSet = true;
          await flushPendingIce(rec);
          const ans = await pc.createAnswer();
          await pc.setLocalDescription(ans);
          await sendSignal(fromUid, {
            kind: 'screen',
            type: 'answer',
            sdp: pc.localDescription.toJSON()
          });
        } catch {
          closeScreenReceiver();
        }
        return;
      }

      if (msg.type === 'answer' && msg.sdp) {
        const rec = screenSenders.get(fromUid);
        if (rec?.pc) {
          await rec.pc.setRemoteDescription(msg.sdp).catch(() => {});
          rec.remoteDescSet = true;
          await flushPendingIce(rec);
        }
        return;
      }

      if (msg.type === 'ice' && msg.candidate) {
        const rec = getRole?.() === 'teacher' ? screenSenders.get(fromUid) : screenReceiver;
        if (rec?.pc) {
          if (rec.remoteDescSet) {
            await rec.pc.addIceCandidate(msg.candidate).catch(() => {});
          } else {
            rec.pendingIce.push(msg.candidate);
          }
        }
      }
    }
  }

  function closeScreenReceiver() {
    if (screenReceiver) {
      closePeerRecord(screenReceiver);
      screenReceiver = null;
    }
    activeRemoteScreenSender = null;
    removeRemoteAudio('__screenshare_audio__');
  }

  async function setMicEnabled(nextOn, { silent = false } = {}) {
    if (micBusy) return micOn;
    const wantOn = Boolean(nextOn);
    if (wantOn === micOn) return micOn;

    if (wantOn && !canSpeakNow()) {
      if (!silent) {
        showToast(
          isStealth?.()
            ? 'У режимі спостереження мікрофон вимкнено'
            : 'У режимі «Урок» мікрофон вмикається після надання слова вчителем'
        );
      }
      return false;
    }

    micBusy = true;
    try {
      if (wantOn) {
        if (!navigator.mediaDevices?.getUserMedia) {
          showToast('Мікрофон не підтримується у цьому браузері');
          return false;
        }
        micStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          },
          video: false
        });
        const [audioTrack] = micStream.getAudioTracks();
        if (audioTrack) {
          audioTrack.addEventListener('ended', () => {
            if (micOn) setMicEnabled(false, { silent: true });
          });
        }
        micOn = true;
        await publishVoiceState({
          micOn: true,
          grantedByTeacher: getRole?.() === 'student' && getMode?.() === 'lesson'
        });

        const myUid = getMyUid?.();
        for (const uid of onlineUids) {
          if (uid !== myUid) {
            createAndSendVoiceOffer(uid);
          }
        }
        if (!silent) showToast('🎤 Мікрофон увімкнено');
      } else {
        micOn = false;
        for (const [uid, rec] of voiceSenders.entries()) {
          closePeerRecord(rec);
          sendSignal(uid, { kind: 'voice', type: 'bye' });
        }
        voiceSenders.clear();
        if (micStream) {
          micStream.getTracks().forEach((t) => {
            try {
              t.stop();
            } catch {
              // ігноруємо
            }
          });
          micStream = null;
        }
        await publishVoiceState({ micOn: false, grantedByTeacher: false });
        if (!silent) showToast('🔇 Мікрофон вимкнено');
      }
    } catch (err) {
      micOn = false;
      if (micStream) {
        micStream.getTracks().forEach((t) => {
          try {
            t.stop();
          } catch {
            // ігноруємо
          }
        });
        micStream = null;
      }
      if (!silent) {
        showToast(
          err?.name === 'NotAllowedError'
            ? 'Доступ до мікрофона заборонено у налаштуваннях браузера'
            : 'Не вдалося запустити мікрофон'
        );
      }
    } finally {
      micBusy = false;
      onStateChange(getSnapshot());
    }
    return micOn;
  }

  async function toggleMic() {
    return setMicEnabled(!micOn);
  }

  async function closeSfuPush() {
    const prevPc = sfuPushPc;
    const prevSessionId = sfuPushSessionId;
    const prevTrackNames = sfuPushTrackNames;
    sfuPushPc = null;
    sfuPushSessionId = null;
    sfuPushTrackNames = [];

    if (prevPc) {
      try {
        prevPc.close();
      } catch {
        // ігноруємо
      }
    }
    if (prevSessionId && prevTrackNames.length && cleanWorkerUrl) {
      try {
        await sfuFetch(`/sfu/sessions/${encodeURIComponent(prevSessionId)}/tracks/close`, {
          method: 'PUT',
          body: {
            tracks: prevTrackNames.map((trackName) => ({ mid: undefined, trackName })),
            force: true
          }
        });
      } catch {
        // ігноруємо
      }
    }
  }

  let sfuPullGen = 0;
  let sfuPullPendingSessionId = null;
  let sfuPullWatchdogTimer = null;

  async function closeSfuPull({ bumpGen = true } = {}) {
    if (bumpGen) {
      sfuPullGen += 1;
      sfuPullPendingSessionId = null;
    }
    if (sfuPullWatchdogTimer) {
      clearTimeout(sfuPullWatchdogTimer);
      sfuPullWatchdogTimer = null;
    }
    if (sfuPullPc) {
      try {
        sfuPullPc.close();
      } catch {
        // ігноруємо
      }
      sfuPullPc = null;
    }
    sfuPullSessionId = null;
    if (!screenReceiver) {
      activeRemoteScreenSender = null;
    }
    removeRemoteAudio('__screenshare_audio__');
  }

  function waitForIceGathering(pc, timeoutMs = 2500) {
    if (!pc || pc.iceGatheringState === 'complete') return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        pc.removeEventListener('icegatheringstatechange', onState);
        resolve();
      };
      const onState = () => {
        if (pc.iceGatheringState === 'complete') finish();
      };
      const timer = setTimeout(finish, timeoutMs);
      pc.addEventListener('icegatheringstatechange', onState);
    });
  }

  async function startSfuScreenShare(stream, title) {
    const health = await checkSfuHealth();
    if (!health?.ok || !health?.sfuConfigured) return false;

    const videoTrack = stream.getVideoTracks()[0];
    if (videoTrack && typeof videoTrack.applyConstraints === 'function') {
      await videoTrack
        .applyConstraints({
          width: { max: 1280 },
          height: { max: 720 },
          frameRate: { max: 20 }
        })
        .catch(() => {});
    }

    const iceCfg = { ...(await getRtcConfig()), bundlePolicy: 'max-bundle' };
    const newSessRes = await sfuFetch('/sfu/sessions/new', { method: 'POST', body: {} });
    if (!newSessRes.ok) {
      throw new Error(`SFU session/new failed: ${newSessRes.status}`);
    }
    const newSessData = await newSessRes.json();
    const sessionId = newSessData?.sessionId;
    if (!sessionId) throw new Error('SFU missing sessionId');

    const pc = new RTCPeerConnection(iceCfg);
    sfuPushPc = pc;
    sfuPushSessionId = sessionId;

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        showToast('🟢 Трансляція SFU підключена');
      } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
        console.warn('SFU push connection state:', pc.connectionState);
      }
    };

    const stamp = Date.now().toString(36);
    const trackDefs = [];
    stream.getTracks().forEach((track, idx) => {
      const transceiver = pc.addTransceiver(track, { direction: 'sendonly', streams: [stream] });
      const trackName = `screen_${track.kind}_${stamp}_${idx}`;
      trackDefs.push({
        location: 'local',
        mid: transceiver.mid,
        trackName
      });
    });

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await waitForIceGathering(pc, 2500);

    // Оновлюємо mid після setLocalDescription
    const transceivers = pc.getTransceivers();
    const tracksPayload = trackDefs.map((td, idx) => ({
      location: 'local',
      mid: transceivers[idx]?.mid ?? td.mid,
      trackName: td.trackName
    }));

    const pushRes = await sfuFetch(`/sfu/sessions/${encodeURIComponent(sessionId)}/tracks/new`, {
      method: 'POST',
      body: {
        sessionDescription: {
          type: pc.localDescription.type,
          sdp: pc.localDescription.sdp
        },
        tracks: tracksPayload
      }
    });
    if (!pushRes.ok) {
      const errText = await pushRes.text().catch(() => '');
      console.warn('SFU push tracks HTTP error:', pushRes.status, errText);
      await closeSfuPush();
      throw new Error(`SFU push tracks failed: ${pushRes.status}`);
    }
    const pushData = await pushRes.json();
    if (Array.isArray(pushData?.tracks) && pushData.tracks.some((t) => t?.errorCode)) {
      console.warn('SFU push track errors:', pushData.tracks);
    }
    if (!pushData?.sessionDescription?.sdp) {
      await closeSfuPush();
      throw new Error('SFU push missing SDP answer');
    }
    await pc.setRemoteDescription(pushData.sessionDescription);

    sfuPushTrackNames = tracksPayload.map((t) => t.trackName);
    await publishScreenShareMeta({
      active: true,
      mode: 'sfu',
      sfuSessionId: sessionId,
      trackNames: sfuPushTrackNames,
      title
    });
    return true;
  }

  async function pullSfuScreenShare(meta) {
    if (!meta?.sfuSessionId || !Array.isArray(meta.trackNames) || !meta.trackNames.length) return;
    if (sfuPullPendingSessionId === meta.sfuSessionId) {
      return;
    }
    if (
      sfuPullSessionId === meta.sfuSessionId &&
      sfuPullPc &&
      sfuPullPc.connectionState !== 'failed' &&
      sfuPullPc.connectionState !== 'closed'
    ) {
      return;
    }
    const myGen = ++sfuPullGen;
    sfuPullPendingSessionId = meta.sfuSessionId;
    await closeSfuPull({ bumpGen: false });
    if (myGen !== sfuPullGen) return;
    if (screenReceiver) {
      closeScreenReceiver();
    }

    const health = await checkSfuHealth();
    if (myGen !== sfuPullGen || !health?.ok || !health?.sfuConfigured) {
      if (sfuPullPendingSessionId === meta.sfuSessionId) sfuPullPendingSessionId = null;
      return;
    }

    let pc = null;
    try {
      const iceCfg = { ...(await getRtcConfig()), bundlePolicy: 'max-bundle' };
      if (myGen !== sfuPullGen) return;
      const newSessRes = await sfuFetch('/sfu/sessions/new', { method: 'POST', body: {} });
      if (myGen !== sfuPullGen) return;
      if (!newSessRes.ok) {
        console.warn('SFU pull session/new failed:', newSessRes.status);
        return;
      }
      const newSessData = await newSessRes.json();
      if (myGen !== sfuPullGen) return;
      const pullSessId = newSessData?.sessionId;
      if (!pullSessId) return;

      pc = new RTCPeerConnection(iceCfg);
      sfuPullPc = pc;
      sfuPullSessionId = meta.sfuSessionId;
      activeRemoteScreenSender = meta.senderUid || 'sfu';

      const videoStream = new MediaStream();
      let receivedCount = 0;
      pc.ontrack = (ev) => {
        if (myGen !== sfuPullGen || sfuPullPc !== pc || !ev.track) return;
        receivedCount += 1;
        if (ev.track.kind === 'video') {
          videoStream.addTrack(ev.track);
          onRemoteScreenStream?.(videoStream, { title: meta.title || 'Екран викладача' });
        } else if (ev.track.kind === 'audio') {
          attachRemoteAudio('__screenshare_audio__', new MediaStream([ev.track]));
        }
      };

      sfuPullWatchdogTimer = setTimeout(() => {
        if (myGen !== sfuPullGen || sfuPullPc !== pc) return;
        if (pc.connectionState !== 'connected' || receivedCount === 0) {
          console.warn('SFU pull timeout:', pc.connectionState, 'tracks:', receivedCount);
          showToast(`⚠️ SFU pull: ${pc.connectionState}, ${receivedCount} трек. — пробую P2P`);
          closeSfuPull();
          if (meta.senderUid) {
            sendSignal(meta.senderUid, { kind: 'screen', type: 'viewer-ready' });
          }
        }
      }, 6000);

      pc.onconnectionstatechange = () => {
        if (myGen !== sfuPullGen || sfuPullPc !== pc) return;
        if (pc.connectionState === 'connected' && receivedCount > 0) {
          if (sfuPullWatchdogTimer) {
            clearTimeout(sfuPullWatchdogTimer);
            sfuPullWatchdogTimer = null;
          }
        } else if (pc.connectionState === 'failed') {
          if (sfuPullWatchdogTimer) {
            clearTimeout(sfuPullWatchdogTimer);
            sfuPullWatchdogTimer = null;
          }
          console.warn('SFU pull connection failed, requesting P2P fallback');
          showToast('⚠️ SFU pull failed — пробую P2P');
          closeSfuPull();
          if (meta.senderUid) {
            sendSignal(meta.senderUid, { kind: 'screen', type: 'viewer-ready' });
          }
        }
      };

      const pullRes = await sfuFetch(`/sfu/sessions/${encodeURIComponent(pullSessId)}/tracks/new`, {
        method: 'POST',
        body: {
          tracks: meta.trackNames.map((trackName) => ({
            location: 'remote',
            sessionId: meta.sfuSessionId,
            trackName
          }))
        }
      });
      if (myGen !== sfuPullGen || sfuPullPc !== pc) {
        try {
          pc.close();
        } catch {
          // ігноруємо
        }
        return;
      }
      if (!pullRes.ok) {
        const errText = await pullRes.text().catch(() => '');
        console.warn('SFU pull tracks HTTP error:', pullRes.status, errText);
        showToast(`⚠️ SFU pull помилка (${pullRes.status}) — пробую P2P`);
        await closeSfuPull();
        if (meta.senderUid) {
          sendSignal(meta.senderUid, { kind: 'screen', type: 'viewer-ready' });
        }
        return;
      }
      const pullData = await pullRes.json();
      if (myGen !== sfuPullGen || sfuPullPc !== pc) return;
      if (Array.isArray(pullData?.tracks) && pullData.tracks.some((t) => t?.errorCode)) {
        console.warn('SFU pull track errors:', pullData.tracks);
        const firstErr = pullData.tracks.find((t) => t?.errorCode);
        showToast(`⚠️ SFU трек: ${firstErr?.errorCode || 'помилка'}`);
      }
      if (!pullData?.sessionDescription?.sdp) {
        await closeSfuPull();
        return;
      }
      await pc.setRemoteDescription(pullData.sessionDescription);
      if (myGen !== sfuPullGen || sfuPullPc !== pc) return;
      const ans = await pc.createAnswer();
      if (myGen !== sfuPullGen || sfuPullPc !== pc) return;
      await pc.setLocalDescription(ans);
      await waitForIceGathering(pc, 2500);
      if (myGen !== sfuPullGen || sfuPullPc !== pc) return;
      if (pullData.requiresImmediateRenegotiation !== false) {
        const renegRes = await sfuFetch(`/sfu/sessions/${encodeURIComponent(pullSessId)}/renegotiate`, {
          method: 'PUT',
          body: {
            sessionDescription: {
              type: pc.localDescription.type,
              sdp: pc.localDescription.sdp
            }
          }
        });
        if (myGen !== sfuPullGen || sfuPullPc !== pc) return;
        if (!renegRes.ok) {
          const errText = await renegRes.text().catch(() => '');
          console.warn('SFU pull renegotiate HTTP error:', renegRes.status, errText);
          showToast(`⚠️ SFU renegotiate (${renegRes.status})`);
        }
      }
    } catch (err) {
      if (myGen !== sfuPullGen) {
        if (pc) {
          try {
            pc.close();
          } catch {
            // ігноруємо
          }
        }
        return;
      }
      console.warn('SFU screen pull error:', err?.message || err);
      showToast(`⚠️ SFU pull: ${err?.message || 'помилка'} — пробую P2P`);
      await closeSfuPull();
      if (meta.senderUid) {
        sendSignal(meta.senderUid, { kind: 'screen', type: 'viewer-ready' });
      }
    } finally {
      if (sfuPullPendingSessionId === meta.sfuSessionId) {
        sfuPullPendingSessionId = null;
      }
    }
  }

  let screenShareGen = 0;

  async function startScreenShare(stream, title = 'Екран викладача') {
    if (!stream || getRole?.() !== 'teacher') return;
    screenShareGen += 1;
    const myGen = screenShareGen;
    localScreenStream = stream;
    localScreenTitle = String(title || 'Екран викладача');
    if (stream.getAudioTracks().length === 0) {
      showToast('ℹ️ Екран запущено БЕЗ звуку (не обрано «Ділитися звуком вкладки»)');
    }
    if (!isConnected?.()) {
      onStateChange(getSnapshot());
      return;
    }

    // Спочатку чисто закриваємо попередню SFU-сесію, перш ніж стартувати нову
    await closeSfuPush();
    if (myGen !== screenShareGen) return;

    // Спочатку пробуємо Cloudflare Realtime SFU (1 потік -> до 30+ учнів без лагів)
    let usedSfu = false;
    if (cleanWorkerUrl) {
      try {
        usedSfu = await startSfuScreenShare(stream, localScreenTitle);
        if (myGen !== screenShareGen) {
          await closeSfuPush();
          return;
        }
        if (usedSfu) {
          showToast(`📺 SFU трансляція (${stream.getTracks().length} трек.)`);
        }
      } catch (err) {
        console.warn('SFU screen share failed, falling back to P2P:', err?.message || err);
        showToast(`⚠️ SFU push: ${err?.message || 'помилка'} — fallback P2P`);
        await closeSfuPush();
        usedSfu = false;
      }
    }

    if (!usedSfu && myGen === screenShareGen) {
      await publishScreenShareMeta({ active: true, mode: 'p2p', title: localScreenTitle });
      const myUid = getMyUid?.();
      for (const uid of onlineUids) {
        if (uid !== myUid) {
          createAndSendScreenOffer(uid);
        }
      }
    }
    onStateChange(getSnapshot());
  }

  async function stopScreenShare() {
    screenShareGen += 1;
    const myGen = screenShareGen;
    const hadLocal = Boolean(localScreenStream);
    localScreenStream = null;
    await closeSfuPush();
    for (const [uid, rec] of screenSenders.entries()) {
      closePeerRecord(rec);
      if (isConnected?.()) {
        sendSignal(uid, { kind: 'screen', type: 'bye' });
      }
    }
    screenSenders.clear();
    if (hadLocal && myGen === screenShareGen && isConnected?.() && getRole?.() === 'teacher') {
      await publishScreenShareMeta({ active: false, mode: 'p2p', title: '' });
    }
    onStateChange(getSnapshot());
  }

  function requestRemoteScreenIfActive() {
    if (!isConnected?.() || getRole?.() === 'teacher') return;
    const myUid = getMyUid?.();
    if (screenShareMeta?.active && screenShareMeta.mode === 'sfu') {
      pullSfuScreenShare(screenShareMeta);
      return;
    }
    if (screenShareMeta?.active && screenShareMeta.senderUid && screenShareMeta.senderUid !== myUid) {
      sendSignal(screenShareMeta.senderUid, { kind: 'screen', type: 'viewer-ready' });
    }
  }

  function handleScreenShareMeta(meta) {
    screenShareMeta = meta || null;
    const myUid = getMyUid?.();
    if (getRole?.() !== 'teacher') {
      if (meta?.active && meta.mode === 'sfu' && meta.sfuSessionId) {
        pullSfuScreenShare(meta);
      } else if (meta?.active && meta.senderUid && meta.senderUid !== myUid) {
        if (activeRemoteScreenSender !== meta.senderUid) {
          sendSignal(meta.senderUid, { kind: 'screen', type: 'viewer-ready' });
        }
      } else if (!meta?.active && (activeRemoteScreenSender || sfuPullPc)) {
        closeSfuPull();
        closeScreenReceiver();
        onRemoteScreenClear?.();
      }
    }
    onStateChange(getSnapshot());
  }

  function handleVoiceStateMap(voiceMap) {
    remoteVoiceMap = voiceMap || {};
    onStateChange(getSnapshot());
  }

  function syncOnlinePeers(presenceMap) {
    const myUid = getMyUid?.();
    const nextSet = new Set(Object.keys(presenceMap || {}).filter((uid) => uid && uid !== myUid));

    for (const uid of onlineUids) {
      if (!nextSet.has(uid)) {
        const vs = voiceSenders.get(uid);
        if (vs) {
          closePeerRecord(vs);
          voiceSenders.delete(uid);
        }
        const vr = voiceReceivers.get(uid);
        if (vr) {
          closePeerRecord(vr);
          voiceReceivers.delete(uid);
        }
        removeRemoteAudio(uid);
        const ss = screenSenders.get(uid);
        if (ss) {
          closePeerRecord(ss);
          screenSenders.delete(uid);
        }
        if (activeRemoteScreenSender === uid) {
          closeScreenReceiver();
          onRemoteScreenClear?.();
        }
      }
    }

    for (const uid of nextSet) {
      if (!onlineUids.has(uid)) {
        if (micOn && micStream) {
          createAndSendVoiceOffer(uid);
        }
        if (localScreenStream && getRole?.() === 'teacher') {
          createAndSendScreenOffer(uid);
        }
      }
    }

    onlineUids.clear();
    for (const uid of nextSet) onlineUids.add(uid);
  }

  function enforcePolicy() {
    if (micOn && !canSpeakNow()) {
      setMicEnabled(false, { silent: true });
      if (getRole?.() === 'student' && getMode?.() === 'lesson') {
        showToast('🔇 Викладач вимкнув ваш мікрофон');
      }
    }
    onStateChange(getSnapshot());
  }

  function dispose() {
    setMicEnabled(false, { silent: true });
    stopScreenShare();
    closeSfuPull();
    closeScreenReceiver();
    for (const rec of voiceReceivers.values()) closePeerRecord(rec);
    voiceReceivers.clear();
    for (const uid of Array.from(remoteAudioEls.keys())) removeRemoteAudio(uid);
    onlineUids.clear();
  }

  function getSnapshot() {
    const activeVoiceUids = new Set();
    const myUid = getMyUid?.();
    if (micOn && myUid) activeVoiceUids.add(myUid);
    for (const [uid, entry] of Object.entries(remoteVoiceMap || {})) {
      if (entry?.micOn) activeVoiceUids.add(uid);
    }
    return {
      supported: isWebRtcSupported(),
      micOn,
      micBusy,
      canSpeak: canSpeakNow(),
      audioBlocked,
      activeVoiceUids,
      isLocalScreenSharing: Boolean(localScreenStream),
      isRemoteScreenSharing: Boolean(activeRemoteScreenSender || screenShareMeta?.active),
      screenShareMeta
    };
  }

  return {
    toggleMic,
    setMicEnabled,
    unlockAudio,
    startScreenShare,
    stopScreenShare,
    requestRemoteScreenIfActive,
    handleIncomingSignal,
    handleScreenShareMeta,
    handleVoiceStateMap,
    syncOnlinePeers,
    enforcePolicy,
    getSnapshot,
    dispose
  };
}
