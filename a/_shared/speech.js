/* IF Say: natural recorded speech for the games, never the browser's computer voice.
   IFSay(text, { g: 'f' | 'm', rate: 1, onEnd: fn(played) }) plays saved recordings; IFSay.stop() ends them.
   - On the website, /voice.js plays the recordings the site keeps (/api/voice). Lines marked ifNoRobot stay silent there
     when no recording can be had.
   - Elsewhere (private previews, offline copies) it plays the files listed in voice/index.json beside the page:
     { "lines": { "narrator|words": ["file.mp3", first byte, end byte] } }. "narrator" is the woman's voice, "man" the man's.
   A line is matched whole first, then sentence by sentence, so "You pass Kitty! That puts you in third place." needs only
   its two sentences. With no recording, onEnd(false) runs and the game shows the words. */
window.IFSay = (function () {
  'use strict';
  var ss = window.speechSynthesis, site = !!(ss && ss.__ifVoice), lines = {}, packs = {}, clips = {}, turn = 0, opened = false, at = 'voice/', el = window.Audio ? new Audio() : null;
  var SILENT = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
  var clean = function (t) { return String(t == null ? '' : t).replace(/___/g, 'blank').replace(/\s*[—✓]\s*/g, '. ').replace(/[^\p{L}\p{N}\s.,!?'’:;\/&()\-–£$%…]/gu, ' ').replace(/\s+/g, ' ').trim().replace(/^[.\s]+/, ''); };
  var key = function (t) { return clean(t).toLowerCase().replace(/’/g, "'").replace(/\.$/, ''); };
  var loaded = site ? Promise.resolve() : fetch(at + 'index.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    var L = (d && d.lines) || {}; Object.keys(L).forEach(function (k) { var i = k.indexOf('|'); lines[(k.slice(0, i) === 'man' ? 'm|' : 'f|') + key(k.slice(i + 1))] = L[k]; });
  }).catch(function () {});
  function one(t, g) { var k = key(t); if (!k) return null; return lines[g + '|' + k] || lines[(g === 'm' ? 'f|' : 'm|') + k] || null; }
  /* the recordings for a text, or null when any part is missing */
  function find(text, g) {
    var t = clean(text), hit, m; g = g === 'm' ? 'm' : 'f'; if ((hit = one(t, g))) return [hit];
    if ((m = /^find: (.+)$/i.exec(t)) && (hit = one(m[1], g))) return [hit];
    if ((m = /^the answer is (.+)$/i.exec(t)) && one('The answer is', g) && (hit = one(m[1], g))) return [one('The answer is', g), hit];
    var parts = (t.match(/[^.!?]+[.!?]*/g) || []).filter(function (x) { return /[\p{L}\p{N}]/u.test(x); }).map(function (x) { return one(x, g); });
    return parts.length > 1 && parts.every(Boolean) ? parts : null;
  }
  function clip(l) {
    var k = l[0] + l[1]; if (clips[k]) return Promise.resolve(clips[k]);
    if (!packs[l[0]]) { packs[l[0]] = fetch(at + l[0]).then(function (r) { if (!r.ok) throw new Error(l[0]); return r.blob(); }); packs[l[0]].catch(function () { delete packs[l[0]]; }); }
    return packs[l[0]].then(function (b) { return clips[k] || (clips[k] = URL.createObjectURL(b.slice(l[1], l[2], 'audio/mpeg'))); });
  }
  /* phones only allow sound that began with a tap: the first tap opens the one player that every line uses */
  function unlock() { if (opened || !el || site) return; opened = true; el.src = SILENT; var p = el.play(); if (p) p.catch(function () { opened = false; }); }
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (e) { document.addEventListener(e, unlock, true); });
  function stop() { turn++; try { if (site) ss.cancel(); else if (el) el.pause(); } catch (e) {} }
  function say(text, o) {
    o = o || {}; stop(); var id = turn, told = false, end = function (ok) { if (told) return; told = true; if (id === turn && o.onEnd) o.onEnd(ok); };
    if (!clean(text)) return end(false);
    if (site) { try { var u = new SpeechSynthesisUtterance(String(text).replace(/___/g, 'blank')); u.lang = 'en-GB'; u.rate = o.rate || .95; if (o.vol != null) u.volume = o.vol; if (o.exact) u.ifRate = o.rate; if (o.g) u.ifVoice = o.g === 'm' ? 'male' : 'female'; u.ifNoRobot = true; u.onend = function () { end(!u.ifMissed); }; u.onerror = function () { end(false); }; ss.speak(u); } catch (e) { end(false); } return; }
    loaded.then(function () {
      if (id !== turn) return; var list = el && find(text, o.g); if (!list) return end(false);
      return Promise.all(list.map(clip)).then(function (urls) {
        var i = 0; (function next() {
          if (id !== turn) return; if (i >= urls.length) return end(true);
          el.onended = next; el.onerror = function () { end(false); }; el.src = urls[i++]; el.volume = o.vol == null ? 1 : o.vol; el.preservesPitch = el.webkitPreservesPitch = true; el.defaultPlaybackRate = el.playbackRate = o.exact ? o.rate : 1;
          var p = el.play(); if (p) p.catch(function () { if (id === turn) end(false); });
        })();
      });
    }).catch(function () { end(false); });
  }
  say.stop = stop; say.clean = clean; say.loaded = loaded;
  /* which voice a line was recorded in, so the character on the screen matches: 'f' or 'm' */
  say.voiceOf = function (text, g) { var k = key(text), other = g === 'm' ? 'f' : 'm'; return site || lines[g + '|' + k] || !lines[other + '|' + k] ? g : other; };
  say.has = function (text, g) { return site || !!find(text, g); };
  return say;
})();
