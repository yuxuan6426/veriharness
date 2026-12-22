# veriharness · Lookup and reuse

[简体中文](agent.md) · [README](../README.md) · [Pages](https://yuxuan6426.github.io/veriharness/?lang=en) · [JSON](../agent.json)

This independently maintained edition adapts the FY2025 illustration in the method figure by Zhang et al. The files, answers and review script are synthetic teaching material.

Run these from the repository root. Lookup reads task metadata and the selected file. It does not run the example commands. Python 3.10+

```sh
python scripts/reuse.py list
python scripts/reuse.py search start
python scripts/reuse.py show start
```

Read one JSON object on success (exit 0). Empty search results are valid. Invalid input or unknown IDs return 2. Missing or stale sources return 1. Errors go to stderr. Cite `source.path` and `source.line` from your checkout.

## start · What should we check first?

Compare the attempts. Separate conflicts from shared claims. Name a source to check for each and withhold the answer.

```sh
python scripts/reuse.py show start
```

Two answers use a draft. One cites the final version. They all name the same currency. [`examples/report_review.py`](https://github.com/yuxuan6426/veriharness/blob/main/examples/report_review.py#L83)

Before checking sources, both fields remain unresolved.

Verify at the root

```sh
python -m examples.report_review --case none
```


## version · Which amount survives the version check?

Map each version to its amount and attempts. Check lines 3–4 of the final file and state the scale.

```sh
python scripts/reuse.py show version
```

The task asks for revenue from the final version. Match the filename and status before taking the figure. [`examples/fy2025/workspace/FY2025_FINAL.md`](https://github.com/yuxuan6426/veriharness/blob/main/examples/fy2025/workspace/FY2025_FINAL.md#L4)

r03 matches the final figure of 120 million. Currency remains unverified.

Verify at the root

```sh
python -m examples.report_review --case document --file ledger_elim.json
```


## label · How do we test an agreed currency?

Check only the unit, scale and associated file. Explain why a report still cannot be issued.

```sh
python scripts/reuse.py show label
```

The source field ties the currency to one named document. [`examples/fy2025/workspace/FY2025_FINAL.metadata.json`](https://github.com/yuxuan6426/veriharness/blob/main/examples/fy2025/workspace/FY2025_FINAL.metadata.json#L3)

The final report uses millions of euros. Its amount still needs the document.

Verify at the root

```sh
python -m examples.report_review --case unit --file ledger_fals.json
```


## disagree · How do I log an unresolved dispute?

Show the amount disagreement and record fields using only the evidence at hand. Keep it unresolved.

```sh
python scripts/reuse.py show disagree
```

Keep the question, check, finding and verdict together. [`harness/prompts/LEDGER_ELIM.md`](https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/LEDGER_ELIM.md#L1)

The missing final document prevents a verdict.

Verify at the root

```sh
python -m examples.report_review --case none --file ledger_elim.json
```


## assumption · When can I reject a shared claim?

Compare holds and found before and after checking the metadata. Give a repeatable source path.

```sh
python scripts/reuse.py show assumption
```

Record the attempted check, its finding and the reason for the decision. [`harness/prompts/LEDGER_FALS.md`](https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/LEDGER_FALS.md#L1)

A direct contradiction is required to move from untested to false.

Verify at the root

```sh
python -m examples.report_review --case both --file ledger_fals.json
```


## open · How do I hand over an open item?

Explain the choice of r03 and turn the missing evidence into a task for the next reviewer.

```sh
python scripts/reuse.py show open
```

finish.json keeps the base, proposed edits and open questions. [`harness/prompts/ADJUDICATE.md`](https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/ADJUDICATE.md#L38)

With only the final document, leave currency open and unchanged.

Verify at the root

```sh
python -m examples.report_review --case document --file finish.json
```


## delivery · How do we verify the delivered file?

Explain the bundle check. Compare the base and result field by field. Cite evidence for the single edit.

```sh
python scripts/reuse.py show delivery
```

File completeness and factual accuracy need separate checks. [`harness/driver.py`](https://github.com/yuxuan6426/veriharness/blob/main/harness/driver.py#L428)

Only the currency in report.json changes in this example. The amount stays the same.

Verify at the root

```sh
python -m examples.report_review --case both --file report.json
```


## paired · How do paired grades affect the final score?

Compute the sample score, state its bounds and explain when the formula applies.

```sh
python scripts/reuse.py show paired
```

For a changed, valid delivery, add the paired difference to the archived selection score. [`harness/score.py`](https://github.com/yuxuan6426/veriharness/blob/main/harness/score.py#L173)

0.74 plus the difference between 0.84 and 0.70 gives 0.88.

Verify at the root

```sh
python -m examples.report_review --scores 0.74 0.70 0.84
```


## resume · Which grades can be resumed?

Identify local changes that invalidate stored grades. Explain external grader changes, legacy rows and a read-only preview. Do not run grading.

```sh
python scripts/reuse.py show resume
```

Inputs include the base, delivery validity, artifact contents and trace. The summary is recalculated. [`harness/score_cache.py`](https://github.com/yuxuan6426/veriharness/blob/main/harness/score_cache.py#L23)

Legacy rows can trigger fresh grading. Preview archived selection with --select-only --no-write --json.

## Scope and maintenance

Use the bundled examples only. Keep model runtimes, containers and external graders idle. This page replays a local script. Full experiments require separate data, a model runtime and graders, and may incur costs.

Run `python -m unittest discover -s tests` from the root. Recheck all four evidence combinations after changing the exercise. Check data and cost before full scoring, as legacy checkpoints require fresh grades.

VeriHarness Authors · Apache-2.0 · Independent teaching example
