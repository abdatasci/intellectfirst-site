// The invented amounts of the first test version. The older tests check how the wallet works (once only, limits, crashes, coupons) with these numbers,
// so that a new decision about points does not rewrite them. The director's rules are the default in rules.mjs and are tested in rules.test.mjs.
import { RULES } from '../../../netlify/lib/rewards/rules.mjs';
Object.assign(RULES, { version: 'test-2', pay: { lesson: 10, homework: 10, homeworkPart: 5, test: 10, ielts: 10, practice: 3 }, bonus: {}, dayMax: 30, monthMax: 300 });
