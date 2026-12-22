window.ENTRIES = [
  {
    "id": "start",
    "title": "三份回答中，什么值得先查？",
    "en": "What should we check first?",
    "path": "examples/report_review.py",
    "anchor": "def review(case)",
    "tags": [
      "复核",
      "共识",
      "分歧",
      "start",
      "review",
      "evidence"
    ],
    "evidence": [
      "两份回答用草稿，一份用定稿。三份回答写了同一币种。",
      "Two answers use a draft. One cites the final version. They all name the same currency."
    ],
    "request": [
      "对照三份提交。把相互矛盾和一致的字段分开，各提出一项需要的证据，先不揭晓答案。",
      "Compare the attempts. Separate conflicts from shared claims. Name a source to check for each and withhold the answer."
    ],
    "expected": [
      "没有查看原件时，金额与币种都留作待查。",
      "Before checking sources, both fields remain unresolved."
    ],
    "command": "python -m examples.report_review --case none",
    "url": "https://github.com/yuxuan6426/veriharness/blob/main/examples/report_review.py#L83",
    "lookup": "python scripts/reuse.py show start"
  },
  {
    "id": "version",
    "title": "两票对一票，该用哪个金额？",
    "en": "Which amount survives the version check?",
    "path": "examples/fy2025/workspace/FY2025_FINAL.md",
    "anchor": "Revenue (millions): 120",
    "tags": [
      "金额",
      "定稿",
      "版本",
      "草稿",
      "version",
      "draft"
    ],
    "evidence": [
      "任务要求定稿中的收入。先对照文件名与状态，再取数值。",
      "The task asks for revenue from the final version. Match the filename and status before taking the figure."
    ],
    "request": [
      "列出草稿、定稿、引用它们的回答和各自金额。查定稿第 3 至 4 行，说明采用的单位。",
      "Map each version to its amount and attempts. Check lines 3–4 of the final file and state the scale."
    ],
    "expected": [
      "r03 引用定稿，金额为 120 百万，币种还没有证据。",
      "r03 matches the final figure of 120 million. Currency remains unverified."
    ],
    "command": "python -m examples.report_review --case document --file ledger_elim.json",
    "url": "https://github.com/yuxuan6426/veriharness/blob/main/examples/fy2025/workspace/FY2025_FINAL.md#L4",
    "lookup": "python scripts/reuse.py show version"
  },
  {
    "id": "label",
    "title": "三份都写美元，怎样独立核实？",
    "en": "How do we test an agreed currency?",
    "path": "examples/fy2025/workspace/FY2025_FINAL.metadata.json",
    "anchor": "\"currency\": \"EUR\"",
    "tags": [
      "标签",
      "币种",
      "货币",
      "单位",
      "currency",
      "unit"
    ],
    "evidence": [
      "元数据里的 source 将币种与指定定稿关联。",
      "The source field ties the currency to one named document."
    ],
    "request": [
      "只核实币种、数量级和对应文件。说明为什么仍不能签发报告。",
      "Check only the unit, scale and associated file. Explain why a report still cannot be issued."
    ],
    "expected": [
      "已知定稿以百万欧元计。未读正文时金额待查。",
      "The final report uses millions of euros. Its amount still needs the document."
    ],
    "command": "python -m examples.report_review --case unit --file ledger_fals.json",
    "url": "https://github.com/yuxuan6426/veriharness/blob/main/examples/fy2025/workspace/FY2025_FINAL.metadata.json#L3",
    "lookup": "python scripts/reuse.py show label"
  },
  {
    "id": "disagree",
    "title": "怎样记录没有定论的分歧？",
    "en": "How do I log an unresolved dispute?",
    "path": "harness/prompts/LEDGER_ELIM.md",
    "anchor": "# ledger_elim.json",
    "tags": [
      "分歧",
      "记录",
      "ledger",
      "elim",
      "dispute"
    ],
    "evidence": [
      "记录问题、核对内容、发现与判断。",
      "Keep the question, check, finding and verdict together."
    ],
    "request": [
      "只给出金额争议的记录结构和目前可写的内容。保留未确定状态。",
      "Show the amount disagreement and record fields using only the evidence at hand. Keep it unresolved."
    ],
    "expected": [
      "没有定稿，就不能裁定哪一个金额正确。",
      "The missing final document prevents a verdict."
    ],
    "command": "python -m examples.report_review --case none --file ledger_elim.json",
    "url": "https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/LEDGER_ELIM.md#L1",
    "lookup": "python scripts/reuse.py show disagree"
  },
  {
    "id": "assumption",
    "title": "何时能否定一致的说法？",
    "en": "When can I reject a shared claim?",
    "path": "harness/prompts/LEDGER_FALS.md",
    "anchor": "# ledger_fals.json",
    "tags": [
      "共识",
      "质疑",
      "币种",
      "challenge",
      "fals",
      "untested"
    ],
    "evidence": [
      "用 tried、found 和 because 记录核验过程。",
      "Record the attempted check, its finding and the reason for the decision."
    ],
    "request": [
      "比较查元数据前后的 holds 和 found，引用能复查的证据路径。",
      "Compare holds and found before and after checking the metadata. Give a repeatable source path."
    ],
    "expected": [
      "从 untested 变为 false，需要能显示矛盾的原始记录。",
      "A direct contradiction is required to move from untested to false."
    ],
    "command": "python -m examples.report_review --case both --file ledger_fals.json",
    "url": "https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/LEDGER_FALS.md#L1",
    "lookup": "python scripts/reuse.py show assumption"
  },
  {
    "id": "open",
    "title": "如何交接仍待核实的字段？",
    "en": "How do I hand over an open item?",
    "path": "harness/prompts/ADJUDICATE.md",
    "anchor": "\"work\": [{\"what\"",
    "tags": [
      "待查",
      "底稿",
      "交接",
      "finish",
      "adjudication",
      "open"
    ],
    "evidence": [
      "finish.json 同时保留选中的底稿、计划改动和待查项。",
      "finish.json keeps the base, proposed edits and open questions."
    ],
    "request": [
      "说明为何选中 r03，并把缺少的证据写成给下一位复核者的任务。",
      "Explain the choice of r03 and turn the missing evidence into a task for the next reviewer."
    ],
    "expected": [
      "只有定稿时不改币种，在 open 留下待查项。",
      "With only the final document, leave currency open and unchanged."
    ],
    "command": "python -m examples.report_review --case document --file finish.json",
    "url": "https://github.com/yuxuan6426/veriharness/blob/main/harness/prompts/ADJUDICATE.md#L38",
    "lookup": "python scripts/reuse.py show open"
  },
  {
    "id": "delivery",
    "title": "如何检查修订稿的文件和内容？",
    "en": "How do we verify the delivered file?",
    "path": "harness/driver.py",
    "anchor": "def validate_delivery(",
    "tags": [
      "交付",
      "文件",
      "检查",
      "delivery",
      "bundle",
      "repair"
    ],
    "evidence": [
      "文件完整性与字段正确性需要分别验证。",
      "File completeness and factual accuracy need separate checks."
    ],
    "request": [
      "说明文件检查通过的含义。逐字段比较底稿和报告，在核对记录中找到唯一改动的证据。",
      "Explain the bundle check. Compare the base and result field by field. Cite evidence for the single edit."
    ],
    "expected": [
      "在教学示例中仅改 report.json 的币种，金额不变。",
      "Only the currency in report.json changes in this example. The amount stays the same."
    ],
    "command": "python -m examples.report_review --case both --file report.json",
    "url": "https://github.com/yuxuan6426/veriharness/blob/main/harness/driver.py#L428",
    "lookup": "python scripts/reuse.py show delivery"
  },
  {
    "id": "paired",
    "title": "复评分不同，怎样算修订后的分数？",
    "en": "How do paired grades affect the final score?",
    "path": "harness/score.py",
    "anchor": "def _row(",
    "tags": [
      "配对",
      "得分",
      "计分",
      "评分",
      "score",
      "grade"
    ],
    "evidence": [
      "对有效且有改动的交付物，在存档选择分上加同批复评的差值。",
      "For a changed, valid delivery, add the paired difference to the archived selection score."
    ],
    "request": [
      "用三项示例分数计算结果，写明截断范围和适用条件。",
      "Compute the sample score, state its bounds and explain when the formula applies."
    ],
    "expected": [
      "0.74 加上 0.84 与 0.70 的差，得到 0.88。",
      "0.74 plus the difference between 0.84 and 0.70 gives 0.88."
    ],
    "command": "python -m examples.report_review --scores 0.74 0.70 0.84",
    "url": "https://github.com/yuxuan6426/veriharness/blob/main/harness/score.py#L173",
    "lookup": "python scripts/reuse.py show paired"
  },
  {
    "id": "resume",
    "title": "中断后哪些分数还能复用？",
    "en": "Which grades can be resumed?",
    "path": "harness/score_cache.py",
    "anchor": "def signature(",
    "tags": [
      "断点",
      "续跑",
      "中断",
      "费用",
      "缓存",
      "cache",
      "resume",
      "partial"
    ],
    "evidence": [
      "按底稿、交付状态、文件内容和轨迹识别输入，重算汇总。",
      "Inputs include the base, delivery validity, artifact contents and trace. The summary is recalculated."
    ],
    "request": [
      "查明哪些改动会让旧断点失效。解释外部评分器变化、历史行和只读预览的处理方法。不要实际评分。",
      "Identify local changes that invalidate stored grades. Explain external grader changes, legacy rows and a read-only preview. Do not run grading."
    ],
    "expected": [
      "无输入指纹的旧行可能导致重评。只读查看历史选择分用 --select-only --no-write --json。",
      "Legacy rows can trigger fresh grading. Preview archived selection with --select-only --no-write --json."
    ],
    "url": "https://github.com/yuxuan6426/veriharness/blob/main/harness/score_cache.py#L23",
    "lookup": "python scripts/reuse.py show resume",
    "command": "python scripts/reuse.py show resume"
  }
];
