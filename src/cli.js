import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash, randomInt } from 'node:crypto';
import { createInterface } from 'node:readline';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { debrief, open, say } from './engine.js';
import { SCENES, STAGE, money, plan as ready, voice } from './scenes.js';
import { page, story, words } from './report.js';
import { game } from './game.js';

const HELP = `holdfirm - rehearse the talk you keep putting off, and see where you gave ground

  holdfirm                      play here, in the terminal, without any AI
  holdfirm web                  the same as one page for the browser

For your coding agent, which then speaks for the other side:
  holdfirm new raise            start a talk: ${Object.keys(SCENES).join(', ')}, or a plan.json
     --start N --ask N --floor N   --level 1|2|3   --lang en|zh   --unit "$"   --them "..."
  holdfirm say "..."            your exact words in, their next move out
     --offer N   --accept   --leave   --read firm|hedged|gave-in|asked|quiet   correct what words cannot show
  holdfirm line "..."           what the other side answered, for the script
  holdfirm rewrite N "..."      a better wording for your sentence number N
  holdfirm end [-o file.html]   open the envelope, write the report
  holdfirm again                the same person, a new envelope
  holdfirm takes                how you did each time

Talks are kept on this machine only. HOLDFIRM_HOME moves them.`;
const home = (env) => env.HOLDFIRM_HOME ?? join(env.XDG_STATE_HOME ?? join(homedir(), '.local', 'state'), 'holdfirm');
const now = (env) => join(home(env), 'now.json');
const save = (env, st) => { mkdirSync(home(env), { recursive: true, mode: 0o700 }); writeFileSync(now(env), JSON.stringify(st), { mode: 0o600 }); };
const load = (env) => { try { return JSON.parse(readFileSync(now(env), 'utf8')); } catch { throw new Error('No talk is open. Start one: holdfirm new raise'); } };
const seal = (st) => createHash('sha256').update(`${st.seed}:${JSON.stringify(st.secret)}`).digest('hex').slice(0, 12);
const key = (p) => createHash('sha256').update(`${p.them}|${p.kind}|${p.line ?? `${p.start}/${p.ask}`}`).digest('hex').slice(0, 12);
export const takes = (env, p) => { try { return JSON.parse(readFileSync(join(home(env), `takes-${key(p)}.json`), 'utf8')); } catch { return []; } };
function keep(env, st) { const d = debrief(st), l = takes(env, st.plan).filter((t) => t.seed !== st.seed); l.push({ take: st.take, seed: st.seed, how: d.how, won: d.won ?? null, firm: d.firm ?? null, gave: d.gave.length, at: Date.now() }); mkdirSync(home(env), { recursive: true, mode: 0o700 }); writeFileSync(join(home(env), `takes-${key(st.plan)}.json`), JSON.stringify(l), { mode: 0o600 }); return l; }

/** What the one who speaks for the other side may know. The sealed number is not in here. */
export function brief(st, r) {
  const f = (n) => money(n, st.plan.unit), L = [`MOVE: ${r.move}`, `DO: ${STAGE[r.move]}`]; if (st.plan.kind === 'number') L.push(`THEIR OFFER NOW: ${f(r.end?.at ?? st.offer)}${r.moved ? ' (new)' : ''}`); if (st.plan.style) L.push(`THEY ARE: ${st.plan.style}`);
  if (r.end) L.push('THE TALK IS OVER. Say this last line, then run: holdfirm end'); else L.push('RULES: one or two short sentences, in the user\'s language, as this person. No better offer than the one above, no hint of one. No advice, no praise for the user\'s technique.'); return L.join('\n');
}
export function finish(env, st, file) { const s = story(st), l = keep(env, st); writeFileSync(file, page(st, { takes: l })); const w = words(st.plan.lang), out = [s.head, s.sub, '', `${w.gaveT}:`]; if (!s.gaveItems.length) out.push(`  ${w.none}`); for (const x of s.gaveItems) out.push(`  ${x.i + 1}. "${x.quote.slice(0, 140)}"`, `     ${x.why}${x.fix ? ` ${w.instead}: ${x.fix}` : ''}`); if (s.bestLine) out.push('', `${w.best}: "${s.bestLine}"`); const t = l.filter((q) => q.won !== null); if (t.length > 1) out.push('', ...t.slice(-6).map((q) => `${w.take} ${q.take}: ${Math.round(q.won * 100)}% ${w.got}, ${q.gave} ${w.ground}`)); out.push('', file); return { text: out.join('\n'), s }; }

export async function main(argv, { env = process.env, cwd = process.cwd(), out = (s) => process.stdout.write(`${s}\n`), input = process.stdin, output = process.stdout, seed = () => randomInt(1, 2 ** 32 - 1) } = {}) {
  const o = { _: [] }; for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (['--accept', '--leave', '--json', '--help'].includes(a)) o[a.slice(2)] = true; else if (['--start', '--ask', '--floor', '--level', '--offer'].includes(a)) { o[a.slice(2)] = Number(String(argv[++i]).replace(/[, ]/g, '')); if (!Number.isFinite(o[a.slice(2)])) throw new Error(`${a} needs a number`); } else if (['--lang', '--unit', '--them', '--read', '-o'].includes(a)) { o[a.replace(/^-+/, '')] = argv[++i]; if (argv[i] === undefined) throw new Error(`${a} needs a value`); } else if (/^--\w/.test(a)) throw new Error(`Unknown option ${a}`); else o._.push(a); }
  const [cmd, ...a] = o._; if (o.help || cmd === 'help') { out(HELP); return 0; } if (o.lang && !['en', 'zh'].includes(o.lang)) o.lang = 'en'; if (o.read && !['firm', 'hedged', 'gave-in', 'asked', 'quiet'].includes(o.read)) throw new Error('--read is firm, hedged, gave-in, asked or quiet'); if (o.level !== undefined && ![1, 2, 3].includes(o.level)) throw new Error('--level is 1, 2 or 3');
  const over = Object.fromEntries(['start', 'ask', 'floor', 'level', 'unit', 'them'].filter((k) => o[k] !== undefined).map((k) => [k, o[k]])), begin = (p, take) => { const st = open(p, seed(), take); save(env, st); return st; };
  const intro = (st) => { const f = (n) => money(n, st.plan.unit), p = st.plan; return [`${p.title ?? ''}  take ${st.take}`.trim(), p.kind === 'number' ? `Now ${f(p.start)}. The user asks for ${f(p.ask)}, floor ${f(p.floor)}.` : `The user holds: "${p.line}"`, `Sealed: ${seal(st)}. ${p.kind === 'number' ? 'The real limit of the other side' : 'How long they will push'} is drawn and will be shown at the end. Do not read the talk file.`, '', `YOU PLAY: ${p.them}`, `OPEN WITH: ${p.scene ? voice(st, 'hello', p.lang) : 'One short, natural first line. Do not mention the topic before they do, unless they said that you bring it up.'}`].join('\n'); };
  if (cmd === 'new') { let p = a[0]; if (!p) throw new Error(`Which talk? ${Object.keys(SCENES).join(', ')}, or a plan.json`); if (/\.json$/.test(p)) { const f = resolve(cwd, p); if (!existsSync(f)) throw new Error(`${p} is not there`); try { p = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { throw new Error(`${a[0]} is not valid JSON: ${e.message}`); } p = { lang: o.lang ?? 'en', ...p, ...over }; } else p = ready(p, o.lang ?? 'en', over); const st = begin(p, takes(env, p).length + 1); if (p.scene) { st.hello = voice(st, 'hello', p.lang); save(env, st); } out(intro(st)); return 0; }
  if (cmd === 'say') { const st = load(env); if (!a.length) throw new Error('What did you say? holdfirm say "..."'); const r = say(st, a.join(' '), { ...(o.offer !== undefined && { offer: o.offer }), ...(o.accept && { accept: true }), ...(o.leave && { leave: true }), ...(o.read && { read: o.read }) }); save(env, st); out(brief(st, r)); return 0; }
  if (cmd === 'line') { const st = load(env); if (st.log.length) st.log.at(-1).said = a.join(' '); else st.hello = a.join(' '); save(env, st); return 0; }
  if (cmd === 'rewrite') { const st = load(env), n = Number(a[0]); if (!st.log[n - 1] || a.length < 2) throw new Error(`Give a sentence number from 1 to ${st.log.length}, and the new wording`); (st.rewrites ??= {})[n - 1] = a.slice(1).join(' '); save(env, st); if (st.closed) finish(env, st, st.closed); out('Noted.'); return 0; }
  if (cmd === 'end') { const st = load(env); if (!st.log.length) throw new Error('Nothing was said yet'); const f = resolve(cwd, o.o ?? `holdfirm-take-${st.take}.html`), r = finish(env, st, f); st.closed = f; save(env, st); out(o.json ? JSON.stringify(r.s, null, 1) : `${r.text}\nSeal ${seal(st)} opened: ${JSON.stringify(st.secret)}`); return 0; }
  if (cmd === 'again') { const old = load(env), st = begin(old.plan, takes(env, old.plan).length + 1); if (st.plan.scene) { st.hello = voice(st, 'hello', st.plan.lang); save(env, st); } out(intro(st)); return 0; }
  if (cmd === 'takes') { const st = load(env), l = takes(env, st.plan); out(l.length ? l.map((t) => `take ${t.take}  ${t.how.padEnd(8)}${t.won === null ? '' : `  ${Math.round(t.won * 100)}% of what was there`}  gave ground ${t.gave}x`).join('\n') : 'No finished talk yet.'); return 0; }
  if (cmd === 'web') { const f = resolve(cwd, o.o ?? 'holdfirm.html'); writeFileSync(f, game()); out(`Written: ${f}`); return 0; } if (cmd !== undefined) throw new Error(`Unknown command "${cmd}". Try: holdfirm help`);
  return play({ env, cwd, input, output, lang: o.lang ?? 'en', seed });
}

/** The terminal game. Lines come from a list, everything else from the same engine. */
async function play({ env, cwd, input, output, lang, seed }) {
  const color = output.isTTY && !env.NO_COLOR, C = (n) => (s) => (color ? `\x1b[${n}m${s}\x1b[0m` : s), B = C(1), D = C(2), G = C(32), R = C(31), Y = C(36), put = (s = '') => output.write(`${s}\n`), rl = createInterface({ input, output, terminal: !!input.isTTY }), it = rl[Symbol.asyncIterator](), ask = async (q) => { output.write(q); const r = await it.next(); return r.done ? null : r.value; }, zh = lang === 'zh';
  try {
    put(`\n${B('holdfirm')}  ${zh ? '先排练，再去谈' : 'rehearse it before it counts'}\n`); const ids = Object.keys(SCENES); ids.forEach((k, i) => put(`  ${B(i + 1)}  ${SCENES[k].title[lang]}  ${D(SCENES[k].blurb[lang])}`)); const c = await ask(`\n${zh ? '选一个' : 'Pick one'} [1] `); if (c === null) return 0; const id = ids[(Number(c) || 1) - 1] ?? ids[0], p = ready(id, lang);
    if (p.kind === 'number') { put(); for (const [i, k] of ['start', 'ask', 'floor'].entries()) { const v = await ask(`${SCENES[id].what[lang][i]} [${money(p[k], p.unit)}] `), n = Number(String(v ?? '').replace(/k$/i, '000').replace(/[^\d.]/g, '')); if (n > 0) p[k] = n; } }
    let go = true; while (go) { const st = open(p, seed(), takes(env, p).length + 1), f = (n) => money(n, p.unit), who = String(p.them).split(/[,，]/)[0]; put(`\n${D(zh ? '对方的真实底线已封存，结束时揭晓。直接回车就是沉默。输入 /end 结束。' : 'Their real limit is sealed until the end. Press Enter alone to stay silent. /end stops.')}\n`); st.hello = voice(st, 'hello', lang); put(`${Y(who)}  ${st.hello}`);
      while (!st.done) { const t = await ask(`${G(zh ? '你' : 'You')}  `); if (t === null || t.trim() === '/end') break; const r = say(st, t.trim() || '...'); st.log.at(-1).said = voice(st, r.move, lang); put(`${Y(who)}  ${st.log.at(-1).said}${r.moved ? D(`   (${f(st.offer)})`) : ''}`); }
      if (!st.log.length) return 0; const file = resolve(cwd, `holdfirm-take-${st.take}.html`), { s, text } = finish(env, st, file); put(`\n${(s.gaveItems.length > 1 ? R : G)(B(s.head))}\n${text.split('\n').slice(1).join('\n')}\n`); save(env, st); const n = await ask(zh ? '再来一次？[y/N] ' : 'Again? [y/N] '); go = /^y/i.test(n ?? ''); }
    return 0;
  } finally { rl.close(); }
}
