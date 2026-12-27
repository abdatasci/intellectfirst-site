// Which activities may earn points. The rule: the server itself must know that the work was done and by whom.
// 'ready'    works in the test version, on made-up records of the same shape as the real ones
// 'ready' means that the proof is good enough. Whether it pays, and how much, is in rules.mjs: today only 'lesson-check', 'review' and 'game-round'.
// 'blocked'  pays nothing. Today the browser reports the result, so anyone could send a better one
// A source that is not in this list does not exist for the wallet. There is no route that takes an event, a score or an amount from a page.
import { RULES } from './rules.mjs';
export const SOURCES = {
  'lesson-check':     { app: 'any', state: 'ready', event: 'check:<lesson>', proof: 'the check at the end of a lesson: set, mixed and marked by the server, single-use ticket (tasks.mjs)', needs: 'questions that were never published, for each real lesson' },
  review:             { app: 'any', state: 'ready', event: 'review:<lesson>:<step>', proof: 'the same check again, when it is due' },
  'game-round':       { app: 'games', state: 'ready', event: 'game:<round>', proof: 'the questions of a game round, marked by the server; winning, speed and coins in the game do not count', needs: 'each game to take its questions from the server' },

  lesson:             { app: 'school', state: 'ready', event: 'lesson:<group>:<day>', proof: 'the teacher marks the register' },
  homework:           { app: 'school', state: 'ready', event: 'homework:<id>', proof: 'the teacher checks it; an automatic "done" after an upload waits' },
  test:               { app: 'tests', state: 'ready', event: 'test:<code>', proof: 'testcentre.mjs marks the kept answers again: tests made by staff, signed-in students, first attempt', needs: 'to hold back the right answers, and an account for every try (CONTRACT.md, Test Centre)' },
  'ielts-writing':    { app: 'ielts', state: 'ready', event: 'ielts:writing:<task>', proof: 'marked on the server and confirmed by a teacher', needs: 'a "confirmed by" mark in the IELTS teacher view: a pasted model answer gets a good band too' },
  practice:           { app: 'any', state: 'ready', event: 'practice:<set>:<day>', proof: 'the server sets the questions, marks them and gives a single-use ticket' },

  'ielts-reading':    { app: 'ielts', state: 'blocked', why: 'the page marks the answers and sends the score', needs: 'marking on the server against a key the page never gets' },
  'ielts-listening':  { app: 'ielts', state: 'blocked', why: 'the page marks the answers and sends the score', needs: 'marking on the server against a key the page never gets' },
  'ielts-speaking':   { app: 'ielts', state: 'blocked', why: 'the page sends the text of what was said', needs: 'the recording transcribed on the server, or a teacher\'s confirmation' },
  'ielts-vocabulary': { app: 'ielts', state: 'blocked', why: 'progress is kept in the browser', needs: 'rounds set and marked by the server' },
  'app-lesson':       { app: 'english, kids', state: 'blocked', why: 'the page reports finished lessons, XP and streak', needs: 'lesson checks set and marked by the server' },
  'video-course':     { app: 'courses', state: 'blocked', why: 'the page reports watched videos and quiz scores', needs: 'quizzes marked on the server' },
  'study-time':       { app: 'any', state: 'blocked', why: 'the page reports its own minutes; an open page is not learning', needs: 'nothing planned: time will not pay' },
  arcade:             { app: 'games', state: 'blocked', why: 'coins and scores live in one browser and can be typed in', needs: 'rounds set and marked by the server' },
  'live-class':       { app: 'games', state: 'blocked', why: 'the teacher\'s page works out and sends the final scores', needs: 'answers checked on the server, players tied to accounts' },
  arena:              { app: 'games', state: 'blocked', why: 'each player reports their own win', needs: 'moves checked on the server' },
  kart:               { app: 'games', state: 'blocked', why: 'the page sends its own race time', needs: 'questions marked on the server' },
  challenge:          { app: 'games', state: 'blocked', why: 'a pilot that is not live yet; its server does judge matches', needs: 'the pilot approved, and its finished matches readable by the wallet' },
  adventures:         { app: 'games', state: 'blocked', why: 'the game runs in the browser and only sends progress', needs: 'questions marked on the server' }
};
/** The kind of a wallet entry → the source it belongs to. */
const OF = { check: 'lesson-check', review: 'review', game: 'game-round', lesson: 'lesson', homework: 'homework', test: 'test', ielts: 'ielts-writing', practice: 'practice' };
export const mayPay = kind => Object.hasOwn(OF, kind || '') && SOURCES[OF[kind]].state === 'ready';
/** For the page: what counts and what does not yet. */
export const publicSources = () => Object.entries(SOURCES).map(([id, s]) => ({ id, app: s.app, counts: s.state === 'ready' && Object.keys(OF).some(k => OF[k] === id && RULES.pay[k] > 0) }));
