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
  sendSignal = async () => false,
  publishVoiceState = async () => false,
  publishScreenShareMeta = async () => false,
  onRemoteScreenStream = () => {},
  onRemoteScreenClear = () => {},
  onStateChange = () => {},
  showToast = () => {}
} = {}) {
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
      'position:fixed;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none;left:-9999px;top:0;';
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

    const pc = new RTCPeerConnection(RTC_CONFIG);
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
      await sendSignal(toUid, {
        kind: 'voice',
        type: 'offer',
        sdp: pc.localDescription.toJSON()
      });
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

    const pc = new RTCPeerConnection(RTC_CONFIG);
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

        const pc = new RTCPeerConnection(RTC_CONFIG);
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
        const pc = new RTCPeerConnection(RTC_CONFIG);
        const rec = { pc, pendingIce: [], remoteDescSet: false };
        screenReceiver = rec;

        pc.ontrack = (ev) => {
          const remoteStream = ev.streams?.[0] || new MediaStream([ev.track]);
          onRemoteScreenStream?.(remoteStream, { title: msg.title || 'Екран викладача' });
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

  async function startScreenShare(stream, title = 'Екран викладача') {
    if (!stream || getRole?.() !== 'teacher') return;
    localScreenStream = stream;
    localScreenTitle = String(title || 'Екран викладача');
    if (!isConnected?.()) {
      onStateChange(getSnapshot());
      return;
    }
    await publishScreenShareMeta({ active: true, title: localScreenTitle });
    const myUid = getMyUid?.();
    for (const uid of onlineUids) {
      if (uid !== myUid) {
        createAndSendScreenOffer(uid);
      }
    }
    onStateChange(getSnapshot());
  }

  async function stopScreenShare() {
    const hadLocal = Boolean(localScreenStream);
    localScreenStream = null;
    for (const [uid, rec] of screenSenders.entries()) {
      closePeerRecord(rec);
      if (isConnected?.()) {
        sendSignal(uid, { kind: 'screen', type: 'bye' });
      }
    }
    screenSenders.clear();
    if (hadLocal && isConnected?.() && getRole?.() === 'teacher') {
      await publishScreenShareMeta({ active: false, title: '' });
    }
    onStateChange(getSnapshot());
  }

  function requestRemoteScreenIfActive() {
    if (!isConnected?.() || getRole?.() === 'teacher') return;
    const myUid = getMyUid?.();
    if (screenShareMeta?.active && screenShareMeta.senderUid && screenShareMeta.senderUid !== myUid) {
      sendSignal(screenShareMeta.senderUid, { kind: 'screen', type: 'viewer-ready' });
    }
  }

  function handleScreenShareMeta(meta) {
    screenShareMeta = meta || null;
    const myUid = getMyUid?.();
    if (getRole?.() !== 'teacher') {
      if (meta?.active && meta.senderUid && meta.senderUid !== myUid) {
        if (activeRemoteScreenSender !== meta.senderUid) {
          sendSignal(meta.senderUid, { kind: 'screen', type: 'viewer-ready' });
        }
      } else if (!meta?.active && activeRemoteScreenSender) {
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
