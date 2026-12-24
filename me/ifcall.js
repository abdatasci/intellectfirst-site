/* IF Call: the lesson video call that also works for students in Russia (director, 11 Dec 2026).
   The usual call (Jitsi as a Service, 8x8.vc) is blocked by Russian internet providers. IF Call connects the browsers
   directly (WebRTC). The connection is set up through the lesson's own Ably channel (<channel>:rtc), which already works
   through ru.intellectfirst.com. When a direct connection is impossible, the sound and picture go through the relay server
   in Kazakhstan (TURN). Everyone in the lesson connects to everyone else (small groups and 1-to-1 lessons).
   It offers the same small interface as JitsiMeetExternalAPI that the room page uses (executeCommand, addListener, …),
   so the room's microphone, camera, people list and "lesson ended" logic work unchanged.
   24 Dec 2026 (v3, for the redesigned lesson room): camera/microphone chosen before joining, who is speaking, raised hands, mic/camera
   status for people who join later, connection quality with a lighter picture on weak internet, "audio only", and joining again by
   itself after the connection was lost. The messages of v2 are unchanged and new ones are ignored by it, so both can be in one call. */
(function () {
  'use strict';
  function IFCall(o) {
    var self = this, ch = o.channel, me = o.me, box = o.parentNode, peers = {}, L = {}, stream = null, aOn = false, vOn = false, closed = false, scr = null, handUp = false, light = 0, audioOnly = false, speaking = '', timers = [];
    var ICE = { iceServers: o.iceServers || [{ urls: 'stun:stun.l.google.com:19302' }] };
    function emit(ev, d) { (L[ev] || []).forEach(function (f) { try { f(d); } catch (e) {} }); }
    function send(m) { m.from = me.id; m.name = me.name; return ch.publish('rtc', m).catch(function () {}); }
    box.innerHTML = '<div class="ifc-grid"></div><button type="button" class="ifc-tap" hidden>🔊 Tap to hear the lesson</button>';
    var grid = box.querySelector('.ifc-grid'), tap = box.querySelector('.ifc-tap');
    tap.onclick = function () { tap.hidden = true; Object.keys(peers).forEach(function (k) { var v = peers[k].v; if (v) v.play().catch(function () {}); }); };
    function tile(id, name, mine) {
      var d = document.createElement('div'); d.className = 'ifc-tile' + (mine ? ' me' : ''); d.dataset.id = id;
      d.innerHTML = '<video playsinline autoplay' + (mine ? ' muted' : '') + '></video><span class="ifc-av" hidden></span><span class="ifc-name"></span><span class="ifc-st"></span>';
      d.querySelector('.ifc-av').textContent = String(name || 'Guest').replace(/\(.*?\)/g, '').trim().split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
      d.querySelector('.ifc-name').textContent = mine ? (name || 'You') + ' (you)' : name || 'Guest';
      grid.appendChild(d); layout(); return d;
    }
    function layout() { var n = grid.children.length; grid.className = 'ifc-grid n' + Math.min(n, 4); }
    var mineTile = tile(me.id, me.name, true); if (o.teacher) mineTile.dataset.role = 'teacher';
    function people() { emit('peopleChanged', {}); }

    function peer(id, name) {
      if (peers[id]) { if (name) peers[id].name = name; return peers[id]; }
      var pc = new RTCPeerConnection(ICE), t = tile(id, name), p = { pc: pc, name: name, t: t, v: t.querySelector('video'), q: [], polite: me.id > id };
      peers[id] = p;
      if (stream) stream.getTracks().forEach(function (tr) { pc.addTrack(tr.kind === 'video' && scr ? scr : tr, stream); });
      else { pc.addTransceiver('audio', { direction: 'recvonly' }); if (scr) pc.addTrack(scr, new MediaStream([scr])); else pc.addTransceiver('video', { direction: 'recvonly' }); }
      if (stream && scr && !stream.getVideoTracks().length) pc.addTrack(scr, stream);
      // someone without a camera (or microphone) still asks for the others' picture (and sound): before v3 they saw no video when their side made the call
      if (stream) ['audio', 'video'].forEach(function (k) { if (!stream.getTracks().some(function (x) { return x.kind === k; }) && !(k === 'video' && scr)) pc.addTransceiver(k, { direction: 'recvonly' }); });
      pc.ontrack = function (e) { if (p.v.srcObject !== e.streams[0]) { p.v.srcObject = e.streams[0]; var pr = p.v.play(); if (pr && pr.catch) pr.catch(function () { tap.hidden = false; }); } };
      pc.onicecandidate = function (e) { if (e.candidate) send({ t: 'ice', to: id, c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate }); };
      pc.onconnectionstatechange = function () {
        var s = pc.connectionState; t.classList.toggle('weak', s === 'connecting' || s === 'disconnected');
        t.classList.toggle('lost', s === 'failed' || s === 'disconnected'); p.state = s; emit('peerState', { id: id, state: s });
        if (s === 'connected') { state(); if (audioOnly) send({ t: 'want', to: id, video: false }); shape(p); }
        if (s === 'failed') { if (!p.polite) offer(id, true); clearTimeout(p.gone); p.gone = setTimeout(function () { if (pc.connectionState === 'failed') { drop(id); again(id, p.polite ? 9000 : 1500, 0); } }, 20000); }
        if (s === 'connected') clearTimeout(p.gone);
      };
      emit('participantJoined', { id: id, displayName: name });
      return p;
    }
    /* the connection was lost for good: ask that one person to connect again (every 10 s for two minutes) */
    function again(id, ms, n) { setTimeout(function () { if (closed || peers[id] || n > 11) return; send({ t: 'hello', to: id }); again(id, 10000, n + 1); }, ms); }
    function drop(id) { var p = peers[id]; if (!p) return; try { p.pc.close(); } catch (e) {} p.t.remove(); delete peers[id]; if (speaking === id) { speaking = ''; emit('dominantSpeakerChanged', { id: '' }); } layout(); emit('participantLeft', { id: id }); }
    async function offer(id, restart) {
      var p = peers[id]; if (!p) return;
      p.making = true; try { var d = await p.pc.createOffer(restart ? { iceRestart: true } : {}); await p.pc.setLocalDescription(d); send({ t: 'sdp', to: id, d: { type: d.type, sdp: d.sdp } }); } catch (e) {} p.making = false;
    }
    async function onMsg(msg) {
      var m = msg.data || {}; if (!m.from || m.from === me.id || closed) return;
      if (m.to && m.to !== me.id) return;
      var isTeacher = /^teach-/.test(msg.clientId || '');   // set by the server's token, not by the page
      if (m.t === 'hello') { var p0 = peers[m.from]; if (p0) drop(m.from); mark(peer(m.from, m.name), isTeacher); send({ t: 'here', to: m.from }); state(); if (me.id < m.from) offer(m.from); return; }
      if (m.t === 'here') { if (!peers[m.from]) { mark(peer(m.from, m.name), isTeacher); state(); if (me.id < m.from) offer(m.from); } return; }
      if (m.t === 'bye') { drop(m.from); return; }
      if (m.t === 'muteall') { if (aOn) self.executeCommand('toggleAudio'); return; }
      if (m.t === 'state') { var ps = peers[m.from]; if (ps) { ps.t.querySelector('.ifc-st').textContent = (m.mic ? '' : '🔇') + (m.cam || m.scr ? '' : ' 📷✕'); ps.t.classList.toggle('scr', !!m.scr); ps.t.classList.toggle('camoff', !m.cam && !m.scr); ps.t.classList.toggle('micoff', !m.mic); ps.t.classList.toggle('hand', !!m.hand); var h0 = ps.hand; ps.mic = !!m.mic; ps.cam = !!m.cam; ps.scr = !!m.scr; ps.hand = !!m.hand; mark(ps, isTeacher); if (ps.hand && !h0) emit('raiseHandUpdated', { id: m.from, name: ps.name, on: true }); } return; }
      if (m.t === 'want') { var pw = peers[m.from]; if (pw) { pw.noVideo = m.video === false; shape(pw); } return; }
      if (m.t === 'handdown') { if (isTeacher && handUp) { handUp = false; state(); emit('handLowered', {}); } return; }
      var p = mark(peer(m.from, m.name), isTeacher), pc = p.pc;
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
    function mark(p, t) { if (t && p.t.dataset.role !== 'teacher') p.t.dataset.role = 'teacher'; people(); return p; }
    function state() { send({ t: 'state', mic: aOn, cam: vOn, scr: !!scr, hand: handUp }); mineTile.classList.toggle('micoff', !aOn); mineTile.classList.toggle('hand', handUp); people(); mineTile.classList.toggle('camoff', !vOn && !scr); mineTile.classList.toggle('scr', !!scr); }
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

    /* weak internet: the voice comes first. light 1 = a smaller, cheaper camera picture; "audio only" = this person asks the others not to
       send their picture. A shared screen keeps its size. */
    function shape(p) {
      p.pc.getSenders().forEach(function (x) {
        if (!x.track || x.track.kind !== 'video' || !x.getParameters) return;
        try {
          var q = x.getParameters(); if (!q.encodings || !q.encodings.length) return; var e = q.encodings[0], low = (light || audioOnly) && !scr;
          e.active = !p.noVideo; if (low) { e.maxBitrate = 150000; e.scaleResolutionDownBy = 2; } else { delete e.maxBitrate; e.scaleResolutionDownBy = 1; }
          x.setParameters(q).catch(function () {});
        } catch (er) {}
      });
    }
    function shapeAll() { Object.keys(peers).forEach(function (k) { shape(peers[k]); }); }
    var weakN = 0, goodN = 0;
    async function measure() {
      var ks = Object.keys(peers), bad = 0, seen = 0, relay = false;
      await Promise.all(ks.map(async function (k) {
        var p = peers[k]; if (!p || p.pc.connectionState !== 'connected') return;
        try {
          var st = await p.pc.getStats(), by = {}, loss = 0, rtt = 0, out = 0, rec = 0, lost = 0;
          st.forEach(function (r) { by[r.id] = r; });
          st.forEach(function (r) {
            if (r.type === 'remote-inbound-rtp') { loss = Math.max(loss, r.fractionLost || 0); rtt = Math.max(rtt, r.roundTripTime || 0); }
            if (r.type === 'candidate-pair' && r.nominated && r.state === 'succeeded') { rtt = Math.max(rtt, r.currentRoundTripTime || 0); out = r.availableOutgoingBitrate || 0; if ((by[r.localCandidateId] || {}).candidateType === 'relay') relay = true; }
            if (r.type === 'inbound-rtp') { rec += r.packetsReceived || 0; lost += r.packetsLost || 0; }
          });
          var dr = rec - (p.rec || 0), dl = lost - (p.lost || 0); p.rec = rec; p.lost = lost; if (dr + dl > 20) loss = Math.max(loss, dl / (dr + dl));
          p.weak = loss > .08 || rtt > .6 || (out > 0 && out < 150000 && vOn && !light && !p.noVideo); seen++; if (p.weak) bad++;
        } catch (e) {}
      }));
      if (!seen) return;
      if (bad * 2 >= seen && bad) { weakN++; goodN = 0; } else { goodN++; if (goodN > 2) weakN = 0; }
      if (weakN === 3 && !light) { light = 1; shapeAll(); }
      if (goodN === 10 && light) { light = 0; shapeAll(); }
      emit('connectionQuality', { weak: weakN >= 3, veryWeak: weakN >= 6, relay: relay, light: !!light });
    }
    /* who is speaking: the sound level of each person, measured in this browser */
    var meter = null;
    function listen() {
      var best = '', top = .012;
      Object.keys(peers).forEach(function (k) {
        var p = peers[k], v = 0, r = p.pc.getReceivers().filter(function (x) { return x.track && x.track.kind === 'audio'; })[0];
        try { var s = r && r.getSynchronizationSources && r.getSynchronizationSources()[0]; v = (s && s.audioLevel) || 0; } catch (e) {}
        p.lvl = Math.max(v, (p.lvl || 0) * .7); p.t.classList.toggle('talk', p.lvl > .012); if (p.lvl > top) { top = p.lvl; best = k; }
      });
      var mv = 0; if (meter && aOn) { meter.an.getByteTimeDomainData(meter.b); for (var i = 0; i < meter.b.length; i += 4) mv = Math.max(mv, Math.abs(meter.b[i] - 128) / 128); }
      mineTile.classList.toggle('talk', mv > .05);
      if (best && best !== speaking) { if (listen.c === best) { if (++listen.n >= 4) { speaking = best; emit('dominantSpeakerChanged', { id: best }); } } else { listen.c = best; listen.n = 0; } } else listen.n = 0;
    }
    /* leave everyone and call them again (a changed network, or the "Reconnect" button) */
    function rejoin() { if (closed) return; Object.keys(peers).forEach(drop); send({ t: 'hello' }); emit('rejoining', {}); }
    function online() { setTimeout(function () { if (!closed && Object.keys(peers).some(function (k) { return peers[k].pc.connectionState !== 'connected'; })) rejoin(); }, 4000); }
    window.addEventListener('online', online);
    this.getPeople = function () {
      return [{ id: me.id, name: me.name || 'You', me: true, teacher: !!o.teacher, mic: aOn, cam: vOn, scr: !!scr, hand: handUp }].concat(Object.keys(peers).map(function (k) { var p = peers[k]; return { id: k, name: p.name || 'Guest', teacher: p.t.dataset.role === 'teacher', mic: p.mic !== false, cam: p.cam !== false, scr: !!p.scr, hand: !!p.hand, weak: !!p.weak, state: p.pc.connectionState }; }));
    };
    this.tiles = function () { return [].slice.call(grid.children); };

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
      else if (cmd === 'raiseHand') { handUp = arguments.length > 1 ? !!arguments[1] : !handUp; state(); }
      else if (cmd === 'lowerHand') send({ t: 'handdown', to: arguments[1] });
      else if (cmd === 'audioOnly') { audioOnly = !!arguments[1]; send({ t: 'want', video: !audioOnly }); box.classList.toggle('audioonly', audioOnly); shapeAll(); emit('audioOnlyChanged', { on: audioOnly }); }
      else if (cmd === 'reconnect') rejoin();
      else if (cmd === 'hangup') { leave(); emit('videoConferenceLeft', {}); }
    };
    function leave() {
      if (closed) return; closed = true; timers.forEach(clearInterval); try { if (meter) meter.ac.close(); } catch (e) {} window.removeEventListener('online', online); try { send({ t: 'bye' }); } catch (e) {}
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
      if (o.audioId) A.deviceId = { ideal: o.audioId }; if (o.videoId) V.deviceId = { ideal: o.videoId };
      if (o.stream && o.stream.getTracks().length) stream = o.stream;   // already allowed on the "check your camera" step
      else if (o.stream === false) emit('micError', { message: 'not allowed' });   // the person chose to join without them
      else if (md && md.getUserMedia) {
        try { stream = await md.getUserMedia({ audio: A, video: V }); }
        catch (e) {
          emit('cameraError', { message: e && e.name === 'NotAllowedError' ? 'not allowed' : 'not found' });
          try { stream = await md.getUserMedia({ audio: A }); } catch (e2) { emit('micError', { message: e2 && e2.name === 'NotAllowedError' ? 'not allowed' : 'not found' }); }
        }
      } else emit('errorOccurred', { error: { name: 'browser', message: 'this browser cannot make video calls' } });
      if (stream) { mineTile.querySelector('video').srcObject = stream; aOn = !!stream.getAudioTracks().length; vOn = !!stream.getVideoTracks().length; }
      if (stream && o.mic === false && aOn) { aOn = false; stream.getAudioTracks()[0].enabled = false; }
      if (stream && o.cam === false && vOn) { vOn = false; stream.getVideoTracks()[0].enabled = false; }
      if (closed) { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); return; }   // left while the browser was still asking
      try { if (stream && stream.getAudioTracks().length) { var ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(new MediaStream([stream.getAudioTracks()[0]])).connect(an); meter = { ac: ac, an: an, b: new Uint8Array(512) }; } } catch (e) {}
      mineTile.classList.toggle('micoff', !aOn);
      mineTile.classList.toggle('camoff', !vOn);
      await ch.subscribe('rtc', onMsg);
      send({ t: 'hello' }); timers.push(setInterval(listen, 150), setInterval(measure, 3000));
      emit('videoConferenceJoined', { id: me.id });
      emit('audioMuteStatusChanged', { muted: !aOn }); emit('videoMuteStatusChanged', { muted: !vOn });
    })();
  }
  window.IFCall = IFCall;
})();
