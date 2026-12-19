// Safe to Grow risk engine. Pure functions, no DOM.
// All money in rupees. Rainfall in mm. Season = 1 June to 30 September (122 days).
import { RAIN } from './rain.js';

export const YEARS = Object.keys(RAIN).map(Number);
export const DRY_DAY = 2.5;            // a day with less than 2.5 mm counts as dry
const JUL = 30, AUG_END = 91;          // day index of 1 July and 31 August

// Longest run of dry days between 1 July and 31 August (the crop's thirsty weeks).
export function longestSpell(days, upto = AUG_END) {
  let best = 0, cur = 0;
  for (let i = JUL; i <= Math.min(upto, AUG_END); i++) {
    cur = days[i] < DRY_DAY ? cur + 1 : 0;
    if (cur > best) best = cur;
  }
  return best;
}

export function yearStats(y, forceDrought = false) {
  const d = RAIN[y];
  const total = Math.round(d.reduce((a, b) => a + b, 0));
  const spell = longestSpell(d);
  if (forceDrought) return { year: y, total: Math.min(total, 430), spell: Math.max(spell, 24), forced: true };
  return { year: y, total, spell };
}

export const STATS = YEARS.map(y => yearStats(y));

// What the village remembered (demo answers from 146 farmers, % who called the year bad).
export const VILLAGE_VOTES = { 2014: 34, 2015: 91, 2016: 63, 2017: 22, 2018: 86, 2019: 18, 2020: 6, 2021: 29, 2022: 9, 2023: 84, 2024: 7, 2025: 5 };
export const VILLAGE_FARMERS = 146;

// Does the cover pay in this year?
export function pays(s, cover) {
  if (s.total < cover.trigger) return 'total';
  if (cover.spellOn && s.spell >= cover.spellDays) return 'spell';
  return null;
}

// Find the rule that best matches the years people called bad.
// Prefers the simple rainfall-only rule, then picks the middle of the best range.
export function calibrate(badYears, stats = STATS) {
  const bad = new Set(badYears.map(Number));
  let best = -1, combos = [];
  for (const spellOn of [false, true]) {
    for (let sd = spellOn ? 12 : 0; sd <= (spellOn ? 30 : 0); sd++) {
      for (let t = 400; t <= 800; t += 5) {
        const c = { trigger: t, spellOn, spellDays: sd || 21 };
        const m = stats.filter(s => !!pays(s, c) === bad.has(s.year)).length;
        if (m > best) { best = m; combos = [c]; } else if (m === best) combos.push(c);
      }
    }
  }
  const simple = combos.filter(c => !c.spellOn);
  const pool = simple.length ? simple : combos;
  const ds = [...new Set(pool.map(c => c.spellDays))].sort((a, b) => a - b);
  const d = ds[Math.floor((ds.length - 1) / 2)];
  const ts = pool.filter(c => c.spellDays === d).map(c => c.trigger).sort((a, b) => a - b);
  const t = ts[Math.floor((ts.length - 1) / 2)];
  return { trigger: t, spellOn: pool[0].spellOn, spellDays: d, matches: best, of: stats.length };
}

export function villageBadYears(threshold = 50) {
  return YEARS.filter(y => VILLAGE_VOTES[y] >= threshold);
}

// Crops: gross income and cost per acre in a normal year, and how badly drought hurts.
export const CROPS = {
  cotton:    { gross: 52000, cost: 28000, sens: 1.0, share: 0.05 },
  redgram:   { gross: 38000, cost: 16000, sens: 0.8, share: 0.02 },
  jowar:     { gross: 26000, cost: 10000, sens: 0.55, share: 0.02 },
  groundnut: { gross: 42000, cost: 22000, sens: 0.9, share: 0.02 },
  paddy:     { gross: 60000, cost: 38000, sens: 1.3, share: 0.02 },
};

// Climate-smart practices: cut drought losses and the price of cover.
export const GREEN = {
  drip:    { loss: 0.35, disc: 0.08 },
  mulch:   { loss: 0.15, disc: 0.04 },
  millets: { loss: 0.25, disc: 0.06 },
  mixed:   { loss: 0.15, disc: 0.04 },
};

export const FAMILY_NEEDS = 45000;     // what a family of five needs from the farm in a year (demo)
export const LOAN_RATE = 0.07;         // Kisan Credit Card crop loan
export const LOAN_RATE_ON_TIME = 0.04; // after the prompt-repayment interest discount
export const LENDER_RATE = 0.24;       // a typical village moneylender, per year
export const LOAN_RETURN = 1.8;        // ₹1 of better seed and inputs brings back about ₹1.80 in a normal year
export const LOADING = 1.25;           // insurer's costs on top of expected payouts

export function lossShare(s, crop, green = {}) {
  let loss = 0;
  if (s.total < 620) loss += (620 - s.total) / 620 * 1.6;
  if (s.spell >= 14) loss += (s.spell - 12) * 0.03;
  loss *= CROPS[crop].sens;
  let cut = 0;
  for (const k in GREEN) if (green[k]) cut += GREEN[k].loss;
  loss *= 1 - Math.min(cut, 0.5);
  return Math.min(Math.max(loss, 0), 0.85);
}

export function greenDiscount(green = {}) {
  let d = 0;
  for (const k in GREEN) if (green[k]) d += GREEN[k].disc;
  return Math.min(d, 0.2);
}

export function premium(cover, p, stats = STATS) {
  const paid = stats.filter(s => pays(s, cover)).length;
  const full = paid / stats.length * cover.payout * LOADING * (1 - greenDiscount(p.green)) * (p.pool ? 0.9 : 1);
  const yours = cover.payout * CROPS[p.crop].share * (p.pool ? 0.9 : 1);
  return { full: Math.round(full / 10) * 10, yours: Math.round(Math.min(yours, full) / 10) * 10, paidYears: paid };
}

// One past year, replayed for this farmer, loan and cover.
export function replayYear(s, p, cover) {
  const c = CROPS[p.crop], f = 1 - lossShare(s, p.crop, p.green);
  const due = Math.round(p.loan * (1 + LOAN_RATE));
  const cash = Math.round(p.acres * (c.gross * f - c.cost) + p.loan * LOAN_RETURN * f);
  const spare = cash - FAMILY_NEEDS;
  const trig = cover ? pays(s, cover) : null;
  const payout = trig ? cover.payout : 0;
  const selfRepay = spare >= due;
  const repaid = p.loan === 0 || selfRepay || payout >= due - Math.max(spare, 0);
  return { ...s, yieldPct: Math.round(f * 100), cash, spare, due, trig, payout, selfRepay, repaid };
}

// The Safe-to-Grow score: share of past years in which the loan gets repaid.
// A below-normal forecast counts the dry-ish years twice.
export function score(p, cover, forecast = 'normal', stats = STATS) {
  const rows = stats.map(s => replayYear(s, p, cover));
  let w = 0, ok = 0;
  for (const r of rows) {
    const risky = r.total < 620 || r.spell >= 14;
    const wt = forecast === 'below' && risky ? 2 : 1;
    w += wt; if (r.repaid) ok += wt;
  }
  const value = Math.round(ok / w * 100);
  const level = value >= 80 ? 'safe' : value >= 60 ? 'careful' : 'risky';
  return {
    value, level, rows,
    selfYears: rows.filter(r => r.selfRepay).length,
    insuredYears: rows.filter(r => !r.selfRepay && r.repaid).length,
    failYears: rows.filter(r => !r.repaid).map(r => r.year),
  };
}

// Two farmers over the same real years. Ramu plays safe, Somu uses Safe to Grow.
export function twoFarmers(p, cover, forced = new Set()) {
  let rSave = 0, rDebt = 0, sSave = 0, sDebt = 0;
  const out = [];
  const c = CROPS[p.crop];
  const prem = premium(cover, p).yours;
  for (const y of YEARS) {
    const s = yearStats(y, forced.has(y));
    const f = 1 - lossShare(s, p.crop, {});
    const fG = 1 - lossShare(s, p.crop, p.green);
    // Ramu: no loan, no cover. Shortfalls go to the moneylender.
    rDebt *= 1 + LENDER_RATE;
    let r = Math.round(p.acres * (c.gross * f - c.cost)) - FAMILY_NEEDS;
    if (r < 0) rDebt += -r; else { const pay = Math.min(r, rDebt); rDebt -= pay; rSave += r - pay; }
    // Somu: seed loan + cover every year. Payout repays the loan first.
    sDebt *= 1 + LOAN_RATE;
    const due = Math.round(p.loan * (1 + LOAN_RATE));
    let sc = Math.round(p.acres * (c.gross * fG - c.cost) + p.loan * LOAN_RETURN * fG) - FAMILY_NEEDS - prem;
    const pay = pays(s, cover) ? cover.payout : 0;
    const toLoan = Math.min(pay, due);
    sc += pay - toLoan;
    let left = due - toLoan;
    if (sc >= left) { sc -= left; left = 0; } else { left -= Math.max(sc, 0); sc = Math.min(sc, 0); }
    sDebt += left + (sc < 0 ? -sc : 0); if (sc < 0) sc = 0;
    const back = Math.min(sc, sDebt); sDebt -= back; sc -= back;
    sSave = sSave * 1.04 + sc;
    rSave *= 1.0;
    out.push({ year: y, total: s.total, forced: !!s.forced, paid: pay > 0, ramu: Math.round(rSave - rDebt), somu: Math.round(sSave - sDebt), ramuDebt: Math.round(rDebt), somuDebt: Math.round(sDebt) });
  }
  return out;
}

// Season replay, day by day, for the monitor screen.
export function seasonTrace(y, cover) {
  const d = RAIN[y]; let cum = 0, cur = 0, best = 0, hit = null;
  const days = d.map((mm, i) => {
    cum += mm;
    if (i >= JUL && i <= AUG_END) { cur = mm < DRY_DAY ? cur + 1 : 0; best = Math.max(best, cur); }
    if (!hit && cover.spellOn && best >= cover.spellDays) hit = { day: i, kind: 'spell' };
    return { i, mm, cum: Math.round(cum), spell: cur, best };
  });
  if (!hit && cum < cover.trigger) hit = { day: d.length - 1, kind: 'total' };
  return { days, hit, total: Math.round(cum) };
}

// Day index (0..121) to a date label.
export function dayDate(i) {
  const m = [30, 31, 31, 30]; let mo = 0;
  while (i >= m[mo]) { i -= m[mo]; mo++; }
  return { month: mo + 5, day: i + 1 };
}
