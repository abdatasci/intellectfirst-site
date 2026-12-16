/* IF Call: the lesson video call that also works for students in Russia (director, 11 Dec 2026).
   The usual call (Jitsi as a Service, 8x8.vc) is blocked by Russian internet providers. IF Call connects the browsers
   directly (WebRTC). The connection is set up through the lesson's own Ably channel (<channel>:rtc), which already works
   through ru.intellectfirst.com. When a direct connection is impossible, the sound and picture go through the relay server
   in Kazakhstan (TURN). Everyone in the lesson connects to everyone else (small groups and 1-to-1 lessons).
   It offers the same small interface as JitsiMeetExternalAPI that the room page uses (executeCommand, addListener, …),
   so the room's microphone, camera, people list and "lesson ended" logic work unchanged. */
(function () {
  'use strict';
  function IFCall(o) {
    var self = this, ch = o.channel, me = o.me, box = o.parentNode, peers = {}, L = {}, stream = null, aOn = false, vOn = false, closed = false, scr = null;
    var ICE = { iceServers: o.iceServers || [{ urls: 'stun:stun.l.google.com:19302' }] };
    function emit(ev, d) { (L[ev] || []).forEach(function (f) { try { f(d); } catch (e) {} }); }
    function send(m) { m.from = me.id; m.name = me.name; return ch.publish('rtc', m).catch(function () {}); }
    box.innerHTML = '<div class="ifc-grid"></div><button type="button" class="ifc-tap" hidden>🔊 Tap to hear the lesson</button>';
    var grid = box.querySelector('.ifc-grid'), tap = box.querySelector('.ifc-tap');
    tap.onclick = function () { tap.hidden = true; Object.keys(peers).forEach(function (k) { var v = peers[k].v; if (v) v.play().catch(function () {}); }); };
    function tile(id, name, mine) {
      var d = document.createElement('div'); d.className = 'ifc-tile' + (mine ? ' me' : ''); d.dataset.id = id;
      d.innerHTML = '<video playsinline autoplay' + (mine ? ' muted' : '') + '></video><span class="ifc-name"></span><span class="ifc-st"></span>';
      d.querySelector('.ifc-name').textContent = mine ? (name || 'You') + ' (you)' : name || 'Guest';
      grid.appendChild(d); layout(); return d;
    }
    function layout() { var n = grid.children.length; grid.className = 'ifc-grid n' + Math.min(n, 4); }
    var mineTile = tile(me.id, me.name, true);

    function peer(id, name) {
      if (peers[id]) { if (name) peers[id].name = name; return peers[id]; }
      var pc = new RTCPeerConnection(ICE), t = tile(id, name), p = { pc: pc, name: name, t: t, v: t.querySelector('video'), q: [], polite: me.id > id };
      peers[id] = p;
      if (stream) stream.getTracks().forEach(function (tr) { pc.addTrack(tr.kind === 'video' && scr ? scr : tr, stream); });
      else { pc.addTransceiver('audio', { direction: 'recvonly' }); if (scr) pc.addTrack(scr, new MediaStream([scr])); else pc.addTransceiver('video', { direction: 'recvonly' }); }
      if (stream && scr && !stream.getVideoTracks().length) pc.addTrack(scr, stream);
      pc.ontrack = function (e) { if (p.v.srcObject !== e.streams[0]) { p.v.srcObject = e.streams[0]; var pr = p.v.play(); if (pr && pr.catch) pr.catch(function () { tap.hidden = false; }); } };
      pc.onicecandidate = function (e) { if (e.candidate) send({ t: 'ice', to: id, c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); };
      pc.onconnectionstatechange = function () {
        var s = pc.connectionState; t.classList.toggle('weak', s === 'connecting' || s === 'disconnected');
        if (s === 'failed') { if (!p.polite) offer(id, true); clearTimeout(p.gone); p.gone = setTimeout(function () { if (pc.connectionState === 'failed') drop(id); }, 20000); }
        if (s === 'connected') clearTimeout(p.gone);
      };
      emit('participantJoined', { id: id, displayName: name });
      return p;
    }
    function drop(id) { var p = peers[id]; if (!p) return; try { p.pc.close(); } catch (e) {} p.t.remove(); delete peers[id]; layout(); emit('participantLeft', { id: id }); }
    async function offer(id, restart) {
      var p = peers[id]; if (!p) return;
      p.making = true; try { var d = await p.pc.createOffer(restart ? { iceRestart: true } : {}); await p.pc.setLocalDescription(d); send({ t: 'sdp', to: id, d: { type: d.type, sdp: d.sdp } }); } catch (e) {} p.making = false;
    }
    async function onMsg(msg) {
      var m = msg.data || {}; if (!m.from || m.from === me.id || closed) return;
      if (m.to && m.to !== me.id) return;
      if (m.t === 'hello') { var p0 = peers[m.from]; if (p0) drop(m.from); peer(m.from, m.name); send({ t: 'here', to: m.from }); if (me.id < m.from) offer(m.from); return; }
      if (m.t === 'here') { if (!peers[m.from]) { peer(m.from, m.name); if (me.id < m.from) offer(m.from); } return; }
      if (m.t === 'bye') { drop(m.from); return; }
      if (m.t === 'muteall') { if (aOn) self.executeCommand('toggleAudio'); return; }
      if (m.t === 'state') { var ps = peers[m.from]; if (ps) { ps.t.querySelector('.ifc-st').textContent = (m.mic ? '' : '🔇') + (m.cam || m.scr ? '' : ' 📷✕'); ps.t.classList.toggle('scr', !!m.scr); ps.t.classList.toggle('camoff', !m.cam && !m.scr); } return; }
      var p = peer(m.from, m.name), pc = p.pc;
      if (m.t === 'sdp') {
        var d = m.d, glare = d.type === 'offer' && (p.making || pc.signalingState !== 'stable');
        if (glare && !p.polite) return;   // the other side gives way
        try {
          await pc.setRemoteDescription(d);
          while (p.q.length) { try { await pc.addIceCandidate(p.q.shift()); } catch (e) {} }
          if (d.type === 'offer') { var a = await pc.createAnswer(); await pc.setLocalDescription(a); send({ t: 'sdp', to: m.from, d: { type: a.type, sdp: a.sdp } }); }
        } catch (e) {}
      } else if (m.t === 'ice') {
        if (!pc.remoteDescription) p.q.push(m.c); else try { await pc.addIceCandidate(m.c); } catch (e) {}
      }
    }
    function state() { send({ t: 'state', mic: aOn, cam: vOn, scr: !!scr }); mineTile.classList.toggle('camoff', !vOn && !scr); mineTile.classList.toggle('scr', !!scr); }
    /* screen sharing (director, 16 Dec 2026): the screen takes the camera's place in the call; stopping it (or the browser's
       own "Stop sharing" bar) brings the camera back. A person with no camera gets a new video track and the call is re-agreed. */
    function sendVideo(track) {
      Object.keys(peers).forEach(function (k) {
        var p = peers[k], snd = p.pc.getSenders().find(function (x) { return x.track && x.track.kind === 'video'; })
          || (p.pc.getTransceivers().find(function (x) { return x.receiver.track && x.receiver.track.kind === 'video' && !x.sender.track && x.direction !== 'recvonly'; }) || {}).sender;
        if (snd) snd.replaceTrack(track).catch(function () {});
        else if (track) { p.pc.addTrack(track, stream || new MediaStream([track])); offer(k); }
      });
    }
    async function share(on) {
      var md = navigator.mediaDevices, cam = stream && stream.getVideoTracks()[0];
      if (on && !scr) {
        if (!md || !md.getDisplayMedia) { emit('errorOccurred', { error: { name: 'screen', message: 'this browser cannot share the screen' } }); return; }
        var ds; try { ds = await md.getDisplayMedia({ video: { frameRate: { max: 15 } }, audio: false }); } catch (e) { return; }   // cancelled
        scr = ds.getVideoTracks()[0]; if (!scr) return;
        scr.onended = function () { share(false); };
        sendVideo(scr); mineTile.querySelector('video').srcObject = new MediaStream([scr]);
      } else if (!on && scr) {
        var t = scr; scr = null; try { t.stop(); } catch (e) {}
        sendVideo(cam || null); mineTile.querySelector('video').srcObject = stream;
      } else return;
      state(); emit('screenSharingStatusChanged', { on: !!scr });
    }

    // the interface the room page uses (a part of JitsiMeetExternalAPI)
    this.addListener = function (ev, f) { (L[ev] = L[ev] || []).push(f); };
    this.getNumberOfParticipants = function () { return Object.keys(peers).length + 1; };
    this.getRoomsInfo = function () { return Promise.reject(new Error('n/a')); };
    this.getParticipantsInfo = function () { return Object.keys(peers).map(function (k) { return { participantId: k, displayName: peers[k].name }; }); };
    this.isAudioMuted = function () { return Promise.resolve(!aOn); };
    this.isVideoMuted = function () { return Promise.resolve(!vOn); };
    this.executeCommand = function (cmd) {
      if (cmd === 'toggleAudio') { var a = stream && stream.getAudioTracks()[0]; if (!a) { emit('micError', { message: 'no microphone' }); return; } aOn = !aOn; a.enabled = aOn; emit('audioMuteStatusChanged', { muted: !aOn }); state(); }
      else if (cmd === 'toggleVideo') { var v = stream && stream.getVideoTracks()[0]; if (!v) { emit('cameraError', { message: 'no camera' }); return; } vOn = !vOn; v.enabled = vOn; emit('videoMuteStatusChanged', { muted: !vOn }); state(); }
      else if (cmd === 'muteEveryone') send({ t: 'muteall' });
      else if (cmd === 'toggleShareScreen') share(!scr);
      else if (cmd === 'hangup') { leave(); emit('videoConferenceLeft', {}); }
    };
    function leave() {
      if (closed) return; closed = true; try { send({ t: 'bye' }); } catch (e) {}
      Object.keys(peers).forEach(function (k) { try { peers[k].pc.close(); } catch (e) {} }); peers = {};
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      if (scr) { try { scr.stop(); } catch (e) {} scr = null; }
      try { ch.unsubscribe('rtc', onMsg); } catch (e) {}
      window.removeEventListener('pagehide', leave);
    }
    this.dispose = function () { leave(); box.innerHTML = ''; };
    window.addEventListener('pagehide', leave);

    (async function () {
      var md = navigator.mediaDevices;
      var A = { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, V = { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { max: 20 } };
      if (md && md.getUserMedia) {
        try { stream = await md.getUserMedia({ audio: A, video: V }); }
        catch (e) {
          emit('cameraError', { message: e && e.name === 'NotAllowedError' ? 'not allowed' : 'not found' });
          try { stream = await md.getUserMedia({ audio: A }); } catch (e2) { emit('micError', { message: e2 && e2.name === 'NotAllowedError' ? 'not allowed' : 'not found' }); }
        }
      } else emit('errorOccurred', { error: { name: 'browser', message: 'this browser cannot make video calls' } });
      if (stream) { mineTile.querySelector('video').srcObject = stream; aOn = !!stream.getAudioTracks().length; vOn = !!stream.getVideoTracks().length; }
      mineTile.classList.toggle('camoff', !vOn);
      await ch.subscribe('rtc', onMsg);
      send({ t: 'hello' });
      emit('videoConferenceJoined', { id: me.id });
      emit('audioMuteStatusChanged', { muted: !aOn }); emit('videoMuteStatusChanged', { muted: !vOn });
    })();
  }
  window.IFCall = IFCall;
})();
