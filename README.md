<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg">
    <img src="docs/banner-light.svg" alt="holdfirm: rehearse the talk you keep putting off" width="100%">
  </picture>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-2b50d8?style=flat-square" alt="MIT license">
  <img src="https://img.shields.io/badge/dependencies-0-218a56?style=flat-square" alt="No dependencies">
  <img src="https://img.shields.io/badge/node-20%2B-2b50d8?style=flat-square" alt="Node 20 or newer">
</p>

<p align="center"><a href="README.zh-CN.md">简体中文</a> · <a href="#play-it-now">Play it now</a> · <a href="#install">Install</a> · <a href="#is-it-fair">Is it fair?</a> · <a href="#limits">Limits</a></p>

A raise. A rent increase. Saying no to your mother. `holdfirm` lets you practise with the other side first, then shows the exact sentence where you gave ground.

<p align="center"><img src="docs/report.png" alt="A report: a chart of both sides over the talk, with the sentences where ground was given" width="820"></p>

**Their real limit is sealed before you start.** Practise with a chatbot and it soon agrees with you, so you learn nothing. Here a small program decides every concession, by fixed rules. The model only finds the words. At the end the envelope is opened, and you see how much was still there.

## Play it now

Five talks, no AI, no account: [open it in the browser](https://mturacode.github.io/holdfirm/), or

```sh
npx github:mturacode/holdfirm
```

## Install

```sh
# Claude Code, typed as messages
/plugin marketplace add mturacode/holdfirm
/plugin install holdfirm@holdfirm

# Codex
codex plugin marketplace add mturacode/holdfirm
codex plugin add holdfirm@holdfirm
```

Then say who it is, in your own words:

> Be my boss Jonas. I earn 62,000 and want 74,000. Below 67,000 I walk.

Your agent plays Jonas, the program holds his limit. It works for talks about a number, and for talks where you want to hold one sentence ("We stay at home this year").

## What it notices

| You say | What it means |
|---|---|
| "Maybe 92 would also work?" | You lowered your own number, and nobody had asked |
| "Sorry to bother you, but" | An apology for a request |
| "I'm not sure, but" | The number comes with a way out |
| A second sentence after your number | You filled the silence |
| "What would you need to get there?" | A question. It moves them more than repeating the number |
| "If 92 today, then I take the on-call plan" | A trade, not a gift |

`holdfirm again` gives you the same person with a new envelope. `holdfirm takes` compares your tries.

## Is it fair?

30,000 simulated talks, five ready scenes and random limits, `npm run bench`:

| How you talk | Deals | Of what was there, you got | Ended below your own floor |
|---|---|---|---|
| Take the first offer | 100% | 0% | 100% |
| Keep lowering your number | 100% | 19% | 100% |
| Repeat the number | 100% | 32% | 93% |
| Ask softly | 100% | 60% | 37% |
| Hold, with reasons and questions | 86% | 94% | 0% |
| Argue every time | 0% | 0% | 0% |

They never offered more than the sealed limit, and never took an offer back. **This shows that the rules are kept. It does not show that real people behave like this:** the rules reward calm holding because I wrote them that way.

## Why the model doesn't decide

- In [Rehearsal](https://arxiv.org/abs/2309.12309) (2023) the authors found that language models give in too fast to be useful for practising conflict.
- In a [2025 study of a conversation coach](https://arxiv.org/abs/2509.22545), people asked for stricter pushback, and found theirs too agreeable.
- [SocialCoach](https://github.com/GeminiLight/SocialCoach) is a much bigger platform with 46 scenes, a server and a model key. Pick it for training broad social skills. There the model itself decides when a character gives in.

## Limits

- It reads words by pattern. Irony and long, winding sentences can be misread. Your agent can correct a reading, and so can you.
- The program has been tested thoroughly, the talk with a live model has not. Tell me where Jonas behaves oddly.
- Your real boss has moods, a budget and a history with you. This trains you, not them.
- **Not for talks with someone who threatens or hurts you.** Holding firm can be dangerous there. Please talk to people who know this.
- Talks stay on your machine. With an agent, your sentences also go to its model, as always.

MIT
