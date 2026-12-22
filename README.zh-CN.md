[English](README.md) · [产品与用法](https://yuxuan6426.github.io/veriharness/) · [检索与复用](docs/agent.md) · [Agent](AGENTS.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/reuse/cover-zh-dark.svg">
  <img src="docs/reuse/cover-zh-light.svg" width="100%" alt="用原件核实分歧与共识 · 0.74 + (0.84 − 0.70)">
</picture>

# 从三份回答中核出一份可交付的报告

三份回答引用了两个不同的数字，却写了相同的币种。在这个虚构的年报案例里，查阅定稿和元数据，决定用哪份回答做底稿、改哪一处、留下哪些证据。

本仓基于 [Google Research 发布的 VeriHarness](https://github.com/google-research/veriharness/commit/0f10db9818920f8d79641b23d9311c4877f67702) 独立维护。原方法让同一个模型交叉检查多次尝试。这里把[论文](https://arxiv.org/abs/2610.00972)方法图中的年报故事做成[离线练习](examples/fy2025/README.md)，另改进了本地计分与续跑逻辑。教学数字不代表论文成绩。

## 三份回答都说是美元，怎么查

在仓库根目录用 Python 3.10 以上版本执行。练习只用标准库。

1. `python -m examples.report_review --case document --file finish.json` 读取定稿。找出用对金额的底稿，看看还缺什么证据。
2. 加入[定稿元数据](examples/fy2025/workspace/FY2025_FINAL.metadata.json)。`python -m examples.report_review --case both --file repair.json` 展示改动及其出处。
3. `python -m examples.report_review --case both --file report.json` 只取修订稿。核对收入仍是 120 百万，改动仅涉及币种标签，没有做汇率换算。

将这套方法用在别处时，把不同答案写进[分歧记录](harness/prompts/LEDGER_ELIM.md)，再单独检查[所有人都同意的说法](harness/prompts/LEDGER_FALS.md)。[带走一份空白核对单](https://yuxuan6426.github.io/veriharness/#records)。

> **运行完整评分前请核对预算。** 旧断点缺少输入指纹，或底稿、交付物、轨迹有变化时，会重新调用评分器，可能产生费用。外部评分器、基准数据或评审配置改变后，确认成本再用 `--redo`。已有数据只看历史选择分时用 `python -m harness.score CELL --select-only --no-write --json`，把 CELL 换成已有实验目录。

## 交给 AI 助手

> 使用 https://github.com/yuxuan6426/veriharness 的本地副本。先读 AGENTS.md，保留已有改动。在仓库根目录运行 `python scripts/reuse.py show start`。对照三份提交。把相互矛盾和一致的字段分开，各提出一项需要的证据，先不揭晓答案。附上命令、源文件和行号，标明未核实项。只用随仓样例，不启动模型、容器或外部评分器。

本地检索仅需 Python 3.10+，无需联网。

```sh
python scripts/reuse.py list
python scripts/reuse.py show start
python -m examples.report_review --case none
```

没有查看原件时，金额与币种都留作待查。 [查看源文件](https://github.com/yuxuan6426/veriharness/blob/main/examples/report_review.py#L83)

[agent.json](agent.json) · [llms.txt](llms.txt) · [llms-full.txt](llms-full.txt) · [任务与验证](docs/agent.md)

## 从哪里开始

### 三份回答中，什么值得先查？

两份回答用草稿，一份用定稿。三份回答写了同一币种。 [`examples/report_review.py`](https://github.com/yuxuan6426/veriharness/blob/main/examples/report_review.py#L83)

### 两票对一票，该用哪个金额？

任务要求定稿中的收入。先对照文件名与状态，再取数值。 [`examples/fy2025/workspace/FY2025_FINAL.md`](https://github.com/yuxuan6426/veriharness/blob/main/examples/fy2025/workspace/FY2025_FINAL.md#L4)

### 三份都写美元，怎样独立核实？

元数据里的 source 将币种与指定定稿关联。 [`examples/fy2025/workspace/FY2025_FINAL.metadata.json`](https://github.com/yuxuan6426/veriharness/blob/main/examples/fy2025/workspace/FY2025_FINAL.metadata.json#L3)

### 怎样记录没有定论的分歧？

记录问题、核对内容、发现与判断。 [`harness/prompts/LEDGER_ELIM.md`](https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/LEDGER_ELIM.md#L1)

### 何时能否定一致的说法？

用 tried、found 和 because 记录核验过程。 [`harness/prompts/LEDGER_FALS.md`](https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/LEDGER_FALS.md#L1)

### 如何交接仍待核实的字段？

finish.json 同时保留选中的底稿、计划改动和待查项。 [`harness/prompts/ADJUDICATE.md`](https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/ADJUDICATE.md#L38)

### 如何检查修订稿的文件和内容？

文件完整性与字段正确性需要分别验证。 [`harness/driver.py`](https://github.com/yuxuan6426/veriharness/blob/main/harness/driver.py#L428)

### 复评分不同，怎样算修订后的分数？

对有效且有改动的交付物，在存档选择分上加同批复评的差值。 [`harness/score.py`](https://github.com/yuxuan6426/veriharness/blob/main/harness/score.py#L173)

### 中断后哪些分数还能复用？

按底稿、交付状态、文件内容和轨迹识别输入，重算汇总。 [`harness/score_cache.py`](https://github.com/yuxuan6426/veriharness/blob/main/harness/score_cache.py#L23)

本仓独立维护。练习改编自张等人 VeriHarness 方法图中的 FY2025 案例。三份回答、原件和复核脚本均为教学用例。

页面复放本地脚本的输出，不运行模型。真实评测需要单独准备数据、运行环境和评分器，可能产生费用。

VeriHarness Authors · Apache-2.0 · 本仓另附教学示例
