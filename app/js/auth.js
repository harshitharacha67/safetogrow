// Accounts, passwords and 2-step sign-in (TOTP, RFC 6238), kept on this device.
// Passwords: PBKDF2-SHA256, 210,000 rounds, random salt. Backup codes: SHA-256, single use.
// Authenticator codes work with Google Authenticator, Microsoft Authenticator, Authy and others.

const KEY = 'stg-app-v1';
const ITER = 210000;
const MAX_FAILS = 5, LOCK_MIN = 5;
export const TRUST_DAYS = 30, IDLE_MIN = 30;

const enc = new TextEncoder();
export const secure = () => !!(window.isSecureContext && crypto?.subtle);

// ---------- store ----------
let DB = { lang: null, onboarded: false, users: {}, session: null, trust: {} };
try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && typeof d === 'object') DB = { ...DB, ...d, users: d.users || {}, trust: d.trust || {} }; } catch {}
export const db = () => DB;
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch {} }

// ---------- bytes ----------
const rand = n => crypto.getRandomValues(new Uint8Array(n));
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const unhex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
function sameStr(a, b) { // compare without stopping at the first difference
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0;
}
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));

async function pbkdf2(pw, saltHex, iter = ITER) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(saltHex), iterations: iter }, k, 256));
}
async function makePw(pw) { const salt = hex(rand(16)); return { salt, iter: ITER, hash: await pbkdf2(pw, salt) }; }
const checkPw = async (u, pw) => sameStr(await pbkdf2(pw, u.pw.salt, u.pw.iter), u.pw.hash);

// ---------- base32 + TOTP ----------
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function b32encode(bytes) {
  let bits = 0, val = 0, out = '';
  for (const b of bytes) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) out += B32[(val << (5 - bits)) & 31];
  return out;
}
export function b32decode(s) {
  s = s.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0, val = 0; const out = [];
  for (const c of s) { val = (val << 5) | B32.indexOf(c); bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  return new Uint8Array(out);
}
export async function hotp(secret, counter, digits = 6) {
  const key = await crypto.subtle.importKey('raw', b32decode(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const msg = new ArrayBuffer(8), v = new DataView(msg);
  v.setUint32(0, Math.floor(counter / 2 ** 32)); v.setUint32(4, counter >>> 0);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 10 ** digits).padStart(digits, '0');
}
export const totp = (secret, t = Date.now()) => hotp(secret, Math.floor(t / 30000));
// Accepts the code for now, 30 s before or 30 s after. Returns the time step used, or -1.
async function matchTotp(secret, code, last = -1) {
  code = String(code).replace(/\D/g, '');
  if (code.length !== 6) return -1;
  const now = Math.floor(Date.now() / 30000);
  for (const c of [now, now - 1, now + 1]) if (c > last && sameStr(await hotp(secret, c), code)) return c;
  return -1;
}
export const newSecret = () => b32encode(rand(20));
export function otpauthUrl(secret, phone) {
  const label = encodeURIComponent('Safe to Grow:' + phone);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent('Safe to Grow')}&algorithm=SHA1&digits=6&period=30`;
}

// ---------- backup codes ----------
const BC = 'abcdefghjkmnpqrstuvwxyz23456789';
function codeStr() { const r = rand(8); let s = ''; for (let i = 0; i < 8; i++) s += BC[r[i] % BC.length]; return s.slice(0, 4) + '-' + s.slice(4); }
const normBackup = c => String(c).toLowerCase().replace(/[^a-z0-9]/g, '');

// ---------- users ----------
export const validPhone = p => /^[6-9]\d{9}$/.test(p);
export const cleanPhone = p => String(p).replace(/\D/g, '').replace(/^(91|0)(?=[6-9]\d{9}$)/, '');
export const validPw = p => p.length >= 8 && /[a-z\u00C0-\uFFFF]/i.test(p) && /\d/.test(p);
export function pwStrength(p) {
  let s = 0;
  if (p.length >= 8) s++; if (p.length >= 12) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
  if (/^(.)\1+$/.test(p) || /^(password|12345678|qwerty)/i.test(p)) s = 0;
  return s <= 2 ? 0 : s === 3 ? 1 : 2;
}
export const user = phone => DB.users[phone] || null;
export const me = () => (DB.session ? user(DB.session.phone) : null);
function log(u, e) { u.log = [{ e, at: Date.now() }, ...(u.log || [])].slice(0, 25); }

export async function createUser({ name, phone, village, pw, farm }) {
  if (DB.users[phone]) return { err: 'eTaken' };
  const u = { name, phone, village, created: Date.now(), pw: await makePw(pw), totp: null, backup: [], fail: 0, lockUntil: 0, lastStep: -1, log: [], farm };
  log(u, 'ev_created'); DB.users[phone] = u; persist();
  return { ok: true };
}
export async function enableTotp(phone, secret, code) {
  const u = user(phone); if (!u) return false;
  const step = await matchTotp(secret, code);
  if (step < 0) return false;
  const had = !!u.totp;
  u.totp = { secret, since: Date.now() }; u.lastStep = step; if (had) log(u, 'ev_tfa'); persist();
  return true;
}
export async function newBackupCodes(phone) {
  const u = user(phone), codes = Array.from({ length: 10 }, codeStr);
  u.backup = await Promise.all(codes.map(async c => ({ h: await sha256(normBackup(c)), used: false })));
  log(u, 'ev_codes'); persist();
  return codes;
}
export const backupLeft = u => (u.backup || []).filter(b => !b.used).length;

function lockedMin(u) { const ms = (u.lockUntil || 0) - Date.now(); return ms > 0 ? Math.ceil(ms / 60000) : 0; }
function failed(u, ev) {
  u.fail = (u.fail || 0) + 1; log(u, ev);
  if (u.fail >= MAX_FAILS) { u.lockUntil = Date.now() + LOCK_MIN * 60000; u.fail = 0; log(u, 'ev_locked'); }
  persist();
  return { err: lockedMin(u) ? 'eLocked' : ev === 'ev_fail' ? 'eLogin' : 'eCode', m: lockedMin(u), left: MAX_FAILS - u.fail };
}
export const isTrusted = phone => (DB.trust[phone] || 0) > Date.now();

// Step 1: mobile number + password.
export async function signIn(phone, pw) {
  const u = user(phone);
  if (!u) { await pbkdf2(pw, '00'.repeat(16)); return { err: 'eLogin' }; } // same time whether or not the number exists
  if (lockedMin(u)) return { err: 'eLocked', m: lockedMin(u) };
  if (!(await checkPw(u, pw))) return failed(u, 'ev_fail');
  u.fail = 0; persist();
  if (!u.totp) return { ok: true, setup: true };          // signed up but did not finish 2-step setup
  if (isTrusted(phone)) { startSession(u); return { ok: true }; }
  return { ok: true, need2fa: true };
}
// Step 2: authenticator code or one backup code.
export async function secondStep(phone, code, { backup = false, trust = false } = {}) {
  const u = user(phone); if (!u) return { err: 'eLogin' };
  if (lockedMin(u)) return { err: 'eLocked', m: lockedMin(u) };
  const ok = await checkSecond(u, code, backup);
  if (!ok) { const r = failed(u, 'ev_codefail'); if (backup && r.err === 'eCode') r.err = 'eBackup'; return r; }
  if (trust) DB.trust[phone] = Date.now() + TRUST_DAYS * 864e5;
  if (backup) log(u, 'ev_backup');
  startSession(u);
  return { ok: true };
}
async function checkSecond(u, code, backup) {
  if (backup) {
    const h = await sha256(normBackup(code));
    const b = (u.backup || []).find(x => !x.used && sameStr(x.h, h));
    if (!b) return false; b.used = true; persist(); return true;
  }
  const step = await matchTotp(u.totp.secret, code, u.lastStep ?? -1); // a code can't be used twice
  if (step < 0) return false; u.lastStep = step; persist(); return true;
}
export async function confirmWithCode(phone, code) { // for sensitive changes while signed in
  const u = user(phone);
  if (lockedMin(u)) return { err: 'eLocked', m: lockedMin(u) };
  const isBackup = /[a-z]/i.test(code);
  if (await checkSecond(u, code, isBackup)) { u.fail = 0; persist(); return { ok: true }; }
  const r = failed(u, 'ev_codefail'); if (isBackup && r.err === 'eCode') r.err = 'eBackup'; return r;
}
export function startSession(u) { u.fail = 0; log(u, 'ev_login'); DB.session = { phone: u.phone, at: Date.now() }; persist(); }
export function touch() { if (DB.session) { DB.session.at = Date.now(); persist(); } }
export const sessionExpired = () => !!DB.session && Date.now() - DB.session.at > IDLE_MIN * 60000;
export function signOut(ev = 'ev_out') { const u = me(); if (u) log(u, ev); DB.session = null; persist(); }

export async function resetPassword(phone, code, pw) {
  const u = user(phone); if (!u || !u.totp) return { err: 'eLogin' };
  if (lockedMin(u)) return { err: 'eLocked', m: lockedMin(u) };
  const r = await confirmWithCode(phone, code); if (!r.ok) return r;
  u.pw = await makePw(pw); delete DB.trust[phone]; log(u, 'ev_reset'); persist();
  return { ok: true };
}
export async function changePassword(phone, cur, pw) {
  const u = user(phone);
  if (lockedMin(u)) return { err: 'eLocked', m: lockedMin(u) };
  if (!(await checkPw(u, cur))) return failed(u, 'ev_fail');
  u.pw = await makePw(pw); log(u, 'ev_pw'); persist();
  return { ok: true };
}
export async function deleteUser(phone, pw) {
  const u = user(phone);
  if (lockedMin(u)) return { err: 'eLocked', m: lockedMin(u) };
  if (!(await checkPw(u, pw))) return failed(u, 'ev_fail');
  delete DB.users[phone]; delete DB.trust[phone]; DB.session = null; persist();
  return { ok: true };
}
export function forgetDevice(phone) { delete DB.trust[phone]; persist(); }
export function exportUser(phone) { // never includes the password check, secret or backup codes
  const { pw, totp: t, backup, lastStep, fail, lockUntil, ...rest } = user(phone);
  return { ...rest, twoStep: !!t, exported: new Date().toISOString() };
}
