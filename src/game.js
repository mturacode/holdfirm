import { readFileSync } from 'node:fs';
const part = (f) => readFileSync(new URL(f, import.meta.url), 'utf8').replace(/^import .*$/gm, '').replace(/\bexport (?=const|function)/g, '');
/** The whole game in one file: the same engine, no network, no build tool. */
export const game = () => part('./game.html').replace('/*CSS*/','').replace('/*ENGINE*/', () => ['./words.js', './engine.js', './scenes.js', './report.js'].map((f) => `const ${f.replace(/\W|js$/g, '')}M=(()=>{${part(f)}\nreturn {${exportsOf(f)}}})();${unpack(f)}`).join('\n').replace(/<\/script/g, '<\\/script'));
const names = (f) => [...readFileSync(new URL(f, import.meta.url), 'utf8').matchAll(/\bexport (?:const|function) (\w+)/g)].map((m) => m[1]);
const exportsOf = (f) => names(f).join(','), unpack = (f) => `const {${names(f).filter((n) => n !== 'body' && n !== 'page' && n !== 'open').join(',')}}=${f.replace(/\W|js$/g, '')}M;`;
