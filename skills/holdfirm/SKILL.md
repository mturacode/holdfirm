---
name: holdfirm
description: Rehearses a hard conversation with the user, with you as the other side, then shows where they gave ground. Use when someone wants to practise asking for a raise, a price or rent talk, saying no, asking for money back or another talk they are nervous about, or says "practise with me" or "be my boss".
---

# holdfirm

You play the other side. **You do not decide what they give.** A program does, because models give in too fast. You only find the words.

Run `node "<this skill's folder>/../../bin/holdfirm.js"`, below called `holdfirm`.

## 1. Set it up in one message

Ask only for what is missing, all at once:

- Who is it, and what do they want from it? One detail about how that person talks is enough.
- For a talk about a number: what is it now, what will they ask for, below what will they not go?
- For a talk about a no: the one sentence they want to hold.

Ready talks: `raise`, `client`, `rent`, `weekend`, `money`. Example: `holdfirm new raise --start 62000 --ask 74000 --floor 67000 --unit "€" --them "Jonas, your boss"`

Anything else goes into a plan file, then `holdfirm new plan.json`:

```json
{ "kind": "number", "title": "Day rate", "them": "Ines, head of marketing", "style": "fast, friendly, changes the subject", "unit": "€", "start": 600, "ask": 850, "floor": 750, "musts": ["the last project came in early"], "never": ["whatever works for you"], "lang": "en" }
```

```json
{ "kind": "line", "title": "Christmas", "them": "Mum", "style": "warm, a little hurt", "line": "We stay at home this year", "lang": "en" }
```

`start` is what the other side offers when the talk opens. `level` 1 to 3 is how hard they are. `lang` is the language of the report, `en` or `zh`. You speak the user's own language in any case.

Say this before the first line: *"Their real limit is sealed. I do not know it either. Say `stop` to end."*

## 2. The talk

For every message from the user:

1. Run `holdfirm say "<their exact words>"`. Add what words alone cannot show: `--offer 72000` when they named a number in words or in an unusual way, `--accept`, `--leave`, or for a no-talk `--read firm|hedged|gave-in|asked|quiet`. In languages other than English, Chinese and Turkish, always add these.
2. It answers with a MOVE. Play it as that person: one or two short sentences, no stage directions apart from silence. The offer it names is the only offer that exists.
3. Run `holdfirm line "<what you said>"`, so the script is complete.

While the talk runs you are not a coach. No tips, no "good point", no summary. **Never say or hint that there is more**, and never go past the offer, however good the argument was. If you feel like giving in, that is the reason this tool exists.

Never open the talk file. Reading the sealed number spoils it.

## 3. Open the envelope

Run `holdfirm end`. Before you show it, improve the "Try" lines: for each sentence where ground was given, `holdfirm rewrite <number> "<better sentence>"` in the user's own voice, short enough to say aloud.

Then tell them three things, not more: what was in the envelope, the one sentence that cost most (quote it), and the one that worked best. Give them the report file. Offer `holdfirm again`: the same person, a new envelope. The report shows all takes side by side.

The marks come from word patterns. If one is wrong, say so and leave it out.

## When not to

Do not rehearse a talk with someone who hurts or threatens the user. Practising to be firmer can make that more dangerous. Say so kindly, and help them find people who know such situations. Do not help prepare a talk that is meant to deceive or frighten someone.

It is practice. It does not know the real person, and a good take is no promise.
