// What a sentence does, read without a model. English, Chinese and Turkish.
const any = (...r) => (s) => r.some((x) => x.test(s));
export const has = {
  hedge: any(/\b(?:maybe|perhaps|possibly|kind of|sort of|i was (?:just )?wondering|i was hoping|i think i might|would it be possible|if (?:that'?s|it'?s) (?:ok(?:ay)?|possible|not too much)|if you (?:could|don'?t mind)|i don'?t want to be|not sure if|i guess|somewhere around|or so|ish)\b|\bjust (?:wanted|wondering|asking|thought|hoping)\b/i, /可能|也许|大概|左右|如果方便|不知道(?:能不能|可不可以|方不方便)|能不能稍微|稍微|是不是可以/, /\b(?:belki|acaba|sanki|m[üu]mk[üu]nse|uygunsa|galiba|biraz|civar[ıi]|gibi bir [şs]ey|rahats[ıi]z etmek istemem)\b/i),
  sorry: any(/\b(?:sorry|apologi[sz]e|i hate to (?:ask|bring)|i feel bad)\b/i, /不好意思|抱歉|对不起|打扰/, /(?:kusura bakma|[öo]z[üu]r dilerim|pardon|affedersin)/i),
  question: any(/\?|？/, /\b(?:what|how|which|when|why|who)\b[^.!]*$/i),
  reason: any(/\b(?:because|since (?:i|we|the|last)|i (?:built|led|shipped|delivered|closed|brought|saved|grew|took over|run|handle[d]?|trained|finished)|we (?:delivered|shipped|agreed|finished)|the market|other (?:offers?|clients|quotes)|offer from|my (?:results|numbers|work)|the scope|you (?:asked|added) )\b/i, /因为|由于|我(?:负责|带领|完成|做了|拿下|节省)|市场(?:价|上|行情)|别的公司|其他(?:客户|报价)|业绩|数据/, /(?:[çc][üu]nk[üu]|y[üu]z[üu]nden|sebebi|piyasa|ba[şs]ka (?:teklif|m[üu][şs]teri)|ben (?:kurdum|y[öo]nettim|teslim ettim|bitirdim)|kazand[ıi]rd[ıi]m|teslim ettik)/i),
  trade: any(/\bif (?:you|we|i)\b.{3,90}\b(?:then|i can|i could|i'?ll|we can|we'?ll|i would|i'd)\b|\b(?:in return|in exchange|on the condition|provided that|as long as)\b|\bi (?:can|could|'?ll) .{2,60}\bif you\b/i, /如果.{1,40}(?:那|我就|我可以|的话)|作为交换|条件是|前提是/, /(?:kar[şs][ıi]l[ıi][ğg][ıi]nda|[şs]art[ıi]yla|.{3,60}(?:sen|ersen|arsan|arsan[ıi]z|erseniz)\b.{0,10}(?:ben|biz|o zaman))/i),
  angry: any(/\b(?:ridiculous|insult(?:ing)?|idiots?|stupid|bullshit|screw (?:you|this)|shut up|pathetic|are you kidding)\b/i, /可笑|过分|白痴|有病|滚|垃圾/, /(?:sa[çc]mal[ıi]k|aptal|rezalet|terbiyesiz|defol|dalga m[ıi] ge[çc]iyorsun)/i),
  give: any(/\b(?:i(?:'d| would| could|'ll| can|'m willing to)? (?:settle|accept|take|live with|go (?:down|as low|up|lower|higher)|come down|do|drop)|would (?:also )?(?:be fine|work|be ok(?:ay)?)|how about|what about|at least|even|meet (?:you )?in the middle|split the difference|okay,? then|alright,? then)\b/i, /(?:那就|也行|也可以|接受|降到|降一点|至少|各退一步|退一步|折中)/, /(?:raz[ıi]y[ıi]m|kabul|olsun|da olur|de olur|en az[ıi]ndan|[şs]una inebilirim|inerim|ortada bulu[şs]|o zaman)/i),
  accept: any(/^(?:ok(?:ay)?|fine|deal|sure|alright|all right|yes|agreed|sounds good|i accept|i'?ll take it|that works|great)\b|\b(?:it'?s a deal|i accept|i'?ll take it|we have a deal|that works for me|let'?s do (?:it|that))\b/i, /^(?:好的?|行|可以|成交|没问题|那好|好吧|行吧)|成交|我接受|就这么定/, /^(?:tamam|peki|anla[şs]t[ıi]k|olur|kabul|evet)(?=\W|$)|anla[şs]t[ıi]k|kabul ediyorum/i),
  leave: any(/\b(?:i(?:'ll| will|'m going to) (?:have to )?(?:pass|walk away|leave it|decline)|no deal|then we (?:don'?t|do not) have a deal|i can'?t accept|i'?ll look elsewhere|let'?s (?:stop|leave it) here)\b/i, /不谈了|那就算了|谈不拢|我不能接受|到此为止/, /(?:kabul edemem|vazge[çc]tim|anla[şs]amad[ıi]k|burada b[ıi]rakal[ıi]m|ba[şs]ka yere bakar[ıi]m)/i),
  no: any(/\b(?:no|nope|can'?t|cannot|won'?t|will not|not going to|i'?m not (?:able|available|doing|lending|coming)|i don'?t (?:lend|work|do)|that doesn'?t work|not possible|i need (?:it|the money|you to))\b/i, /不行|不能|不可以|不会|不接|不借|没办法|做不到|不方便|不加班|必须|需要你/, /(?:hay[ıi]r|olmaz|yapamam|yapmayaca[ğg][ıi]m|gelemem|gelmeyece[ğg]im|veremem|vermeyece[ğg]im|edemem|[çc]al[ıi][şs]mayaca[ğg][ıi]m|[çc]al[ıi][şs]amam|m[üu]mk[üu]n de[ğg]il|istemiyorum)/i),
  soft: any(/\b(?:maybe|probably|not sure|i'?ll (?:try|see|think)|might|let me (?:think|check|see)|we'?ll see|possibly|kind of|at the moment|right now|i'?m not sure|hopefully)\b/i, /可能|看看|尽量|再说|考虑|不太|暂时|应该/, /(?:belki|bakar[ıi]z|galiba|deneyeyim|d[üu][şs][üu]neyim|bilmiyorum|san[ıi]r[ıi]m|[şs]imdilik|pek)/i),
  yes: any(/\b(?:just this once|this one time|okay fine|ok fine|fine,? i'?ll|sure|i guess i can|i can do (?:it|that|saturday|sunday)|i'?ll do it|i'?ll come|you win|no problem|no worries|don'?t worry about it|whenever you can)\b|^(?:ok(?:ay)?|fine|alright|yes)\b/i, /好吧|行吧|那就这一次|就这一次|没问题|那我来|我来吧|不急|没关系/, /(?:tamam|peki|olur|neyse|bu seferlik|son kez|sorun de[ğg]il|[öo]nemli de[ğg]il|yapar[ıi]m|gelirim|hallederim)/i),
};
export const silent = (s) => /^[\s.…。]*$/.test(s) || /^\W*(?:silence|says? nothing|wait|沉默|不说话|sus(?:ar|uyorum)?)\W*$/i.test(s);

const NUM = /(\d{1,3}(?:[.,\u00a0 ]\d{3})+(?![\d])|\d+(?:[.,]\d+)?)\s*(k\b|m\b|bin\b|milyon\b|万|萬|千|%|％|percent\b|per ?cent\b)?/giu;
const NOT_MONEY = /^\s*(?:years?|months?|weeks?|days?|hours?|minutes?|people|projects?|clients?|times?|pages?|percent of|y[ıi]l|ay\b|g[üu]n|hafta|saat|ki[şs]i|proje|年|个月|月|周|天|小时|人|个项目|次|o'?clock|am\b|pm\b)/iu;
/** Amounts in a sentence, on the scale of this talk. "95" means 95,000 when salaries are discussed; "10%" is counted from today's number. */
export function amounts(text, { start, ask, floor, up = true }) {
  const known = [start, ask, floor].filter((x) => x > 0), lo = Math.min(...known) * 0.5, hi = Math.max(...known) * 1.7, out = [];
  for (const m of String(text).matchAll(NUM)) {
    const before = text.slice(Math.max(0, m.index - 1), m.index), rest = text.slice(m.index + m[0].length); if (/[\w.,]/.test(before) || (!m[2] && NOT_MONEY.test(rest))) continue;
    const raw = m[1], u = (m[2] ?? '').toLowerCase(); let n = /^\d{1,3}(?:[.,\u00a0 ]\d{3})+$/.test(raw) ? Number(raw.replace(/\D/g, '')) : Number(raw.replace(',', '.'));
    if (/%|％|per/.test(u)) { if (start > 0 && n < 100) n = start * (1 + (up ? n : -n) / 100); else continue; } else if (/k|bin|千/.test(u)) n *= 1e3; else if (/m/.test(u)) n *= 1e6; else if (/万|萬/.test(u)) n *= 1e4; else if ((n < lo) && n * 1000 >= lo && n * 1000 <= hi) n *= 1000;
    if (n >= lo && n <= hi) out.push({ n: Math.round(n * 100) / 100, at: m.index });
  }
  return out;
}
const bag = (s) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]{4,}|\p{Script=Han}{2}/gu) ?? []);
export const same = (a, b) => { const x = bag(a), y = bag(b); if (!x.size || !y.size) return false; let n = 0; for (const w of x) if (y.has(w)) n++; return n / Math.min(x.size, y.size) > 0.6; };
export const count = (s) => (s.match(/[\p{L}\p{N}'’-]+/gu) ?? []).reduce((a, w) => a + (/\p{Script=Han}/u.test(w) ? w.length / 1.7 : 1), 0);
