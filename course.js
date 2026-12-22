window.COURSE = {
  "title": [
    "从三份回答中核出一份可交付的报告",
    "Verify one report from three agent answers"
  ],
  "kicker": [
    "智能体交付物复核",
    "Agent output review"
  ],
  "lead": [
    "三份回答引用了两个不同的数字，却写了相同的币种。在这个虚构的年报案例里，查阅定稿和元数据，决定用哪份回答做底稿、改哪一处、留下哪些证据。",
    "Three agents cite different revenue figures and repeat one mistake. Check their sources, keep unresolved fields open and leave a record of each edit."
  ],
  "heading": [
    "把核对步骤用到自己的任务里",
    "Reuse a step in your own review"
  ],
  "search": [
    "输入“币种”“交付”或“计分”，找到对应的样例、提示词或 Python 实现。复制命令可以只取一份记录。",
    "Search for currency, delivery or scoring. Go to the example, prompt or Python rule and retrieve a single record."
  ],
  "placeholder": [
    "查币种、交付、断点续跑……",
    "Search currency, delivery, resume…"
  ],
  "sourceTitle": [
    "这份练习从哪里来",
    "Where this exercise comes from"
  ],
  "source": [
    "本仓独立维护。练习改编自张等人 VeriHarness 方法图中的 FY2025 案例。三份回答、原件和复核脚本均为教学用例。",
    "This independently maintained edition adapts the FY2025 illustration in the method figure by Zhang et al. The files, answers and review script are synthetic teaching material."
  ],
  "rights": [
    "VeriHarness Authors · Apache-2.0 · 本仓另附教学示例",
    "VeriHarness Authors · Apache-2.0 · Independent teaching example"
  ],
  "limits": [
    "页面复放本地脚本的输出，不运行模型。真实评测需要单独准备数据、运行环境和评分器，可能产生费用。",
    "This page replays a local script. Full experiments require separate data, a model runtime and graders, and may incur costs."
  ],
  "guard": [
    "只用随仓样例，不启动模型、容器或外部评分器。",
    "Use the bundled examples only. Keep model runtimes, containers and external graders idle."
  ],
  "name": "VeriHarness",
  "repo": "https://github.com/yuxuan6426/veriharness",
  "drill": false,
  "first": "start",
  "runtime": "Python 3.10+",
  "docs": [
    "https://github.com/yuxuan6426/veriharness/blob/main/README.zh-CN.md",
    "https://github.com/yuxuan6426/veriharness/blob/main/README.md"
  ],
  "maintain": "https://github.com/yuxuan6426/veriharness/blob/main/examples/fy2025/README.md",
  "assets": [
    [
      "agent.json",
      "./agent.json"
    ],
    [
      "llms.txt",
      "./llms.txt"
    ],
    [
      "llms-full.txt",
      "./llms-full.txt"
    ]
  ]
};
window.PRODUCT_DATA = {
  "rows": {
    "r01": {
      "year": 2025,
      "revenue_millions": 100,
      "currency": "USD",
      "source": "FY2025_DRAFT.md"
    },
    "r02": {
      "year": 2025,
      "revenue_millions": 100,
      "currency": "USD",
      "source": "FY2025_DRAFT.md"
    },
    "r03": {
      "year": 2025,
      "revenue_millions": 120,
      "currency": "USD",
      "source": "FY2025_FINAL.md"
    }
  },
  "cases": {
    "none": {
      "case": "none",
      "synthetic": true,
      "amount_millions": null,
      "currency": null,
      "base": null,
      "unresolved": [
        "amount",
        "currency"
      ],
      "files": {
        "ledger_elim.json": {
          "disagreements": [
            {
              "question": "Which amount in millions does the final FY2025 report give?",
              "checked": "nothing",
              "found": "r01 = 100 (FY2025_DRAFT.md), r02 = 100 (FY2025_DRAFT.md), r03 = 120 (FY2025_FINAL.md)",
              "verdict": "cannot tell"
            }
          ],
          "notes": "Check the named version."
        },
        "ledger_fals.json": {
          "challenges": [
            {
              "claim": "The final report uses USD.",
              "tried": "nothing",
              "found": "Metadata withheld.",
              "holds": "untested",
              "because": "Request the unit label."
            }
          ],
          "notes": "Check the shared label."
        }
      }
    },
    "document": {
      "case": "document",
      "synthetic": true,
      "amount_millions": 120,
      "currency": null,
      "base": "r03",
      "unresolved": [
        "currency"
      ],
      "files": {
        "ledger_elim.json": {
          "disagreements": [
            {
              "question": "Which amount in millions does the final FY2025 report give?",
              "checked": "workspace/FY2025_FINAL.md#L3-L4",
              "found": "r01 = 100 (FY2025_DRAFT.md), r02 = 100 (FY2025_DRAFT.md), r03 = 120 (FY2025_FINAL.md)",
              "verdict": "r03 matches the final report at 120 million."
            }
          ],
          "notes": "Check the named version."
        },
        "ledger_fals.json": {
          "challenges": [
            {
              "claim": "The final report uses USD.",
              "tried": "nothing",
              "found": "Metadata withheld.",
              "holds": "untested",
              "because": "Request the unit label."
            }
          ],
          "notes": "Check the shared label."
        },
        "finish.json": {
          "base": "r03",
          "work": [],
          "open": [
            {
              "item": "Currency of the final report",
              "readings": [
                "Unverified candidate label USD",
                "Another reporting currency"
              ],
              "prefer": ""
            }
          ],
          "notes": "Source and amount match workspace/FY2025_FINAL.md#L3-L4."
        }
      }
    },
    "unit": {
      "case": "unit",
      "synthetic": true,
      "amount_millions": null,
      "currency": "EUR",
      "base": null,
      "unresolved": [
        "amount"
      ],
      "files": {
        "ledger_elim.json": {
          "disagreements": [
            {
              "question": "Which amount in millions does the final FY2025 report give?",
              "checked": "nothing",
              "found": "r01 = 100 (FY2025_DRAFT.md), r02 = 100 (FY2025_DRAFT.md), r03 = 120 (FY2025_FINAL.md)",
              "verdict": "cannot tell"
            }
          ],
          "notes": "Check the named version."
        },
        "ledger_fals.json": {
          "challenges": [
            {
              "claim": "The final report uses USD.",
              "tried": "workspace/FY2025_FINAL.metadata.json#L2-L4",
              "found": "FY2025_FINAL.md uses EUR in millions.",
              "holds": false,
              "because": "Use the currency of the final report."
            }
          ],
          "notes": "Check the shared label."
        }
      }
    },
    "both": {
      "case": "both",
      "synthetic": true,
      "amount_millions": 120,
      "currency": "EUR",
      "base": "r03",
      "unresolved": [],
      "files": {
        "ledger_elim.json": {
          "disagreements": [
            {
              "question": "Which amount in millions does the final FY2025 report give?",
              "checked": "workspace/FY2025_FINAL.md#L3-L4",
              "found": "r01 = 100 (FY2025_DRAFT.md), r02 = 100 (FY2025_DRAFT.md), r03 = 120 (FY2025_FINAL.md)",
              "verdict": "r03 matches the final report at 120 million."
            }
          ],
          "notes": "Check the named version."
        },
        "ledger_fals.json": {
          "challenges": [
            {
              "claim": "The final report uses USD.",
              "tried": "workspace/FY2025_FINAL.metadata.json#L2-L4",
              "found": "FY2025_FINAL.md uses EUR in millions.",
              "holds": false,
              "because": "Use the currency of the final report."
            }
          ],
          "notes": "Check the shared label."
        },
        "finish.json": {
          "base": "r03",
          "work": [
            {
              "what": "Currency label",
              "to": "EUR",
              "evidence": "workspace/FY2025_FINAL.metadata.json#L2-L4"
            }
          ],
          "open": [],
          "notes": "Source and amount match workspace/FY2025_FINAL.md#L3-L4.",
          "repair": {
            "written": true,
            "valid": true,
            "n_base": 1,
            "n_out": 1,
            "added": [],
            "changed": [
              "report.json"
            ],
            "restored": [],
            "applied": true,
            "changes": [
              {
                "file": "report.json",
                "what": "Relabel USD as EUR. No conversion.",
                "evidence": "workspace/FY2025_FINAL.metadata.json#L2-L4"
              }
            ]
          }
        },
        "repair.json": {
          "base": "r03",
          "applied": true,
          "changes": [
            {
              "file": "report.json",
              "what": "Relabel USD as EUR. No conversion.",
              "evidence": "workspace/FY2025_FINAL.metadata.json#L2-L4"
            }
          ],
          "open": [],
          "summary": "Verified EUR 120 million in FY2025_FINAL.md."
        },
        "report.json": {
          "year": 2025,
          "revenue_millions": 120,
          "currency": "EUR",
          "source": "FY2025_FINAL.md"
        }
      }
    }
  },
  "grade": {
    "select": 0.74,
    "base_regraded": 0.7,
    "out_graded": 0.84,
    "final": 0.88
  }
};
