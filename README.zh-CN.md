<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.svg"><img src="docs/banner-light.svg" alt="holdfirm" width="100%"></picture></p>

<p align="center"><a href="README.md">English</a></p>

加薪、房租、跟妈妈说“不”。`holdfirm` 让你先和“对方”练一遍，然后指出你在哪一句话让了步。
<p align="center"><img src="docs/report.png" alt="练习报告" width="820"></p>


**对方真正的底线在开始前就封好了。** 跟聊天机器人练，它很快就同意你，等于没练。这里每一次让步都由一个小程序按固定规则决定，模型只负责说话。最后打开信封，你会看到还剩多少没拿到。

直接玩（五个场景，不需要 AI）：[在浏览器里打开](https://mturacode.github.io/holdfirm/)，或运行 `npx github:mturacode/holdfirm`。

```sh
# Claude Code, 在对话里输入
/plugin marketplace add mturacode/holdfirm
/plugin install holdfirm@holdfirm

# Codex
codex plugin marketplace add mturacode/holdfirm
codex plugin add holdfirm@holdfirm
```

3 万次模拟谈话里，对方从未超出封好的底线，也从未收回报价。这只说明规则被遵守，不说明真人也会这样反应。

如果对方会威胁或伤害你，请不要用它来练“强硬”，请先找懂这方面的人。

完整说明、测试方法和限制见 [English README](README.md)。MIT 许可。
