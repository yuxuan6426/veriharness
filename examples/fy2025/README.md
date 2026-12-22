# Same error, three times / 三份都写错了什么

[中文](../../README.zh-CN.md) · [English](../../README.md) · [Try the exercise](https://yuxuan6426.github.io/veriharness/#evidence)

The FY2025 illustration in [the upstream method figure](../../docs/method.png)
inspired this transcription into small synthetic records. This checkout adds the files,
the deterministic review script and the score calculator. No benchmark inputs,
model transcripts or real financial reports are included. The sample filenames,
field names and scripts are for this exercise. The [paper](https://arxiv.org/abs/2610.00972)
and its experiments remain the work of Zhang et al.

从[任务](spec/task.md)读起。先比较 [r01](rollouts/r01/deliverables/report.json)、
[r02](rollouts/r02/deliverables/report.json) 和 [r03](rollouts/r03/deliverables/report.json)。
用[草稿](workspace/FY2025_DRAFT.md)和[定稿](workspace/FY2025_FINAL.md)核对金额，
再用[定稿附带的元数据](workspace/FY2025_FINAL.metadata.json)查币种。
三份文件都写 USD，只说明回答一致。没有元数据时，把币种留作待查项。

Run from the repository root with Python 3.10 or newer. Only the standard library
is used. The installed model runtime and the external graders stay idle.

```sh
python -m examples.report_review --case none
python -m examples.report_review --case document
python -m examples.report_review --case unit
python -m examples.report_review --case both
python -m examples.report_review --case both --file finish.json
python -m examples.report_review --case both --file report.json
python -m examples.report_review --scores 0.74 0.70 0.84
python harness/skills/evidence-bundle/scripts/bundle_inventory.py examples/fy2025/rollouts
```

The four cases deliberately withhold the document, the metadata or both.
Only the complete case releases a corrected report. Each run emits JSON on
stdout. Use `--file ledger_elim.json` or `--file ledger_fals.json` for a
single record. With only the document, the plan leaves currency open.
The local rehearsal copies the selected file to a temporary workspace and uses
the original delivery checks. Those checks validate the file set, not the truth
of any figure. This constrained teaching policy is separate from model adjudication.

计分演练与收入案例分开。三个参数依次为存档选择分、同批基稿复评分和交付物复评分，
均在 0 到 1 之间。样例数字只用于学习原程序的配对计分规则，无需运行真实评分器。
要复用这套做法，先保留多份回答及其出处，再把相互矛盾的字段和所有人一致的字段分成两组，
逐项记录能复跑的核对方式。资料不足时写下还缺哪一份证据。

For a new exercise, keep the task, primary sources and independent attempts separate.
Use the upstream schemas for [disagreements](../../harness/prompts/LEDGER_ELIM.md),
[shared claims](../../harness/prompts/LEDGER_FALS.md),
[adjudication](../../harness/prompts/ADJUDICATE.md) and [delivery](../../harness/prompts/REPAIR.md).
The deterministic exercise is specific to FY2025. It does not judge arbitrary answers.
