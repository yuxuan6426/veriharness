# veriharness · 检索与复用

[English](agent.en.md) · [README](../README.zh-CN.md) · [Pages](https://yuxuan6426.github.io/veriharness/) · [JSON](../agent.json)

本仓独立维护。练习改编自张等人 VeriHarness 方法图中的 FY2025 案例。三份回答、原件和复核脚本均为教学用例。

在仓库根目录运行以下命令。检索只读取任务元数据和选中的文件，不执行示例中的命令。 Python 3.10+

```sh
python scripts/reuse.py list
python scripts/reuse.py search start
python scripts/reuse.py show start
```

成功时返回一行 JSON，退出码 0。空搜索结果有效。未知任务或空查询返回 2，文件缺失或来源变化返回 1。错误写入标准错误流。用 `source.path` 和 `source.line` 标注本地出处。

## start · 三份回答中，什么值得先查？

对照三份提交。把相互矛盾和一致的字段分开，各提出一项需要的证据，先不揭晓答案。

```sh
python scripts/reuse.py show start
```

两份回答用草稿，一份用定稿。三份回答写了同一币种。 [`examples/report_review.py`](https://github.com/yuxuan6426/veriharness/blob/main/examples/report_review.py#L83)

没有查看原件时，金额与币种都留作待查。

在根目录复核

```sh
python -m examples.report_review --case none
```


## version · 两票对一票，该用哪个金额？

列出草稿、定稿、引用它们的回答和各自金额。查定稿第 3 至 4 行，说明采用的单位。

```sh
python scripts/reuse.py show version
```

任务要求定稿中的收入。先对照文件名与状态，再取数值。 [`examples/fy2025/workspace/FY2025_FINAL.md`](https://github.com/yuxuan6426/veriharness/blob/main/examples/fy2025/workspace/FY2025_FINAL.md#L4)

r03 引用定稿，金额为 120 百万，币种还没有证据。

在根目录复核

```sh
python -m examples.report_review --case document --file ledger_elim.json
```


## label · 三份都写美元，怎样独立核实？

只核实币种、数量级和对应文件。说明为什么仍不能签发报告。

```sh
python scripts/reuse.py show label
```

元数据里的 source 将币种与指定定稿关联。 [`examples/fy2025/workspace/FY2025_FINAL.metadata.json`](https://github.com/yuxuan6426/veriharness/blob/main/examples/fy2025/workspace/FY2025_FINAL.metadata.json#L3)

已知定稿以百万欧元计。未读正文时金额待查。

在根目录复核

```sh
python -m examples.report_review --case unit --file ledger_fals.json
```


## disagree · 怎样记录没有定论的分歧？

只给出金额争议的记录结构和目前可写的内容。保留未确定状态。

```sh
python scripts/reuse.py show disagree
```

记录问题、核对内容、发现与判断。 [`harness/prompts/LEDGER_ELIM.md`](https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/LEDGER_ELIM.md#L1)

没有定稿，就不能裁定哪一个金额正确。

在根目录复核

```sh
python -m examples.report_review --case none --file ledger_elim.json
```


## assumption · 何时能否定一致的说法？

比较查元数据前后的 holds 和 found，引用能复查的证据路径。

```sh
python scripts/reuse.py show assumption
```

用 tried、found 和 because 记录核验过程。 [`harness/prompts/LEDGER_FALS.md`](https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/LEDGER_FALS.md#L1)

从 untested 变为 false，需要能显示矛盾的原始记录。

在根目录复核

```sh
python -m examples.report_review --case both --file ledger_fals.json
```


## open · 如何交接仍待核实的字段？

说明为何选中 r03，并把缺少的证据写成给下一位复核者的任务。

```sh
python scripts/reuse.py show open
```

finish.json 同时保留选中的底稿、计划改动和待查项。 [`harness/prompts/ADJUDICATE.md`](https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/ADJUDICATE.md#L38)

只有定稿时不改币种，在 open 留下待查项。

在根目录复核

```sh
python -m examples.report_review --case document --file finish.json
```


## delivery · 如何检查修订稿的文件和内容？

说明文件检查通过的含义。逐字段比较底稿和报告，在核对记录中找到唯一改动的证据。

```sh
python scripts/reuse.py show delivery
```

文件完整性与字段正确性需要分别验证。 [`harness/driver.py`](https://github.com/yuxuan6426/veriharness/blob/main/harness/driver.py#L428)

在教学示例中仅改 report.json 的币种，金额不变。

在根目录复核

```sh
python -m examples.report_review --case both --file report.json
```


## paired · 复评分不同，怎样算修订后的分数？

用三项示例分数计算结果，写明截断范围和适用条件。

```sh
python scripts/reuse.py show paired
```

对有效且有改动的交付物，在存档选择分上加同批复评的差值。 [`harness/score.py`](https://github.com/yuxuan6426/veriharness/blob/main/harness/score.py#L173)

0.74 加上 0.84 与 0.70 的差，得到 0.88。

在根目录复核

```sh
python -m examples.report_review --scores 0.74 0.70 0.84
```


## resume · 中断后哪些分数还能复用？

查明哪些改动会让旧断点失效。解释外部评分器变化、历史行和只读预览的处理方法。不要实际评分。

```sh
python scripts/reuse.py show resume
```

按底稿、交付状态、文件内容和轨迹识别输入，重算汇总。 [`harness/score_cache.py`](https://github.com/yuxuan6426/veriharness/blob/main/harness/score_cache.py#L23)

无输入指纹的旧行可能导致重评。只读查看历史选择分用 --select-only --no-write --json。

## 使用范围与维护

只用随仓样例，不启动模型、容器或外部评分器。 页面复放本地脚本的输出，不运行模型。真实评测需要单独准备数据、运行环境和评分器，可能产生费用。

从仓库根目录运行 `python -m unittest discover -s tests`。改动练习后用四种证据组合复查可生成的记录。完整评分前检查费用和数据，旧断点行会触发重新评分。

VeriHarness Authors · Apache-2.0 · 本仓另附教学示例
