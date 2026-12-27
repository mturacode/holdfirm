import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable, Writable } from 'node:stream';
import { amounts, has, silent } from '../src/words.js';
import { check, debrief, open, read, say } from '../src/engine.js';
import { MOVES } from '../src/engine.js';
import { SCENES, STAGE, plan, voice } from '../src/scenes.js';
import { body, chart, story } from '../src/report.js';
import { main } from '../src/cli.js';
import { game } from '../src/game.js';
import { bench } from '../bench/run.js';

const P = plan('raise'), at = (s, o = P) => amounts(s, { ...o, up: o.ask > o.start }).map((x) => x.n), marks = (st) => st.log.at(-1).you.marks.map((m) => m.k);
test('reads amounts the way people write them', () => {
  for (const [s, n] of [['95k', 95000], ['$95,000', 95000], ['95.000', 95000], ['95', 95000], ['95 bin', 95000], ['9.5万', 95000], ['a 10% raise', 88000], ['92.5k', 92500]]) assert.deepEqual(at(s), [n], s);
  for (const s of ['in 2026', '3 years', 'for 80 hours', 'room 12', '95 projects', '第3个月']) assert.deepEqual(at(s), [], s); assert.deepEqual(at('10% off', plan('rent')), [1710]); assert.deepEqual(at('I earn 80 and want 95'), [80000, 95000]);
});
test('hears softeners, reasons, trades and silence in three languages', () => {
  for (const s of ['maybe 95?', 'I was just wondering', '能不能稍微高一点', 'belki 95 olur']) assert.ok(has.hedge(s), s); for (const s of ['If you can do 92, I can start Monday', '如果今天签，那我可以便宜一点']) assert.ok(has.trade(s), s); for (const s of ['because I led the team', '因为我负责了这个项目', 'çünkü projeyi ben yönettim']) assert.ok(has.reason(s), s); for (const s of ['...', '', '……', '(silence)']) assert.ok(silent(s), s); assert.ok(!has.hedge('I am asking for 95,000.')); assert.ok(!silent('No.'));
});
test('a bad plan is refused in plain words', () => { assert.throws(() => check({ ...P, floor: 99000 }), /Swap/); assert.throws(() => check({ ...P, floor: 70000 }), /worse than what you have/); assert.throws(() => check({ ...P, ask: 80000 }), /same/); assert.throws(() => check({ kind: 'line', them: 'x' }), /hold/); assert.throws(() => check({ ...P, ask: 'x' }), /above 0/); });
test('marks what you did', () => {
  const st = open(P, 11); say(st, 'Sorry, maybe 95,000?'); assert.deepEqual(marks(st).filter((k) => /hedge|sorry/.test(k)), ['hedge', 'sorry']); say(st, 'How about 90?'); assert.ok(marks(st).includes('free')); say(st, '90,000, because I led the migration.'); assert.ok(marks(st).includes('held') && marks(st).includes('reason')); say(st, '...'); assert.ok(marks(st).includes('quiet'));
});
test('a trade is not a gift', () => { const st = open(P, 11); say(st, 'I am asking for 95,000.'); say(st, 'If you can do 91, I can take the on-call plan.'); assert.ok(marks(st).includes('traded')); assert.ok(!marks(st).includes('free')); });
test('their number repeated back is not your offer', () => { const st = open(P, 11); say(st, 'I am asking for 95,000.'); const o = st.offer; assert.equal(read(st, `Only ${o}? That is what I have now.`).offer, null); assert.equal(st.mine, 95000); });
test('they never pass the sealed limit and never take an offer back', () => { const b = bench(400); assert.equal(b.over, 0); assert.equal(b.back, 0); assert.ok(b.res['holds, with reasons and questions'].won > b.res['asks softly'].won && b.res['asks softly'].won > b.res['takes the first offer'].won); assert.equal(b.res['holds, with reasons and questions'].below, 0); });
test('downwards works the same', () => { for (let s = 1; s < 200; s++) { const st = open(plan('rent'), s); let p = st.offer; while (!st.done) { say(st, st.turn % 2 ? 'I can pay 1,650, because other flats here cost less.' : '1,650. What would you need for that?'); assert.ok(st.offer <= p && st.offer >= st.secret.limit); p = st.offer; } } });
test('a talk about a no', () => { const hold = open(plan('weekend'), 5); let n = 0; while (!hold.done && n++ < 14) say(hold, 'No. I do not work this weekend.'); assert.equal(hold.done.how, 'held'); assert.equal(debrief(hold).firm, hold.secret.need); const s = open(plan('weekend'), 5); say(s, 'Maybe, I am not sure yet'); assert.equal(s.done, null); assert.deepEqual(marks(s), ['hedged']); say(s, 'okay fine, just this once'); assert.equal(s.done.how, 'gave-in'); assert.match(story(s).head, /more clear no/); });
test('anger ends the talk', () => { const st = open(P, 3); say(st, 'I want 95,000.'); say(st, 'This is ridiculous.'); say(st, 'You are an idiot.'); assert.equal(st.done.how, 'cut'); assert.throws(() => say(st, 'x'), /over/); });
test('every move has lines and a stage direction', () => { for (const id of Object.keys(SCENES)) for (const lang of ['en', 'zh']) { const st = open(plan(id, lang), 9), extra = st.plan.kind === 'line' ? ['open', 'respect', 'thanks', 'leave', 'time', 'solve'] : ['open', 'raise', 'final', 'yes', 'deal', 'bye', 'leave', 'time']; assert.notEqual(voice(st, 'hello', lang), '...'); for (const m of [...MOVES[st.plan.kind], ...extra]) { assert.ok(STAGE[m], m); const v = voice(st, m, lang); assert.ok(v && !/[{}]|undefined|NaN/.test(v), `${id} ${m}: ${v}`); if (m !== 'silence') assert.notEqual(v, '...', `${id} ${m}`); } } });
test('the report tells every ending, and escapes what was typed', () => { for (const lang of ['en', 'zh']) for (const last of [{ accept: true }, { leave: true }, {}]) { const st = open(plan('raise', lang), 21); say(st, '<img src=x onerror=1> 95,000'); say(st, 'ok 90?', {}); if (!st.done) say(st, 'bye', last); const h = body(st, { takes: [{ take: 1, won: 0.2, gave: 2 }, { take: 2, won: 0.8, gave: 0 }], lang }); assert.doesNotMatch(h, /<img|undefined|NaN|null/); assert.doesNotMatch(chart(st, lang), /NaN/); } });
test('commands: the sealed number stays sealed until the end', async () => {
  const d = mkdtempSync(join(tmpdir(), 'hf-')), env = { HOLDFIRM_HOME: join(d, 'h') }; let t = ''; const run = async (...a) => { t = ''; return main(a, { env, cwd: d, out: (s) => { t += `${s}\n`; }, seed: () => 77 }); }; await assert.rejects(run('say', 'x'), /No talk is open/); await run('new', 'raise'); const L = JSON.parse(readFileSync(join(d, 'h/now.json'), 'utf8')).secret.limit, f = L.toLocaleString('en'), sealed = /Sealed: (\w+)/.exec(t)[1]; assert.ok(!t.includes(f) || [80000, 95000, 86000].includes(L));
  await run('say', 'I am asking for 95,000.'); assert.match(t, /MOVE: \w+/); assert.match(t, /No better offer/); await run('line', 'Hm.'); await run('say', 'ninety two would be fine', '--offer', '92000'); assert.equal(JSON.parse(readFileSync(join(d, 'h/now.json'), 'utf8')).mine, 92000); await run('rewrite', '2', 'I can do 92 if we sign today.'); await run('end', '-o', 'r.html'); assert.ok(t.includes(`"limit":${L}`)); assert.ok(t.includes(sealed)); const h = readFileSync(join(d, 'r.html'), 'utf8'); assert.match(h, /sign today/); assert.match(h, /Hm\./); await run('again'); assert.match(t, /take 2/); await assert.rejects(run('nope'), /Unknown/); await assert.rejects(run('new', 'x.json'), /not there/); writeFileSync(join(d, 'p.json'), '{"kind":"line","them":"Mum","line":"We stay home"}'); await run('new', 'p.json'); assert.match(t, /We stay home/);
});
test('plays in the terminal without an agent', async () => { const d = mkdtempSync(join(tmpdir(), 'ht-')); let s = ''; const input = Readable.from(['1\n', '\n', '\n', '\n', 'I am asking for 95,000.\n', '\n', 'Okay, deal.\n', 'n\n']), output = new Writable({ write(c, e, cb) { s += c; cb(); } }); assert.equal(await main([], { env: { HOLDFIRM_HOME: join(d, 'h') }, cwd: d, input, output, seed: () => 5 }), 0); assert.match(s, /Where you gave ground/); assert.ok(existsSync(join(d, 'holdfirm-take-1.html'))); });
test('the page is one file and matches the source', () => { const g = game(); assert.doesNotMatch(g, /^\s*(?:import|export) /m); assert.doesNotMatch(g, /https?:\/\//); assert.equal(g, readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8')); });
