// Online teachers students can choose from: /online/, /online/apply/ and My account.
// Two ways in: a teacher switches on "I teach online" in their professional profile, or the director lists them here (24 Dec 2026).
// A teacher listed here shows only what the website's staff page already says about them, plus whatever they published themselves.
import { isStaff } from './codes.mjs';

export const ROSTER = [
  { id: 't-abdoulie', name: 'Abdoulie Manneh', native: true, photo: '/landing/img/abdoulie.webp',
    intro: 'Founder and Director of IF Academy. Native English-speaking teacher.',
    about: 'His lessons are built on real conversation, debate and games. Having learned Russian and Arabic himself, he aims to make every lesson challenging and confidence-building.',
    education: 'Degrees from universities in The Gambia, Taiwan and Russia. TESOL-certified. Completing a Doctor of Business Administration at Maqsut Narikbayev University.',
    experience: 'Over 14 years of teaching in Africa, Russia and Kazakhstan, including corporate programmes for companies such as Lukoil and Rosatom.',
    ru: { intro: 'Основатель и директор IF Academy. Преподаватель — носитель английского языка.',
      about: 'Его занятия строятся на живом общении, дискуссиях и играх. Сам изучавший русский и арабский языки, он стремится сделать каждый урок содержательным и укрепляющим уверенность.',
      education: 'Дипломы университетов Гамбии, Тайваня и России, сертификация TESOL. Завершает обучение по программе Doctor of Business Administration в Maqsut Narikbayev University.',
      experience: 'Более 14 лет преподаёт в Африке, России и Казахстане, в том числе ведёт корпоративные программы для таких компаний, как «Лукойл» и «Росатом».' } },
  { id: 't-aitach', name: 'Aitach Nabiyeva', photo: '/landing/img/aitach.webp',
    intro: 'Local teacher. A personalised approach and a supportive atmosphere.',
    about: 'I am a passionate English educator committed to making language learning engaging, inspiring, and meaningful. I help students build confidence, develop fluency, and unlock new opportunities through English.',
    ru: { intro: 'Местный преподаватель. Индивидуальный подход и поддерживающая атмосфера.',
      about: 'Я увлечённый преподаватель английского языка и стремлюсь делать обучение интересным, вдохновляющим и осмысленным. Я помогаю ученикам обрести уверенность, развить беглость речи и открыть новые возможности с помощью английского языка.' } },
  { id: 't-alina', name: 'Alina Afanasyeva', photo: '/landing/img/alina.webp',
    intro: 'Teaches English to children, teenagers and adults.',
    about: 'Alina\'s lessons are engaging, supportive and personalised to each student. Her aim is for every learner to feel confident, speak more freely and genuinely enjoy learning English.',
    education: 'Bachelor\'s degree in Linguistics.',
    ru: { intro: 'Преподаёт английский детям, подросткам и взрослым.',
      about: 'Уроки Алины увлекательные, доброжелательные и подобраны под каждого ученика. Её цель — чтобы каждый чувствовал уверенность, свободнее говорил и по-настоящему получал удовольствие от изучения английского.',
      education: 'Бакалавр лингвистики.' } }
];
const FIELDS = ['intro', 'about', 'education', 'experience'];
const listed = p => (p && isStaff(p.role) && ROSTER.find(r => r.id === p.teacherId)) || null;

/** Does this account teach online (their own switch, or the director's list)? */
export const teachesOnline = p => !!(p && isStaff(p.role) && (p.online || listed(p)));
// Native/foreign eligibility must be explicitly verified on the director-maintained roster, not inferred from a name or self-published profile.
export const speakingEligible = p => { const r = listed(p); return !!(teachesOnline(p) && (r?.native || r?.foreign)); };

function view(uid, p, r) {
  const own = p && p.online ? p : {};   // an account's own texts and photo are public only once its owner has published them
  const t = { uid, name: (r && r.name) || p.name || '', photo: (own.photo && String(own.photo)) || (r ? 'site' : ''), mode: own.teachMode || (r ? 'both' : 'online'),
    levels: own.onlineLevels || '', intro: own.onlineIntro || '', about: own.about || '', education: own.education || '', experience: own.experience || '',
    skillsHard: own.skillsHard || '', skillsSoft: own.skillsSoft || '', hobbies: own.hobbies || '',
    speakingEligible: !!(r && (r.native || r.foreign)), native: !!((r && r.native) || own.native || /abdoulie/i.test(own.name || '')), certs: (own.certs || []).map(c => ({ title: c.title, issuer: c.issuer || '', year: c.year || '' })) };
  if (r) for (const k of FIELDS) if (!t[k] && r[k]) { t[k] = r[k]; (t.ru = t.ru || {})[k] = r.ru[k]; }
  return t;
}

/** Every teacher to show. dir: the accounts directory; getProfile(uid): the full profile. */
export async function onlineTeacherList(dir, getProfile) {
  const out = [], seen = new Set();
  for (const [uid, d] of Object.entries(dir || {})) {
    if (!isStaff(d.role)) continue;
    const p = await getProfile(uid); if (!teachesOnline(p)) continue;
    const r = listed(p); if (r) { if (seen.has(r.id)) continue; seen.add(r.id); }
    out.push(view(uid, p, r));
  }
  for (const r of ROSTER) if (!seen.has(r.id)) out.push(view(r.id, null, r));   // no linked account yet: still shown and can be chosen
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/** The portrait: the teacher's own published photo, else the staff-page portrait (a path on this site), else null. */
export async function onlinePhoto(uid, getProfile, readPhoto) {
  const p = await getProfile(uid), r = listed(p) || (!p && ROSTER.find(x => x.id === uid)) || null;
  if (p && !teachesOnline(p)) return null;
  if (p && p.online && p.photo) { const f = await readPhoto(uid); if (f) return { data: f.data, type: f.metadata?.type || 'image/jpeg' }; }
  return r ? { path: r.photo } : null;
}
