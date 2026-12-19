import { T, LANGS } from './i18n.js';
import { A } from './strings.js';
import * as M from './model.js';
import { RAIN } from './rain.js';
import { KB, matchKB } from './kb.js';
import * as auth from './auth.js';
import qrcode from './qrcode.js';

// ---------- basics ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('en-IN');
const rs = n => '₹' + nf.format(Math.round(n));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HELPLINE = '040 4590 0289', HELPTEL = '+914045900289';
const DUE = new Date(2027, 2, 15);
const app = $('#app');
// Inside the Android app, use the phone's own voice, microphone and share menu.
const CAP = window.Capacitor, NATIVE = !!CAP?.isNativePlatform?.();
const plugin = n => { try { return NATIVE && typeof CAP.registerPlugin === 'function' ? CAP.registerPlugin(n) : null; } catch { return null; } };
const TTS = plugin('TextToSpeech');
const STT = plugin('SpeechRecognition');
const SHARE = plugin('Share');

const L = () => auth.db().lang || 'en';
const tl = (lang, k, v = {}) => String(A[lang]?.[k] ?? T[lang]?.[k] ?? A.en[k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');
const t = (k, v) => tl(L(), k, v);
const bcpOf = l => LANGS.find(x => x.id === l)?.bcp || 'en-IN';
const fmtDay = ms => new Date(ms).toLocaleString(bcpOf(L()), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const fmtDate = ms => new Date(ms).toLocaleDateString(bcpOf(L()), { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- icons ----------
const P = {
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/>',
  sprout: '<path d="M12 21v-8"/><path d="M12 13c-5 0-7-3-7-7 5 0 7 3 7 7Z"/><path d="M12 11c0-4 2-7 7-7 0 4-2 7-7 7Z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M9 8.5h6M9 11.5h6M12.5 8.5c2 0 2 6-1.5 6L15 18"/>',
  rain: '<path d="M7 14h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 14Z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  check: '<path d="M4.5 12.5l5 5 10-11"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  alert: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.5"/>',
  call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  speaker: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  send: '<path d="M4 12 20 4l-6 16-3-7z"/>', back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  doc: '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>', bank: '<path d="M3 9.5 12 4l9 5.5M5 10v8M10 10v8M14 10v8M19 10v8M3 20.5h18"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14.2a5.5 5.5 0 0 1 5.5 5.8"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>', phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10 5.5h4M10 18h4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>', eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  leaf: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15Z"/><path d="M5 19c4-5 7-7 11-10"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', inst: '<path d="M12 3v12M7 10l5 5 5-5"/><rect x="4" y="17" width="16" height="4" rx="1.5"/>',
  cotton: '<circle cx="12" cy="9" r="3.5"/><circle cx="8" cy="12.5" r="3"/><circle cx="16" cy="12.5" r="3"/><path d="M12 15v6M9 21h6"/>',
  redgram: '<path d="M6 18c2-8 6-12 12-13-1 7-5 11-12 13Z"/><circle cx="11" cy="13.5" r="1.3"/><circle cx="14" cy="10.5" r="1.3"/>',
  jowar: '<path d="M12 21V11"/><ellipse cx="12" cy="7" rx="3.2" ry="4.5"/><path d="M12 15c-3-1-5-3-6-5M12 17c3-1 5-3 6-5"/>',
  groundnut: '<path d="M9 4.5c3-1 6 1 5.5 4-.3 1.6.8 2.6 1.6 3.6 2 2.5.5 7-3.6 7.4-3.4.3-5.6-2.6-4.7-5.4.4-1.4-.3-2.4-1-3.6C5.6 8.2 6.5 5.4 9 4.5Z"/>',
  paddy: '<path d="M12 21V8M8 21c0-6 1-9 4-13M16 21c0-6-1-9-4-13"/><path d="M12 8c-1.5-1-2-3-1.5-5M12 8c1.5-1 2-3 1.5-5"/>',
};
const ic = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.sprout}</svg>`;
const LOGO = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="14" fill="url(#lg)"/><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14b47c"/><stop offset="1" stop-color="#0b7a53"/></linearGradient></defs><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M24 37V24"/><path d="M24 24c-8 0-11-5-11-11 8 0 11 5 11 11Z" fill="rgba(255,255,255,.25)"/><path d="M24 21c0-6 3-11 11-11 0 6-3 11-11 11Z" fill="rgba(255,255,255,.25)"/></g></svg>`;

// ---------- farm data per account ----------
const farm0 = () => ({
  p: { crop: 'cotton', customCrop: '', water: 'med', acres: 3, tenure: 'own', loan: 20000, purpose: 'seeds', green: {}, pool: false },
  marks: { 2014: 'ok', 2015: 'bad', 2016: 'bad', 2017: 'ok', 2018: 'bad', 2019: 'good', 2020: 'good', 2021: 'ok', 2022: 'good', 2023: 'bad', 2024: 'good', 2025: 'good' },
  useVillage: true, payout: 25000, spellOn: false, spellDays: 21, forecast: 'normal',
  docs: { aadhaar: true, passbook: true }, repay: { method: 'upi', part: false, amount: 5000, paid: [], sms: true, voice: true },
  inbox: [], chat: [], autoSpeak: true, year: 2023, setupDone: false,
});
const U = () => auth.me();
const F = () => { const u = U(); if (!u.farm) u.farm = farm0(); return u.farm; };
const save = () => auth.persist();
const WATER = { low: 0.6, med: 0.9, high: 1.2 };
function prof() {
  const p = F().p;
  M.CROPS.custom = { gross: 40000, cost: 20000, sens: WATER[p.water] || 0.9, share: 0.02 };
  return { ...p, loan: Math.max(0, Number(p.loan) || 0), acres: Math.max(0.5, Number(p.acres) || 1) };
}
function badYears() {
  const f = F();
  if (!f.useVillage) return M.YEARS.filter(y => f.marks[y] === 'bad');
  const n = M.VILLAGE_FARMERS;
  return M.YEARS.filter(y => (M.VILLAGE_VOTES[y] / 100 * n + (f.marks[y] === 'bad' ? 1 : 0)) / (n + 1) >= 0.5);
}
const calib = () => M.calibrate(badYears());
function cover() { const f = F(), c = calib(); return { payout: f.payout, trigger: c.trigger, spellOn: f.spellOn, spellDays: f.spellDays }; }
const scoreNow = () => M.score(prof(), cover(), F().forecast);
const premNow = () => M.premium(cover(), prof());
const cropName = (p = F().p, lang = L()) => p.crop === 'custom' ? (String(p.customCrop || '').trim() || tl(lang, 'otherCrop')) : tl(lang, 'c_' + p.crop);
function loanDue() {
  const f = F(), Ln = prof().loan, onTime = Math.round(Ln * (1 + M.LOAN_RATE_ON_TIME)), late = Math.round(Ln * 1.10);
  const paid = f.repay.paid.reduce((a, x) => a + x.v, 0);
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return { L: Ln, onTime, late, paid, left: Math.max(0, onTime - paid), days: Math.max(0, Math.round((DUE - now) / 864e5)) };
}
function sayFor(sc, lang = L()) {
  const loan = rs(prof().loan);
  if (sc.level === 'safe') {
    const txt = tl(lang, 'saySafe', { loan, self: sc.selfYears, ins: sc.insuredYears ? sc.rows.filter(r => !r.selfRepay && r.repaid).map(r => r.year).join(', ') : '\u0000' });
    return txt.replace(/[^.।]*\u0000[^.।]*[.।]?/, '').trim(); // drop the "insurance repaid it in…" sentence when it never had to
  }
  return tl(lang, sc.level === 'careful' ? 'sayCareful' : 'sayRisky', { fail: sc.failYears.length });
}
function addMsg(k, v = {}) { F().inbox.unshift({ k, v, at: Date.now() }); F().inbox = F().inbox.slice(0, 30); save(); }

// ---------- speech ----------
const synth = window.speechSynthesis;
let voices = [];
const loadVoices = () => { voices = synth?.getVoices?.() || []; };
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }
const norm = l => String(l || '').replace('_', '-').toLowerCase();
const vRank = v => (/natural|online|neural|wavenet|premium|enhanced/i.test(v.name) ? 6 : 0) + (/google/i.test(v.name) ? 3 : 0) + (/neerja|swara|shruti|mohan|madhur|heera|kalpana|lekha|rishi|veena/i.test(v.name) ? 2 : 0);
function pickVoice(lang) {
  const want = norm(bcpOf(lang));
  const list = voices.filter(v => norm(v.lang) === want).sort((a, b) => vRank(b) - vRank(a));
  if (!list.length && lang === 'en') return voices.filter(v => norm(v.lang) === 'hi-in').sort((a, b) => vRank(b) - vRank(a))[0] || voices.find(v => norm(v.lang).startsWith('en')) || null;
  return list[0] || null;
}
const MONEY = { en: 'rupees', hi: 'रुपये', te: 'రూపాయలు' }, MM = { en: 'millimetres', hi: 'मिलीमीटर', te: 'మిల్లీమీటర్లు' };
const speakable = (x, l) => String(x).replace(/[*_#•·]/g, ' ').replace(/₹\s?([\d,]+)/g, (_, n) => `${n} ${MONEY[l]}`).replace(/(\d)\s?mm\b/g, `$1 ${MM[l]}`).replace(/మి\.మీ\./g, MM.te).replace(/\s+/g, ' ').trim();
let speakingBtn = null;
async function nativeSpeak(text, lang, btn) {
  try { await TTS.stop(); } catch {}
  speakingBtn?.classList.remove('speaking'); speakingBtn = btn || null; btn?.classList.add('speaking');
  const parts = speakable(text, lang).split(/(?<=[.!?।])\s+/).filter(Boolean);
  try { for (const s of parts) { if (speakingBtn !== (btn || null)) break; await TTS.speak({ text: s, lang: bcpOf(lang), rate: lang === 'te' ? 0.9 : 0.95, pitch: 1.0, volume: 1.0 }); } }
  catch { toast(t('voiceOff')); }
  btn?.classList.remove('speaking');
}
function speak(text, lang = L(), btn) {
  if (TTS) return nativeSpeak(text, lang, btn);
  if (!synth) return toast(t('voiceOff'));
  synth.cancel(); speakingBtn?.classList.remove('speaking');
  const v = pickVoice(lang);
  if (!v && lang !== 'en') return toast(t('voiceOff'));
  const parts = speakable(text, lang).split(/(?<=[.!?।])\s+/).filter(Boolean);
  speakingBtn = btn || null; btn?.classList.add('speaking');
  parts.forEach((s, i) => {
    const u = new SpeechSynthesisUtterance(s); u.lang = v ? v.lang : bcpOf(lang); if (v) u.voice = v;
    u.rate = lang === 'te' ? 0.92 : 0.96;
    if (i === parts.length - 1) u.onend = u.onerror = () => btn?.classList.remove('speaking');
    synth.speak(u);
  });
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const canMic = () => !!(STT || SR);

// ---------- toast + sheet ----------
let toastT = 0;
function toast(msg, kind = '') {
  const el = $('#toast'); el.textContent = msg; el.className = 'toast show ' + kind;
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3200);
}
let sheetSubmit = null, sheetBack = null;
function openSheet(html, onSubmit) {
  sheetBack = document.activeElement;
  const s = $('#sheet');
  s.innerHTML = `<div class="scrim" data-act="closesheet"></div><div class="sheetbox" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  s.hidden = false; requestAnimationFrame(() => s.classList.add('open'));
  sheetSubmit = onSubmit;
  setTimeout(() => $('.sheetbox input, .sheetbox button:not(.ghost)', s)?.focus(), 250);
}
function closeSheet() {
  const s = $('#sheet'); if (s.hidden) return;
  s.classList.remove('open'); sheetSubmit = null;
  setTimeout(() => { s.hidden = true; s.innerHTML = ''; }, 260);
  sheetBack?.focus?.();
}
const busy = (btn, on) => { if (!btn) return; btn.disabled = on; btn.classList.toggle('busy', on); };

// ---------- auth flow state (memory only) ----------
let flow = null; // { phone, secret, codes, mode: 'signup' | 'login' | 'move' | 'codes' }
let codeMode = 'app';

// ---------- routing ----------
const AUTH_R = ['lang', 'welcome', 'signin', 'signup', 'tfa', 'backup', 'code', 'forgot'];
const TABS = ['home', 'farm', 'loan', 'rain', 'mitra'];
const APP_R = [...TABS, 'setup', 'account'];
const cur = () => location.hash.replace(/^#\/?/, '');
let shown = '';
function go(r) { if (cur() !== r) location.hash = '/' + r; else render(); }
function decide() {
  let r = cur(); const u = U(), D = auth.db();
  if (!D.lang) return 'lang';
  if (u && u.totp) {
    if (flow && ['tfa', 'backup'].includes(r)) return r;
    if (!APP_R.includes(r)) return F().setupDone ? 'home' : 'setup';
    return r;
  }
  if (u && !u.totp) { auth.signOut(); }
  if (['tfa', 'backup', 'code'].includes(r) && !flow) return 'signin';
  if (!AUTH_R.includes(r)) return D.onboarded ? 'signin' : 'welcome';
  return r;
}
function render() {
  if (auth.sessionExpired()) { auth.signOut('ev_out'); flow = null; setTimeout(() => toast(t('sessionEnded')), 300); }
  const r = decide();
  if (cur() !== r) history.replaceState(null, '', '#/' + r);
  document.documentElement.lang = bcpOf(L());
  const prev = shown; shown = r;
  const html = SCREENS[r]();
  const dir = TABS.includes(prev) && TABS.includes(r) ? (TABS.indexOf(r) < TABS.indexOf(prev) ? 'back' : 'fwd') : (r === 'account' || (AUTH_R.indexOf(r) > AUTH_R.indexOf(prev) && AUTH_R.includes(prev))) ? 'fwd' : prev === 'account' ? 'back' : 'fwd';
  const swap = () => { app.innerHTML = html; app.dataset.r = r; if (prev !== r) window.scrollTo(0, 0); AFTER[r]?.(); };
  if (prev && prev !== r && document.startViewTransition && !reduce) { document.documentElement.dataset.dir = dir; document.startViewTransition(swap); }
  else { swap(); if (prev !== r && !reduce) app.firstElementChild?.classList.add('enter'); }
}
// Re-render the same screen, keeping scroll and focus.
function refresh() {
  const y = window.scrollY, id = document.activeElement?.id, sel = document.activeElement?.selectionStart;
  app.innerHTML = SCREENS[shown](); AFTER[shown]?.(true);
  window.scrollTo(0, y);
  if (id) { const el = document.getElementById(id); if (el) { el.focus({ preventScroll: true }); try { if (sel != null) el.setSelectionRange(sel, sel); } catch {} } }
}

// ---------- shared pieces ----------
const field = (id, label, input, hint = '') => `<div class="field"><label for="${id}">${label}</label>${input}${hint ? `<p class="hint">${hint}</p>` : ''}<p class="ferr" id="e-${id}" role="alert"></p></div>`;
const pwInput = (id, ac) => `<div class="pw"><input id="${id}" name="${id}" type="password" autocomplete="${ac}" required><button type="button" class="eye" data-act="eye" data-v="${id}" aria-label="${t('show')}">${ic('eye')}</button></div>`;
const phoneInput = (id = 'mobile', v = '') => `<div class="cc"><span>+91</span><input id="${id}" name="${id}" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14" value="${esc(v)}" required></div>`;
const langSwitch = () => `<div class="langsw" role="group" aria-label="${t('language')}">${LANGS.map(l => `<button type="button" data-act="lang" data-v="${l.id}" aria-pressed="${L() === l.id}">${l.label}</button>`).join('')}</div>`;
function setErr(id, k, v) { const e = $('#e-' + id); if (e) e.textContent = k ? t(k, v) : ''; const i = $('#' + id); i?.setAttribute('aria-invalid', k ? 'true' : 'false'); if (k) i?.focus(); }
const authTop = (back = '') => `<div class="atop">${back ? `<button class="iconbtn" data-go="${back}" aria-label="${t('back')}">${ic('back')}</button>` : `<span class="brand">${LOGO}<b>Safe to Grow</b></span>`}${langSwitch()}</div>`;
const levelIcon = l => ic(l === 'safe' ? 'check' : l === 'careful' ? 'alert' : 'x');
function ring(v, level, size = 132) {
  const r = 52, c = 2 * Math.PI * r;
  return `<div class="ring ${level}" style="--s:${size}px"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" class="trk"/><circle cx="60" cy="60" r="${r}" class="val" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${c * (1 - v / 100)}"/></svg><div><b>${v}</b><small>/100</small></div></div>`;
}
function animateRings() { requestAnimationFrame(() => requestAnimationFrame(() => $$('.ring .val').forEach(el => el.style.strokeDashoffset = el.dataset.off))); }
const listenBtn = (key) => `<button class="listen" type="button" data-act="say" data-v="${key}">${ic('speaker')}<span>${t('listen')}</span></button>`;
const sw = (act, on, label, desc = '', v = '') => `<button type="button" class="swrow" role="switch" aria-checked="${!!on}" data-act="${act}" data-v="${v}"><span><b>${label}</b>${desc ? `<small>${desc}</small>` : ''}</span><i class="sw"></i></button>`;

// ---------- screens ----------
const SCREENS = {
  lang: () => `<section class="scr center lang">
    <div class="biglogo">${LOGO}</div><h1>Safe to Grow</h1>
    <p class="muted">Choose your language · भाषा चुनें · భాష ఎంచుకోండి</p>
    <div class="langlist">${[['te', 'తెలుగు', 'Telugu'], ['hi', 'हिन्दी', 'Hindi'], ['en', 'English', 'English']].map(([id, n, e], i) => `<button class="langbtn" style="--i:${i}" data-act="pickLang" data-v="${id}"><b lang="${id}">${n}</b><small>${e}</small>${ic('chev')}</button>`).join('')}</div>
  </section>`,

  welcome: () => `<section class="scr welcome">${authTop()}
    <div class="slides" id="slides">${[['w1', 'score'], ['w2', 'shield'], ['w3', 'rain']].map(([k, art], i) => `<div class="slide"><div class="art art-${art}">${welcomeArt(art)}</div><h1>${t(k + 'T')}</h1><p>${t(k + 'D')}</p></div>`).join('')}</div>
    <div class="dots" id="dots"><i class="on"></i><i></i><i></i></div>
    <div class="actions"><button class="btn primary" data-go="signup">${t('getStarted')}</button><button class="btn ghost" data-go="signin">${t('haveAcct')}</button></div>
  </section>`,

  signup: () => `<section class="scr form">${authTop('welcome')}
    <h1>${t('signUp')}</h1><p class="muted">${t('signUpLead')}</p>
    <form data-form="signup" novalidate>
      ${field('name', t('yourName'), `<input id="name" name="name" autocomplete="name" maxlength="40" required>`)}
      ${field('mobile', t('mobile'), phoneInput())}
      ${field('village', t('village'), `<input id="village" name="village" autocomplete="address-level2" maxlength="40" value="Narayanpet">`)}
      ${field('pw1', t('newPassword'), pwInput('pw1', 'new-password') + `<div class="meter" id="meter"><i></i><i></i><i></i><span></span></div>`, t('pwRule'))}
      ${field('pw2', t('confirmPw'), pwInput('pw2', 'new-password'))}
      <label class="check"><input type="checkbox" id="consent" name="consent"><span>${t('consent')}</span></label><p class="ferr" id="e-consent" role="alert"></p>
      <button class="btn primary" type="submit">${t('cont')}</button>
    </form>
    <button class="link" data-go="signin">${t('toSignIn')}</button>
  </section>`,

  signin: () => `<section class="scr form">${authTop(auth.db().onboarded ? '' : 'welcome')}
    <div class="hero-s">${LOGO}</div>
    <h1>${t('signIn')}</h1><p class="muted">${t('signInLead')}</p>
    <form data-form="signin" novalidate>
      ${field('mobile', t('mobile'), phoneInput('mobile', flow?.phone || ''))}
      ${field('pw', t('password'), pwInput('pw', 'current-password'))}
      <p class="ferr" id="e-form" role="alert"></p>
      <button class="btn primary" type="submit">${t('signIn')}</button>
    </form>
    <button class="link" data-go="forgot">${t('forgot')}</button>
    <button class="link strong" data-go="signup">${t('noAcct')}</button>
    ${auth.secure() ? '' : `<p class="warnbox">${t('eSecure')}</p>`}
  </section>`,

  code: () => `<section class="scr form">${authTop('signin')}
    <div class="badge-ic">${ic(codeMode === 'app' ? 'shield' : 'key')}</div>
    <h1>${t('codeTitle')}</h1><p class="muted">${codeMode === 'app' ? t('codeLead') : t('backupLead')}</p>
    <form data-form="code" novalidate>
      ${codeMode === 'app'
        ? field('otp', t('code6'), `<input id="otp" class="otp" name="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" placeholder="••••••">`)
        : field('otp', t('backupCode'), `<input id="otp" class="otp sm" name="otp" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="9" placeholder="xxxx-xxxx">`)}
      <label class="check"><input type="checkbox" id="trust" name="trust"><span>${t('trustDevice')}</span></label>
      <button class="btn primary" type="submit">${t('verify')}</button>
    </form>
    <button class="link" data-act="codeMode">${codeMode === 'app' ? t('useBackup') : t('useApp')}</button>
  </section>`,

  tfa: () => {
    const url = auth.otpauthUrl(flow.secret, flow.phone);
    return `<section class="scr form">${authTop(flow.mode === 'move' ? 'account' : '')}
    <div class="badge-ic">${ic('shield')}</div>
    <h1>${t('tfaTitle')}</h1><p class="muted">${t('tfaLead')}</p>
    <ol class="steps"><li>${t('tfa1')}</li><li>${t('tfa2')}</li></ol>
    <div class="qrbox"><div class="qr" aria-label="QR code">${qrSvg(url)}</div>
      <a class="btn soft" href="${esc(url)}">${ic('key')}${t('tfaOpen')}</a>
      <p class="small muted">${t('tfaKey')}</p>
      <div class="secret"><code id="secret">${flow.secret.match(/.{1,4}/g).join(' ')}</code><button class="iconbtn" data-act="copy" data-v="${flow.secret}" aria-label="${t('copy')}">${ic('copy')}</button></div>
    </div>
    <ol class="steps" start="3"><li>${t('tfa3')}</li></ol>
    <form data-form="tfa" novalidate>
      ${field('otp', t('code6'), `<input id="otp" class="otp" name="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" placeholder="••••••">`)}
      <button class="btn primary" type="submit">${t('verify')}</button>
    </form>
  </section>`;
  },

  backup: () => `<section class="scr form">${authTop()}
    <div class="badge-ic ok">${ic('check')}</div>
    ${flow.mode === 'codes' ? '' : `<p class="pill ok">${ic('shield')}${t('tfaOn')}</p>`}
    <h1>${t('backupTitle')}</h1><p class="muted">${t('backupLead')}</p>
    <div class="codes">${flow.codes.map(c => `<code>${c}</code>`).join('')}</div>
    <div class="row2"><button class="btn soft" data-act="copyCodes">${ic('copy')}${t('copy')}</button><button class="btn soft" data-act="dlCodes">${ic('download')}${t('download')}</button></div>
    <label class="check"><input type="checkbox" id="savedc"><span>${t('savedCodes')}</span></label>
    <button class="btn primary" data-act="codesDone" id="codesDone" disabled>${t('cont')}</button>
  </section>`,

  forgot: () => `<section class="scr form">${authTop('signin')}
    <h1>${t('resetTitle')}</h1><p class="muted">${t('resetLead')}</p>
    <form data-form="forgot" novalidate>
      ${field('mobile', t('mobile'), phoneInput())}
      ${field('rcode', t('codeOrBackup'), `<input id="rcode" name="rcode" autocomplete="one-time-code" autocapitalize="off" maxlength="9">`)}
      ${field('pw1', t('newPassword'), pwInput('pw1', 'new-password') + `<div class="meter" id="meter"><i></i><i></i><i></i><span></span></div>`, t('pwRule'))}
      ${field('pw2', t('confirmPw'), pwInput('pw2', 'new-password'))}
      <p class="ferr" id="e-form" role="alert"></p>
      <button class="btn primary" type="submit">${t('save')}</button>
    </form>
  </section>`,

  setup: () => `<section class="scr form">${authTop()}
    <h1>${t('setupTitle')}</h1><p class="muted">${t('setupLead')}</p>
    ${profileFields()}
    ${loanPicker()}
    <button class="btn primary" data-act="finishSetup">${t('finish')}</button>
  </section>`,

  home: () => shell('home', homeBody()),
  farm: () => shell('farm', farmBody()),
  loan: () => shell('loan', loanBody()),
  rain: () => shell('rain', rainBody()),
  mitra: () => shell('mitra', mitraBody()),
  account: () => accountScreen(),
};

function welcomeArt(k) {
  if (k === 'score') return `<svg viewBox="0 0 200 160"><circle cx="100" cy="80" r="56" fill="#e7f7ef"/><circle cx="100" cy="80" r="44" fill="none" stroke="#e3ebe6" stroke-width="12"/><circle cx="100" cy="80" r="44" fill="none" stroke="#14b47c" stroke-width="12" stroke-linecap="round" stroke-dasharray="276" stroke-dashoffset="50" transform="rotate(-90 100 80)" class="drawring"/><text x="100" y="90" text-anchor="middle" font-size="30" font-weight="800" fill="#0b4d36" font-family="Outfit,sans-serif">83</text><circle cx="160" cy="38" r="12" fill="#ffb627" class="bob"/><path d="M30 140h140" stroke="#cfe9da" stroke-width="4" stroke-linecap="round"/></svg>`;
  if (k === 'shield') return `<svg viewBox="0 0 200 160"><circle cx="100" cy="80" r="56" fill="#efeaff"/><path d="M100 30 62 44v28c0 24 16 41 38 49 22-8 38-25 38-49V44z" fill="#7c5cff" class="bob"/><path d="M83 78l12 12 22-24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="42" cy="40" r="7" fill="#14b47c"/><circle cx="162" cy="120" r="9" fill="#ffb627"/></svg>`;
  return `<svg viewBox="0 0 200 160"><circle cx="100" cy="80" r="56" fill="#e8f1ff"/><path d="M62 78h70a20 20 0 0 0 3-40 30 30 0 0 0-57 8 17 17 0 0 0-16 32Z" fill="#3d8bfd" class="bob"/><g stroke="#3d8bfd" stroke-width="4" stroke-linecap="round" class="drops"><path d="M76 92l-4 10"/><path d="M98 92l-4 10"/><path d="M120 92l-4 10"/></g><circle cx="140" cy="122" r="18" fill="#ffb627"/><text x="140" y="129" text-anchor="middle" font-size="20" font-weight="800" fill="#7a4a00">₹</text></svg>`;
}
function qrSvg(text) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 4} ${r + 4}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#0b2a1e"/></svg>`;
}

// ---------- app shell ----------
const TABICON = { home: 'home', farm: 'sprout', loan: 'coin', rain: 'rain', mitra: 'chat' };
const TABLABEL = { home: 'tabHome', farm: 'tabFarm', loan: 'tabLoan', rain: 'tabRain', mitra: 'tabMitra' };
function shell(tab, body) {
  const u = U();
  return `<div class="shell">
    <header class="appbar"><span class="brand sm">${LOGO}</span><h1>${tab === 'home' ? 'Safe to Grow' : t(TABLABEL[tab])}</h1>
      <button class="avatar" data-go="account" aria-label="${t('account')}">${esc((u.name || '?').trim().charAt(0).toUpperCase())}</button></header>
    ${navigator.onLine ? '' : `<p class="offline">${t('offline')}</p>`}
    <main class="content" id="content">${body}</main>
    <nav class="tabbar" aria-label="Safe to Grow">${TABS.map(k => `<button data-go="${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(TABICON[k])}<span>${t(TABLABEL[k])}</span></button>`).join('')}</nav>
  </div>`;
}

// ---------- home ----------
let installEvt = null;
const standalone = () => NATIVE || matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
function homeBody() {
  const u = U(), f = F(), sc = scoreNow(), c = cover(), pr = premNow(), d = loanDue();
  const showInstall = !standalone() && (installEvt || isIOS) && !f.hideInstall;
  return `
  <h2 class="hello">${t('hello', { n: esc(u.name.split(' ')[0]) })}</h2>
  ${showInstall ? `<div class="card install"><div class="ic">${ic('inst')}</div><div><b>${t('install')}</b><p>${isIOS && !installEvt ? t('installIos') : t('installD')}</p></div>${installEvt ? `<button class="btn small primary" data-act="install">${t('install').split(' ')[0]}</button>` : ''}<button class="x" data-act="hideInstall" aria-label="${t('close')}">${ic('x')}</button></div>` : ''}
  <div class="card scorecard ${sc.level}">
    <div class="sc-top">${ring(sc.value, sc.level)}<div><span class="badge ${sc.level}">${levelIcon(sc.level)}${t(sc.level)}</span><p class="small muted">${t('scoreFor', { loan: rs(prof().loan), crop: esc(cropName()) })}</p><p class="small muted">${t('tagScore')}</p></div></div>
    <p id="say-score">${esc(sayFor(sc))}</p>
    <div class="row2">${listenBtn('score')}<button class="btn soft small" data-go="farm">${t('seeDetails')}${ic('chev')}</button></div>
  </div>
  <div class="grid2">
    <button class="card mini" data-go="farm"><span class="ic green">${ic('shield')}</span><b>${t('coverCard')}</b><p>${t('coverLine', { p: rs(c.payout), t: c.trigger })}</p><p class="muted">${t('premiumLine', { y: rs(pr.yours) })}</p></button>
    <button class="card mini" data-go="loan"><span class="ic sun">${ic('coin')}</span><b>${t('dueCard')}</b><p>${d.left ? t('dueLine', { v: rs(d.left), n: d.days }) : t('rpAllDone')}</p></button>
  </div>
  <h3>${t('quick')}</h3>
  <div class="quick">
    ${[['farm', 'shield', 'qCover'], ['loan', 'bank', 'qRepay', 'repay'], ['loan', 'doc', 'qDocs', 'docs'], ['tel', 'call', 'qCall'], ['farm', 'users', 'qPool', 'pool'], ['rain', 'rain', 'qRain']].map(([r, i, k, anchor], n) =>
      r === 'tel' ? `<a class="qa" style="--i:${n}" href="tel:${HELPTEL}">${ic(i)}<span>${t(k)}</span></a>` : `<button class="qa" style="--i:${n}" data-go="${r}" ${anchor ? `data-anchor="${anchor}"` : ''}>${ic(i)}<span>${t(k)}</span></button>`).join('')}
  </div>
  <h3>${t('alerts')}</h3>
  <div class="inbox">${f.inbox.length ? f.inbox.map(m => `<div class="msg"><span class="ic">${ic('bell')}</span><div><p>${esc(t(m.k, m.v))}</p><time>${fmtDay(m.at)}</time></div></div>`).join('') : `<p class="muted">—</p>`}</div>`;
}

// ---------- my farm ----------
function profileFields() {
  const p = F().p;
  const crops = ['cotton', 'redgram', 'jowar', 'groundnut', 'paddy', 'custom'];
  return `<div class="block"><h3>${t('crop')}</h3>
    <div class="chips crops">${crops.map(c => `<button class="chip ${p.crop === c ? 'on' : ''}" data-act="crop" data-v="${c}" aria-pressed="${p.crop === c}">${ic(c === 'custom' ? 'plus' : c)}<span>${c === 'custom' ? t('otherCrop') : t('c_' + c)}</span></button>`).join('')}</div>
    ${p.crop === 'custom' ? `<div class="sub">${field('cropName', t('cropName'), `<input id="cropName" data-bind="customCrop" value="${esc(p.customCrop)}" placeholder="${esc(t('cropPh'))}" maxlength="30">`)}
      <p class="lbl">${t('water')}</p><div class="seg">${['low', 'med', 'high'].map(w => `<button data-act="water" data-v="${w}" aria-pressed="${p.water === w}">${t('w' + w[0].toUpperCase() + w.slice(1))}</button>`).join('')}</div></div>` : ''}
    <div class="two">
      <div><p class="lbl">${t('acres')}</p><div class="stepper"><button data-act="acres" data-v="-0.5" aria-label="-">${ic('minus')}</button><b>${p.acres}</b><button data-act="acres" data-v="0.5" aria-label="+">${ic('plus')}</button></div></div>
      <div><p class="lbl">${t('land')}</p><div class="seg">${['own', 'lease'].map(x => `<button data-act="tenure" data-v="${x}" aria-pressed="${p.tenure === x}">${t(x)}</button>`).join('')}</div></div>
    </div></div>`;
}
function loanPicker() {
  const p = F().p, opts = [10000, 20000, 30000, 50000], custom = !opts.includes(Number(p.loan)) || F().loanCustom;
  return `<div class="block" id="loanpick"><h3>${t('loanAmt')}</h3>
    <div class="chips">${opts.map(v => `<button class="chip ${!custom && Number(p.loan) === v ? 'on' : ''}" data-act="loan" data-v="${v}">${rs(v)}</button>`).join('')}<button class="chip ${custom ? 'on' : ''}" data-act="loanOther">${t('otherAmt')}</button></div>
    ${custom ? `<div class="sub">${field('loanIn', t('loanInput'), `<div class="cc"><span>₹</span><input id="loanIn" data-bind="loan" inputmode="numeric" maxlength="8" value="${esc(p.loan)}"></div>`, Number(p.loan) > 200000 ? t('collateralNote') : '')}</div>` : ''}
    <p class="lbl">${t('purpose')}</p><div class="chips">${['seeds', 'pump', 'drip', 'solar'].map(x => `<button class="chip ${p.purpose === x ? 'on' : ''}" data-act="purpose" data-v="${x}">${t('p_' + x)}</button>`).join('')}</div></div>`;
}
function liveSummary() {
  const sc = scoreNow(), pr = premNow(), c = cover();
  return `<div class="live ${sc.level}" id="live"><div>${ring(sc.value, sc.level, 76)}</div><div><span class="badge ${sc.level}">${levelIcon(sc.level)}${t(sc.level)}</span><p><b>${t('priceYours')}: ${rs(pr.yours)}</b><br><small class="muted">${t('ruleTotal', { t: c.trigger })}</small></p></div></div>`;
}
function farmBody() {
  const f = F(), cal = calib(), c = cover(), pr = premNow();
  const miss = M.STATS.filter(s => !!M.pays(s, c) !== badYears().includes(s.year)).map(s => s.year);
  return `${liveSummary()}
  ${profileFields()}
  <div class="block"><h3>${t('byTitle')}</h3><p class="muted small">${t('byHint')}</p>
    <div class="years">${M.YEARS.map(y => `<button class="yr ${f.marks[y]}" data-act="mark" data-v="${y}"><b>${y}</b><span>${t(f.marks[y])}</span></button>`).join('')}</div>
    ${sw('village', f.useVillage, t('villageUse'), t('villageUseD', { n: M.VILLAGE_FARMERS }))}
    <div class="note">${ic('check')}<div><b>${t('matchTitle')}</b><p>${t('ruleTotal', { t: cal.trigger })} ${t('matchLine', { m: cal.matches, n: cal.of })} ${miss.length ? t('missLine', { years: miss.join(', ') }) : t('matchAll')}</p></div></div>
  </div>
  <div class="block" id="cover"><h3>${t('coverTitle')}</h3>
    <label class="lbl" for="payout">${t('payout')}: <b id="payoutV">${rs(f.payout)}</b></label>
    <input type="range" id="payout" data-bind="payout" min="10000" max="50000" step="1000" value="${f.payout}" style="--p:${(f.payout - 10000) / 400}%">
    ${sw('spell', f.spellOn, t('spellAdd'), t('spellAddD'))}
    ${f.spellOn ? `<label class="lbl" for="spellDays">${t('days', { d: f.spellDays })}</label><input type="range" id="spellDays" data-bind="spellDays" min="12" max="30" step="1" value="${f.spellDays}" style="--p:${(f.spellDays - 12) / 18 * 100}%">` : ''}
    <div class="prices"><div><small>${t('priceFull')}</small><b>${rs(pr.full)}</b><small>${t('priceFullD', { k: pr.paidYears })}</small></div><div class="you"><small>${t('priceYours')}</small><b>${rs(pr.yours)}</b><small>${t('priceYoursD', { p: Math.round(M.CROPS[prof().crop].share * 100) })}</small></div></div>
  </div>
  <div class="block"><h3>${t('greenTitle')}</h3>${['drip', 'mulch', 'millets', 'mixed'].map(g => sw('green', f.p.green[g], t('g_' + g), t('g_' + g + 'D'), g)).join('')}</div>
  <div class="block" id="pool"><h3>${t('vTitle')}</h3>${sw('pool', f.p.pool, t('pool'), t('poolD'))}</div>
  <div class="block"><h3>${t('forecast')}</h3><div class="seg">${['normal', 'below'].map(x => `<button data-act="forecast" data-v="${x}" aria-pressed="${f.forecast === x}">${t(x === 'normal' ? 'fNormal' : 'fBelow')}</button>`).join('')}</div>
    <p class="small muted">${f.forecast === 'below' ? t('advBelow') : t('advNormal')}</p></div>
  <p class="small muted center">${ic('check')} ${t('savedAuto')}</p>`;
}

// ---------- loan ----------
function loanBody() {
  const f = F(), d = loanDue(), sc = scoreNow(), p = prof();
  const intr = { on: Math.round(p.loan * M.LOAN_RATE_ON_TIME), late: Math.round(p.loan * 0.10), lender: Math.round(p.loan * M.LENDER_RATE) };
  const mx = Math.max(intr.lender, 1);
  const docs = ['aadhaar', p.tenure === 'own' ? 'land' : 'lease', 'passbook', 'photos', 'sowing', 'nodues'];
  const have = docs.filter(k => f.docs[k]).length;
  const amt = f.repay.part ? Math.min(f.repay.amount, d.left) : d.left;
  return `<div class="live ${sc.level}"><div>${ring(sc.value, sc.level, 76)}</div><div><span class="badge ${sc.level}">${levelIcon(sc.level)}${t(sc.level)}</span><p class="small">${esc(sayFor(sc))}</p></div></div>
  ${loanPicker()}
  <div class="block"><h3>${t('lrTitle')}</h3>
    <div class="money"><div><small>${t('youGet')}</small><b>${rs(p.loan)}</b></div><div class="good"><small>${t('repayOnTime')}</small><b>${rs(d.onTime)}</b><small>${t('within')}</small></div><div class="bad"><small>${t('repayLate')}</small><b>${rs(d.late)}</b></div></div>
    <p class="small muted">${t('interestNote')}</p>
    <h4>${t('compareTitle')}</h4>
    <div class="bars">${[['bankOn', intr.on, 'g'], ['bankLate', intr.late, 'a'], ['lender', intr.lender, 'r']].map(([k, v, cl]) => `<div class="bar"><span>${t(k)}</span><div><i class="${cl}" style="--w:${v / mx * 100}%"></i></div><b>${rs(v)}</b></div>`).join('')}</div>
  </div>
  <div class="block" id="repay"><h3>${t('rpTitle')}</h3><p class="small muted">${t('rpLead')}</p>
    <div class="acct">${ic('bank')}<div><b>${t('rpBank')}</b><small>${t('rpLoan')} · ${t('rpAcct')}</small></div></div>
    <div class="due"><div><small>${t('rpOut')}</small><b>${rs(d.left)}</b><small>${t('rpDue', { date: DUE.toLocaleDateString(bcpOf(L()), { day: 'numeric', month: 'long', year: 'numeric' }) })} · ${t('rpDays', { n: d.days })}</small></div><div class="pbar"><i style="--w:${d.onTime ? d.paid / d.onTime * 100 : 0}%"></i></div><small class="muted">${t('rpPaidSoFar')}: ${rs(d.paid)}</small></div>
    ${d.left > 0 ? `<p class="lbl">${t('rpHow')}</p>
    <div class="methods">${[['upi', 'phone'], ['123', 'call'], ['bank', 'bank']].map(([m, i]) => `<button class="method ${f.repay.method === m ? 'on' : ''}" data-act="method" data-v="${m}" aria-pressed="${f.repay.method === m}">${ic(i)}<b>${t('m_' + m)}</b><small>${t('m_' + m + 'D')}</small></button>`).join('')}</div>
    ${f.repay.method === 'upi' ? `<div class="seg">${[false, true].map(x => `<button data-act="part" data-v="${x}" aria-pressed="${f.repay.part === x}">${t(x ? 'rpPart' : 'rpFull')}</button>`).join('')}</div>
      ${f.repay.part ? `<label class="lbl" for="partAmt">${t('rpAmt')}: <b id="partV">${rs(amt)}</b></label><input type="range" id="partAmt" data-bind="partAmt" min="500" max="${Math.max(500, d.left)}" step="500" value="${amt}" style="--p:${(amt - 500) / Math.max(1, d.left - 500) * 100}%">` : ''}
      <button class="btn primary" data-act="pay">${ic('bank')}<span id="payLbl">${t('rpPay', { v: rs(amt) })}</span></button>`
    : f.repay.method === '123' ? `<ol class="steps"><li>${t('rp123a')}</li><li>${t('rp123b')}</li><li>${t('rp123c')}</li><li>${t('rp123d')}</li></ol><a class="btn soft" href="tel:${HELPTEL}">${ic('call')}${HELPLINE}</a>`
    : `<p class="small">${t('rpBankSteps')}</p>`}` : `<div class="note ok">${ic('check')}<p>${t('rpAllDone')}</p></div>`}
    <h4>${t('rpHistory')}</h4>
    ${f.repay.paid.length ? `<div class="hist">${f.repay.paid.slice().reverse().map(x => `<div><span>${ic('check')}</span><div><b>${rs(x.v)}</b><small>${t('rpDone')} · ${fmtDay(x.at)} · ${t('rpRef', { r: x.r })}</small></div></div>`).join('')}</div>` : `<p class="small muted">${t('rpNone')}</p>`}
    <h4>${t('rpRemind')}</h4>${sw('remind', f.repay.sms, t('rmSms'), '', 'sms')}${sw('remind', f.repay.voice, t('rmVoice'), '', 'voice')}
    <div class="note">${ic('shield')}<div><b>${t('rpSafeTitle')}</b><ul>${['sf1', 'sf2', 'sf3'].map(k => `<li>${t(k)}</li>`).join('')}</ul></div></div>
  </div>
  <div class="block" id="docs"><h3>${t('docsTitle')}</h3><p class="small muted">${t('docsHave', { h: have, n: docs.length })}</p>
    <div class="docs">${docs.map(k => `<button class="doc ${f.docs[k] ? 'on' : ''}" data-act="doc" data-v="${k}" role="checkbox" aria-checked="${!!f.docs[k]}"><i>${ic('check')}</i><span><b>${t('d_' + k)}</b><small>${t('d_' + k + 'D')}</small></span></button>`).join('')}</div>
    <p class="small muted">${t('getWhere')}</p></div>
  <div class="block"><h3>${t('safeTitle')}</h3><ul class="warn">${['w1', 'w2', 'w3', 'w4', 'w5'].map(k => `<li>${ic('alert')}<span>${t(k)}</span></li>`).join('')}</ul></div>`;
}

// ---------- rain ----------
let playing = null;
function rainBody() {
  const f = F(), c = cover(), y = f.year, s = M.yearStats(y), pay = M.pays(s, c);
  const max = Math.max(...M.STATS.map(x => x.total), c.trigger) * 1.08, W = 340, H = 190, bw = W / 12;
  const yy = v => H - 22 - v / max * (H - 34);
  const tr = M.seasonTrace(y, c), cmax = Math.max(tr.total, c.trigger) * 1.1;
  const pts = tr.days.map((d, i) => `${(i / 121 * 320 + 10).toFixed(1)},${(150 - d.cum / cmax * 130).toFixed(1)}`).join(' ');
  return `<div class="block"><h3>${t('rainT')}</h3><p class="small muted">${t('rainD')}</p>
    <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('rainT')}">
      ${M.STATS.map((s2, i) => { const p2 = M.pays(s2, c); return `<g class="b ${p2 ? 'pay' : ''} ${s2.year === y ? 'sel' : ''}" data-act="year" data-v="${s2.year}"><rect x="${i * bw + 4}" y="${yy(s2.total)}" width="${bw - 8}" height="${H - 22 - yy(s2.total)}" rx="5" style="--d:${i * 40}ms"/><text x="${i * bw + bw / 2}" y="${H - 6}" text-anchor="middle">${String(s2.year).slice(2)}</text><rect x="${i * bw}" y="0" width="${bw}" height="${H}" fill="transparent"/></g>`; }).join('')}
      <line x1="0" x2="${W}" y1="${yy(c.trigger)}" y2="${yy(c.trigger)}" class="line"/><text x="${W - 4}" y="${yy(c.trigger) - 5}" text-anchor="end" class="ltxt">${c.trigger} mm</text>
    </svg>
    <div class="legend"><span><i class="g"></i>${t('good')}</span><span><i class="r"></i>${t('resultPaid')}</span><span><i class="l"></i>${t('lgLine')}</span></div>
  </div>
  <div class="block yearcard ${pay ? 'pay' : ''}"><h3>${y}</h3><p>${t('yearDetail', { r: s.total, d: s.spell })}</p>
    <p class="big">${pay ? ic('coin') + t('paidYes', { p: rs(c.payout) }) : ic('check') + t('paidNo')}</p>
    <p class="small muted">${t('votesLg')}: ${M.VILLAGE_VOTES[y]}%</p></div>
  <div class="block"><h3>${t('sTitle')}</h3><p class="small muted">${t('sLead')}</p>
    <div class="replay"><svg viewBox="0 0 340 160"><line x1="10" x2="330" y1="${150 - c.trigger / cmax * 130}" y2="${150 - c.trigger / cmax * 130}" class="line"/><polyline points="${pts}" class="trace" id="trace" pathLength="1"/></svg>
    <div class="rstat"><span id="rday">${t('seasonDay', { d: 0, date: '' }).replace(/·.*$/, '')}</span><b id="rcum">0 mm</b></div></div>
    <button class="btn primary" data-act="play">${ic('play')}${t('play')}</button>
    <p id="rres" class="rres" aria-live="polite"></p></div>`;
}
function playSeason() {
  const f = F(), c = cover(), tr = M.seasonTrace(f.year, c), el = $('#trace'); if (!el) return;
  cancelAnimationFrame(playing);
  const dur = reduce ? 10 : 5200, t0 = performance.now(); $('#rres').textContent = '';
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), i = Math.min(121, Math.floor(k * 121)), d = tr.days[i], dd = M.dayDate(i);
    el.style.strokeDashoffset = 1 - k;
    $('#rday').textContent = t('seasonDay', { d: i + 1, date: new Date(f.year, dd.month, dd.day).toLocaleDateString(bcpOf(L()), { day: 'numeric', month: 'short' }) });
    $('#rcum').textContent = d.cum + ' mm';
    if (k < 1) playing = requestAnimationFrame(step);
    else { const hit = tr.hit; $('#rres').innerHTML = hit ? `<b class="pay">${t('resultPaid')}: ${rs(c.payout)}</b> ${hit.kind === 'total' ? t('whyTotal', { r: tr.total, t: c.trigger }) : t('whySpell', { d: c.spellDays, s: c.spellDays })}` : `<b>${t('resultGood')}</b>`; }
  };
  playing = requestAnimationFrame(step);
}

// ---------- Mitra ----------
function fillKB(text, lang) {
  const c = cover(), p = prof(), sc = scoreNow(), d = loanDue();
  return text.replace(/\{(\w+)\}/g, (_, k) => ({ score: sc.value, level: tl(lang, sc.level), loan: rs(p.loan), onTime: rs(d.onTime), trigger: c.trigger, premium: rs(M.premium(c, p).yours) }[k] ?? ''));
}
function mitraAv() { return `<span class="av"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#ffd27a"/><path d="M6 50c1-10 8-14 18-14s17 4 18 14Z" fill="#fff"/><rect x="20" y="29" width="8" height="8" rx="3" fill="#a8693f"/><ellipse cx="24" cy="24" rx="10" ry="11" fill="#b8774b"/><path d="M13 20c0-8 5-11 11-11s11 3 11 11c-3-3-6-4-11-4s-8 1-11 4Z" fill="#f28c28"/><circle cx="20" cy="24" r="1.4" fill="#2a1a10"/><circle cx="28" cy="24" r="1.4" fill="#2a1a10"/><path d="M20 29c2.4 2 5.6 2 8 0" stroke="#2a1a10" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg></span>`; }
function mitraBody() {
  const f = F(), lang = L();
  const sugg = KB.filter(k => [6, 2, 3, 13, 11, 20, 7, 14].includes(k.id)).map(k => k[lang][0]);
  const log = f.chat.length ? f.chat : [{ who: 'a', text: t('mitraHello') }];
  return `<div class="mitrahead">${mitraAv()}<div><b>${t('mitra')}</b><small>${t('mitraSub').replace(/ · .*/, '')}</small></div><a class="btn small call" href="tel:${HELPTEL}">${ic('call')}${HELPLINE}</a></div>
  <div class="chat" id="chat">${log.map((m, i) => `<div class="bub ${m.who}">${esc(m.text)}${m.who === 'a' ? `<button class="say" data-act="sayChat" data-v="${i}" aria-label="${t('listen')}">${ic('speaker')}</button>` : ''}</div>`).join('')}</div>
  <p class="lbl">${t('suggTitle')}</p><div class="sugg">${sugg.map(q => `<button data-act="ask" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div>
  <form class="askbar" data-form="ask">${canMic() ? `<button type="button" class="iconbtn mic" data-act="mic" aria-label="${t('speakQ')}">${ic('mic')}</button>` : ''}<input id="askq" name="q" placeholder="${esc(t('typeQ'))}" autocomplete="off" enterkeyhint="send"><button class="iconbtn send" aria-label="${t('send')}">${ic('send')}</button></form>
  ${sw('autoSpeak', f.autoSpeak, t('autoSpeak'))}
  <p class="small muted">${t('mitraNote')}</p>`;
}
function ask(q) {
  q = String(q || '').trim(); if (!q) return;
  const f = F(), lang = L(), hit = matchKB(q);
  const a = hit ? fillKB(hit[lang][1], lang) : t('faDefault');
  f.chat.push({ who: 'q', text: q }); save(); refresh();
  const chat = $('#chat'); chat.insertAdjacentHTML('beforeend', `<div class="bub a typing"><i></i><i></i><i></i></div>`); scrollChat();
  setTimeout(() => { f.chat.push({ who: 'a', text: a }); f.chat = f.chat.slice(-40); save(); refresh(); scrollChat(); if (f.autoSpeak) speak(a, lang); }, reduce ? 50 : 650);
}
function scrollChat() { const c = $('#chat'); if (c) c.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
let rec = null;
async function micToggle(btn) {
  if (STT) {
    try {
      const perm = await STT.requestPermissions();
      if (perm?.speechRecognition && perm.speechRecognition !== 'granted') return toast(t('micNone'));
      btn.classList.add('rec');
      const r = await STT.start({ language: bcpOf(L()), maxResults: 1, prompt: t('speakQ'), partialResults: false, popup: true });
      btn.classList.remove('rec');
      const txt = r?.matches?.[0]; if (txt) ask(txt);
    } catch { btn.classList.remove('rec'); toast(t('micNone')); }
    return;
  }
  if (rec) { rec.stop(); return; }
  rec = new SR(); rec.lang = bcpOf(L()); rec.interimResults = true; rec.maxAlternatives = 1;
  btn.classList.add('rec');
  rec.onresult = e => { const txt = [...e.results].map(r => r[0].transcript).join(' '); $('#askq').value = txt; if (e.results[e.results.length - 1].isFinal) { rec.stop(); ask(txt); } };
  rec.onerror = () => toast(t('micNone'));
  rec.onend = () => { btn.classList.remove('rec'); rec = null; };
  rec.start();
}

// ---------- account ----------
function accountScreen() {
  const u = U(), trusted = auth.isTrusted(u.phone), left = auth.backupLeft(u);
  return `<div class="shell sub"><header class="appbar"><button class="iconbtn" data-go="home" aria-label="${t('back')}">${ic('back')}</button><h1>${t('account')}</h1><span></span></header>
  <main class="content">
    <div class="card profile"><span class="avatar big">${esc(u.name.charAt(0).toUpperCase())}</span><div><b>${esc(u.name)}</b><small>+91 ${u.phone.slice(0, 5)} ${u.phone.slice(5)} · ${esc(u.village || '')}</small></div><button class="btn small soft" data-act="editProfile">${t('profile')}</button></div>
    <h3>${t('language')}</h3><div class="seg">${LANGS.map(l => `<button data-act="lang" data-v="${l.id}" aria-pressed="${L() === l.id}" lang="${l.id}">${l.name}</button>`).join('')}</div>
    <h3>${t('security')}</h3>
    <div class="list">
      <div class="li">${ic('shield')}<span><b>${t('tfaStatus')}</b><small>${t('codesLeft', { n: left })}</small></span><em class="on">${t('on')}</em></div>
      <button class="li" data-act="newCodes">${ic('key')}<span><b>${t('newCodes')}</b></span>${ic('chev')}</button>
      <button class="li" data-act="moveTfa">${ic('phone')}<span><b>${t('resetTfa')}</b></span>${ic('chev')}</button>
      <button class="li" data-act="chpw">${ic('lock')}<span><b>${t('changePw')}</b></span>${ic('chev')}</button>
      <div class="li">${ic('check')}<span><b>${trusted ? t('trustedUntil', { d: fmtDate(auth.db().trust[u.phone]) }) : t('notTrusted')}</b></span>${trusted ? `<button class="btn small soft" data-act="forget">${t('forgetDevice')}</button>` : ''}</div>
    </div>
    <h3>${t('activity')}</h3>
    <div class="list log">${(u.log || []).slice(0, 10).map(x => `<div class="li"><i class="dot ${/fail|locked/.test(x.e) ? 'bad' : ''}"></i><span><b>${t(x.e)}</b><small>${fmtDay(x.at)}</small></span></div>`).join('')}</div>
    <h3>${t('install')}</h3>
    <div class="list"><div class="li">${ic('inst')}<span><b>${standalone() ? t('installed') : t('installD')}</b>${!standalone() && isIOS ? `<small>${t('installIos')}</small>` : ''}</span>${installEvt && !standalone() ? `<button class="btn small primary" data-act="install">${t('install').split(' ')[0]}</button>` : ''}</div></div>
    <h3>${t('dataTitle')}</h3>
    <div class="list">
      <button class="li" data-act="export">${ic('download')}<span><b>${t('exportData')}</b></span>${ic('chev')}</button>
      <button class="li danger" data-act="delete">${ic('trash')}<span><b>${t('deleteAcct')}</b></span>${ic('chev')}</button>
    </div>
    <div class="note">${ic('lock')}<div><b>${t('privacyT')}</b><p>${t('privacyD')}</p></div></div>
    <h3>${t('helpT')}</h3>
    <div class="list"><a class="li" href="tel:${HELPTEL}">${ic('call')}<span><b>${t('helpline')}</b><small>${HELPLINE}</small></span>${ic('chev')}</a>
      <div class="li">${ic('info')}<span><b>${t('about')}</b><small>${t('aboutD')}</small></span></div></div>
    <button class="btn danger-o" data-act="signout">${ic('out')}${t('signOut')}</button>
    <p class="center small muted">Safe to Grow · v1.0</p>
  </main></div>`;
}

// ---------- after-render hooks ----------
const AFTER = {
  welcome() {
    const sl = $('#slides'), dots = $$('#dots i');
    sl?.addEventListener('scroll', () => { const i = Math.round(sl.scrollLeft / sl.clientWidth); dots.forEach((d, n) => d.classList.toggle('on', n === Math.abs(i))); }, { passive: true });
  },
  home: animateRings, farm: animateRings, loan(again) { animateRings(); if (!again) jumpAnchor(); },
  rain() { const el = $('#trace'); if (el) el.style.strokeDashoffset = 1; },
  mitra(again) { if (!again) setTimeout(scrollChat, 50); },
};
let anchor = '';
function jumpAnchor() { if (anchor) { const el = document.getElementById(anchor); anchor = ''; if (el) setTimeout(() => el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 350); } }
AFTER.farm = (again) => { animateRings(); if (!again) jumpAnchor(); };

// ---------- forms ----------
const FORMS = {
  async signup(f, btn) {
    const name = f.name.value.trim(), phone = auth.cleanPhone(f.mobile.value), village = f.village.value.trim(), pw1 = f.pw1.value, pw2 = f.pw2.value;
    ['name', 'mobile', 'pw1', 'pw2', 'consent'].forEach(k => setErr(k));
    if (!auth.secure()) return toast(t('eSecure'), 'bad');
    if (!f.consent.checked) setErr('consent', 'eConsent');
    if (pw2 !== pw1) setErr('pw2', 'ePwMatch');
    if (!auth.validPw(pw1)) setErr('pw1', 'ePw');
    if (!auth.validPhone(phone)) setErr('mobile', 'eMobile');
    else if (auth.user(phone)) setErr('mobile', 'eTaken');
    if (!name) setErr('name', 'eName');
    if ($$('.ferr', f).some(e => e.textContent)) return;
    busy(btn, true);
    const r = await auth.createUser({ name, phone, village, pw: pw1, farm: farm0() });
    busy(btn, false);
    if (r.err) return setErr('mobile', r.err);
    auth.db().onboarded = true; auth.persist();
    flow = { phone, secret: auth.newSecret(), mode: 'signup' }; go('tfa');
  },
  async signin(f, btn) {
    const phone = auth.cleanPhone(f.mobile.value), pw = f.pw.value;
    setErr('mobile'); setErr('form');
    if (!auth.secure()) return setErr('form', 'eSecure');
    if (!auth.validPhone(phone)) return setErr('mobile', 'eMobile');
    busy(btn, true); const r = await auth.signIn(phone, pw); busy(btn, false);
    if (r.err) { $('#e-form').textContent = t(r.err, { m: r.m }) + (r.err === 'eLogin' && r.left && r.left < 4 ? ' ' + t('triesLeft', { n: r.left }) : ''); f.pw.value = ''; f.pw.focus(); return; }
    auth.db().onboarded = true; auth.persist();
    if (r.setup) { flow = { phone, secret: auth.newSecret(), mode: 'login' }; return go('tfa'); }
    if (r.need2fa) { flow = { phone, mode: 'login' }; codeMode = 'app'; return go('code'); }
    flow = null; go('home');
  },
  async code(f, btn) {
    const v = f.otp.value.trim(); setErr('otp');
    if (!v) return setErr('otp', codeMode === 'app' ? 'eCode' : 'eBackup');
    busy(btn, true); const r = await auth.secondStep(flow.phone, v, { backup: codeMode === 'backup', trust: f.trust.checked }); busy(btn, false);
    if (r.err) { f.otp.value = ''; return setErr('otp', r.err, { m: r.m }); }
    flow = null; codeMode = 'app'; go(F().setupDone ? 'home' : 'setup');
  },
  async tfa(f, btn) {
    setErr('otp');
    busy(btn, true); const ok = await auth.enableTotp(flow.phone, flow.secret, f.otp.value); busy(btn, false);
    if (!ok) { f.otp.value = ''; return setErr('otp', 'eCode'); }
    if (flow.mode === 'move') { flow = null; toast(t('changed'), 'ok'); return go('account'); }
    flow.codes = await auth.newBackupCodes(flow.phone); go('backup');
  },
  async forgot(f, btn) {
    const phone = auth.cleanPhone(f.mobile.value), code = f.rcode.value.trim(), pw1 = f.pw1.value, pw2 = f.pw2.value;
    ['mobile', 'rcode', 'pw1', 'pw2', 'form'].forEach(k => setErr(k));
    if (pw2 !== pw1) setErr('pw2', 'ePwMatch');
    if (!auth.validPw(pw1)) setErr('pw1', 'ePw');
    if (!code) setErr('rcode', 'eCode');
    if (!auth.validPhone(phone)) setErr('mobile', 'eMobile');
    if ($$('.ferr', f).some(e => e.textContent)) return;
    busy(btn, true); const r = await auth.resetPassword(phone, code, pw1); busy(btn, false);
    if (r.err) return setErr(r.err === 'eLogin' ? 'mobile' : 'rcode', r.err, { m: r.m });
    toast(t('resetDone'), 'ok'); flow = { phone }; go('signin');
  },
  ask(f) { const q = f.q.value; f.q.value = ''; ask(q); },
};

// ---------- actions ----------
function cycleMark(v) { return v === 'good' ? 'ok' : v === 'ok' ? 'bad' : 'good'; }
const ACTS = {
  pickLang(v) { auth.db().lang = v; auth.persist(); go(auth.db().onboarded ? 'signin' : 'welcome'); },
  lang(v) { auth.db().lang = v; auth.persist(); render(); },
  eye(v, btn) { const i = $('#' + v); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; btn.setAttribute('aria-label', t(show ? 'hide' : 'show')); btn.classList.toggle('on', show); },
  codeMode() { codeMode = codeMode === 'app' ? 'backup' : 'app'; render(); },
  copy(v) { copyText(v); },
  copyCodes() { copyText(flow.codes.join('\n')); },
  dlCodes() { download('safe-to-grow-backup-codes.txt', `Safe to Grow backup codes\n+91 ${flow.phone}\n${new Date().toLocaleString()}\n\n${flow.codes.join('\n')}\n\nEach code works once. Keep them private.\n`, 'text/plain'); },
  codesDone() {
    const u = auth.user(flow.phone), mode = flow.mode; flow = null;
    if (mode === 'codes') { toast(t('codesMade'), 'ok'); return go('account'); }
    auth.startSession(u); go(u.farm?.setupDone ? 'home' : 'setup');
  },
  finishSetup() { const f = F(); f.setupDone = true; if (!f.inbox.length) { addMsg('smsWelcome'); addMsg('smsRemind'); } save(); go('home'); },
  crop(v) { F().p.crop = v; save(); refresh(); },
  water(v) { F().p.water = v; save(); refresh(); },
  acres(v) { const p = F().p; p.acres = Math.min(50, Math.max(0.5, Math.round((Number(p.acres) + Number(v)) * 2) / 2)); save(); refresh(); },
  tenure(v) { F().p.tenure = v; save(); refresh(); },
  loan(v) { F().p.loan = Number(v); F().loanCustom = false; save(); refresh(); },
  loanOther() { F().loanCustom = true; save(); refresh(); setTimeout(() => $('#loanIn')?.focus(), 30); },
  purpose(v) { F().p.purpose = v; save(); refresh(); },
  mark(v) { const f = F(); f.marks[v] = cycleMark(f.marks[v]); save(); refresh(); },
  village() { F().useVillage = !F().useVillage; save(); refresh(); },
  spell() { F().spellOn = !F().spellOn; save(); refresh(); },
  green(v) { const g = F().p.green; g[v] = !g[v]; save(); refresh(); },
  pool() { F().p.pool = !F().p.pool; save(); refresh(); },
  forecast(v) { F().forecast = v; save(); refresh(); },
  method(v) { F().repay.method = v; save(); refresh(); },
  part(v) { F().repay.part = v === 'true'; save(); refresh(); },
  remind(v) { const r = F().repay; r[v] = !r[v]; save(); refresh(); },
  doc(v) { const d = F().docs; d[v] = !d[v]; save(); refresh(); },
  say(v, btn) { if (v === 'score') speak($('#say-score').textContent, L(), btn); },
  sayChat(v, btn) { const m = F().chat[v] || { text: t('mitraHello') }; speak(m.text, L(), btn); },
  year(v) { F().year = Number(v); save(); cancelAnimationFrame(playing); refresh(); },
  play() { playSeason(); },
  ask(v) { ask(v); },
  mic(v, btn) { micToggle(btn); },
  autoSpeak() { F().autoSpeak = !F().autoSpeak; save(); refresh(); },
  hideInstall() { F().hideInstall = true; save(); refresh(); },
  async install() { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; refresh(); },
  pay() {
    const f = F(), d = loanDue(), v = f.repay.part ? Math.min(f.repay.amount, d.left) : d.left;
    openSheet(`<h2>${t('rpSheetTitle')}</h2><div class="kv"><span>${t('rpTo')}</span><b>${t('rpBank')} · ${t('rpAcct')}</b></div><div class="kv"><span>${t('rpAmount')}</span><b class="amt">${rs(v)}</b></div>
      <p class="small muted">${ic('lock')} ${t('rpNote')}</p><p class="pill warn">${t('rpSim')}</p>
      <form data-form="sheet"><button class="btn primary" type="submit">${t('rpConfirm')}</button><button class="btn ghost" type="button" data-act="closesheet">${t('rpCancel')}</button></form>`, () => {
      const r = 'STG' + String(Math.floor(100000 + Math.random() * 900000));
      f.repay.paid.push({ v, r, at: Date.now() }); const left = loanDue().left;
      addMsg('smsRepaid', { v: nf.format(v), r, l: nf.format(left) }); save(); closeSheet(); refresh(); toast(t('rpDone') + ' · ' + rs(v), 'ok'); confetti();
    });
  },
  closesheet() { closeSheet(); },
  editProfile() {
    const u = U();
    openSheet(`<h2>${t('profile')}</h2><form data-form="sheet" novalidate>${field('pname', t('yourName'), `<input id="pname" name="pname" value="${esc(u.name)}" maxlength="40">`)}${field('pvillage', t('village'), `<input id="pvillage" name="pvillage" value="${esc(u.village || '')}" maxlength="40">`)}<button class="btn primary">${t('save')}</button></form>`, f => {
      const n = f.pname.value.trim(); if (!n) return setErr('pname', 'eName');
      u.name = n; u.village = f.pvillage.value.trim(); save(); closeSheet(); render(); toast(t('changed'), 'ok');
    });
  },
  chpw() {
    openSheet(`<h2>${t('changePw')}</h2><form data-form="sheet" novalidate>${field('cpw', t('currentPw'), pwInput('cpw', 'current-password'))}${field('pw1', t('newPassword'), pwInput('pw1', 'new-password') + `<div class="meter" id="meter"><i></i><i></i><i></i><span></span></div>`, t('pwRule'))}${field('pw2', t('confirmPw'), pwInput('pw2', 'new-password'))}<button class="btn primary">${t('save')}</button></form>`, async (f, btn) => {
      ['cpw', 'pw1', 'pw2'].forEach(k => setErr(k));
      if (f.pw2.value !== f.pw1.value) return setErr('pw2', 'ePwMatch');
      if (!auth.validPw(f.pw1.value)) return setErr('pw1', 'ePw');
      busy(btn, true); const r = await auth.changePassword(U().phone, f.cpw.value, f.pw1.value); busy(btn, false);
      if (r.err) return setErr('cpw', r.err === 'eLogin' ? 'eLogin' : r.err, { m: r.m });
      closeSheet(); render(); toast(t('pwChanged'), 'ok');
    });
  },
  newCodes() { codeSheet(async () => { flow = { phone: U().phone, codes: await auth.newBackupCodes(U().phone), mode: 'codes' }; closeSheet(); go('backup'); }); },
  moveTfa() { codeSheet(() => { flow = { phone: U().phone, secret: auth.newSecret(), mode: 'move' }; closeSheet(); go('tfa'); }); },
  forget() { auth.forgetDevice(U().phone); render(); toast(t('changed'), 'ok'); },
  export() { const u = U(); download(`safe-to-grow-${u.phone}.json`, JSON.stringify(auth.exportUser(u.phone), null, 2), 'application/json'); },
  delete() {
    openSheet(`<h2>${t('deleteAcct')}</h2><p>${t('deleteWarn')}</p><form data-form="sheet" novalidate>${field('dpw', t('password'), pwInput('dpw', 'current-password'))}<button class="btn danger">${ic('trash')}${t('deleteBtn')}</button><button class="btn ghost" type="button" data-act="closesheet">${t('cancel')}</button></form>`, async (f, btn) => {
      busy(btn, true); const r = await auth.deleteUser(U().phone, f.dpw.value); busy(btn, false);
      if (r.err) return setErr('dpw', r.err, { m: r.m });
      closeSheet(); flow = null; go('signin');
    });
  },
  signout() { auth.signOut(); flow = null; closeSheet(); go('signin'); },
};
function codeSheet(then) {
  openSheet(`<h2>${t('codeTitle')}</h2><p class="muted">${t('confirmCode')}</p><form data-form="sheet" novalidate>${field('scode', t('codeOrBackup'), `<input id="scode" class="otp" name="scode" inputmode="numeric" autocomplete="one-time-code" maxlength="9">`)}<button class="btn primary">${t('verify')}</button></form>`, async (f, btn) => {
    busy(btn, true); const r = await auth.confirmWithCode(U().phone, f.scode.value.trim()); busy(btn, false);
    if (r.err) { f.scode.value = ''; return setErr('scode', r.err, { m: r.m }); }
    then();
  });
}
async function copyText(s) { try { await navigator.clipboard.writeText(s); } catch { const ta = document.createElement('textarea'); ta.value = s; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); } toast(t('copied'), 'ok'); }
function download(name, text, type) {
  if (SHARE) { SHARE.share({ title: name, text }).catch(() => copyText(text)); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function confetti() {
  if (reduce) return;
  const cols = ['#14b47c', '#ffb627', '#3d8bfd', '#7c5cff', '#ff6b5b'];
  for (let i = 0; i < 40; i++) {
    const d = document.createElement('i'); d.className = 'conf'; d.style.background = cols[i % 5]; d.style.left = (40 + Math.random() * 20) + 'vw'; document.body.append(d);
    d.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 90}vw, ${60 + Math.random() * 40}vh) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 1400 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => d.remove();
  }
}

// ---------- events ----------
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); anchor = g.dataset.anchor || ''; if (g.dataset.go === shown && anchor) return jumpAnchor(); return go(g.dataset.go); }
  const a = e.target.closest('[data-act]');
  if (a && ACTS[a.dataset.act]) { e.preventDefault(); ACTS[a.dataset.act](a.dataset.v, a); }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]'); if (!f) return;
  e.preventDefault();
  const btn = e.submitter || $('button[type=submit], button:not([type])', f);
  if (f.dataset.form === 'sheet') return sheetSubmit?.(f, btn);
  FORMS[f.dataset.form]?.(f, btn);
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'savedc') { $('#codesDone').disabled = !el.checked; return; }
  if (el.id && $('#e-' + el.id)?.textContent) setErr(el.id);
  if (el.id === 'consent') setErr('consent');
  if (el.id === 'pw1') return paintMeter(el.value);
  if (el.classList.contains('otp') && el.closest('form[data-form="code"], form[data-form="tfa"]') && /^\d{6}$/.test(el.value)) { el.form.requestSubmit(); return; }
  const b = el.dataset.bind; if (!b) return;
  const f = F();
  if (b === 'customCrop') { f.p.customCrop = el.value; save(); return paintLive(); }
  if (b === 'loan') { f.p.loan = Math.min(10000000, Number(el.value.replace(/\D/g, '')) || 0); save(); return paintLive(); }
  if (b === 'payout') { f.payout = Number(el.value); $('#payoutV').textContent = rs(f.payout); }
  if (b === 'spellDays') { f.spellDays = Number(el.value); }
  if (b === 'partAmt') { f.repay.amount = Number(el.value); $('#partV').textContent = rs(el.value); $('#payLbl').textContent = t('rpPay', { v: rs(el.value) }); }
  const mn = Number(el.min), mx = Number(el.max); el.style.setProperty('--p', ((el.value - mn) / (mx - mn || 1) * 100) + '%');
  save(); paintLive();
});
let chT = 0;
document.addEventListener('change', e => {
  const b = e.target.dataset?.bind;
  if (['payout', 'spellDays'].includes(b)) refresh();
  // Typing boxes: redraw a moment later, so a tap that caused the blur still lands on its button.
  else if (b === 'loan' && shown === 'loan') { clearTimeout(chT); chT = setTimeout(() => { if (!document.activeElement?.matches('input')) refresh(); }, 350); }
});
function paintLive() { const l = $('#live'); if (l) { l.outerHTML = liveSummary(); animateRings(); } }
function paintMeter(v) {
  const m = $('#meter'); if (!m) return;
  const s = v ? auth.pwStrength(v) : -1;
  m.dataset.s = s; $$('i', m).forEach((i, n) => i.classList.toggle('on', n <= s)); $('span', m).textContent = s < 0 ? '' : t(['pwWeak', 'pwOk', 'pwStrong'][s]);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

// pointer ripple on buttons
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn, .chip, .qa, .li, .tabbar button, .langbtn, .method, .yr, .doc');
  if (!b || reduce) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, w = document.createElement('span');
  w.className = 'ripple'; w.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  b.append(w); setTimeout(() => w.remove(), 600);
}, { passive: true });

// stay signed in only while in use
let lastTouch = 0;
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (Date.now() - lastTouch > 20000) { lastTouch = Date.now(); auth.touch(); } }, { passive: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && auth.sessionExpired()) render(); });
setInterval(() => { if (auth.sessionExpired()) render(); }, 60000);
addEventListener('online', () => TABS.includes(shown) && refresh());
addEventListener('offline', () => TABS.includes(shown) && refresh());
addEventListener('hashchange', render);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (['home', 'account'].includes(shown)) refresh(); });
addEventListener('appinstalled', () => { installEvt = null; toast(t('installed'), 'ok'); });

// offline support
if (!NATIVE && 'serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {});

render();
