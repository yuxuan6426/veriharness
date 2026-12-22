# SPDX-License-Identifier: Apache-2.0
"""Independent checks of the synthetic decision table and normal file contract."""

from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
from itertools import product
import json
from pathlib import Path
import shutil
import tempfile
import unittest
from unittest.mock import patch

from examples import report_review as lab
from harness import driver


class ExerciseTests(unittest.TestCase):

  def test_published_candidates(self):
    rows = list(lab.load_records().values())
    self.assertEqual([r["revenue_millions"] for r in rows], [100, 100, 120])
    self.assertEqual({r["currency"] for r in rows}, {"USD"})

  def test_evidence_lattice(self):
    cases = {
        "none": (None, None, None, ["amount", "currency"], 2),
        "document": (120, None, "r03", ["currency"], 3),
        "unit": (None, "EUR", None, ["amount"], 2),
        "both": (120, "EUR", "r03", [], 5),
    }
    for key, expected in cases.items():
      with self.subTest(key=key):
        data = lab.review(key)
        fields = ("amount_millions", "currency", "base", "unresolved")
        self.assertEqual(tuple(data[k] for k in fields) + (len(data["files"]),), expected)
        self.assertEqual("report.json" in data["files"], key == "both")

  def test_no_hidden_reads(self):
    with patch.object(lab, "currency", side_effect=AssertionError):
      lab.review("document")
      lab.review("none")
    with patch.object(lab, "document", side_effect=AssertionError):
      lab.review("unit")
      lab.review("none")

  def test_open_fork_does_not_change_currency(self):
    files = lab.review("document")["files"]
    self.assertEqual(files["finish.json"]["work"], [])
    self.assertEqual(len(files["finish.json"]["open"]), 1)
    self.assertEqual(files["ledger_fals.json"]["challenges"][0]["holds"], "untested")

  def test_deliverable_and_repair_are_compatible(self):
    files = lab.review("both")["files"]
    finish = files["finish.json"]
    self.assertEqual(driver.base_of(finish), "r03")
    self.assertEqual(finish["repair"]["changed"], ["report.json"])
    self.assertEqual(finish["repair"]["changes"], files["repair.json"]["changes"])
    self.assertTrue(finish["repair"]["valid"])
    self.assertFalse(files["ledger_fals.json"]["challenges"][0]["holds"])
    self.assertEqual(files["report.json"], {
        "year": 2025, "revenue_millions": 120, "currency": "EUR", "source": "FY2025_FINAL.md",
    })

  def test_corrected_copy_still_requires_source(self):
    with tempfile.TemporaryDirectory() as folder:
      checkout = Path(folder) / "example"
      shutil.copytree(lab.ROOT, checkout)
      with patch.object(lab, "ROOT", checkout):
        path = checkout / "workspace" / "FY2025_FINAL.md"
        path.write_text("# FY2025\n\nStatus: draft\nRevenue (millions): 120\n", encoding="utf-8")
        with self.assertRaises(ValueError):
          lab.review("document")
        meta = checkout / "workspace" / "FY2025_FINAL.metadata.json"
        data = json.loads(meta.read_text(encoding="utf-8"))
        data["source"] = "FY2025_DRAFT.md"
        meta.write_text(json.dumps(data), encoding="utf-8")
        with self.assertRaises(ValueError):
          lab.review("unit")

  def test_file_emission_and_blocked_results(self):
    for key in lab.CASES:
      records = lab.review(key)["files"]
      for name in lab.FILES:
        with self.subTest(variant=key, record=name):
          args = ["--case", key, "--file", name]
          out = StringIO()
          with redirect_stdout(out), redirect_stderr(StringIO()):
            if name in records:
              lab.main(args)
              self.assertEqual(json.loads(out.getvalue()), records[name])
            else:
              with self.assertRaises(SystemExit) as error:
                lab.main(args)
              self.assertEqual(error.exception.code, 2)
              self.assertEqual(out.getvalue(), "")

  def test_native_complete_bundle_and_views(self):
    with tempfile.TemporaryDirectory() as folder:
      ws = Path(folder)
      src = ws / "rollouts/r03/deliverables"
      out = ws / "out/deliverables"
      src.mkdir(parents=True)
      out.mkdir(parents=True)
      for name in ("report.json", "extra.txt"):
        (src / name).write_text(name, encoding="utf-8")
      (out / "report.json").touch()
      (out / "stale.docx.text.txt").touch()
      self.assertFalse(driver.validate_delivery(ws, "r03")["valid"])
      self.assertEqual(set(driver.complete_bundle(ws, "r03")), {"extra.txt", "report.json"})
      self.assertFalse((out / "stale.docx.text.txt").exists())
      self.assertTrue(driver.validate_delivery(ws, "r03")["valid"])
      self.assertEqual(driver.changed_files(ws, "r03"), [])
      (out / "report.json").write_text("edited", encoding="utf-8")
      self.assertEqual(driver.changed_files(ws, "r03"), ["report.json"])

  def test_native_score_grid(self):
    for a, b, c in product(range(0, 101, 5), repeat=3):
      self.assertAlmostEqual(
          lab.paired(a / 100, b / 100, c / 100)["final"],
          min(100, max(0, a - b + c)) / 100,
      )

  def test_invalid_scores_are_rejected(self):
    for invalid in (-1, True, 1.001, None, float("nan"), float("inf")):
      for index in range(3):
        values = [.4, .5, .6]
        values[index] = invalid
        with self.assertRaises(ValueError):
          lab.paired(*values)
