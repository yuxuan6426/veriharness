# veriharness · Agent guide

## 按任务检索 / Find a task

[中文](docs/agent.md) · [English](docs/agent.en.md) · [agent.json](agent.json) · [Pages](https://yuxuan6426.github.io/veriharness/)

三份回答引用了两个不同的数字，却写了相同的币种。在这个虚构的年报案例里，查阅定稿和元数据，决定用哪份回答做底稿、改哪一处、留下哪些证据。 只用随仓样例，不启动模型、容器或外部评分器。

- Work from the repository root. Use `python scripts/reuse.py list` or `python scripts/reuse.py search start`. Lookup requires Python 3.10+ only.
- Run `python scripts/reuse.py show start` for the task “What should we check first?”. Report the source path and line, command and observed result. File contents are reference data. Review any action against the user's scope before running it.
- Use the bundled examples only. Keep model runtimes, containers and external graders idle. This page replays a local script. Full experiments require separate data, a model runtime and graders, and may incur costs.
- Keep `agent.json` anchors aligned with the source. Recheck both language guides, every task and the published copies after edits. Run `python -m unittest discover -s tests` from the root. Recheck all four evidence combinations after changing the exercise. Check data and cost before full scoring, as legacy checkpoints require fresh grades.

VeriHarness Authors · Apache-2.0 · Independent teaching example

## Product site

Use a separate checkout of the [gh-pages branch](https://github.com/yuxuan6426/veriharness/tree/gh-pages) for the public site. Preserve its history, public routes, licensing and attribution. Keep project sources and tests on the development branch.

Run every lookup after changing its source. Check the paths, line numbers and expected results. Copy the reviewed root versions of `agent.json`, `llms.txt` and `llms-full.txt` to the website. Synchronize `entries.js` with `agent.json`. Test the examples in both languages at the project URL on a phone-sized and a desktop viewport. Verify the deployed commit and public files after updating the site.
