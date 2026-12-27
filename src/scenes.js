// Ready talks, and lines for playing without a model. {o} is their offer, {m} is your last number.
const L = (en, zh) => ({ en, zh });
export const SCENES = {
  raise: { kind: 'number', title: L('Ask for a raise', '谈加薪'), blurb: L('Your boss likes you. Your boss also has a budget.', '老板很认可你，但老板也有预算。'), them: L('Dana, your boss', '王经理，你的老板'), start: 80000, ask: 95000, floor: 86000, unit: L('$', '¥'), what: L(['You earn now', 'You ask for', 'You will not go below'], ['现在的年薪', '你想要', '你的底线']),
    open: L(['Hey, you wanted to talk? I have ten minutes. What is on your mind?'], ['你找我？我有十分钟。什么事？']) },
  client: { kind: 'number', title: L('A client wants a discount', '客户要打折'), blurb: L('They love the work. They only want it cheaper.', '他们很满意，只是想便宜点。'), them: L('Marco, a client', '李总，你的客户'), start: 9000, ask: 12000, floor: 10500, unit: L('$', '¥'), what: L(['They want to pay', 'Your price', 'You will not go below'], ['对方想付', '你的报价', '你的底线']),
    open: L(['We really want to work with you. But the number we had in mind is {o}. Can you make that work?'], ['我们真的很想合作，不过我们心里的价位是 {o}。能做吗？']) },
  rent: { kind: 'number', title: L('The rent goes up', '房东涨房租'), blurb: L('Your landlord has a new number. You have a good record.', '房东有个新数字，你从没拖欠过。'), them: L('Mrs. Hale, your landlord', '陈阿姨，你的房东'), start: 1900, ask: 1650, floor: 1780, unit: L('$', '¥'), what: L(['They want', 'You offer', 'You will not pay more than'], ['房东要价', '你想付', '你最多付']),
    open: L(['So, the lease is up next month. The new rent will be {o}. Everything is getting more expensive, you know how it is.'], ['合同下个月到期，新租金是 {o}。现在什么都涨，你也知道。']) },
  weekend: { kind: 'line', title: L('Say no to weekend work', '拒绝周末加班'), blurb: L('It is always just this once.', '每次都说"就这一次"。'), them: L('Priya, your team lead', '小周，你的组长'), line: L('I do not work this weekend', '这个周末我不加班'),
    open: L(['Hey, quick one. We are a bit behind, so I need you on Saturday. It should not take long.'], ['跟你说个事。进度有点赶，这周六你得来一下，不会太久的。']) },
  money: { kind: 'line', title: L('Get your money back', '让朋友还钱'), blurb: L('A friend owes you. It has been four months.', '朋友欠你钱，已经四个月了。'), them: L('Theo, a friend', '阿杰，你的朋友'), line: L('I need the money back by Friday', '我周五之前需要拿回这笔钱'),
    open: L(['Heyyy, how are you? It has been ages! What is up?'], ['哎呀好久不见！最近怎么样？找我什么事？']) },
};
const N = {
  open: L(['Okay. And what are you asking me for, exactly?'], ['好，那你具体想要什么？']),
  budget: L(['I hear you, but the budget is closed. I have {o}. That is what there is.', 'If it were only up to me. But I would have to explain this upstairs. {o}.'], ['我理解，可是预算已经定了，就 {o}。', '要是我一个人说了算就好了。这个我没法跟上面交代。{o}。']),
  flattery: L(['You know how much we value you. Really, you are one of the best. That is why I am being open with you: {o}.', 'You are so easy to work with. Let us not make this about money.'], ['你也知道我们有多看重你，你真的是最好的之一。所以我跟你说实话：{o}。', '跟你合作一直特别愉快，别让钱伤了感情。']),
  silence: L(['...', '(looks at you and says nothing)'], ['……', '（看着你，不说话）']),
  later: L(['Can we look at this again in three months? Now is a bad time.', 'Let us say {o} for now, and talk about the rest later.'], ['这事三个月后再看行吗？现在时机不好。', '先按 {o}，剩下的以后再谈。']),
  compare: L(['Others say yes to {o} without a discussion.', 'I have someone who would be happy with less than that.'], ['别人 {o} 二话不说就答应了。', '比这还低的，也有人愿意。']),
  doubt: L(['Do you really think that number is realistic?', 'Hm. What makes you think it is worth that much?'], ['你真觉得这个数字现实吗？', '嗯……你凭什么觉得值这么多？']),
  family: L(['Come on. We have known each other for so long.', 'I thought we were on the same side here.'], ['咱们认识这么久了，别这样嘛。', '我还以为我们是一边的。']),
  extras: L(['What if I add something else? A nicer title, more flexibility. But the number stays at {o}.', 'I could be more flexible with the dates. Not with {o}.'], ['要不我在别的地方补给你？时间上灵活点。但数字还是 {o}。', '时间可以商量，{o} 不行。']),
  surprise: L(['Wow. {m}? I did not expect that from you.', '{m}. Okay. That is a lot.'], ['哇，{m}？没想到你会这么说。', '{m}……这可不少。']),
  raise: L(['All right. I can do {o}.', 'Let me see... {o}. I really had to stretch for that.', 'Okay, okay. {o}.', 'You are not making this easy. {o}.'], ['行吧，我可以给到 {o}。', '我想想……{o}。这真的是硬挤出来的。', '好好好，{o}。', '你可真不好对付。{o}。']),
  final: L(['{o}. That is the end of it, honestly. Take it or leave it.'], ['{o}。真的到头了，行就行，不行就算了。']),
  yes: L(['Fine. {o}. You got it.', 'Okay. {o}. Let us do it.'], ['行，{o}，就这么定。', '好吧，{o}，成交。']), deal: L(['Great, {o} then. I am glad we sorted that out.'], ['太好了，那就 {o}。总算谈妥了。']), bye: L(['Okay. I am sorry we could not make it work.'], ['好吧，可惜没谈成。']),
  leave: L(['I think we should stop here. Not in this tone.'], ['我看就到这吧，这种语气没法谈。']), time: L(['I have to run to my next meeting. Let us leave it for today.'], ['我得去开下一个会了，今天先这样。']),
};
const I = {
  open: L(['Hm? So what does that mean?'], ['嗯？那你的意思是？']),
  guilt: L(['I am really disappointed. I thought I could count on you.', 'So you are leaving me alone with this.'], ['我挺失望的，我还以为能指望你。', '那你就是让我一个人扛了。']), small: L(['It is just this once. Really, it is nothing.', 'Half of it? Only a small part, come on.'], ['就这一次，真的没什么大不了。', '那一半呢？就一小部分嘛。']), silence: L(['...', '(sighs, and says nothing)'], ['……', '（叹了口气，不说话）']), flattery: L(['Nobody else can do this like you. That is why I am asking you.', 'You are always so understanding.'], ['除了你没人行，所以我才找你。', '你一直都特别通情达理。']), others: L(['Everyone else is fine with it.', 'Nobody else makes such a thing out of it.'], ['别人都没意见。', '就你把这事看得这么重。']), urgent: L(['I need an answer now. There is no time.', 'If this goes wrong now, it is on all of us.'], ['我现在就要答复，没时间了。', '现在要是出了问题，大家都得担着。']), solve: L(['Okay, but if I solve that for you, then it works, right?', 'Then we just do it a bit later. Problem gone.'], ['那要是我帮你把这个问题解决了，不就行了？', '那晚一点不就好了？问题没了。']), history: L(['After everything I did for you?', 'I helped you last time, remember?'], ['我以前帮了你那么多。', '上次可是我帮的你，记得吧？']), surprise: L(['Wait, seriously?', 'Wow. Okay. That is new.'], ['等等，你认真的？', '哇，行，你变了。']),
  respect: L(['Okay. I get it. Thanks for being straight with me.'], ['行，我明白了。谢谢你直说。']), thanks: L(['You are the best! I knew it. I owe you one.'], ['你最好了！我就知道。欠你一次。']), leave: N.leave, time: N.time,
};
export const money = (n, u = '$') => { const s = Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }); return /^[\p{L}%]/u.test(u) && u.length > 1 ? `${s} ${u}` : `${u}${s}`; };
/** A line for a move, without a model. */
export function voice(st, move, lang = 'en') { const S = SCENES[st.plan.scene], pool = (move === 'hello' ? S?.open : (st.plan.kind === 'line' ? I : N)[move])?.[lang] ?? ['...'], used = st.log.filter((l) => l.them.move === move).length, m = st.mine ?? st.plan.ask; return pool[(Math.max(0, used - 1) + (st.seed % 3 === 0 && pool.length > 1 ? 1 : 0)) % pool.length].replaceAll('{o}', st.offer === undefined ? '' : money(st.offer, st.plan.unit)).replaceAll('{m}', m === undefined ? '' : money(m, st.plan.unit)); }
export function plan(id, lang = 'en', over = {}) { const S = SCENES[id]; if (!S) throw new Error(`Ready talks are: ${Object.keys(SCENES).join(', ')}`); const p = { scene: id, kind: S.kind, title: S.title[lang], them: S.them[lang], lang }; if (S.kind === 'line') p.line = S.line[lang]; else Object.assign(p, { start: S.start, ask: S.ask, floor: S.floor, unit: S.unit[lang] }); return { ...p, ...over }; }
/** What each move is, for whoever speaks for them. */
export const STAGE = {
  open: 'You do not know yet what they want. Ask, in a friendly and busy way.', budget: 'Say the money is fixed and not your decision.', flattery: 'Praise them warmly, so that asking for more feels ungrateful.', silence: 'Say nothing. Write only "..." or one short stage direction, and wait.', later: 'Put it off. Not now, maybe in some months.', compare: 'Mention that others accept less.', doubt: 'Doubt the number politely. Ask what makes it worth that.', family: 'Appeal to the relationship.', extras: 'Offer something that is not the number. The number stays.', surprise: 'Act surprised by what they just said.', raise: 'Move to the new offer, a little unwillingly. Say the number.', final: 'Say this is truly your last offer, and mean it.', yes: 'Agree to their number.', deal: 'Agree, friendly. Do not hint that there was more.', bye: 'Accept that there is no deal, politely.', leave: 'End the talk. You do not want to be spoken to like this.', time: 'You have to go. End it for today.',
  guilt: 'Make them feel they are letting you down.', small: 'Make it sound tiny, or ask for half.', others: 'Say everyone else agrees.', urgent: 'Press for time.', solve: 'They gave a reason. Offer to solve that reason, so nothing is in the way any more.', history: 'Remind them of what you did for them.', respect: 'Accept the no. Short, without bitterness.', thanks: 'They gave in. Be delighted.',
};
