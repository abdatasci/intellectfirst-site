/* The student's points and streak, for every IF app. The contract: netlify/lib/rewards/CONTRACT.md.
   var c = IFRewards(); c.me().then(function (r) { if (r.state === 'ok') show(r.data.points.balance, r.data.streak.days); });
   Who the student is comes from the sign-in on the server. There is no way to name a person here, on purpose. */
(function (g) {
  g.IFRewards = function (send) {
    send = send || function (url, o) { return g.fetch(url, o); };
    async function call(path, body) {
      var o = { method: body ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store' }; if (body) { o.headers = { 'Content-Type': 'application/json' }; o.body = JSON.stringify(body); }
      var r, j; try { r = await send('/api/rewards/' + path, o); } catch (e) { return { state: 'error', error: 'network' }; }
      try { j = await r.json(); } catch (e) { j = {}; }
      if (r.ok) return path === 'me' && !(j && j.contract === 1 && j.points && j.streak) ? { state: 'off' } : { state: 'ok', data: j };   // another version of the contract: show nothing rather than something wrong
      return { state: { 401: 'signed-out', 403: 'none', 404: 'off' }[r.status] || 'error', error: j.error || 'error' };
    }
    return {
      me: async function () { for (var i = 0, s; i < 20; i++) { s = await call('sync', {}); if (s.state !== 'ok') return s; if (!s.data.more) break; } return call('me'); },
      history: function () { return call('history'); },
      startPractice: function (set) { return call('practice/start', { set: set }); },
      finishPractice: function (ticket, answers) { return call('practice/finish', { ticket: ticket, answers: answers }); },
      startTask: function (task) { return call('task/start', { task: task }); },
      finishTask: function (ticket, answers) { return call('task/finish', { ticket: ticket, answers: answers }); }
    };
  };
})(window);
