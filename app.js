import { T, LANGS } from './i18n.js';
import * as M from './model.js';
import { RAIN } from './rain.js';
import { KB, matchKB } from './kb.js';

{
// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('en-IN');
const rs = n => '₹' + nf.format(Math.round(n));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const ROUTES = ['home', 'farmer', 'two-farmers', 'basic-phone', 'village', 'insurer'];
const NAVKEY = { home: 'nav_home', farmer: 'nav_farmer', 'two-farmers': 'nav_two', 'basic-phone': 'nav_phone', village: 'nav_village', insurer: 'nav_insurer' };
const HELPLINE = '040 4590 0289', HELPDIGITS = '04045900289', HELPTEL = '+914045900289';

const DEFAULTS = {
  lang: 'en', step: 0,
  p: { name: 'Ravi', crop: 'cotton', customCrop: '', water: 'med', acres: 3, tenure: 'own', loan: 20000, loanCustom: false, purpose: 'seeds', green: {}, pool: false },
  marks: { 2014: 'ok', 2015: 'bad', 2016: 'bad', 2017: 'ok', 2018: 'bad', 2019: 'good', 2020: 'good', 2021: 'ok', 2022: 'good', 2023: 'bad', 2024: 'good', 2025: 'good' },
  useVillage: true, custom: false,
  cover: { payout: 25000, trigger: 565, spellOn: false, spellDays: 21 },
  forecast: 'normal', docs: { aadhaar: true, passbook: true }, quiz: {},
  seasonYear: 2023, forced: [], helper: false, queue: 4, registered: 23,
  disputes: [], pot: 0, ivr: { st: 'idle', yi: 0, lang: 'te', dial: '' }, sms: ['welcome'], phoneVoice: true,
  repay: { method: 'upi', part: false, amount: 5000, paid: [], sms: true, voice: true },
  voice: 'auto', autoSpeak: true,
};
const KEY = 'safe-to-grow-v2';
let S = structuredClone(DEFAULTS);
function merge(d) {
  if (!d || typeof d !== 'object') return;
  S = { ...structuredClone(DEFAULTS), ...d, repay: { ...DEFAULTS.repay, ...(d.repay || {}) }, p: { ...DEFAULTS.p, ...(d.p || {}) }, cover: { ...DEFAULTS.cover, ...(d.cover || {}) }, ivr: { ...DEFAULTS.ivr, ...(d.ivr || {}) } };
}
try { merge(JSON.parse(localStorage.getItem(KEY))); } catch {}
let saveT = 0;
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }, 150); }

const tl = (lang, k, v = {}) => (T[lang]?.[k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');
const t = (k, v) => tl(S.lang, k, v);
const bcpOf = l => LANGS.find(x => x.id === l).bcp;
const bcp = () => bcpOf(S.lang);
const fmtDate = (y, i) => { const d = M.dayDate(i); return new Date(y, d.month, d.day).toLocaleDateString(bcp(), { day: 'numeric', month: 'short' }); };
const listYears = ys => ys.join(', ');

// ---------- icons ----------
const P = {
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  speaker: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 18Z"/>',
  rain: '<path d="M7 14h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 14Z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  check: '<path d="M4.5 12.5l5 5 10-11"/>',
  alert: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10 5.5h4M10 18h4"/>',
  call: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14.2a5.5 5.5 0 0 1 5.5 5.8"/>',
  leaf: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15Z"/><path d="M5 19c4-5 7-7 11-10"/>',
  doc: '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>',
  bank: '<path d="M3 9.5 12 4l9 5.5M5 10v8M10 10v8M14 10v8M19 10v8M3 20.5h18"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.3"/><path d="M5.5 16.5a3.6 3.6 0 0 1 7 0M14.5 10h4M14.5 13.5h4"/>',
  camera: '<path d="M4 7.5h3.5L9 5h6l1.5 2.5H20v11H4z"/><circle cx="12" cy="13" r="3.3"/>',
  sprout: '<path d="M12 21v-8"/><path d="M12 13c-5 0-7-3-7-7 5 0 7 3 7 7Z"/><path d="M12 11c0-4 2-7 7-7 0 4-2 7-7 7Z"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>', pause: '<path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>', coin: '<circle cx="12" cy="12" r="8.5"/><path d="M9 8.5h6M9 11.5h6M12.5 8.5c2 0 2 6-1.5 6L15 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', drop: '<path d="M12 3c4 5 6.5 8.5 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 11.5 8 8 12 3Z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', send: '<path d="M4 12 20 4l-6 16-3-7z"/>',
  cotton: '<circle cx="12" cy="9" r="3.5"/><circle cx="8" cy="12.5" r="3"/><circle cx="16" cy="12.5" r="3"/><path d="M12 15v6M9 21h6"/>',
  redgram: '<path d="M6 18c2-8 6-12 12-13-1 7-5 11-12 13Z"/><circle cx="11" cy="13.5" r="1.3"/><circle cx="14" cy="10.5" r="1.3"/>',
  jowar: '<path d="M12 21V11"/><ellipse cx="12" cy="7" rx="3.2" ry="4.5"/><path d="M12 15c-3-1-5-3-6-5M12 17c3-1 5-3 6-5"/>',
  groundnut: '<path d="M9 4.5c3-1 6 1 5.5 4-.3 1.6.8 2.6 1.6 3.6 2 2.5.5 7-3.6 7.4-3.4.3-5.6-2.6-4.7-5.4.4-1.4-.3-2.4-1-3.6C5.6 8.2 6.5 5.4 9 4.5Z"/>',
  paddy: '<path d="M12 21V8M8 21c0-6 1-9 4-13M16 21c0-6-1-9-4-13"/><path d="M12 8c-1.5-1-2-3-1.5-5M12 8c1.5-1 2-3 1.5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};
const ic = (n, c = 'icon') => `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.sprout}</svg>`;
const levelIcon = l => ic(l === 'safe' ? 'check' : l === 'careful' ? 'alert' : 'x');
let avN = 0;
// Mitra's face: a friendly village helper with an orange turban.
function mitraAv() {
  const id = 'mc' + (++avN);
  return `<span class="av"><svg viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="24" cy="24" r="24"/></clipPath></defs><g clip-path="url(#${id})">
    <circle cx="24" cy="24" r="24" fill="#ffd27a"/><path d="M6 50c1-10 8-14 18-14s17 4 18 14Z" fill="#fff"/><path d="M19 36l5 6 5-6" fill="none" stroke="#14b47c" stroke-width="2"/>
    <rect x="20" y="29" width="8" height="8" rx="3" fill="#a8693f"/><ellipse cx="24" cy="24" rx="10" ry="11" fill="#b8774b"/>
    <path d="M13 20c0-8 5-11 11-11s11 3 11 11c-3-3-6-4-11-4s-8 1-11 4Z" fill="#f28c28"/><path d="M16 14c4-3 12-3 16 0" stroke="#d8701a" stroke-width="2" fill="none"/>
    <circle cx="20" cy="24" r="1.4" fill="#2a1a10"/><circle cx="28" cy="24" r="1.4" fill="#2a1a10"/><path d="M20 29c2.4 2 5.6 2 8 0" stroke="#2a1a10" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M19.5 31.5c2.8-1 6.2-1 9 0" stroke="#3a2416" stroke-width="2" fill="none" stroke-linecap="round"/></g></svg></span>`;
}

// ---------- derived state ----------
function badYears() {
  if (!S.useVillage) return M.YEARS.filter(y => S.marks[y] === 'bad');
  const n = M.VILLAGE_FARMERS;
  return M.YEARS.filter(y => (M.VILLAGE_VOTES[y] / 100 * n + (S.marks[y] === 'bad' ? 1 : 0)) / (n + 1) >= 0.5);
}
const calib = () => M.calibrate(badYears());
function cover() {
  if (S.custom) return { ...S.cover };
  const c = calib();
  return { payout: S.cover.payout, trigger: c.trigger, spellOn: c.spellOn, spellDays: c.spellDays };
}
const WATER = { low: 0.6, med: 0.9, high: 1.2 };
function prof() {
  M.CROPS.custom = { gross: 40000, cost: 20000, sens: WATER[S.p.water] || 0.9, share: 0.02 };
  return { ...S.p, loan: Number(S.p.loan) || 0, acres: Number(S.p.acres) || 1 };
}
const cropName = (p = S.p, lang = S.lang) => p.crop === 'custom' ? (String(p.customCrop || '').trim() || tl(lang, 'otherCrop')) : tl(lang, 'c_' + p.crop);
const cropIcon = c => (c === 'custom' ? 'sprout' : c);
const scoreNow = () => M.score(prof(), cover(), S.forecast);
function sayFor(sc, lang = S.lang) {
  const loan = rs(prof().loan);
  if (sc.level === 'safe') return tl(lang, 'saySafe', { loan, self: sc.selfYears, ins: sc.insuredYears ? listYears(sc.rows.filter(r => !r.selfRepay && r.repaid).map(r => r.year)) : '—' });
  return tl(lang, sc.level === 'careful' ? 'sayCareful' : 'sayRisky', { fail: sc.failYears.length });
}

// ---------- DOM patching: keeps elements alive so CSS transitions play ----------
function morph(el, html) {
  const tpl = document.createElement('template'); tpl.innerHTML = html;
  patchKids(el, tpl.content);
}
function same(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return false;
  if (a.nodeType !== 1) return true;
  return a.id === b.id && a.getAttribute('data-k') === b.getAttribute('data-k');
}
function patchKids(a, b) {
  const an = [...a.childNodes].filter(n => !(n.nodeType === 1 && n.classList.contains('ripple'))), bn = [...b.childNodes];
  bn.forEach((y, i) => {
    const x = an[i];
    if (!x) a.appendChild(y);
    else if (!same(x, y)) a.replaceChild(y, x);
    else if (x.nodeType !== 1) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; }
    else patchEl(x, y);
  });
  for (let i = bn.length; i < an.length; i++) an[i].remove();
}
function patchEl(x, y) {
  const keep = x.hasAttribute('data-keep');
  if (!keep) for (const { name } of [...x.attributes]) if (!y.hasAttribute(name) && !(name === 'open' && x.tagName === 'DETAILS')) x.removeAttribute(name);
  for (const { name, value } of [...y.attributes]) if (x.getAttribute(name) !== value && !(keep && (name === 'class' || name === 'style'))) x.setAttribute(name, value);
  if (x.tagName === 'INPUT') {
    if (x !== document.activeElement && 'value' in x && x.type !== 'checkbox') x.value = y.getAttribute('value') ?? '';
    if (x.type === 'checkbox') x.checked = y.hasAttribute('checked');
    return;
  }
  if (keep) return;
  patchKids(x, y);
}

// ---------- capabilities: voice out, voice in, ask Claude ----------
const caps = { tts: null, dict: null, sample: null };
const use = n => (window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null));
use('tts').then(x => { caps.tts = x; paintVoices(); });
use('sample').then(x => { caps.sample = x; });
let dictText = '', dictLive = '', dictFor = 'farm';
use('dictation').then(x => {
  caps.dict = x; if (!x) return;
  x.onPartial(({ text }) => { dictLive = text; paintDict(); });
  x.onFinal(({ text }) => { dictText = (dictText + ' ' + text).trim(); dictLive = ''; paintDict(); });
  x.onState(({ state }) => {
    const on = state === 'listening';
    if (dictFor === 'ask' || dictFor === 'call') {
      const btn = $(dictFor === 'ask' ? '#askmic' : '#callmic'); btn?.classList.toggle('on', on);
      if (!on && dictText) { const q = dictText; dictText = ''; dictLive = ''; if (dictFor === 'ask') ask(q, true); else callAsk(q); }
      return;
    }
    $('#micbtn')?.classList.toggle('on', on);
    const st = $('#micstate'); if (st) st.textContent = on ? t('micListening') : '';
    if (!on && dictText) understand(dictText);
  });
  if (route() === 'farmer' && S.step === 0) render();
});
function paintDict() {
  const txt = (dictText + ' ' + dictLive).trim();
  if (dictFor === 'farm') { const el = $('#mictext'); if (el) el.textContent = txt; }
  else { const i = $(dictFor === 'ask' ? '#askq' : '#callq'); if (i) i.value = txt; }
}

// ---------- speaking like a real person ----------
// Browsers ship natural Indian voices (Edge: Microsoft Shruti/Mohan Telugu, Swara/Madhur Hindi, Neerja English India; Chrome: Google తెలుగు / हिन्दी).
// We prefer those. For English with no en-IN voice, a Hindi voice reads English with an Indian accent.
const synth = window.speechSynthesis;
let voices = [];
const normLang = l => String(l || '').replace('_', '-').toLowerCase();
function loadVoices() { voices = synth?.getVoices?.() || []; paintVoices(); }
if (synth) { loadVoices(); synth.addEventListener?.('voiceschanged', loadVoices); }
const vRank = v => (/natural|online|neural|wavenet|premium|enhanced/i.test(v.name) ? 6 : 0) + (/google/i.test(v.name) ? 3 : 0) + (/neerja|swara|shruti|mohan|prabhat|madhur|heera|kalpana|lekha|rishi|veena/i.test(v.name) ? 2 : 0);
function voiceList(lang) {
  const want = normLang(bcpOf(lang));
  const exact = voices.filter(v => normLang(v.lang) === want);
  const extra = lang === 'en' ? voices.filter(v => normLang(v.lang) === 'hi-in') : [];
  return [...exact.sort((a, b) => vRank(b) - vRank(a)), ...extra.sort((a, b) => vRank(b) - vRank(a))];
}
function pickVoice(lang) {
  const list = voiceList(lang);
  if (S.voice && S.voice !== 'auto' && S.voice !== 'claude') { const v = list.find(v => v.voiceURI === S.voice); if (v) return v; }
  return list[0] || null;
}
const MONEY = { en: 'rupees', hi: 'रुपये', te: 'రూపాయలు' }, MM = { en: 'millimetres', hi: 'मिलीमीटर', te: 'మిల్లీమీటర్లు' };
function speakable(text, lang) {
  return String(text).replace(/[*_#•]/g, '').replace(/₹\s?([\d,]+)/g, (_, n) => `${n} ${MONEY[lang]}`).replace(/(\d)\s?mm\b/g, `$1 ${MM[lang]}`).replace(/\s+/g, ' ').trim();
}
let speakingBtn = null;
function markSpeaking(btn, on) { if (speakingBtn && speakingBtn !== btn) speakingBtn.classList.remove('speaking'); speakingBtn = on ? btn : null; btn?.classList.toggle('speaking', on); }
// parts: [[text, lang], ...] spoken one after another
function speakParts(parts, btn) {
  parts = parts.filter(([x]) => x);
  if (!parts.length) return;
  synth?.cancel?.();
  markSpeaking(btn, true);
  const done = () => markSpeaking(btn, false);
  const useClaude = S.voice === 'claude' || parts.some(([, l]) => !pickVoice(l));
  if (useClaude && caps.tts) {
    (async () => { for (const [x, l] of parts) { try { await caps.tts.speak(speakable(x, l), { language: bcpOf(l) }); } catch { try { await caps.tts.speak(speakable(x, l), { language: l }); } catch { browserSay([[x, l]], done); return; } } } done(); })();
    return;
  }
  browserSay(parts, done);
}
function browserSay(parts, done) {
  if (!synth) { done(); return toast(t('voiceOff')); }
  const queue = [];
  for (const [x, l] of parts) {
    const v = pickVoice(l);
    if (!v && l !== 'en') { toast(t('voiceOff')); continue; }
    // Short sentences sound more natural and avoid browsers cutting long speech.
    for (const s of speakable(x, l).split(/(?<=[.!?।])\s+/)) if (s.trim()) {
      const u = new SpeechSynthesisUtterance(s); u.lang = v ? v.lang : bcpOf(l); if (v) u.voice = v;
      u.rate = l === 'te' ? 0.92 : 0.96; u.pitch = 1.02; queue.push(u);
    }
  }
  if (!queue.length) return done();
  queue.at(-1).onend = done; queue.at(-1).onerror = done;
  queue.forEach(u => synth.speak(u));
}
const speak = (text, lang = S.lang, btn) => speakParts([[text, lang]], btn);
const listenBtn = id => `<button class="listen" type="button" data-act="say" data-id="${id}">${ic('speaker')}${t('listen')}</button>`;

let toastT = 0;
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3200); }

// ---------- little celebrations ----------
function confetti() {
  if (reduce) return;
  const box = document.createElement('div'); box.className = 'confetti'; document.body.appendChild(box);
  const cols = ['#14b47c', '#ffb627', '#3d8bfd', '#ff6b5b', '#7c5cff', '#0e8a5f'];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i'); p.style.background = cols[i % cols.length];
    p.style.left = '50%'; p.style.top = '45%'; box.appendChild(p);
    const a = Math.random() * Math.PI * 2, d = 160 + Math.random() * 320;
    p.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d * 0.7 - 80}px) rotate(${Math.random() * 540}deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${Math.cos(a) * d * 1.1}px, ${Math.sin(a) * d * 0.7 + 260}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1600 + Math.random() * 800, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
  }
  setTimeout(() => box.remove(), 2600);
}
let actx = null;
function tone(freqs, ms, vol = 0.05) {
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const g = actx.createGain(); g.gain.value = vol; g.connect(actx.destination);
    const now = actx.currentTime; g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
    freqs.forEach(f => { const o = actx.createOscillator(); o.frequency.value = f; o.connect(g); o.start(now); o.stop(now + ms / 1000); });
  } catch {}
}
const DTMF = { 1: [697, 1209], 2: [697, 1336], 3: [697, 1477], 4: [770, 1209], 5: [770, 1336], 6: [770, 1477], 7: [852, 1209], 8: [852, 1336], 9: [852, 1477], '*': [941, 1209], 0: [941, 1336], '#': [941, 1477] };

// ---------- animated illustrations ----------
const PLANT = '<path class="stem" d="M0 0V-36" stroke-width="3" stroke-linecap="round" fill="none"/><path class="plant" d="M0-8C-15-11-20-24-18-30-7-27-2-19 0-8Z"/><path class="plant" d="M0-16C15-19 20-32 18-38 7-35 2-27 0-16Z"/><path class="plant" d="M0-26C-10-30-12-40-9-46-3-41 0-35 0-26Z"/>';
const CLOUD = (x, y, s, fill = '#fff') => `<path transform="translate(${x} ${y}) scale(${s})" d="M10 40h80a18 18 0 0 0 0-36 26 26 0 0 0-48-8A20 20 0 0 0 10 40Z" fill="${fill}"/>`;
function rays(cx, cy, r1, r2, n = 12) { let d = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; d += `M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)}L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)}`; } return d; }
function drops(x0, x1, y, n) { let s = ''; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * ((i * 37) % n) / n; s += `<path class="drop" style="--d:-${((i * 0.29) % 1.2).toFixed(2)}s" d="M${x.toFixed(0)} ${y + (i % 3) * 6}l-3 10" stroke="#3d8bfd" stroke-width="2.4" stroke-linecap="round"/>`; } return s; }

function heroScene() {
  let plants = '', k = 0;
  [[392, 0.5, 14, '#3fae74'], [415, 0.65, 12, '#34a46b'], [446, 0.82, 10, '#2b9a62'], [488, 1.05, 8, '#22905a']].forEach(([y, s, n, col], r) => {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 + (r % 2) * 0.35) * 600 / n;
      if (r === 3 && x > 410 && x < 540) continue; // room for the farmer
      plants += `<g transform="translate(${x.toFixed(1)} ${y}) scale(${s})"><g class="sway" style="--d:-${((k++ * 0.41) % 3).toFixed(2)}s"><path d="M0 0V-36" stroke="#1f7a4b" stroke-width="3" stroke-linecap="round"/><path d="M0-8C-15-11-20-24-18-30-7-27-2-19 0-8Z" fill="${col}"/><path d="M0-16C15-19 20-32 18-38 7-35 2-27 0-16Z" fill="${col}"/><circle cy="-40" r="6" fill="#fff" stroke="#e6ece9"/><circle cx="-6" cy="-36" r="4.5" fill="#fff" stroke="#e6ece9"/><circle cx="6" cy="-36" r="4.5" fill="#fff" stroke="#e6ece9"/></g></g>`;
    }
  });
  let furrows = '';
  for (let i = -4; i <= 12; i++) furrows += `<path d="M${300 + (i - 4) * 18} 372 L${300 + (i - 4) * 110} 500" stroke="#5cb886" stroke-width="2" opacity=".55"/>`;
  return `<svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g class="layer" data-depth="3"><g transform="translate(478 96)"><g class="spin"><path d="${rays(0, 0, 50, 70)}" stroke="#ffc93c" stroke-width="5" stroke-linecap="round"/></g><circle r="40" fill="#ffc93c"/><circle r="40" fill="url(#sunG)"/></g></g>
    <defs><radialGradient id="sunG" cx=".35" cy=".35"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#ffb627" stop-opacity="0"/></radialGradient></defs>
    <g class="layer" data-depth="6">
      <g class="drift" style="--d:-12s">${CLOUD(0, 60, 1)}</g>
      <g class="drift slow" style="--d:-48s">${CLOUD(0, 130, 0.7)}</g>
      <g class="drift slow" style="--d:-22s"><g>${CLOUD(0, 30, 0.85, '#dce8f5')}${drops(14, 78, 70, 7)}</g></g>
      <g class="bird"><path class="flap" d="M0 0q7-7 14 0q7-7 14 0" stroke="#2f463d" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>
      <g class="bird" style="--d:-7s"><path class="flap" d="M0 0q5-5 10 0q5-5 10 0" stroke="#2f463d" stroke-width="2" fill="none" stroke-linecap="round"/></g>
    </g>
    <g class="layer" data-depth="9">
      <path d="M0 300C110 238 230 258 330 282 430 304 510 250 600 266V500H0Z" fill="#c9ecd7"/>
      <path d="M0 338C150 292 290 326 420 304 500 292 560 302 600 312V500H0Z" fill="#a3dcbb"/>
      <g transform="translate(96 268)">
        <g class="smoke" style="--d:0s"><circle cx="52" cy="-6" r="5" fill="#fff"/></g><g class="smoke" style="--d:-2s"><circle cx="52" cy="-6" r="4" fill="#fff"/></g>
        <rect x="46" y="0" width="10" height="16" fill="#c45a44"/>
        <rect x="0" y="22" width="70" height="44" rx="3" fill="#fff4e0"/><path d="M-8 26L35 0 78 26Z" fill="#e5735a"/>
        <rect x="27" y="40" width="16" height="26" rx="2" fill="#8a5a3c"/><rect x="8" y="34" width="12" height="11" rx="2" fill="#7fc3ff"/><rect x="50" y="34" width="12" height="11" rx="2" fill="#7fc3ff"/>
      </g>
      <g transform="translate(236 292)"><rect x="-4" y="0" width="8" height="28" fill="#8a5a3c"/><circle cy="-8" r="24" fill="#4cb27a"/><circle cx="-14" cy="2" r="16" fill="#3fa46c"/><circle cx="14" cy="0" r="17" fill="#45ab73"/></g>
    </g>
    <g class="layer" data-depth="14">
      <path d="M0 372C200 352 400 360 600 356V500H0Z" fill="#74cb97"/>
      ${furrows}
      ${plants}
      <g transform="translate(476 470)">
        <ellipse cx="0" cy="26" rx="34" ry="6" fill="#000" opacity=".1"/>
        <path d="M-9 0l-4 26h8l3-16 3 16h8l-4-26Z" fill="#fff"/><path d="M-13 26h8v3h-9ZM5 26h8l1 3h-9Z" fill="#6b4226"/>
        <path d="M-16-42c0-6 32-6 32 0l3 44h-38Z" fill="#fdfdfb" stroke="#e4e9e6"/>
        <path d="M-16-36l-8 26" stroke="#b8774b" stroke-width="6" stroke-linecap="round"/>
        <g class="wave"><path d="M16-38l14-22" stroke="#b8774b" stroke-width="6" stroke-linecap="round"/><rect x="24" y="-74" width="11" height="17" rx="2" fill="#0f2a22"/><rect x="26" y="-72" width="7" height="10" rx="1" fill="#7fe0b5"/></g>
        <rect x="-4" y="-50" width="8" height="8" fill="#a8693f"/><ellipse cx="0" cy="-60" rx="11" ry="12" fill="#b8774b"/>
        <path d="M-13-64c0-12 26-12 26 0-6-3-20-3-26 0Z" fill="#f28c28"/><path d="M-12-66c4-6 20-6 24 0" stroke="#d8701a" stroke-width="2" fill="none"/>
        <path d="M-6-53c3 2 9 2 12 0" stroke="#3a2416" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <circle cx="-4" cy="-61" r="1.3" fill="#2a1a10"/><circle cx="4" cy="-61" r="1.3" fill="#2a1a10"/>
      </g>
    </g>
  </svg>`;
}

function fieldSvg() {
  let plants = '', k = 0;
  [[150, 0.5, 14], [170, 0.64, 12], [196, 0.8, 10], [236, 1, 8]].forEach(([y, s, n], r) => {
    for (let i = 0; i < n; i++) plants += `<g transform="translate(${((i + 0.5 + (r % 2) * 0.3) * 600 / n).toFixed(1)} ${y}) scale(${s})"><g class="grow"><g class="sway" style="--d:-${((k++ * 0.37) % 3).toFixed(2)}s">${PLANT}</g></g></g>`;
  });
  return `<svg viewBox="0 0 600 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect class="skyc" width="600" height="250" fill="#ffdca0" opacity="0"/>
    <g transform="translate(530 50)"><g class="spin"><path d="${rays(0, 0, 32, 44)}" stroke="#ffc93c" stroke-width="4" stroke-linecap="round"/></g><circle r="25" fill="#ffc93c"/></g>
    <g class="drift slow" style="--d:-30s">${CLOUD(0, 24, 0.7)}</g>
    <g class="rainset">${CLOUD(110, 20, 0.95, '#cfdced')}${drops(120, 196, 60, 12)}${CLOUD(330, 30, 0.75, '#d8e3f0')}${drops(338, 392, 62, 8)}</g>
    <path class="soilc" d="M0 136C150 128 450 132 600 136V250H0Z" fill="#8a6542"/>
    <g stroke="#6d4f33" stroke-width="1.5" opacity=".35">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<path d="M${300 + (i - 5) * 24} 136L${300 + (i - 5) * 130} 250"/>`).join('')}</g>
    <g class="cracks" stroke="#6b4a22" stroke-width="1.6" fill="none" opacity="0" stroke-linecap="round"><path d="M40 214l14 8 6 14M54 222l12-4M300 226l-10 10 4 8M290 236l-14 2M470 200l10 9-4 12M480 209l12 2M160 190l8 10M150 240l10-8 10 4"/></g>
    <g class="plants">${plants}</g>
  </svg>`;
}
const healthOf = v => Math.max(0.08, Math.min(1, (v - 30) / 70));
function setField(box, h, rain) {
  if (!box) return;
  const hue = 38 + 107 * h, light = 50 - 10 * h;
  box.style.setProperty('--leaf', `hsl(${hue.toFixed(0)} 58% ${light.toFixed(0)}%)`);
  box.style.setProperty('--stem', `hsl(${(hue - 6).toFixed(0)} 50% ${(light - 14).toFixed(0)}%)`);
  box.style.setProperty('--g', (0.5 + 0.5 * h).toFixed(3));
  const c = box.querySelector('.cracks'); if (c) c.style.opacity = Math.max(0, 1 - h * 2.2).toFixed(2);
  const sk = box.querySelector('.skyc'); if (sk) sk.style.opacity = ((1 - h) * 0.6).toFixed(2);
  const so = box.querySelector('.soilc'); if (so) { const m = (a, b) => Math.round(a + (b - a) * (1 - h)); so.setAttribute('fill', `rgb(${m(138, 205)},${m(101, 166)},${m(66, 108)})`); }
  box.classList.toggle('raining', !!rain);
}

// ---------- motion helpers ----------
let io = null, firstPaint = true;
function revealAll(animate) {
  const els = $$('.rv:not(.in)');
  if (!animate || reduce || !('IntersectionObserver' in window)) { els.forEach(e => { e.classList.add('in'); onIn(e, false); }); return; }
  io?.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); onIn(e.target, true); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  els.forEach(e => io.observe(e));
}
function onIn(el, animate) {
  [el, ...$$('[data-count]', el)].filter(x => x.dataset?.count != null).forEach(x => countUp(x, animate));
  $$('[data-grow]', el).forEach(s => s.classList.toggle('growbars', animate));
  $$('[data-dash]', el).forEach(c => { c.style.strokeDashoffset = c.dataset.dash; });
}
function countUp(el, animate, from = 0) {
  const to = Number(el.dataset.count), fmt = el.dataset.fmt, suf = el.dataset.suf || '';
  const show = v => { el.textContent = (fmt === 'rs' ? rs(v) : nf.format(Math.round(v))) + suf; };
  if (!animate || reduce || from === to) return show(to);
  const t0 = performance.now(), dur = 1200;
  const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); show(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
// Ripple from the exact touch point.
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('.btn,.chip,.crops button,.year,.methods button');
  if (!b || reduce) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, sp = document.createElement('span');
  sp.className = 'ripple'; sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  b.appendChild(sp); setTimeout(() => sp.remove(), 650);
});
// Cards tilt toward the pointer.
document.addEventListener('pointermove', e => {
  if (!finePointer || reduce) return;
  const c = e.target.closest?.('.feat');
  $$('.feat').forEach(f => { if (f !== c) { f.style.removeProperty('--rx'); f.style.removeProperty('--ry'); } });
  if (c) { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg'); c.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg'); }
  const sc = e.target.closest?.('.scene');
  if (sc) { const r = sc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; $$('[data-depth]', sc).forEach(l => { const d = Number(l.dataset.depth); l.style.transform = `translate(${(-x * d * 2).toFixed(1)}px, ${(-y * d).toFixed(1)}px)`; }); }
}, { passive: true });
// Scroll progress and header shadow.
let scrollRaf = 0;
addEventListener('scroll', () => {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => {
    scrollRaf = 0; const h = document.documentElement, max = h.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max > 0 ? (scrollY / max).toFixed(4) : 0})`;
    document.body.classList.toggle('scrolled', scrollY > 8);
  });
}, { passive: true });

// ---------- routing and shell ----------
const route = () => { const h = location.hash.slice(1); return ROUTES.includes(h) ? h : 'home'; };
let navLang = '', lastRoute = null;
function moveInd(box, el) { const ind = box?.querySelector('.ind'); if (!ind || !el) return; ind.style.width = el.offsetWidth + 'px'; ind.style.transform = `translateX(${el.offsetLeft}px)`; }
function renderShell() {
  document.documentElement.lang = S.lang;
  const r = route();
  if (navLang !== S.lang) {
    $('#nav').innerHTML = `<div class="in"><span class="ind"></span>${ROUTES.map(x => `<a href="#${x}" data-r="${x}">${t(NAVKEY[x])}</a>`).join('')}</div>`;
    $('#lang').innerHTML = `<span class="ind"></span>` + LANGS.map(l => `<button type="button" data-act="lang" data-v="${l.id}" title="${l.name}" lang="${l.id}">${l.label}</button>`).join('');
    navLang = S.lang;
  }
  $$('#nav a').forEach(a => { if (a.dataset.r === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $$('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.lang));
  requestAnimationFrame(() => { const a = $(`#nav a[data-r="${r}"]`); moveInd($('#nav .in'), a); a?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' }); moveInd($('#lang'), $('#lang button[aria-pressed=true]')); });
  morph($('#helperbar'), S.helper ? `<div class="helper"><div class="wrap">${ic('users')}<b>${t('helperBar', { n: S.registered })}</b><span>${S.queue ? t('queued', { n: S.queue }) : t('synced')}</span>${S.queue ? `<button class="btn sm dark" data-act="sync" type="button">${t('sync')}</button>` : ''}<button class="btn sm ghost" data-act="helper" type="button">${t('helperExit')}</button></div></div>` : '');
  morph($('#foot'), `<div class="wrap"><div><a class="brand" href="#home"><span class="logo"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V15" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M16 18c-6 0-9-4-9-10 6 0 9 4 9 10Z" fill="#fff" opacity=".85"/><path d="M16 15c0-6 3-10 9-10 0 6-3 10-9 10Z" fill="#fff"/></svg></span><span>Safe to Grow</span></a><p>${t('footAbout')}</p></div><p>${t('footData')}<br><span class="source">${t('rainSource')}</span></p></div>`);
  const ab = $('#askbtn'); ab.hidden = false;
  morph(ab, `${mitraAv()}<span class="lbl"><b>${t('askMitra')}</b><small>${t('mitraSub')}</small></span>`);
  ab.setAttribute('aria-label', t('askMitra'));
}
let timer = 0;
function viewHtml(r) { return ({ home, farmer, 'two-farmers': twoFarmers, 'basic-phone': basicPhone, village, insurer })[r](); }
function renderMain(fresh, animate = fresh) {
  const r = route(), main = $('#main');
  if (fresh || !main.firstElementChild?.classList.contains('view')) {
    clearInterval(timer); playing = false; io?.disconnect();
    main.innerHTML = `<div class="view">${viewHtml(r)}</div>`;
  } else morph(main.firstElementChild, viewHtml(r));
  after[r]?.(fresh);
  revealAll(!!animate);
}
function render(fresh = false) { renderShell(); renderMain(fresh); save(); }
function navigate(fn, dir) {
  document.documentElement.dataset.dir = dir;
  if (document.startViewTransition && !reduce && !firstPaint) {
    document.startViewTransition(() => { fn(); });
  } else { fn(); if (!firstPaint && !reduce) $('#main .view')?.classList.add('enter'); }
  firstPaint = false;
}
addEventListener('hashchange', () => {
  const r = route(), dir = lastRoute && ROUTES.indexOf(r) < ROUTES.indexOf(lastRoute) ? 'back' : 'fwd';
  lastRoute = r; sheet = null;
  navigate(() => { scrollTo({ top: 0, behavior: 'instant' }); render(true); }, dir);
});

// ---------- HOME ----------
function home() {
  const sc = scoreNow(), c = cover(), cal = calib();
  const below = M.STATS.filter(s => s.total < c.trigger).length;
  const bad = M.YEARS.filter(y => M.VILLAGE_VOTES[y] >= 50);
  const miss = M.STATS.find(s => bad.includes(s.year) && s.total >= c.trigger) || M.STATS[2];
  const R = 22, C = 2 * Math.PI * R;
  const words = t('heroTitle').split(' ').map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(' ');
  const feats = [['farmer', 'sprout', 'g', 'nav_farmer', 'fd_farmer'], ['two-farmers', 'users', 's', 'nav_two', 'fd_two'], ['basic-phone', 'call', 'y', 'nav_phone', 'fd_phone'], ['farmer', 'bank', 'p', 'rpTitle', 'fd_repay', 5], ['village', 'leaf', 'c', 'nav_village', 'fd_village'], ['insurer', 'chart', 'k', 'nav_insurer', 'fd_insurer']];
  const steps = [['how1', 'sun', '#ffb627'], ['how2', 'shield', '#14b47c'], ['how3', 'check', '#3d8bfd'], ['how4', 'coin', '#7c5cff']];
  return `
  <section class="hero"><div class="wrap">
    <div>
      <span class="eyebrow"><i></i>${t('heroPill')}</span>
      <h1>${words}</h1>
      <p class="lead">${t('heroLead')}</p>
      <div class="row cta-row"><a class="btn" href="#farmer">${t('heroStart')}${ic('arrow')}</a><button class="btn ghost" type="button" data-act="openask">${mitraAv().replace('class="av"', 'class="av" style="width:30px;height:30px;margin-left:-8px"')}${t('askMitra')}</button></div>
      <div class="trust"><span>${ic('rain')}${t('heroTrust1')}</span><span>${ic('chat')}${t('heroTrust2')}</span><span>${ic('phone')}${t('heroTrust3')}</span></div>
    </div>
    <div class="scene" id="scene">
      ${heroScene()}
      <div class="float" data-depth="18" style="left:4%;top:6%;--fd:.2s"><div class="mini"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="${R}" stroke="#e3ebe6"/><circle class="fg" cx="30" cy="30" r="${R}" stroke="var(--${sc.level})" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" style="stroke-dashoffset:${C.toFixed(1)}" data-dash="${(C * (1 - sc.value / 100)).toFixed(1)}"/></svg><output data-count="${sc.value}">${sc.value}</output></div><div><small>${t('heroScore')}</small><span class="badge ${sc.level}" style="margin-top:4px">${levelIcon(sc.level)}${t(sc.level)}</span></div></div>
      <div class="float" data-depth="22" style="right:4%;top:40%;--fd:1.4s"><span class="tick">${ic('check')}</span><div><small>${t('heroPaid')}</small><b>${rs(c.payout)}</b></div></div>
      <div class="float" data-depth="12" style="left:5%;bottom:6%;--fd:2.4s"><span class="tick" style="background:var(--sky-soft);color:var(--sky)">${ic('rain')}</span><div><small>${t('heroLine')}</small><b>${c.trigger} mm</b></div></div>
    </div>
  </div></section>
  <section class="band" style="padding-top:8px"><div class="wrap stats">
    <div class="stat rv" style="--d:0s"><b data-count="12">12</b><span>${t('statMonsoons')}</span></div>
    <div class="stat rv" style="--d:.08s"><b data-count="${below}">${below}</b><span>${t('statBelow')}</span></div>
    <div class="stat rv" style="--d:.16s"><b data-count="${cal.matches}" data-suf="/${cal.of}">${cal.matches}/${cal.of}</b><span>${t('statMatch')}</span></div>
    <div class="stat rv" style="--d:.24s"><b data-count="3">3</b><span>${t('statLangs')}</span></div>
  </div></section>
  <section class="band" style="padding-top:0"><div class="wrap">
    <div class="sechead rv"><span class="eyebrow"><i></i>${t('rainKicker')}</span><h2>${t('rainTitle', { n: below, t: c.trigger })}</h2><p>${t('rainSub', { b: bad.length, miss: miss.year, d: miss.spell })}</p></div>
    <div class="panel rv zoom">
      <div class="legend"><span><i style="background:var(--rain)"></i>${t('lgRain')}</span><span><i style="background:none;border-top:2px dashed var(--ink);height:0;border-radius:0"></i>${t('lgLine')}</span><span><i style="background:var(--accent);border-radius:50%"></i>${t('lgBad')}</span></div>
      <div class="chart"><svg id="rainchart" data-keep data-grow height="300" role="img" aria-label="${esc(t('rainTitle', { n: below, t: c.trigger }))}"></svg></div>
      <p class="source">${t('rainSource')}</p>
    </div>
  </div></section>
  <section class="band" style="background:linear-gradient(180deg,#fff,#f6fbf8 40%,#fff)"><div class="wrap">
    <div class="sechead rv"><span class="eyebrow"><i></i>${t('howKicker')}</span><h2>${t('howTitle')}</h2></div>
    <ol class="steps">${steps.map(([k, i, col], n) => `<li class="rv" style="--d:${n * 0.1}s"><span class="num" style="background:${col}22;color:${col}">${ic(i)}</span><b>${t(k)}</b><span class="muted">${t(k + 'd')}</span></li>`).join('')}</ol>
  </div></section>
  <section class="band"><div class="wrap">
    <div class="sechead rv"><span class="eyebrow"><i></i>${t('featKicker')}</span><h2>${t('featTitle')}</h2></div>
    <div class="feats">${feats.map(([href, i, tint, h, d, step], n) => `<a class="feat rv" style="--d:${(n % 3) * 0.08}s" href="#${href}" ${step != null ? `data-act="gostep" data-v="${step}"` : ''}><span class="tile ${tint}">${ic(i)}</span><h3>${t(h)}</h3><p>${t(d)}</p><span class="go">${t('open')}${ic('arrow')}</span></a>`).join('')}</div>
  </div></section>
  <section class="band" style="padding-top:0"><div class="wrap">
    <div class="cta rv zoom"><span class="blob" style="width:260px;height:260px;right:-60px;top:-80px"></span><span class="blob" style="width:160px;height:160px;left:30%;bottom:-90px;animation-delay:-3s"></span>
      <div><h2>${t('ctaTitle')}</h2><p>${t('ctaLead')}</p></div>
      <div class="row"><a class="btn light" href="#farmer">${t('heroStart')}${ic('arrow')}</a><a class="btn dark" href="#basic-phone">${ic('call')}${HELPLINE}</a></div>
    </div>
  </div></section>`;
}
const after = {};
after.home = () => {
  drawRain();
  const fg = $('#scene .mini .fg'), out = $('#scene .mini output');
  if (fg) setTimeout(() => { fg.style.strokeDashoffset = fg.dataset.dash; countUp(out, true); }, reduce ? 0 : 900);
};
function chartObserver(svg, draw) { draw(); if (!svg._ro) { let w = svg.clientWidth; svg._ro = new ResizeObserver(() => { if (svg.clientWidth !== w) { w = svg.clientWidth; draw(); } }); svg._ro.observe(svg); } svg._draw = draw; }
function drawRain() {
  const svg = $('#rainchart'); if (!svg) return;
  chartObserver(svg, () => {
    const W = svg.clientWidth || 800, H = 300, pl = 44, pr = 8, pt = 26, pb = 28, c = cover();
    const max = 1000, x = i => pl + i * (W - pl - pr) / M.YEARS.length, bw = Math.max(8, (W - pl - pr) / M.YEARS.length - 10);
    const y = v => pt + (H - pt - pb) * (1 - v / max);
    let g = '<g class="grid">' + [0, 250, 500, 750, 1000].map(v => `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('') + '</g>';
    g += M.STATS.map((s, i) => {
      const bx = x(i) + 5, bad = M.VILLAGE_VOTES[s.year] >= 50;
      const tip = `${s.year}: ${s.total} mm · ${t('thDry')} ${s.spell} · ${t('lgBad')} ${M.VILLAGE_VOTES[s.year]}%`;
      return `<g data-tip="${esc(tip)}"><rect x="${x(i)}" y="${pt}" width="${bw + 10}" height="${H - pt - pb}" fill="transparent"/>
        <path class="bar" style="--i:${i}" d="M${bx},${y(0)}V${y(s.total) + 6}q0,-6 6,-6h${bw - 12}q6,0 6,6V${y(0)}z" fill="var(--rain)" opacity="${s.total < c.trigger ? 1 : .5}"/>
        ${bad ? `<circle class="bar" style="--i:${i + 4}" cx="${bx + bw / 2}" cy="${y(s.total) - 13}" r="5.5" fill="var(--accent)"/>` : ''}
        <text x="${bx + bw / 2}" y="${H - 8}" text-anchor="middle">${W < 560 ? "'" + String(s.year).slice(2) : s.year}</text></g>`;
    }).join('');
    g += `<line x1="${pl}" x2="${W - pr}" y1="${y(c.trigger)}" y2="${y(c.trigger)}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/><text class="lab" x="${W - pr}" y="${y(c.trigger) - 7}" text-anchor="end">${c.trigger} mm</text>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = g;
  });
}

// ---------- FARMER APP ----------
const STEPS = ['s1', 's2', 's3', 's4', 's5', 's6'];
function farmer() {
  const body = [stepAbout, stepYears, stepCover, stepLoan, stepSeason, stepRepay][S.step]();
  return `<section class="band" style="padding-top:28px"><div class="wrap">
    <div class="track" aria-hidden="true"><i style="width:${((S.step + 1) / STEPS.length * 100).toFixed(1)}%"></i></div>
    <nav class="stepper scroll" aria-label="Steps">${STEPS.map((k, i) => `<button type="button" data-act="step" data-v="${i}" ${i === S.step ? 'aria-current="step"' : ''} class="${i < S.step ? 'done' : ''}"><span>${i < S.step ? '✓' : i + 1}</span>${t(k)}</button>`).join('')}</nav>
    <div class="stepbody" data-k="step${S.step}">${body}
    <div class="next">${S.step > 0 ? `<button class="btn ghost" type="button" data-act="step" data-v="${S.step - 1}">${t('back')}</button>` : '<span></span>'}${S.step < 5 ? `<button class="btn" type="button" data-act="step" data-v="${S.step + 1}">${t('next')}: ${t(STEPS[S.step + 1])}${ic('arrow')}</button>` : ''}</div></div>
  </div></section>`;
}
after.farmer = fresh => { [null, null, afterCover, null, afterSeason][S.step]?.(fresh); };
const PRESETS = [10000, 20000, 30000, 50000];
function stepAbout() {
  const p = S.p, custom = p.crop === 'custom';
  const crops = Object.keys(M.CROPS).filter(c => c !== 'custom').map(c => `<button type="button" data-act="crop" data-v="${c}" aria-pressed="${p.crop === c}">${ic(c)}${t('c_' + c)}</button>`).join('')
    + `<button type="button" class="add" data-act="crop" data-v="custom" aria-pressed="${custom}">${ic('plus')}${custom && p.customCrop ? esc(p.customCrop) : t('otherCrop')}</button>`;
  const loanC = p.loanCustom || !PRESETS.includes(Number(p.loan));
  return `<div class="split">
    <div>
      <h2>${t('micTitle')}</h2>
      ${caps.dict ? `<div class="mic"><button class="micbtn" id="micbtn" type="button" data-act="mic" aria-label="${t('mic')}">${ic('mic')}</button><div><p class="muted" style="margin:0">${t('micHint')}</p><p id="micstate" class="small" style="margin:4px 0 0;font-weight:650"></p><p id="mictext" style="margin:4px 0 0"></p></div></div>`
        : `<div class="mic"><div class="micbtn" aria-hidden="true" style="opacity:.5">${ic('mic')}</div><p class="muted" style="margin:0">${t('micNone')}</p></div>`}
      <div class="form">
        <label class="f">${t('name')}<input type="text" id="pname" value="${esc(p.name)}" autocomplete="off"></label>
        <div class="f"><b>${t('crop')}</b><div class="crops">${crops}</div>
          ${custom ? `<div class="reveal"><label class="f">${t('cropName')}<input type="text" id="cropName" value="${esc(p.customCrop)}" placeholder="${esc(t('cropPh'))}" maxlength="30" autocomplete="off"></label>
            <div class="f"><b>${t('water')}</b><div class="row">${['low', 'med', 'high'].map(w => `<button class="chip" type="button" data-act="water" data-v="${w}" aria-pressed="${p.water === w}">${ic('drop')}${t('w' + w[0].toUpperCase() + w.slice(1))}</button>`).join('')}</div></div></div>` : ''}
        </div>
        <div class="row" style="gap:28px">
          <div class="f"><b>${t('acres')}</b><div class="stepnum"><button type="button" data-act="acres" data-v="-0.5" aria-label="−">−</button><output id="acresOut">${p.acres}</output><button type="button" data-act="acres" data-v="0.5" aria-label="+">+</button></div></div>
          <div class="f"><b>${t('land')}</b><div class="row">${['own', 'lease'].map(k => `<button class="chip" type="button" data-act="tenure" data-v="${k}" aria-pressed="${p.tenure === k}">${t(k)}</button>`).join('')}</div></div>
        </div>
      </div>
    </div>
    <div class="soft form">
      <div class="f"><b>${t('loanAmt')}</b><div class="row">${PRESETS.map(v => `<button class="chip" type="button" data-act="loan" data-v="${v}" aria-pressed="${!loanC && Number(p.loan) === v}">${rs(v)}</button>`).join('')}<button class="chip add" type="button" data-act="loanother" aria-pressed="${loanC}">${ic('plus')}${t('otherAmt')}</button></div>
        ${loanC ? `<div class="reveal"><label class="f">${t('loanInput')}<input type="number" id="loanIn" min="1000" max="500000" step="500" value="${p.loan}" inputmode="numeric"></label>${p.loan > 200000 ? `<p class="note">${ic('alert')}<span>${t('collateralNote')}</span></p>` : ''}</div>` : ''}</div>
      <div class="f"><b>${t('purpose')}</b><div class="row">${['seeds', 'pump', 'drip', 'solar'].map(k => `<button class="chip" type="button" data-act="purpose" data-v="${k}" aria-pressed="${p.purpose === k}">${t('p_' + k)}</button>`).join('')}</div></div>
      <div class="profile"><span class="av2">${ic(cropIcon(p.crop))}</span><div><b style="font-size:20px;font-family:var(--head)">${esc(p.name || '—')}</b><br><span class="muted">${esc(cropName())} · ${p.acres} ${t('acres').replace(/\s*\(.*\)/, '')} · ${t(p.tenure)} · ${rs(p.loan)} · ${t('p_' + p.purpose)}</span></div></div>
    </div>
  </div>`;
}
function parseLocal(s) {
  const x = s.toLowerCase(), out = {};
  const crops = { cotton: /cotton|कपास|पत्ति|పత్తి/, redgram: /red ?gram|tur|arhar|अरहर|తుర్|కంది/, jowar: /jowar|millet|ज्वार|జొన్న/, groundnut: /groundnut|peanut|मूँगफली|मूंगफली|వేరుశ/, paddy: /paddy|rice|धान|వరి/ };
  for (const k in crops) if (crops[k].test(x)) out.crop = k;
  const nums = [...x.replace(/(\d),(\d)/g, '$1$2').matchAll(/(\d+(?:\.\d+)?)\s*(lakh|लाख|లక్ష|thousand|हज़ार|हजार|వేల|వేలు|k)?/g)].map(m => Number(m[1]) * (m[2] ? (/lakh|लाख|లక్ష/.test(m[2]) ? 100000 : 1000) : 1));
  const acre = x.match(/(\d+(?:\.\d+)?)\s*(acre|एकड़|ఎకరా)/); if (acre) out.acres = Number(acre[1]);
  const big = nums.filter(n => n >= 1000); if (big.length) out.loan = big[0];
  if (/lease|kaulu|किराए|बटाई|కౌలు/.test(x)) out.tenure = 'lease';
  if (/pump|पंप|పంపు/.test(x)) out.purpose = /solar|सोलर|సోలార్/.test(x) ? 'solar' : 'pump'; else if (/drip|ड्रिप|డ్రిప్/.test(x)) out.purpose = 'drip'; else if (/seed|बीज|విత్తన/.test(x)) out.purpose = 'seeds';
  return out;
}
async function understand(text) {
  const st = $('#micstate'); if (st) st.textContent = t('micReading');
  let got = parseLocal(text);
  if (caps.sample?.json) {
    try {
      const ai = await caps.sample.json(`A small farmer in Telangana described their farm. The words may be Telugu, Hindi or English. Extract the details as JSON with exactly these keys: crop (one of "cotton","redgram","jowar","groundnut","paddy", or null), other_crop (the crop name in English if it is none of those, else null), acres (number or null), loan (rupees as a number, or null), purpose (one of "seeds","pump","drip","solar", or null), tenure ("own" or "lease" or null), name (string or null). Only use what was said.\n\nWords: """${text.slice(0, 600)}"""`, { modelTier: 'quick' });
      if (ai && typeof ai === 'object') {
        for (const k of ['crop', 'acres', 'loan', 'purpose', 'tenure', 'name']) if (ai[k] != null && ai[k] !== '') got[k] = ai[k];
        if (!got.crop && ai.other_crop) { got.crop = 'custom'; got.customCrop = String(ai.other_crop).slice(0, 30); }
      }
    } catch {}
  }
  if (got.crop && got.crop !== 'custom' && !M.CROPS[got.crop]) delete got.crop;
  if (got.acres) got.acres = Math.min(50, Math.max(0.5, Number(got.acres) || 1));
  if (got.loan) { got.loan = Math.min(500000, Math.max(1000, Math.round(Number(got.loan) / 500) * 500)); got.loanCustom = !PRESETS.includes(got.loan); }
  Object.assign(S.p, got); dictText = '';
  render();
  const s2 = $('#micstate'); if (s2) s2.textContent = t('micUnderstood') + ' ✓';
}

function stepYears() {
  const c = calib(), bad = badYears();
  const pct = c.matches / c.of, R = 40, C = 2 * Math.PI * R;
  const missed = M.STATS.filter(s => !!M.pays(s, c) !== bad.includes(s.year)).map(s => s.year);
  const ico = { good: 'rain', ok: 'cloud', bad: 'sun' };
  return `<h2>${t('byTitle')}</h2><p class="muted">${t('byHint')}</p>
  <div class="years">${M.YEARS.map((y, i) => { const v = S.marks[y] || 'ok'; return `<button class="year rv" style="--d:${i * 0.03}s" type="button" data-act="mark" data-v="${y}" data-m="${v}" aria-label="${y}: ${t(v)}"><span data-k="${v}">${ic(ico[v])}</span><b>${y}</b><small>${t(v)}</small></button>`; }).join('')}</div>
  <div class="split" style="margin-top:24px">
    <div class="panel rv"><h3>${t('matchTitle')}</h3>
      <div class="match"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--line)" stroke-width="10"/><circle class="fg" cx="50" cy="50" r="${R}" fill="none" stroke="var(--brand2)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" style="stroke-dashoffset:${C * (1 - pct)}" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-size="22" font-weight="800" fill="var(--ink)">${c.matches}/${c.of}</text></svg>
      <div><p style="margin:0;font-weight:650">${t('ruleTotal', { t: c.trigger })}${c.spellOn ? ' ' + t('ruleSpell', { d: c.spellDays }) : ''}</p><p class="muted" style="margin:6px 0 0">${t('matchLine', { m: c.matches, n: c.of })} ${missed.length ? t('missLine', { years: listYears(missed) }) : t('matchAll')}</p></div></div>
    </div>
    <div class="panel rv"><label class="switch"><span><b>${t('villageUse')}</b><small>${t('villageUseD', { n: M.VILLAGE_FARMERS })}</small></span><input type="checkbox" id="usevillage" ${S.useVillage ? 'checked' : ''}></label></div>
  </div>`;
}

function stepCover() {
  const c = cover(), g = S.p.green;
  const sl = (id, lab, min, max, stepv, val, fmt) => `<div class="slider"><div class="row"><label for="${id}"><b>${lab}</b></label><output id="${id}Out">${fmt(val)}</output></div><input type="range" id="${id}" min="${min}" max="${max}" step="${stepv}" value="${val}" style="--p:${((val - min) / (max - min) * 100).toFixed(1)}%"></div>`;
  return `<div class="cover">
    <div>
      <div class="fieldbox" id="coverField" data-keep>${fieldSvg()}</div>
      <div id="scoreOut" data-keep></div>
      <div id="adviceOut" data-keep></div>
      <details class="why"><summary>${t('why')}</summary><div class="scroll" id="whyOut" data-keep></div></details>
    </div>
    <div>
      <h2>${t('coverTitle')}</h2>
      ${sl('payout', t('payout'), 5000, 50000, 1000, c.payout, rs)}
      ${sl('trigger', t('trigger'), 450, 700, 5, c.trigger, v => v + ' mm')}
      <label class="switch"><span><b>${t('spellAdd')}</b><small>${t('spellAddD')}</small></span><input type="checkbox" id="spellOn" ${c.spellOn ? 'checked' : ''}></label>
      <div id="spellBox" ${c.spellOn ? '' : 'hidden'}>${sl('spellDays', t('spellAddD'), 12, 30, 1, c.spellDays, v => t('days', { d: v }))}</div>
      ${S.custom ? `<button class="btn sm ghost" type="button" data-act="resetcal">${t('resetCal')}</button>` : ''}
      <div id="priceOut" data-keep></div>
      <div class="soft" style="margin-top:12px">
        <h3 style="display:flex;gap:8px;align-items:center">${ic('leaf')}${t('greenTitle')}</h3>
        ${Object.keys(M.GREEN).map(k => `<label class="switch"><span><b>${t('g_' + k)}</b><small>${t('g_' + k + 'D')}</small></span><input type="checkbox" id="g_${k}" data-green="${k}" ${g[k] ? 'checked' : ''}></label>`).join('')}
      </div>
      <div style="margin-top:16px" class="f"><b>${t('forecast')}</b><div class="row">${['normal', 'below'].map(k => `<button class="chip" type="button" data-act="forecast" data-v="${k}" aria-pressed="${S.forecast === k}">${t(k === 'normal' ? 'fNormal' : 'fBelow')}</button>`).join('')}</div></div>
      <label class="switch" style="margin-top:8px"><span><b>${t('pool')}</b><small>${t('poolD')}</small></span><input type="checkbox" id="poolOn" ${S.p.pool ? 'checked' : ''}></label>
    </div>
  </div>`;
}
let lastScore = null, lastLevel = null;
function afterCover() { updateCover(); }
function updateCover() {
  const box = $('#scoreOut'); if (!box) return;
  const c = cover(), p = prof(), sc = M.score(p, c, S.forecast), base = M.score(p, null, S.forecast), pr = M.premium(c, p);
  const R = 52, C = 2 * Math.PI * R, fresh = !box.firstElementChild;
  morph(box, `<div class="score"><div class="dial"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="${R}"/><circle class="fg" cx="60" cy="60" r="${R}" stroke="var(--${sc.level})" stroke-dasharray="${C.toFixed(1)}" style="stroke-dashoffset:${(C * (1 - sc.value / 100)).toFixed(1)}"/></svg><output>${sc.value}</output></div>
    <div><div class="kicker">${t('scoreTitle')}</div><span class="badge ${sc.level}">${levelIcon(sc.level)}${t(sc.level)}</span><span class="muted small" style="margin-left:8px">${t('noCover', { v: base.value })}</span><p class="say" id="sayText">${esc(sayFor(sc))}</p>${listenBtn('sayText')}</div></div>`);
  const fg = $('.dial .fg', box), out = $('.dial output', box);
  if (fresh && !reduce) { fg.style.transition = 'none'; fg.style.strokeDashoffset = C; fg.getBoundingClientRect(); fg.style.transition = ''; requestAnimationFrame(() => { fg.style.strokeDashoffset = (C * (1 - sc.value / 100)).toFixed(1); }); }
  out.dataset.count = sc.value; countUp(out, true, fresh ? 0 : (lastScore ?? sc.value));
  if (lastLevel && lastLevel !== 'safe' && sc.level === 'safe') confetti();
  lastScore = sc.value; lastLevel = sc.level;
  const greenD = M.greenDiscount(p.green);
  morph($('#priceOut'), `<div class="price"><div><small>${t('priceFull')}</small><b>${rs(pr.full)}</b><small>${t('priceFullD', { k: pr.paidYears })}</small></div><div class="hl"><small>${t('priceYours')}</small><b>${rs(pr.yours)}</b><small>${t('priceYoursD', { p: Math.round(M.CROPS[p.crop].share * 100) })}</small></div></div>${greenD ? `<p class="small" style="color:var(--safe-ink);font-weight:650;margin:0;display:flex;gap:6px;align-items:center">${ic('leaf')} ${t('greenSave', { p: Math.round(greenD * 100) })}</p>` : ''}`);
  const misses = sc.rows.filter(r => !r.repaid && !r.trig && r.spell >= 18).map(r => r.year);
  morph($('#adviceOut'), `<div class="advice">${ic(S.forecast === 'below' ? 'alert' : 'cloud')}<span>${misses.length && !c.spellOn ? t('advMiss', { years: listYears(misses) }) : t(S.forecast === 'below' ? 'advBelow' : 'advNormal')}</span></div>`);
  morph($('#whyOut'), `<table><thead><tr><th>${t('thYear')}</th><th class="n">${t('thRain')}</th><th class="n">${t('thDry')}</th><th class="n">${t('thCrop')}</th><th>${t('thPays')}</th><th>${t('thRepaid')}</th></tr></thead><tbody>${sc.rows.map(r => `<tr class="${r.repaid ? '' : 'miss'}"><td>${r.year}</td><td class="n">${r.total}</td><td class="n">${r.spell}</td><td class="n">${r.yieldPct}%</td><td>${r.trig ? `<span class="yes">${rs(r.payout)}</span>` : '—'}</td><td>${r.repaid ? `<span class="yes">${r.selfRepay ? t('bySelf') : t('byIns')}</span>` : `<span class="no">${t('notRepaid')}</span>`}</td></tr>`).join('')}</tbody></table>`);
  setField($('#coverField'), healthOf(sc.value), false);
}
function coverInput(e) {
  const id = e.target.id;
  if (e.target.type === 'range') e.target.style.setProperty('--p', ((e.target.value - e.target.min) / (e.target.max - e.target.min) * 100).toFixed(1) + '%');
  if (['payout', 'trigger', 'spellDays'].includes(id) || id === 'spellOn') {
    const c = cover();
    if (id !== 'payout') S.custom = true;
    S.cover = { ...c, [id]: id === 'spellOn' ? e.target.checked : Number(e.target.value) };
    if (id === 'spellOn') $('#spellBox').hidden = !e.target.checked;
    const o = $('#' + id + 'Out'); if (o) o.textContent = id === 'payout' ? rs(S.cover.payout) : id === 'trigger' ? S.cover.trigger + ' mm' : t('days', { d: S.cover.spellDays });
    if (id !== 'payout' && !$('[data-act=resetcal]')) { const b = document.createElement('button'); b.className = 'btn sm ghost'; b.type = 'button'; b.dataset.act = 'resetcal'; b.textContent = t('resetCal'); $('#priceOut').before(b); }
  } else if (e.target.dataset.green) { S.p.green = { ...S.p.green, [e.target.dataset.green]: e.target.checked }; }
  else if (id === 'poolOn') S.p.pool = e.target.checked;
  else return;
  updateCover(); save();
}

function stepLoan() {
  const p = prof(), L = p.loan;
  const on = L * M.LOAN_RATE_ON_TIME, late = L * M.LOAN_RATE + L * 0.03, lend = L * M.LENDER_RATE;
  const mx = Math.max(on, late, lend);
  const docs = ['aadhaar', p.tenure === 'lease' ? 'lease' : 'land', 'passbook', 'photos', 'sowing', 'nodues'];
  const dIco = { aadhaar: 'id', land: 'doc', lease: 'doc', passbook: 'bank', photos: 'camera', sowing: 'sprout', nodues: 'shield' };
  const have = docs.filter(d => S.docs[d]).length;
  const quiz = [['q1', ['q1a', 'q1b', 'q1c'], 'q1b'], ['q2', ['q2a', 'q2b'], 'q2b']];
  return `<h2>${t('lrTitle')}</h2><p class="muted">${t('lrLead')}</p>
  <div class="money"><div class="rv"><small class="muted">${t('youGet')}</small><b data-count="${L}" data-fmt="rs">${rs(L)}</b><small class="muted">${t('p_' + p.purpose)}</small></div><div class="good rv" style="--d:.08s"><small class="muted">${t('repayOnTime')}</small><b data-count="${Math.round(L + on)}" data-fmt="rs">${rs(L + on)}</b><small class="muted">${t('within')}</small></div><div class="rv" style="--d:.16s"><small class="muted">${t('repayLate')}</small><b data-count="${Math.round(L + late)}" data-fmt="rs">${rs(L + late)}</b><small class="muted">${t('within')}</small></div></div>
  <p class="small muted" style="margin-top:8px">${t('interestNote')}</p>
  <div class="panel rv" style="margin-top:16px"><h3>${t('compareTitle')}</h3>
    <div class="bars">${[[t('bankOn'), on, ''], [t('bankLate'), late, ''], [t('lender'), lend, 'bad']].map(([k, v, c], i) => `<div><span>${k}</span><span class="b ${c}" style="width:${v / mx * 100}%;animation-delay:${i * 0.12}s"></span><b>${rs(v)}</b></div>`).join('')}</div>
  </div>
  <div class="split" style="margin-top:24px">
    <div><div class="row" style="justify-content:space-between"><h3 style="margin:0">${t('docsTitle')}</h3><span class="pill ${have === docs.length ? 'good' : ''}">${t('docsHave', { h: have, n: docs.length })}</span></div>
      <div class="docs" style="margin-top:12px">${docs.map(d => `<label class="doc ${S.docs[d] ? 'have' : ''}"><input type="checkbox" id="doc_${d}" data-doc="${d}" ${S.docs[d] ? 'checked' : ''}><span class="pic">${ic(dIco[d])}</span><span><b>${t('d_' + d)}</b><small>${t('d_' + d + 'D')}</small></span></label>`).join('')}</div>
      <p class="small muted" style="margin-top:10px">${t('getWhere')}</p>
      <h3 style="margin-top:24px">${t('stepsTitle')}</h3>
      <ol class="timeline">${['st1', 'st2', 'st3', 'st4', 'st5', 'st6'].map(k => `<li><span>${t(k)}</span></li>`).join('')}</ol>
      <p class="small muted">${t('creditNote')}</p>
    </div>
    <div><h3>${t('safeTitle')}</h3>
      <ul class="warn" id="warnList">${['w1', 'w2', 'w3', 'w4', 'w5'].map(k => `<li>${ic('alert')}<span>${t(k)}</span></li>`).join('')}</ul>
      ${listenBtn('warnList')}
      <div class="panel" style="margin-top:16px"><h3>${t('quizTitle')}</h3>${quiz.map(([q, opts, right]) => `<p style="font-weight:650;margin:14px 0 4px">${t(q)}</p><div class="quiz">${opts.map(o => { const a = S.quiz[q] === o; return `<button type="button" data-act="quiz" data-q="${q}" data-v="${o}" class="${a ? (o === right ? 'right' : 'wrong') : ''}">${t(o)}${a ? ` · <b>${t(o === right ? 'right' : 'wrong')}</b>` : ''}</button>`; }).join('')}</div>`).join('')}</div>
    </div>
  </div>`;
}

// ---------- REPAY DIRECTLY TO YOUR BANK ----------
// The app only shows the loan and starts the payment. Money goes from the farmer's own UPI app to the bank.
const DUE = new Date(2027, 2, 15);
function loanDue() {
  const L = prof().loan, onTime = Math.round(L * (1 + M.LOAN_RATE_ON_TIME)), late = Math.round(L * 1.10);
  const paid = S.repay.paid.reduce((a, x) => a + x.v, 0);
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return { L, onTime, late, paid, left: Math.max(0, onTime - paid), days: Math.max(0, Math.round((DUE - now) / 86400000)) };
}
function payLoan(v, method) {
  const d = loanDue(); v = Math.min(v, d.left); if (v <= 0) return null;
  const r = 'STG' + String(Math.floor(100000 + Math.random() * 900000));
  const x = { v, r, method, left: d.left - v, at: new Date().toLocaleDateString(bcp(), { day: 'numeric', month: 'short', year: 'numeric' }) };
  S.repay.paid.push(x); S.sms.push('repaid:' + (S.repay.paid.length - 1)); save(); return x;
}
let sheet = null;
function stepRepay() {
  const d = loanDue(), R = S.repay, amt = R.part ? Math.min(R.amount, d.left) : d.left;
  const dueStr = DUE.toLocaleDateString(bcp(), { day: 'numeric', month: 'long', year: 'numeric' });
  const methods = [['upi', 'phone'], ['123', 'call'], ['bank', 'bank']];
  const how = R.method === '123' ? `<ol class="timeline">${['rp123a', 'rp123b', 'rp123c', 'rp123d'].map(k => `<li><span>${t(k)}</span></li>`).join('')}</ol><a class="btn ghost sm" href="#basic-phone">${t('rpTry')}</a>`
    : R.method === 'bank' ? `<p style="margin:0">${t('rpBankSteps')}</p>`
    : d.left ? `<div class="f"><b>${t('rpAmt')}</b><div class="row">${[[false, 'rpFull'], [true, 'rpPart']].map(([v, k]) => `<button class="chip" type="button" data-act="rpart" data-v="${v}" aria-pressed="${R.part === v}">${t(k)}</button>`).join('')}</div></div>
      ${R.part ? `<label class="f" style="margin-top:12px">${t('rpAmt')} (₹)<input type="number" id="rpAmount" min="100" max="${d.left}" step="100" value="${amt}" inputmode="numeric"></label>` : ''}
      <button class="btn" type="button" data-act="rpay" style="margin-top:16px;width:100%">${ic('shield')}<span>${t('rpPay', { v: rs(amt) })}</span></button>` : '';
  return `<h2>${t('rpTitle')}</h2><p class="muted" style="max-width:60em">${t('rpLead')}</p>
  <div class="split" style="margin-top:20px">
    <div>
      <div class="loancard rv zoom">
        <div class="row" style="justify-content:space-between"><span>${ic('bank')} <b>${t('rpBank')}</b></span><span class="demo" style="color:inherit;border-color:#ffffff66">${t('demo')}</span></div>
        <p style="margin:14px 0 2px;opacity:.85">${t('rpLoan')} · ${t('rpAcct')}</p>
        <div class="big">${d.left ? `<span data-count="${d.left}" data-fmt="rs">${rs(d.left)}</span>` : '✓'}</div>
        <p style="margin:0;opacity:.85">${d.left ? `${t('rpOut')} · ${t('rpDue', { date: dueStr })} · ${t('rpDays', { n: d.days })}` : t('rpAllDone')}</p>
      </div>
      ${d.left ? `<div class="money" style="margin-top:12px"><div class="good"><small class="muted">${t('rpOnTime')}</small><b>${rs(d.onTime)}</b><small class="muted">${t('rpSave', { s: rs(d.late - d.onTime) })}</small></div><div><small class="muted">${t('rpLateL')}</small><b>${rs(d.late)}</b></div><div><small class="muted">${t('rpPaidSoFar')}</small><b>${rs(d.paid)}</b></div></div>` : ''}
      <h3 style="margin-top:24px">${t('rpHow')}</h3>
      <div class="methods">${methods.map(([m, i]) => `<button type="button" data-act="rmethod" data-v="${m}" aria-pressed="${R.method === m}">${ic(i)}<b>${t('m_' + m)}</b><small>${t('m_' + m + 'D')}</small></button>`).join('')}</div>
      <div class="soft" style="margin-top:12px" data-k="how-${R.method}">${how}</div>
    </div>
    <div>
      <div class="panel rv"><h3 style="display:flex;gap:8px;align-items:center">${ic('shield')}${t('rpSafeTitle')}</h3><ul class="list" id="safeList">${['sf1', 'sf2', 'sf3', 'sf4'].map(k => `<li style="grid-template-columns:auto minmax(0,1fr)">${ic('check')}<span>${t(k)}</span></li>`).join('')}</ul>${listenBtn('safeList')}</div>
      <div class="panel rv" style="margin-top:16px"><h3>${t('rpRemind')}</h3>
        <label class="switch"><span><b>${t('rmSms')}</b></span><input type="checkbox" id="rmSms" ${R.sms ? 'checked' : ''}></label>
        <label class="switch"><span><b>${t('rmVoice')}</b></span><input type="checkbox" id="rmVoice" ${R.voice ? 'checked' : ''}></label></div>
      <div class="panel rv" style="margin-top:16px"><h3>${t('rpHistory')}</h3>${R.paid.length ? `<ul class="list">${R.paid.slice().reverse().map(x => `<li><span><b>${rs(x.v)}</b> · ${esc(x.at)} · ${t('m_' + x.method)}<br><small class="muted">${t('rpRef', { r: x.r })}</small></span><span class="pill good">${t('rpDone')}</span></li>`).join('')}</ul>` : `<p class="muted" style="margin:0">${t('rpNone')}</p>`}</div>
    </div>
  </div>${sheet ? sheetHtml(amt) : ''}`;
}
function sheetHtml(amt) {
  if (sheet === 'done') { const x = S.repay.paid.at(-1); if (!x) return ''; return `<div class="sheet" data-k="done" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="card"><span class="checkpop">${ic('check')}</span><span class="badge safe">${t('rpDone')}</span><h3 id="shT" style="margin-top:12px;font-size:32px">${rs(x.v)}</h3><p>${t('rpRef', { r: x.r })}<br>${x.left ? t('rpLeft', { v: rs(x.left) }) : t('rpAllDone')}</p><div class="sms">${esc(smsText('repaid:' + (S.repay.paid.length - 1)))}</div><button class="btn" type="button" data-act="rclose" style="margin-top:16px;width:100%">${t('close')}</button></div></div>`; }
  return `<div class="sheet" data-k="confirm" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="card">
    <p class="small muted" style="margin:0">${t('rpSheetApp')}</p><h3 id="shT" style="margin-top:4px">${t('rpSheetTitle')}</h3>
    <dl class="kv"><dt>${t('rpTo')}</dt><dd>${t('rpBank')}<br><small class="muted">${t('rpAcct')}</small></dd><dt>${t('rpAmount')}</dt><dd><b style="font-size:24px;font-family:var(--head)">${rs(amt)}</b></dd></dl>
    <p class="advice" style="margin:12px 0">${ic('shield')}<span>${t('rpNote')}</span></p>
    <div class="row"><button class="btn" type="button" data-act="rconfirm" data-v="${amt}" style="flex:1">${t('rpConfirm')}</button><button class="btn ghost" type="button" data-act="rclose">${t('rpCancel')}</button></div>
    <p class="source">${t('rpSim')}</p></div></div>`;
}

// ---------- SEASON REPLAY ----------
let playing = false, day = 0;
function stepSeason() {
  return `<div class="row" style="justify-content:space-between;align-items:flex-end"><div><h2>${t('sTitle')}</h2><p class="muted" style="margin:0">${t('sLead')}</p></div>
    <button class="btn" type="button" id="playbtn" data-act="play">${ic('play')}${t('play')}</button></div>
  <div class="row scroll" style="margin:16px 0;flex-wrap:nowrap;padding-bottom:4px">${M.YEARS.map(y => `<button class="chip" type="button" data-act="syear" data-v="${y}" aria-pressed="${S.seasonYear === y}" style="flex:none">${y}</button>`).join('')}</div>
  <div class="season">
    <div>
      <div class="fieldbox" id="seasonField" data-keep>${fieldSvg()}</div>
      <div class="meters"><div><small>${t('mRain')}</small><b id="mRain" data-keep>0 mm</b></div><div><small>${t('mDry')}</small><b id="mDry" data-keep>0</b></div><div><small>${t('mLine')}</small><b>${cover().trigger} mm</b></div></div>
      <p class="small muted" id="mDay" data-keep></p>
      <div class="chart"><svg id="seasonchart" data-keep height="220" role="img" aria-label="${t('mRain')}"></svg></div>
      <div style="margin-top:14px"><b>${t('reportsTitle')}</b><div class="reports" id="reports" data-keep></div><p class="small muted" style="margin-top:6px">${t('reportsD')} <span class="demo">${t('demo')}</span></p></div>
    </div>
    <div id="seasonResult" data-keep></div>
  </div>`;
}
function afterSeason(fresh) { if (fresh || !playing) { day = 0; paintSeason(121, false); } }
function weekly(y) {
  const d = RAIN[y], out = [];
  for (let w = 0; w * 7 < d.length; w++) {
    const s = d.slice(w * 7, w * 7 + 7), r = s.reduce((a, b) => a + b, 0), mx = Math.max(...s);
    let share = r < 10 ? 0.78 : r < 25 ? 0.4 : 0.08;
    if (r >= 25 && mx > 0.8 * r) share = 0.62;
    out.push({ w, r: Math.round(r), share, flag: r >= 25 && share > 0.5 });
  }
  return out;
}
function seasonHealth(D, upto, c) { return Math.max(0.12, 0.92 - Math.max(0, D.spell - 6) * 0.045 - (upto > 90 && D.cum < c.trigger ? 0.38 * (upto - 90) / 31 : 0)); }
function paintSeason(upto, live) {
  const y = S.seasonYear, c = cover(), tr = M.seasonTrace(y, c), D = tr.days[upto];
  if (!$('#mRain')) return;
  $('#mRain').textContent = D.cum + ' mm';
  $('#mDry').textContent = D.spell;
  $('#mDay').textContent = t('seasonDay', { d: upto + 1, date: fmtDate(y, upto) });
  const wk = weekly(y), shown = Math.floor(upto / 7) + 1;
  morph($('#reports'), wk.map((w, i) => `<span class="${w.flag && i < shown ? 'flag' : ''}" style="height:${i < shown ? Math.max(4, w.share * 100) : 0}%" data-tip="${esc(`${fmtDate(y, Math.min(121, w.w * 7))}: ${Math.round(w.share * 100)}% · ${w.r} mm`)}"></span>`).join(''));
  drawSeason(tr, upto, c);
  setField($('#seasonField'), seasonHealth(D, upto, c), live && D.mm > 2);
  const hitNow = tr.hit && tr.hit.day <= upto;
  const res = $('#seasonResult');
  if (upto === 121 || hitNow) morph(res, resultCard(tr, c)); else res.innerHTML = '';
}
function drawSeason(tr, upto, c) {
  const svg = $('#seasonchart'); if (!svg) return;
  const W = svg.clientWidth || 600, H = 220, pl = 44, pr = 10, pt = 12, pb = 24;
  const max = Math.max(1000, c.trigger + 100);
  const x = i => pl + i * (W - pl - pr) / 121, y = v => pt + (H - pt - pb) * (1 - v / max);
  const pts = tr.days.slice(0, upto + 1).map(d => `${x(d.i).toFixed(1)},${y(d.cum).toFixed(1)}`).join(' ');
  const months = [0, 30, 61, 92].map((i, k) => `<text x="${x(i) + 2}" y="${H - 6}">${new Date(2000, 5 + k, 1).toLocaleDateString(bcp(), { month: 'short' })}</text>`).join('');
  const bars = tr.days.slice(0, upto + 1).map(d => d.mm > 0.5 ? `<rect x="${x(d.i)}" y="${y(Math.min(d.mm * 6, max))}" width="${Math.max(1.5, (W - pl - pr) / 122 - 1)}" height="${y(0) - y(Math.min(d.mm * 6, max))}" fill="var(--rain)" opacity=".25"/>` : '').join('');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs><linearGradient id="sArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#257de0" stop-opacity=".22"/><stop offset="1" stop-color="#257de0" stop-opacity="0"/></linearGradient></defs><g class="grid">${[0, 500, 1000].map(v => `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}</g>${months}${bars}
    <polygon points="${x(0)},${y(0)} ${pts} ${x(upto)},${y(0)}" fill="url(#sArea)"/>
    <line x1="${pl}" x2="${W - pr}" y1="${y(c.trigger)}" y2="${y(c.trigger)}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/><text class="lab" x="${pl + 6}" y="${y(c.trigger) - 6}">${t('lgLine')} ${c.trigger} mm</text>
    <polyline points="${pts}" fill="none" stroke="var(--rain)" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="${x(upto)}" cy="${y(tr.days[upto].cum)}" r="5.5" fill="var(--rain)" stroke="#fff" stroke-width="2.5"/>`;
}
function resultCard(tr, c) {
  const p = prof(), due = Math.round(p.loan * (1 + M.LOAN_RATE));
  if (tr.hit) {
    const pay = c.payout, toLoan = Math.min(pay, due), bal = pay - toLoan;
    const why = tr.hit.kind === 'spell' ? t('whySpell', { d: tr.days[tr.hit.day].best, s: c.spellDays }) : t('whyTotal', { r: tr.total, t: c.trigger });
    return `<div class="result paid" data-k="paid${S.seasonYear}"><span class="badge safe">${ic('check')}${t('resultPaid')}</span><p style="margin:10px 0 0;font-weight:650">${why}</p>
      <div class="flow"><div>${ic('coin')}<span>${t('f1')}</span><b>${rs(pay)}</b></div><div>${ic('bank')}<span>${t('f2')}</span><b>${rs(toLoan)}</b></div><div>${ic('phone')}<span>${t('f3')}</span><b>${rs(bal)}</b></div></div>
      <div class="sms" id="smsPaid">${esc(t('smsPaid', { p: nf.format(pay), l: nf.format(toLoan), b: nf.format(bal), r: tr.total }))}</div>${listenBtn('smsPaid')}
      <p class="source">${t('rainSource')}</p></div>`;
  }
  const s = Math.round(prof().acres * 2500);
  const isDisputed = S.disputes.some(d => d.year === S.seasonYear);
  return `<div class="result" data-k="good${S.seasonYear}"><span class="badge safe">${ic('sun')}${t('resultGood')}</span>
    <p style="margin:12px 0 8px">${S.pot ? t('saved', { s: nf.format(S.pot) }) : t('savePot', { s: nf.format(s) })}</p>
    <div class="row">${S.pot ? '' : `<button class="btn sm" type="button" data-act="savepot" data-v="${s}">${ic('coin')}${t('saveBtn')}</button>`}
    ${isDisputed ? '' : `<button class="btn sm ghost" type="button" data-act="dispute">${t('dispute')}</button>`}</div>
    ${isDisputed ? `<p class="small muted" style="margin-top:10px">${t('disputed')}</p>` : ''}</div>`;
}
function togglePlay() {
  const b = $('#playbtn');
  if (playing) { playing = false; clearInterval(timer); b.innerHTML = `${ic('play')}${t('play')}`; setField($('#seasonField'), 0.8, false); return; }
  if (day >= 121) day = 0;
  if (reduce) { day = 121; paintSeason(121, false); return; }
  playing = true; b.innerHTML = `${ic('pause')}${t('pause')}`;
  const tr = M.seasonTrace(S.seasonYear, cover());
  timer = setInterval(() => {
    day++;
    const stopAt = tr.hit ? tr.hit.day : 121;
    paintSeason(Math.min(day, 121), true);
    if (day >= stopAt || day >= 121) { clearInterval(timer); playing = false; day = 121; setField($('#seasonField'), tr.hit ? 0.3 : 0.9, false); b.innerHTML = `${ic('play')}${t('replay')}`; if (tr.hit) confetti(); }
  }, 45);
}

// ---------- TWO FARMERS ----------
function twoFarmers() {
  const p = prof(), rows = M.twoFarmers(p, cover(), new Set(S.forced)), last = rows.at(-1);
  const lakh = v => '₹' + (Math.abs(v) / 100000).toFixed(1) + (S.lang === 'en' ? ' lakh' : S.lang === 'hi' ? ' लाख' : ' లక్షలు');
  return `<section class="band"><div class="wrap">
    <div class="sechead rv"><span class="eyebrow"><i></i>${t('nav_two')}</span><h2 style="max-width:22em">${t('tfTitle', { s: lakh(last.somu), r: lakh(last.ramu) })}</h2>
    <p style="max-width:62em">${t('tfLead', { a: p.acres, crop: esc(cropName()) })}</p></div>
    <div class="split" style="margin-bottom:20px">
      <div class="panel rv" style="border-left:5px solid var(--rain)"><h3>${t('somu')}</h3><p class="muted" style="margin:0">${t('tfSomuD')}</p><p style="font-size:34px;font-weight:800;font-family:var(--head);margin:10px 0 0;color:var(--safe-ink)">${last.somu < 0 ? '−' : '+'}<span data-count="${Math.abs(last.somu)}" data-fmt="rs">${rs(Math.abs(last.somu))}</span></p></div>
      <div class="panel rv" style="--d:.1s;border-left:5px solid var(--ramu)"><h3>${t('ramu')}</h3><p class="muted" style="margin:0">${t('tfRamuD')}</p><p style="font-size:34px;font-weight:800;font-family:var(--head);margin:10px 0 0;color:var(--risky-ink)">${last.ramu < 0 ? '−' : '+'}<span data-count="${Math.abs(last.ramu)}" data-fmt="rs">${rs(Math.abs(last.ramu))}</span></p></div>
    </div>
    <div class="panel rv zoom">
      <div class="legend"><span><i style="background:var(--rain)"></i>${t('somu')}</span><span><i style="background:var(--ramu)"></i>${t('ramu')}</span><span><i style="background:var(--accent);border-radius:50%"></i>${t('thPays')}</span></div>
      <div class="chart"><svg id="twochart" data-keep height="340" role="img" aria-label="${esc(t('tfTitle', { s: lakh(last.somu), r: lakh(last.ramu) }))}"></svg></div>
    </div>
    <p class="small muted" style="margin:18px 0 8px">${t('tfTap')}</p>
    <div class="row">${rows.map(r => `<button class="chip" type="button" data-act="force" data-v="${r.year}" aria-pressed="${r.forced}">${r.forced ? ic('sun') : ''}${r.year}</button>`).join('')}${S.forced.length ? `<button class="btn sm ghost" type="button" data-act="unforce">${t('tfReset')}</button>` : ''}</div>
    <p class="source">${t('footData')}</p>
  </div></section>`;
}
after['two-farmers'] = fresh => {
  const svg = $('#twochart'); if (!svg) return;
  let first = !!fresh;
  chartObserver(svg, () => {
    const rows = M.twoFarmers(prof(), cover(), new Set(S.forced));
    const W = svg.clientWidth || 800, H = 340, pl = 64, pr = W < 520 ? 16 : 120, pt = 20, pb = 30;
    const vals = rows.flatMap(r => [r.ramu, r.somu, 0]), mn = Math.min(...vals), mx = Math.max(...vals);
    const span = mx - mn || 1, x = i => pl + i * (W - pl - pr) / (rows.length - 1), y = v => pt + (H - pt - pb) * (1 - (v - mn) / span);
    const raw = span / 4, mag = 10 ** Math.floor(Math.log10(raw)), stp = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= raw); const ticks = []; for (let v = Math.ceil(mn / stp) * stp; v <= mx; v += stp) ticks.push(Math.round(v));
    const line = k => rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(r[k]).toFixed(1)}`).join('');
    const lk = v => (v < 0 ? '−' : '') + '₹' + (Math.abs(v) / 100000).toFixed(1) + 'L';
    let g = `<g class="grid">${[...new Set(ticks)].map(v => `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" ${v === 0 ? 'style="stroke:var(--muted)"' : ''}/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${lk(v)}</text>`).join('')}</g>`;
    g += rows.map((r, i) => `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${W < 600 ? "'" + String(r.year).slice(2) : r.year}</text>${r.paid ? `<circle cx="${x(i)}" cy="${pt - 6}" r="4.5" fill="var(--accent)"/>` : ''}${r.forced ? `<text x="${x(i)}" y="${pt + 10}" text-anchor="middle" style="fill:var(--ramu);font-weight:700">${t('drought')}</text>` : ''}`).join('');
    g += `<path class="ln" d="${line('ramu')}" fill="none" stroke="var(--ramu)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path class="ln" d="${line('somu')}" fill="none" stroke="var(--rain)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    g += rows.map((r, i) => `<circle cx="${x(i)}" cy="${y(r.somu)}" r="4.5" fill="var(--rain)" stroke="#fff" stroke-width="2"/><circle cx="${x(i)}" cy="${y(r.ramu)}" r="4.5" fill="var(--ramu)" stroke="#fff" stroke-width="2"/>
      <rect x="${x(i) - 14}" y="${pt}" width="28" height="${H - pt - pb}" fill="transparent" data-tip="${esc(`${r.year} · ${r.total} mm\n${t('somu')}: ${rs(r.somu)}\n${t('ramu')}: ${rs(r.ramu)}`)}"/>`).join('');
    if (pr > 60) { const L = rows.at(-1); g += `<text class="lab" x="${W - pr + 10}" y="${y(L.somu) + 4}">${t('somu').split(',')[0]}</text><text class="lab" x="${W - pr + 10}" y="${y(L.ramu) + 4}">${t('ramu').split(',')[0]}</text>`; }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = g;
    if (first && !reduce) { first = false; $$('.ln', svg).forEach(l => { const len = l.getTotalLength(); l.style.setProperty('--len', len); l.classList.add('drawline'); }); }
  });
};

// ---------- BASIC PHONE: a working voice line ----------
const IVR_YEARS = [2023, 2021, 2018, 2016];
const LANG_PROMPT = [['te', 'తెలుగు కోసం 1 నొక్కండి.'], ['hi', 'हिंदी के लिए 2 दबाइए।'], ['en', 'For English, press 3.']];
let callStart = 0, callClock = 0, callAnswer = '', callQ = '';
const inCall = () => !['idle', 'end', 'wrong'].includes(S.ivr.st);
function ivrText() {
  const st = S.ivr.st, L = S.ivr.lang, c = cover(), sc = scoreNow(), p = prof();
  const x = (k, v) => tl(L, k, v);
  if (st === 'ringing') return t('ivrRinging');
  if (st === 'lang') return LANG_PROMPT.map(a => a[1]).join('\n');
  if (st === 'menu') return x('ivrMenu');
  if (st === 'years') return x('ivrYear', { y: IVR_YEARS[S.ivr.yi] });
  if (st === 'thanks') return x('ivrThanks');
  if (st === 'cover') return x('ivrCover', { p: nf.format(c.payout), t: c.trigger, l: nf.format(p.loan), lvl: tl(L, sc.level) });
  if (st === 'loan') return x('ivrLoan');
  if (st === 'pay') return x('ivrPay', { p: nf.format(M.premium(c, p).yours) });
  if (st === 'paid') return x('ivrPaid');
  if (st === 'repay') return x('ivrRepay', { v: nf.format(loanDue().left) });
  if (st === 'repaid') return x('ivrRepaid');
  if (st === 'ask') return x('ivrAsk');
  if (st === 'thinking') return (callQ ? '“' + callQ + '”\n' : '') + x('ivrThinking');
  if (st === 'answer') return callAnswer + '\n\n' + x('ivrAnswerTail');
  if (st === 'end') return x('ivrEnd');
  if (st === 'wrong') return t('ivrWrong');
  return '';
}
function smsText(k) {
  const c = cover(), p = prof();
  if (k === 'welcome') return t('smsWelcome');
  if (k === 'remind') return t('smsRemind');
  if (k === 'prem') return t('smsPrem', { p: nf.format(M.premium(c, p).yours) });
  if (k.startsWith('repaid:')) { const x = S.repay.paid[Number(k.slice(7))]; return x ? t('smsRepaid', { v: nf.format(x.v), r: x.r, l: nf.format(x.left) }) : ''; }
  if (k === 'paid') { const due = Math.round(p.loan * 1.07), l = Math.min(c.payout, due); return t('smsPaid', { p: nf.format(c.payout), l: nf.format(l), b: nf.format(c.payout - l), r: M.yearStats(2023).total }); }
  return '';
}
const clock = () => { const s = Math.max(0, Math.floor((Date.now() - callStart) / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
function basicPhone() {
  const I = S.ivr, keys = [['1', ''], ['2', 'abc'], ['3', 'def'], ['4', 'ghi'], ['5', 'jkl'], ['6', 'mno'], ['7', 'pqrs'], ['8', 'tuv'], ['9', 'wxyz'], ['*', ''], ['0', '+'], ['#', '']];
  const idle = !inCall();
  const lcd = I.st === 'idle'
    ? `<div class="hd"><span>Safe to Grow</span><span>▂▄▆ 4G</span></div><div class="num cur">${esc(I.dial)}</div><div style="opacity:.75">${t('ivrDial')}</div>`
    : `<div class="hd"><span>${idle ? 'Safe to Grow' : HELPLINE}</span><span class="clock">${idle ? '▂▄▆' : '● ' + clock()}</span></div><div lang="${inCall() ? I.lang : S.lang}" style="white-space:pre-line">${esc(ivrText())}</div>`;
  const qs = KB.filter(k => [1, 2, 6, 8, 13, 14].includes(k.id)).map(k => k[I.lang][0]);
  return `<section class="band"><div class="wrap">
    <div class="sechead rv"><span class="eyebrow"><i></i>${t('helpline')}: ${HELPLINE}</span><h2 style="max-width:20em">${t('bpTitle')}</h2><p>${t('bpLead')}</p></div>
    <div class="cta live rv"><span class="blob" style="width:260px;height:260px;right:-60px;top:-90px"></span><div><span class="livetag"><i></i>${t('liveTag')}</span><h2>${t('liveTitle')}</h2><p>${t('liveLead')}</p></div><a class="btn light big" href="tel:${HELPTEL}">${ic('call')}${t('liveCall')} ${HELPLINE}</a></div>
    <div class="phonewrap">
      <div class="phone ${I.st === 'ringing' ? 'ringing' : ''}" role="group" aria-label="${t('every3')}">
        <div class="spk"></div><div class="brandline">KISAN · 4G</div>
        <div class="lcd" id="lcd" aria-live="polite">${lcd}</div>
        <div class="keys"><button class="call ${idle ? 'glow' : ''}" type="button" data-act="ivr" data-v="call" aria-label="Call">${ic('call')}</button><button type="button" data-act="ivrvoice" aria-label="${t('listen')}" aria-pressed="${S.phoneVoice}" style="font-size:14px">${S.phoneVoice ? ic('speaker') : '—'}</button><button class="end" type="button" data-act="ivr" data-v="end" aria-label="End">${ic('x')}</button>${keys.map(([k, s]) => `<button type="button" data-act="ivr" data-v="${k}">${k}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>
      </div>
      <div>
        ${['ask', 'thinking', 'answer'].includes(I.st) ? `<div class="panel askcall" data-k="askcall">
          <div class="row" style="gap:12px">${mitraAv()}<div><b style="font-family:var(--head);font-size:18px">${tl(I.lang, 'mitra')}</b><br><small class="muted">${tl(I.lang, 'mitraSub')}</small></div></div>
          <p class="small muted" style="margin:12px 0 6px">${tl(I.lang, 'phoneAskLabel')}</p>
          <div class="sugg">${qs.map((q, i) => `<button type="button" style="--i:${i}" data-act="callsugg" data-v="${esc(q)}" lang="${I.lang}">${esc(q)}</button>`).join('')}</div>
          <form id="callform">${caps.dict ? `<button class="iconbtn" id="callmic" type="button" data-act="callmic" aria-label="${tl(I.lang, 'phoneSpeak')}">${ic('mic')}</button>` : ''}<input type="text" id="callq" lang="${I.lang}" placeholder="${esc(tl(I.lang, 'askPh'))}" autocomplete="off"><button class="iconbtn send" type="submit" aria-label="${tl(I.lang, 'phoneSend')}">${ic('send')}</button></form>
        </div>` : `<div class="panel"><p class="muted" style="margin:0">${t('bpHow')}</p></div>`}
        <h3 style="margin-top:24px">${t('inbox')}</h3>
        <div class="inbox">${S.sms.slice().reverse().map((k, i) => `<div class="sms" data-k="sms${S.sms.length - i}"><time>${ic('chat')} SMS · Safe to Grow</time>${esc(smsText(k))}</div>`).join('')}</div>
        <p class="source">${t('phoneNote')} <span class="demo">${t('demo')}</span></p>
      </div>
    </div>
  </div></section>`;
}
function phoneSay(text, lang = S.ivr.lang) { if (S.phoneVoice && text) speak(text, lang); }
function startCallClock() { clearInterval(callClock); callClock = setInterval(() => { const c = $('#lcd .clock'); if (c && inCall()) c.textContent = '● ' + clock(); else if (!inCall()) clearInterval(callClock); }, 1000); }
function ivrKey(k) {
  const I = S.ivr;
  if (DTMF[k]) tone(DTMF[k], 140);
  if (k === 'end') { if (inCall()) { I.st = 'end'; synth?.cancel?.(); tone([480, 620], 300, 0.04); } else { I.st = 'idle'; I.dial = I.dial.slice(0, -1); } clearInterval(callClock); return paintPhone(); }
  if (!inCall()) {
    if (k === 'call') {
      const d = I.dial.replace(/\D/g, '');
      if (d && d !== HELPDIGITS && d !== '4045900289') { I.st = 'wrong'; paintPhone(); return phoneSay(t('ivrWrong'), S.lang); }
      I.dial = HELPLINE; I.st = 'ringing'; I.yi = 0; callStart = Date.now(); startCallClock(); paintPhone();
      let n = 0; const ring = () => { if (S.ivr.st !== 'ringing') return; tone([440, 480], 900, 0.035); if (++n < 2) setTimeout(ring, 1300); else setTimeout(() => { if (S.ivr.st === 'ringing') { I.st = 'lang'; paintPhone(); if (S.phoneVoice) speakParts(LANG_PROMPT.map(([l, x]) => [x, l])); } }, 1100); };
      ring(); return;
    }
    if (I.st !== 'idle') { I.st = 'idle'; I.dial = ''; }
    if (I.dial.length < 15) I.dial += k;
    return paintPhone();
  }
  if (I.st === 'ringing' || I.st === 'thinking') return;
  if (k === 'call') return;
  if (I.st === 'lang') { const L = { 1: 'te', 2: 'hi', 3: 'en' }[k]; if (!L) return; I.lang = L; I.st = 'menu'; }
  else if (k === '0') I.st = 'menu';
  else if (I.st === 'menu') I.st = { 1: 'years', 2: 'cover', 3: 'loan', 4: 'pay', 5: 'repay', 9: 'ask' }[k] || 'menu';
  else if (I.st === 'answer' && k === '9') I.st = 'ask';
  else if (I.st === 'years' && (k === '1' || k === '2')) {
    S.marks[IVR_YEARS[I.yi]] = k === '1' ? 'bad' : 'good';
    I.yi++; if (I.yi >= IVR_YEARS.length) { I.st = 'thanks'; I.yi = 0; }
  } else if (I.st === 'repay' && k === '1') { if (loanDue().left > 0) payLoan(loanDue().left, '123'); I.st = 'repaid'; }
  else if (I.st === 'pay' && k === '1') { I.st = 'paid'; if (!S.sms.includes('prem')) S.sms.push('prem'); }
  else return;
  paintPhone();
  phoneSay(ivrText());
  if (I.st === 'ask') setTimeout(() => $('#callq')?.focus({ preventScroll: true }), 60);
}
function paintPhone() { if (route() === 'basic-phone') { renderMain(); save(); } }
async function callAsk(q) {
  q = String(q || '').trim(); if (!q || !['ask', 'answer'].includes(S.ivr.st)) return;
  const L = S.ivr.lang; callQ = q; S.ivr.st = 'thinking'; paintPhone();
  const a = await mitraAnswer(q, L, [], txt => { callAnswer = txt; });
  callAnswer = a; if (S.ivr.st !== 'thinking') return;
  S.ivr.st = 'answer'; paintPhone();
  if (S.phoneVoice) speakParts([[a, L], [tl(L, 'ivrAnswerTail'), L]]);
}

// ---------- VILLAGE ----------
function village() {
  const c = cover(), paid = M.STATS.filter(s => M.pays(s, c));
  const members = 38 + (S.p.pool ? 1 : 0);
  return `<section class="band"><div class="wrap">
    <div class="sechead rv"><span class="eyebrow"><i></i>${t('place')}</span><h2>${t('vTitle')}</h2><p>${t('vLead')}</p></div>
    <div class="kpis"><div class="rv"><small>${t('members')}</small><b data-count="${members}">${members}</b></div><div class="key rv" style="--d:.06s"><small>${t('poolDisc')}</small><b data-count="10" data-suf="%">10%</b></div><div class="rv" style="--d:.12s"><small>${t('paidYears')}</small><b>${paid.length} / 12</b></div><div class="rv" style="--d:.18s"><small>${t('payout')}</small><b>${rs(c.payout)}</b></div></div>
    <div class="row">${S.p.pool ? `<span class="badge safe">${ic('check')}${t('joined')}</span><button class="btn sm ghost" type="button" data-act="pool">${t('leave')}</button>` : `<button class="btn" type="button" data-act="pool">${ic('users')}${t('join')}</button>`}</div>
    <div class="split" style="margin-top:28px">
      <div class="panel rv"><h3>${t('payHistory')}</h3><ul class="list">${M.STATS.map(s => { const k = M.pays(s, c); return `<li><span><b>${s.year}</b> · ${s.total} mm · ${t('thDry')} ${s.spell}</span>${k ? `<span class="pill good">${rs(c.payout * members)}</span>` : '<span class="muted">—</span>'}</li>`; }).join('')}</ul></div>
      <div class="soft rv" style="--d:.1s"><h3>${t('helperTitle')}</h3><p class="muted">${t('helperLead')}</p>
        <div class="price"><div style="background:#fff"><small>${t('registered')}</small><b>${S.registered}</b></div><div style="background:#fff"><small>${t('waiting')}</small><b>${S.queue}</b></div></div>
        <button class="btn" type="button" data-act="helper">${ic('users')}${S.helper ? t('helperExit') : t('helperStart')}</button>
        <p class="source"><span class="demo">${t('demo')}</span></p>
      </div>
    </div>
  </div></section>`;
}

// ---------- INSURER VIEW ----------
const COVER_DIST = [[10000, 96], [15000, 188], [20000, 341], [25000, 297], [30000, 214], [40000, 102], [50000, 46]];
const FUNNEL = [['fn1', 1284], ['fn2', 1102], ['fn3', 941], ['fn4', 812], ['fn5', 655]];
function insurer() {
  const cal = calib(), avg = COVER_DIST.reduce((a, [v, n]) => a + v * n, 0) / COVER_DIST.reduce((a, [, n]) => a + n, 0);
  const dmax = Math.max(...COVER_DIST.map(d => d[1]));
  const demoDisputes = [{ year: 2021, v: 'Kosgi', n: 41 }, { year: 2016, v: 'Narayanpet', n: 63 }];
  const flags = M.YEARS.flatMap(y => weekly(y).filter(w => w.flag).map(w => ({ y, w }))).slice(-5);
  return `<section class="band"><div class="wrap">
    <div class="sechead rv"><span class="eyebrow"><i></i>${t('nav_insurer')}</span><h2>${t('iTitle')}</h2><p>${t('iLead')} <span class="demo">${t('demo')}</span></p></div>
    <div class="kpis"><div class="rv"><small>${t('kFarmers')}</small><b data-count="1284">1,284</b></div><div class="key rv" style="--d:.06s"><small>${t('kFit')}</small><b>${cal.matches}/${cal.of}</b></div><div class="rv" style="--d:.12s"><small>${t('kCover')}</small><b data-count="${Math.round(avg / 100) * 100}" data-fmt="rs">${rs(Math.round(avg / 100) * 100)}</b></div><div class="rv" style="--d:.18s"><small>${t('kRenew')}</small><b data-count="81" data-suf="%">81%</b></div></div>
    <div class="panel rv zoom"><h3>${t('votesTitle')}</h3>
    <div class="legend"><span><i style="background:var(--rain)"></i>${t('votesLg')}</span><span><i style="background:var(--accent);border-radius:50%"></i>${t('paysLg')}</span></div>
    <div class="chart"><svg id="voteschart" data-keep data-grow height="240" role="img" aria-label="${t('votesTitle')}"></svg></div></div>
    <div class="split" style="margin-top:20px">
      <div class="panel rv"><h3>${t('coverDist')}</h3><div class="funnel">${COVER_DIST.map(([v, n], i) => `<div data-tip="${n}"><span>${rs(v)}</span><span class="b" style="width:${n / dmax * 100}%;animation-delay:${i * 0.06}s"></span><b>${n}</b></div>`).join('')}</div></div>
      <div class="panel rv" style="--d:.1s"><h3>${t('funnelTitle')}</h3><div class="funnel">${FUNNEL.map(([k, n], i) => `<div><span>${t(k)}</span><span class="b" style="width:${n / FUNNEL[0][1] * 100}%;animation-delay:${i * 0.08}s"></span><b>${nf.format(n)}</b></div>`).join('')}</div></div>
    </div>
    <div class="split" style="margin-top:20px">
      <div class="panel rv"><h3>${t('disputesTitle')}</h3><ul class="list">${[...S.disputes.map(d => ({ ...d, v: esc(S.p.name || '—'), n: 1 })), ...demoDisputes].map(d => { const s = M.yearStats(d.year); return `<li><span><b>${d.year}</b> · ${d.v} · ${s.total} mm · ${t('thDry')} ${s.spell}</span><span class="pill">${d.n}</span></li>`; }).join('')}</ul></div>
      <div class="panel rv" style="--d:.1s"><h3>${t('flagsTitle')}</h3><ul class="list">${flags.map(({ y, w }) => `<li><span><b>${fmtDate(y, w.w * 7)} ${y}</b> · ${w.r} mm</span><span class="pill" style="color:var(--risky-ink)">${Math.round(w.share * 100)}%</span></li>`).join('')}</ul></div>
    </div>
  </div></section>`;
}
after.insurer = () => {
  const svg = $('#voteschart'); if (!svg) return;
  chartObserver(svg, () => {
    const W = svg.clientWidth || 800, H = 240, pl = 40, pr = 8, pt = 22, pb = 26, c = cover();
    const x = i => pl + i * (W - pl - pr) / 12, bw = Math.max(8, (W - pl - pr) / 12 - 12), y = v => pt + (H - pt - pb) * (1 - v / 100);
    let g = `<g class="grid">${[0, 50, 100].map(v => `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" ${v === 50 ? 'stroke-dasharray="4 4"' : ''}/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`).join('')}</g>`;
    g += M.STATS.map((s, i) => { const v = M.VILLAGE_VOTES[s.year], bx = x(i) + 6, pays = M.pays(s, c);
      return `<g data-tip="${esc(`${s.year}: ${v}% · ${s.total} mm${pays ? ' · ' + t('paysLg') : ''}`)}"><rect x="${x(i)}" y="${pt}" width="${bw + 12}" height="${H - pt - pb}" fill="transparent"/><path class="bar" style="--i:${i}" d="M${bx},${y(0)}V${y(v) + 6}q0,-6 6,-6h${bw - 12}q6,0 6,6V${y(0)}z" fill="var(--rain)"/>${pays ? `<circle class="bar" style="--i:${i + 4}" cx="${bx + bw / 2}" cy="${y(v) - 12}" r="5.5" fill="var(--accent)"/>` : ''}<text x="${bx + bw / 2}" y="${H - 8}" text-anchor="middle">${W < 560 ? "'" + String(s.year).slice(2) : s.year}</text></g>`; }).join('');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = g;
  });
};

// ---------- MITRA: the farm friend ----------
let askOpen = false, askLog = [], askLang = null;
function fillKB(text, lang) {
  const c = cover(), p = prof(), sc = M.score(p, c, S.forecast), d = loanDue();
  return text.replace(/\{(\w+)\}/g, (_, k) => ({ score: sc.value, level: tl(lang, sc.level), loan: rs(p.loan), onTime: rs(d.onTime), trigger: c.trigger, premium: rs(M.premium(c, p).yours) }[k] ?? ''));
}
function farmerFacts(lang) {
  const c = cover(), p = prof(), sc = M.score(p, c, S.forecast), pr = M.premium(c, p), d = loanDue();
  return {
    farmer_name: p.name, village: 'Narayanpet, Telangana', crop: cropName(p, 'en'), acres: p.acres, land: p.tenure, loan_rupees: p.loan, loan_for: p.purpose,
    cover: { payout_rupees: c.payout, payout_line_mm_june_to_sept: c.trigger, dry_spell_cover: c.spellOn ? `${c.spellDays}+ dry days in a row in July-August` : 'off' },
    price: { full_rupees: pr.full, farmer_pays_rupees: pr.yours }, forecast: S.forecast,
    safe_to_grow_score: sc.value, score_level: sc.level, score_sentence: sayFor(sc, lang), years_loan_not_repaid: sc.failYears,
    repayment: { due_on_time_rupees: d.onTime, if_late_rupees: d.late, already_paid: d.paid, left_to_pay: d.left, due_date: '15 March 2027' },
    real_rain_by_year: Object.fromEntries(M.STATS.map(s => [s.year, `${s.total} mm, longest dry spell ${s.spell} days`])),
    helpline: HELPLINE,
  };
}
async function mitraAnswer(q, lang, history = [], onText) {
  const hit = matchKB(q), local = hit ? fillKB(hit[lang][1], lang) : tl(lang, 'faDefault');
  if (!caps.sample) return local;
  const langName = { en: 'English', hi: 'Hindi', te: 'Telugu' }[lang];
  const style = {
    te: 'Write in Telugu script, in everyday spoken Telangana Telugu, the way people in Narayanpet villages actually talk: polite (“మీరు”, “అండి”), warm and simple. Not bookish or newspaper Telugu. Common English words farmers use (loan, bank, insurance, UPI, phone, app) can stay in English.',
    hi: 'Write in Devanagari, in simple spoken Hindi (Hindustani) like a friendly person from a small town talks to a farmer: polite “आप”, “जी”, everyday words, no heavy Sanskrit words.',
    en: 'Write in simple Indian English, the way a friendly helper at a village bank or Krishi Kendra talks: warm, respectful, short sentences. A touch like “ji” or “don’t worry” is fine.',
  }[lang];
  const kbText = KB.map(k => `Q: ${k[lang][0]}\nA: ${fillKB(k[lang][1], lang)}`).join('\n');
  const hist = history.slice(-6).map(m => `${m.q ? 'Farmer' : 'Mitra'}: ${m.text}`).join('\n');
  const prompt = `You are Mitra, the helper who answers farmers for Safe to Grow, a farm loan and drought insurance service in Narayanpet district, Telangana. Speak like a kind, patient person from rural Telangana who works with farmers every day, like a helpful elder brother or sister. Your words will also be read aloud, so they must sound like natural speech.
Reply ONLY in ${langName}. ${style}
Style: 2 to 4 short sentences, like talking on the phone. No lists, no headings, no markdown, no emojis. Answer the question first. Write money like ₹20,000.
Do not describe yourself as an AI, a model or a bot, and never say "as an AI". Only if the farmer directly asks whether you are a real person, say honestly that you are Safe to Grow's computer helper (an AI) and that the village helper is a real person they can meet.
Only talk about Safe to Grow, this farmer's loan, cover, score and repayment, crop insurance, rain, farming practices, farm loans and government farm schemes, and staying safe from fraud. For anything else, kindly say: "${tl(lang, 'topicOnly')}"
Use the facts and the ready answers below. If something is not covered, say you are not sure and suggest the village helper or the bank branch. Never promise a guaranteed payout or loan approval.

Facts about this farmer: ${JSON.stringify(farmerFacts(lang))}

Ready answers (reword them naturally for this farmer):
${kbText}
${hist ? `\nConversation so far:\n${hist}\n` : ''}
Farmer: ${q.slice(0, 500)}
Mitra:`;
  let out = '';
  try {
    await caps.sample(prompt, { modelTier: 'quick', cache: false, onText: ({ text }) => { out = text; onText?.(text); } });
    return out.trim() || local;
  } catch (e) { if (e?.code === 'not_granted') caps.sample = null; return local; }
}
function renderAsk() {
  const el = $('#ask');
  el.classList.toggle('open', askOpen);
  el.inert = !askOpen;
  if (!askOpen || (askLang === S.lang && el.firstChild)) return;
  askLang = S.lang;
  const sugg = KB.filter(k => [6, 3, 11, 13, 8, 16].includes(k.id)).map(k => k[S.lang][0]);
  el.innerHTML = `<header>${mitraAv()}<div class="who"><b>${t('mitra')}</b><small><span class="online"></span>${t('mitraSub')}</small></div><button class="iconbtn" type="button" data-act="askclose" aria-label="${t('close')}">${ic('x')}</button></header>
    <div class="vbar">${ic('speaker')}<label for="voiceSel">${t('voicePick')}</label><select id="voiceSel"></select></div>
    <div class="log" id="asklog" aria-live="polite"></div>
    <form id="askform">${caps.dict ? `<button class="iconbtn" id="askmic" type="button" data-act="askmic" aria-label="${t('mic')}">${ic('mic')}</button>` : ''}<input type="text" id="askq" placeholder="${esc(t('askPh'))}" autocomplete="off"><button class="iconbtn send" type="submit" aria-label="${t('send')}">${ic('send')}</button></form>`;
  el.dataset.sugg = JSON.stringify(sugg);
  paintVoices(); paintLog();
}
function paintVoices() {
  const sel = $('#voiceSel'); if (!sel) return;
  const list = voiceList(S.lang);
  const opts = [['auto', t('voiceAuto')], ...list.map(v => [v.voiceURI, `${v.name} (${v.lang})`]), ...(caps.tts ? [['claude', t('voiceClaude')]] : [])];
  sel.innerHTML = opts.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');
  sel.value = opts.some(o => o[0] === S.voice) ? S.voice : 'auto';
}
function paintLog() {
  const log = $('#asklog'); if (!log) return;
  if (!askLog.length) {
    const sugg = JSON.parse($('#ask').dataset.sugg || '[]');
    log.innerHTML = `<div class="msg a">${esc(t('mitraHi'))}</div><p class="small muted" style="margin:4px 0 0">${t('suggTitle')}</p><div class="sugg">${sugg.map((q, i) => `<button type="button" style="--i:${i}" data-act="sugg" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div>`;
    return;
  }
  morph(log, askLog.map((m, i) => m.q ? `<div class="msg q" data-k="m${i}">${esc(m.text)}</div>`
    : `<div class="msg a" data-k="m${i}">${m.wait && !m.text ? '<span class="dots"><i></i><i></i><i></i></span>' : esc(m.text)}${!m.wait ? `<button class="listen" type="button" data-act="sayi" data-v="${i}">${ic('speaker')}${t('listen')}</button>` : ''}</div>`).join(''));
  log.scrollTop = log.scrollHeight;
}
async function ask(q, spoken = false) {
  q = String(q || '').trim(); if (!q) return;
  const lang = S.lang, hist = askLog.slice();
  askLog.push({ q: true, text: q });
  const a = { text: '', wait: true, lang }; askLog.push(a); paintLog();
  const ans = await mitraAnswer(q, lang, hist, txt => { a.text = txt; paintLog(); });
  a.text = ans; a.wait = false; paintLog();
  if (spoken || S.autoSpeak) speak(ans, lang, $(`#asklog [data-k="m${askLog.length - 1}"] .listen`));
}
function openAsk() { askOpen = true; renderAsk(); setTimeout(() => $('#askq')?.focus({ preventScroll: true }), 250); }

// ---------- events ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, v = b.dataset.v;
  switch (act) {
    case 'lang': if (S.lang !== v) { S.lang = v; render(); if (askOpen) { askLang = null; renderAsk(); } } break;
    case 'say': { const el = document.getElementById(b.dataset.id); speak(el?.innerText || '', S.lang, b); break; }
    case 'sayi': { const m = askLog[Number(v)]; if (m) speak(m.text, m.lang || S.lang, b); break; }
    case 'step': {
      const n = Number(v); if (n === S.step) break;
      const dir = n < S.step ? 'back' : 'fwd'; S.step = n; sheet = null; clearInterval(timer); playing = false;
      document.documentElement.dataset.dir = dir;
      renderShell(); renderMain(false, true); save();
      $('.stepbody')?.classList.add('go');
      const top = $('.track'); if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      break;
    }
    case 'gostep': S.step = Number(v); save(); break;
    case 'crop': S.p.crop = v; render(); if (v === 'custom' && !S.p.customCrop) setTimeout(() => $('#cropName')?.focus({ preventScroll: true }), 50); break;
    case 'water': S.p.water = v; render(); break;
    case 'acres': S.p.acres = Math.min(50, Math.max(0.5, S.p.acres + Number(v))); render(); break;
    case 'tenure': S.p.tenure = v; render(); break;
    case 'loan': S.p.loan = Number(v); S.p.loanCustom = false; render(); break;
    case 'loanother': S.p.loanCustom = true; render(); setTimeout(() => { const i = $('#loanIn'); i?.focus({ preventScroll: true }); i?.select(); }, 50); break;
    case 'purpose': S.p.purpose = v; render(); break;
    case 'mic': {
      if (!caps.dict) return toast(t('micNone'));
      dictFor = 'farm';
      if (b.classList.contains('on')) { caps.dict.stop().catch(() => {}); return; }
      dictText = ''; dictLive = '';
      caps.dict.start().catch(err => { if (err?.code === 'not_granted') { caps.dict = null; render(); } });
      break;
    }
    case 'mark': { const order = ['good', 'ok', 'bad']; S.marks[v] = order[(order.indexOf(S.marks[v] || 'ok') + 1) % 3]; render(); b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); break; }
    case 'resetcal': S.custom = false; render(); break;
    case 'forecast': S.forecast = v; $$('[data-act=forecast]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v)); updateCover(); save(); break;
    case 'quiz': S.quiz[b.dataset.q] = v; render(); break;
    case 'syear': S.seasonYear = Number(v); clearInterval(timer); playing = false; render(); paintSeason(121, false); const pb = $('#playbtn'); if (pb) pb.innerHTML = `${ic('play')}${t('play')}`; break;
    case 'play': togglePlay(); break;
    case 'savepot': S.pot = Number(v); paintSeason(121, false); save(); confetti(); break;
    case 'dispute': S.disputes.push({ year: S.seasonYear }); S.queue += 1; render(); paintSeason(121, false); toast(t('disputed')); break;
    case 'force': { const y = Number(v), s = new Set(S.forced); s.has(y) ? s.delete(y) : s.add(y); S.forced = [...s]; render(); $('#twochart')?._draw?.(); break; }
    case 'unforce': S.forced = []; render(); $('#twochart')?._draw?.(); break;
    case 'ivr': ivrKey(v); break;
    case 'callsugg': $('#callq') && ($('#callq').value = v); callAsk(v); break;
    case 'callmic': {
      if (!caps.dict) return; dictFor = 'call';
      if (b.classList.contains('on')) { caps.dict.stop().catch(() => {}); return; }
      dictText = ''; dictLive = ''; caps.dict.start().catch(() => {});
      break;
    }
    case 'rmethod': S.repay.method = v; sheet = null; render(); break;
    case 'rpart': S.repay.part = v === 'true'; render(); break;
    case 'rpay': sheet = 'confirm'; render(); $('.sheet .btn')?.focus(); break;
    case 'rconfirm': payLoan(Number(v), 'upi'); sheet = 'done'; render(); $('.sheet .btn')?.focus(); confetti(); break;
    case 'rclose': sheet = null; render(); break;
    case 'ivrvoice': S.phoneVoice = !S.phoneVoice; if (!S.phoneVoice) synth?.cancel?.(); render(); break;
    case 'pool': S.p.pool = !S.p.pool; render(); if (S.p.pool) confetti(); break;
    case 'helper': S.helper = !S.helper; render(); break;
    case 'sync': S.registered += S.queue; S.queue = 0; render(); toast(t('synced')); break;
    case 'openask': openAsk(); break;
    case 'askclose': askOpen = false; renderAsk(); synth?.cancel?.(); $('#askbtn').focus(); break;
    case 'sugg': ask(v); break;
    case 'askmic': {
      if (!caps.dict) return; dictFor = 'ask';
      if (b.classList.contains('on')) { caps.dict.stop().catch(() => {}); return; }
      dictText = ''; dictLive = ''; caps.dict.start().catch(() => {});
      break;
    }
  }
});
$('#askbtn').addEventListener('click', () => { if (askOpen) { askOpen = false; renderAsk(); } else openAsk(); });
document.addEventListener('submit', e => {
  if (e.target.id === 'askform') { e.preventDefault(); const i = $('#askq'); ask(i.value); i.value = ''; }
  if (e.target.id === 'callform') { e.preventDefault(); const i = $('#callq'); callAsk(i.value); }
});
document.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'pname') { S.p.name = e.target.value.slice(0, 40); render(); return; }
  if (id === 'cropName') { S.p.customCrop = e.target.value.slice(0, 30); render(); return; }
  if (id === 'loanIn') { const n = Number(e.target.value); if (n >= 1000) { S.p.loan = Math.min(500000, Math.round(n)); render(); } return; }
  if (id === 'rpAmount') { S.repay.amount = Math.max(100, Number(e.target.value) || 0); const s = $('[data-act=rpay] span'); if (s) s.textContent = t('rpPay', { v: rs(Math.min(S.repay.amount, loanDue().left)) }); save(); return; }
  if (route() === 'farmer' && S.step === 2) coverInput(e);
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'usevillage') { S.useVillage = el.checked; render(); }
  else if (el.dataset.doc) { S.docs[el.dataset.doc] = el.checked; render(); }
  else if (el.id === 'loanIn') { S.p.loan = Math.min(500000, Math.max(1000, Math.round(Number(el.value) || 1000))); render(); }
  else if (el.id === 'voiceSel') { S.voice = el.value; save(); speak(t('mitraHi'), S.lang); }
  else if (el.id === 'rmSms' || el.id === 'rmVoice') { S.repay[el.id === 'rmSms' ? 'sms' : 'voice'] = el.checked; save(); }
  else if (route() === 'farmer' && S.step === 2 && el.type === 'checkbox') coverInput(e);
});
// Hover tooltips for chart marks.
const tip = $('#tip');
document.addEventListener('pointermove', e => {
  const el = e.target.closest?.('[data-tip]');
  if (!el) { tip.hidden = true; return; }
  tip.textContent = el.getAttribute('data-tip'); tip.style.whiteSpace = 'pre-line'; tip.hidden = false;
  const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8), y = Math.max(8, e.clientY - tip.offsetHeight - 12);
  tip.style.left = x + 'px'; tip.style.top = y + 'px';
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (sheet) { sheet = null; render(); } else if (askOpen) { askOpen = false; renderAsk(); $('#askbtn').focus(); }
});
document.addEventListener('pointerleave', () => { tip.hidden = true; });

// ---------- boot, keeping state across page updates ----------
function boot(d) {
  if (d && typeof d === 'object' && d.p) merge(d);
  if (inCall() || S.ivr.st === 'thinking') S.ivr.st = 'idle';
  window.claude?.hot?.snapshot?.(() => S);
  lastRoute = route();
  render(true);
  renderAsk();
  firstPaint = false;
}
const hot = window.claude?.hot;
if (hot?.ready) hot.ready(boot); else boot(hot?.data ?? null);
}
