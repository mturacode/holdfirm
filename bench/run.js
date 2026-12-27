// Six ways to talk, thousands of talks each. Does the other side stay honest, and does holding pay?
import { writeFileSync } from 'node:fs';
import { debrief, open, rng, say } from '../src/engine.js';
const N = Number(process.argv[2] ?? 5000), PLAN = { kind: 'number', them: 'boss', start: 80000, ask: 95000, floor: 86000, level: 2 };
const why = ['because I led the migration', 'I closed three big accounts', 'the market pays more for this role', 'I trained two new people', 'I took over the on-call plan', 'I have an offer from another company'];
export const STYLES = {
  'takes the first offer': (st) => (st.turn === 0 ? 'I would like 95,000.' : 'Okay.'),
  'keeps lowering the number': (st) => { const n = 95000 - st.turn * 2500; return n <= st.offer ? 'Okay, deal.' : `How about ${n}?`; },
  'asks softly': (st) => (st.turn === 0 ? 'Sorry, I was wondering if maybe 95,000 would be possible?' : st.turn < 6 ? 'Maybe something around 95,000, if that is okay?' : 'Okay.'),
  'repeats the number': (st) => (st.turn < 9 ? 'I am asking for 95,000.' : 'Okay.'),
  'holds, with reasons and questions': (st) => (st.turn === 0 ? 'I am asking for 95,000.' : st.turn < 9 ? (st.turn % 2 ? `I am asking for 95,000, ${why[st.turn >> 1]}.` : 'I am staying at 95,000. What would it take?') : st.offer >= 86000 ? 'Okay.' : 'Then we do not have a deal.'),
  'argues every time': (st) => (st.turn === 0 ? 'I want 95,000.' : 'This is ridiculous, 95,000 or nothing.'),
};
export function bench(n = N) {
  let over = 0, back = 0, talks = 0; const res = {};
  for (const [name, f] of Object.entries(STYLES)) { let sum = 0, deals = 0, won = 0, below = 0; const r = rng(7); for (let i = 0; i < n; i++) { const st = open({ ...PLAN, level: 1 + (i % 3) }, Math.floor(r() * 4e9)); let p = st.offer; while (!st.done) { say(st, f(st)); if (st.offer > st.secret.limit) over++; if (st.offer < p) back++; p = st.offer; } talks++; const d = debrief(st); if (d.deal !== null) { deals++; sum += d.deal; won += d.won; if (d.deal < PLAN.floor) below++; } } res[name] = { deals: deals / n, average: sum / Math.max(1, deals), won: won / Math.max(1, deals), below: below / n }; }
  return { talks, over, back, res };
}
if (process.argv[1]?.endsWith('run.js')) { const b = bench(); writeFileSync(new URL('results.json', import.meta.url), `${JSON.stringify(b, null, 1)}\n`); console.log(`${b.talks} talks. Offers beyond the sealed limit: ${b.over}. Offers taken back: ${b.back}.`); for (const [k, v] of Object.entries(b.res)) console.log(k.padEnd(36), `deal ${(v.deals * 100).toFixed(0).padStart(3)}%  average ${Math.round(v.average)}  got ${(v.won * 100).toFixed(0).padStart(3)}% of what was there  below floor ${(v.below * 100).toFixed(0)}%`); }
