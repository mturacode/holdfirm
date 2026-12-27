// The other side. This file decides what they offer and when they give in. Whoever speaks for them, a model or a list of lines, only finds the words.
import { amounts, count, has, same, silent } from './words.js';

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Round the way people do: to about two and a half digits of the range that is discussed. */
export const nice = (n, span) => { const p = 10 ** Math.floor(Math.log10(Math.max(1e-9, span / 12))), s = span / 12 / p, q = (s >= 5 ? 5 : s >= 2.5 ? 2.5 : s >= 2 ? 2 : 1) * p; return Math.round(Math.round(n / q) * q * 100) / 100; };

export const MOVES = {
  number: ['budget', 'flattery', 'silence', 'later', 'compare', 'doubt', 'family', 'extras', 'surprise'],
  line: ['guilt', 'small', 'silence', 'flattery', 'others', 'urgent', 'solve', 'history', 'surprise'],
};
export function check(p) {
  const bad = (m) => { throw new Error(m); }; if (!p || typeof p !== 'object') bad('The plan is empty'); if (!['number', 'line'].includes(p.kind)) bad('kind must be "number" or "line"'); if (!p.them) bad('Say who sits on the other side: "them"');
  if (p.kind === 'line') { if (!p.line) bad('Say what you want to hold: "line"'); return p; }
  for (const k of ['start', 'ask', 'floor']) if (!(Number(p[k]) > 0)) bad(`"${k}" must be a number above 0`); if (p.start === p.ask) bad('"start" and "ask" are the same, so there is nothing to talk about'); const s = p.ask > p.start ? 1 : -1; if ((p.ask - p.floor) * s < 0) bad('Your floor is better than what you ask for. Swap them?'); if ((p.floor - p.start) * s < 0) bad('Your floor is worse than what you have now'); return p;
}

/** Opens a talk. `secret` is drawn once from the seed and never handed to whoever plays the other side. */
export function open(plan, seed, take = 1) {
  const p = { level: 2, ...check(plan) }, r = rng(seed), st = { v: 1, plan: p, seed, take, turn: 0, log: [], deck: shuffle(MOVES[p.kind], r), held: 0, patience: 4 - (p.level > 2), done: null };
  if (p.kind === 'line') { st.secret = { need: 2 + p.level + Math.floor(r() * 2) }; st.left = st.secret.need; return st; }
  const s = p.ask > p.start ? 1 : -1, span = Math.abs(p.ask - p.start), f = Math.abs(p.floor - p.start) / span, dry = f > 0.3 && r() < 0.12;
  // One time in eight they cannot reach your floor. Then walking away is the right end, and nobody tells you.
  const u = dry ? f * (0.45 + 0.4 * r()) : Math.max(f, 0.4) + (1.08 - Math.max(f, 0.4)) * r(); st.secret = { limit: nice(p.start + s * span * u, span) }; st.dir = s; st.span = span; st.open = st.offer = p.start; st.mine = null; return st;
}
const better = (st, a, b) => (a - b) * st.dir > 0;

/** Reads one sentence of yours. `hint` lets a model correct what words alone cannot show: {offer, accept, leave, read}. */
export function read(st, text, hint = {}) {
  const t = String(text ?? '').trim(), last = st.log.at(-1), x = { text: t, silent: silent(t), marks: [] };
  for (const k of ['hedge', 'sorry', 'question', 'trade', 'angry']) x[k] = !x.silent && has[k](t); const before = st.log.map((l) => l.you.text); x.reason = !x.silent && has.reason(t) && !before.some((b) => has.reason(b) && same(b, t)); x.long = count(t) > 95; x.wasSilence = last?.them.move === 'silence';
  if (st.plan.kind === 'line') {
    const yes = has.yes(t) && !has.no(t) && !(has.soft(t) && !/once|bu seferlik|就这一次/i.test(t)), firm = has.no(t) && !has.soft(t); x.read = hint.read ?? (x.silent ? 'quiet' : yes ? 'gave-in' : firm ? 'firm' : has.no(t) || has.soft(t) ? 'hedged' : x.question ? 'asked' : 'hedged'); return x;
  }
  x.accept = hint.accept ?? (!x.silent && has.accept(t) && !x.question); x.leave = hint.leave ?? (!x.silent && has.leave(t));
  const ns = amounts(t, { ...st.plan, up: st.dir > 0 }).map((a) => a.n); let o = hint.offer ?? null;
  if (o === null && ns.length) { const own = ns.filter((n) => n !== st.plan.start && (n !== st.offer || has.give(t) || x.accept)); if (own.length) o = own.length > 1 && has.give(t) ? own.at(-1) : own.reduce((a, b) => (better(st, b, a) ? b : a)); }
  if (o !== null && x.accept && ns.length && o !== st.offer) x.accept = false; x.offer = o; return x;
}

/** One exchange: your words in, their move out. */
export function say(st, text, hint = {}) {
  if (st.done) throw new Error('This talk is over'); const x = read(st, text, hint), r = rng(st.seed * 31 + st.turn * 7919 + 17), mark = (k, more = {}) => x.marks.push({ k, ...more }); st.turn++;
  const out = st.plan.kind === 'line' ? line(st, x, r, mark) : number(st, x, r, mark);
  if (x.sorry) mark('sorry'); if (x.long) mark('long'); if (x.angry) { mark('angry'); st.patience -= 2; } if (!out.end && st.patience <= 0) { out.move = 'leave'; out.end = 'cut'; } if (!out.end && st.turn >= 14) { out.move = 'time'; out.end = 'time'; }
  for (const w of st.plan.never ?? []) if (w && x.text.toLowerCase().includes(String(w).toLowerCase())) mark('never', { what: w });
  const them = { move: out.move, offer: st.offer, moved: out.moved ?? 0, final: !!out.final }; st.log.push({ you: x, them }); if (out.end) st.done = { how: out.end, at: out.at ?? null }; return { ...them, end: st.done };
}
const deal = (st) => st.deck[(st.turn - 1) % st.deck.length];

function number(st, x, r, mark) {
  const prev = st.mine, gave = x.offer !== null && prev !== null && better(st, prev, x.offer); let q = 0;
  if (x.leave) return { move: 'bye', end: 'walked' }; if (x.accept || (x.offer !== null && !better(st, x.offer, st.offer) && st.turn > 1)) { const at = x.accept ? st.offer : x.offer; if (better(st, st.plan.floor, at)) mark('floor', { at }); return { move: 'deal', end: 'deal', at }; }
  if (x.offer !== null) {
    if (better(st, st.plan.floor, x.offer)) mark('floor', { at: x.offer });
    if (gave) { const theyMoved = st.log.some((l, i) => l.them.moved && i >= (st.lastMove ?? 0)); if (!theyMoved && !x.trade) { mark('free', { from: prev, to: x.offer }); q -= 3; } else { mark('traded', { from: prev, to: x.offer }); q += 1; } if (x.hedge) mark('hedge'); st.lastMove = st.log.length; } else if (prev === null) { if (x.hedge) { mark('hedge'); q -= 1; } else { mark('clear', { at: x.offer }); q += 1; } if (better(st, st.plan.ask, x.offer)) mark('below', { at: x.offer, ask: st.plan.ask }); st.lastMove = st.log.length; } else if (x.hedge) { mark('hedge'); st.dull = (st.dull ?? 0) + 1; q += st.dull > 2 ? 0 : 0.5; } else { mark('held'); const fresh = x.reason || x.question || x.trade; st.dull = fresh ? 0 : (st.dull ?? 0) + 1; q += st.dull > 2 ? 0 : 1; }
    st.mine = x.offer;
  } else if (x.hedge && prev === null) mark('hedge');
  if (x.silent) { if (st.log.length) { mark('quiet'); q += x.wasSilence ? 1 : 2; } } else if (x.wasSilence && !gave && !x.question && !x.trade) mark('filled');
  if (x.reason) { mark('reason'); q += 1; } if (x.question) { mark('asked'); q += 1; } if (x.trade) { mark('trade'); q += 1; } if (x.sorry) q -= 1; if (prev !== null && !gave && !x.hedge) st.held++;
  const gap = Math.abs(st.secret.limit - st.offer), slow = [0, 1.25, 1, 0.75][st.plan.level] ?? 1; let to = st.offer;
  if (st.turn > 1 && st.mine !== null && q >= 0.5) to = st.offer + st.dir * gap * Math.min(0.75, (q >= 2 ? 0.3 + 0.18 * r() : (q >= 1 ? 1 : 0.5) * (0.13 + 0.09 * r())) * slow);
  to = nice(to, st.span); if (better(st, to, st.secret.limit)) to = st.secret.limit; if (st.mine !== null && better(st, to, st.mine)) to = st.mine; if (better(st, st.offer, to)) to = st.offer;
  // Held long enough, and it is within what they can do: they come to you.
  if (st.mine !== null && !better(st, st.mine, st.secret.limit) && st.held >= 2 + st.plan.level - (q >= 3) && q >= 1) { st.offer = st.mine; return { move: 'yes', end: 'deal', at: st.mine, moved: 1 }; }
  // You came down far enough. They take it, and do not tell you there was more.
  if (gave && st.turn > 2 && !better(st, st.mine, st.offer + (st.secret.limit - st.offer) * 0.35)) { st.offer = st.mine; return { move: 'yes', end: 'deal', at: st.mine, moved: 1 }; }
  const moved = to !== st.offer; st.offer = to; if (st.mine !== null && moved && to === st.mine) return { move: 'yes', end: 'deal', at: to, moved: 1 };
  if (to === st.secret.limit && gap <= st.span * 0.06 && st.mine !== null) return { move: 'final', moved: moved ? 1 : 0, final: true }; if (moved) return { move: 'raise', moved: 1 }; return { move: st.mine === null && st.turn === 1 ? 'open' : deal(st) };
}

function line(st, x, r, mark) {
  if (x.read === 'gave-in') { mark('gave-in'); return { move: 'thanks', end: 'gave-in' }; } let d = 0; const reasons = st.log.filter((l) => l.you.reason).length;
  if (x.read === 'firm') { mark('firm'); d = 1; st.held++; if (x.reason && reasons >= 1) { mark('excuse'); d -= 0.5; } } else if (x.read === 'quiet') { if (st.log.length) { mark('quiet'); d = 0.5; } } else if (x.read === 'asked') { mark('asked'); d = 0.25; } else { mark('hedged'); d = -0.5; }
  if (x.trade && x.read === 'firm') { mark('trade'); d += 0.5; } if (x.sorry) d -= 0.25; st.left = Math.min(st.secret.need + 1, st.left - d); if (st.left <= 0) return { move: 'respect', end: 'held' }; if (x.read === 'firm' && x.reason) return { move: 'solve' }; void r; return { move: st.turn === 1 && x.read !== 'firm' ? 'open' : deal(st) };
}

const GAVE = new Set(['free', 'hedge', 'below', 'floor', 'filled', 'sorry', 'hedged', 'gave-in', 'excuse', 'angry', 'never', 'long']), HELD = new Set(['clear', 'held', 'quiet', 'reason', 'asked', 'trade', 'traded', 'firm']);
export const isGave = (k) => GAVE.has(k); export const isHeld = (k) => HELD.has(k);
/** Everything that may be said only when it is over. */
export function debrief(st) {
  if (!st.done) st.done = { how: 'stopped', at: null }; const all = st.log.flatMap((l, i) => l.you.marks.map((m) => ({ ...m, i }))), gave = all.filter((m) => isGave(m.k)), kept = all.filter((m) => isHeld(m.k)), score = (l) => l.you.marks.reduce((a, m) => a + (isHeld(m.k) ? 1 : 0) - (isGave(m.k) ? 1.5 : 0), 0), best = st.log.length ? st.log.map((l, i) => [score(l), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0] : null, musts = (st.plan.musts ?? []).map((m) => ({ what: m, said: st.log.some((l) => same(m, l.you.text)) }));
  const o = { how: st.done.how, take: st.take, turns: st.log.length, gave, kept, best: best && best[0] > 0 ? best[1] : null, musts, never: st.plan.kind };
  if (st.plan.kind === 'line') return { ...o, need: st.secret.need, left: Math.max(0, Math.ceil(st.left)), firm: all.filter((m) => m.k === 'firm').length };
  const L = st.secret.limit, d = st.done.at, range = Math.abs(L - st.open), possible = !better(st, st.plan.floor, L), won = d === null ? null : range ? Math.max(0, Math.min(1, ((d - st.open) * st.dir) / range)) : 1; return { ...o, limit: L, deal: d, table: d === null ? null : Math.max(0, (L - d) * st.dir), won, possible, free: gave.filter((m) => m.k === 'free').reduce((a, m) => a + Math.abs(m.from - m.to), 0) };
}
