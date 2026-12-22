# SPDX-License-Identifier: Apache-2.0
"""Regression checks with temporary cells. No pi, network, grader or container."""

from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
import json
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch

from harness import score


class RecoveryTests(unittest.TestCase):

  def setUp(self):
    tmp = tempfile.TemporaryDirectory()
    self.addCleanup(tmp.cleanup)
    self.root = Path(tmp.name)
    self.cell = self.root / "run" / "wsb_demo"
    self.data = self.root / "data"
    meta = self.data / "wsb" / "demo" / "meta.json"
    meta.parent.mkdir(parents=True)
    rows = {"r1": {"score": .3}, "r2": {"score": .7}}
    meta.write_text(json.dumps({"job": {"rollouts": rows}}), encoding="utf-8")
    self.ws = self.cell / "job"
    for name in ["rollouts/r1", "rollouts/r2", "out"]:
      directory = self.ws / name / "deliverables"
      directory.mkdir(parents=True)
      (directory / "answer.md").write_text(name, encoding="utf-8")
    self.finish("r2")
    self.partial = self.cell / "scores.partial.jsonl"
    self.calls = []

  def finish(self, base, valid=True):
    data = {"base": base, "repair": {"valid": valid, "changed": ["answer.md"]}}
    (self.ws / "finish.json").write_text(json.dumps(data), encoding="utf-8")

  def grade(self, items, workers):
    self.calls.extend(items)
    return {k: {"score": .8 if trace else .6} for k, directory, trace in items}

  def run_case(self, *flags, grader=None):
    batch = SimpleNamespace(grade_batch=grader or self.grade)
    out, err = StringIO(), StringIO()
    with (
        patch.object(score.config, "DATA", self.data),
        patch.object(score, "preflight", return_value=""),
        patch("harness.grade._module", return_value=batch),
        redirect_stdout(out), redirect_stderr(err),
    ):
      args = [str(self.cell), "--batch", "2", "--workers", "1", *flags]
      self.assertEqual(score.main(args), 0)
    self.stdout, self.stderr = out.getvalue(), err.getvalue()
    return json.loads((self.cell / "scores.json").read_text(encoding="utf-8"))

  def test_json_keeps_progress_out_of_stdout(self):
    report = self.run_case("--json")
    self.assertEqual(json.loads(self.stdout), report["summary"])
    self.assertIn("GRADER HEALTH", self.stderr)

  def test_omitted_batch_key_does_not_drop_the_task(self):
    report = self.run_case(grader=lambda items, workers: {})
    self.assertIn("job", report["tasks"])
    self.assertAlmostEqual(report["tasks"]["job"]["final"], .7)
    self.assertIn("omitted", report["tasks"]["job"]["error"])

  def test_bad_result_is_not_a_zero(self):
    for value in (None, {}, {"score": True}, {"score": float("nan")}, {"score": 2}):
      with self.subTest(value=value):
        report = self.run_case("--redo", grader=lambda items, workers: {"job": value})
        self.assertAlmostEqual(report["tasks"]["job"]["final"], .7)
        self.assertTrue(report["tasks"]["job"]["error"])

  def test_lost_tail_has_a_boundary_before_append(self):
    self.partial.write_bytes(b'{"key":"interrupted')
    self.run_case()
    self.calls.clear()
    report = self.run_case()
    self.assertEqual(len(self.calls), 0)
    self.assertAlmostEqual(report["tasks"]["job"]["final"], .9)

  def test_bad_partial_lines_are_ignored(self):
    self.partial.write_bytes(b'null\n{}\n{"key":"job","row":[]}\n\xff')
    self.assertAlmostEqual(self.run_case()["tasks"]["job"]["final"], .9)

  def test_corrupt_cached_grades_are_not_reused(self):
    self.run_case()
    record = json.loads(self.partial.read_text(encoding="utf-8"))
    record["row"]["out_graded"] = "not a score"
    self.partial.write_text(json.dumps(record) + "\n", encoding="utf-8")
    self.calls.clear()
    self.assertAlmostEqual(self.run_case()["tasks"]["job"]["final"], .9)
    self.assertEqual(len(self.calls), 2)

  def test_changed_base_needs_fresh_grades(self):
    self.run_case()
    self.finish("r1")
    self.calls.clear()
    self.assertAlmostEqual(self.run_case()["tasks"]["job"]["final"], .5)
    self.assertEqual(len(self.calls), 2)

  def test_changed_output_needs_fresh_grades(self):
    self.run_case()
    (self.ws / "out/deliverables/answer.md").write_text("new", encoding="utf-8")
    self.calls.clear()
    self.run_case()
    self.assertEqual(len(self.calls), 2)

  def test_invalid_delivery_cannot_inherit_a_fresh_output_grade(self):
    self.run_case()
    self.finish("r2", False)
    result = self.run_case()["tasks"]["job"]
    self.assertAlmostEqual(result["final"], .7)
    self.assertIsNone(result["out_graded"])

  def test_unchanged_and_select_only_do_not_grade(self):
    data = {"base": "r2", "repair": {"valid": True, "changed": []}}
    (self.ws / "finish.json").write_text(json.dumps(data), encoding="utf-8")
    for flags in (["--select-only", "--json"], []):
      self.assertAlmostEqual(self.run_case(*flags)["tasks"]["job"]["final"], .7)
    self.assertFalse(self.calls)

  def test_explicit_redo_and_unmodified_resume(self):
    self.run_case()
    self.calls.clear()
    self.run_case()
    self.assertFalse(self.calls)
    self.run_case("--redo")
    self.assertEqual(len(self.calls), 2)

  def test_read_only_preview_preserves_full_scores(self):
    original = self.run_case()
    self.calls.clear()
    after = self.run_case("--no-write", "--select-only", "--json")
    self.assertEqual(original, after)
    self.assertNotEqual(json.loads(self.stdout)["final"], after["summary"]["final"])
    self.assertFalse(self.calls)

  def test_changed_base_file_and_trace_invalidate_grades(self):
    self.run_case()
    for rel in ["deliverables/answer.md", "trajectory/agent.json"]:
      p = self.ws / "rollouts/r2" / rel
      p.parent.mkdir(exist_ok=True)
      p.write_text("edited", encoding="utf-8")
      self.calls.clear()
      self.run_case()
      self.assertEqual(len(self.calls), 2)

  def test_zero_is_kept_and_legacy_checkpoint_is_not_replayed(self):
    old = {"key": "job", "row": {"base": "r2", "out_graded": .91,
                                 "base_regraded": .7, "delivery_valid": True}}
    self.partial.write_text(json.dumps(old), encoding="utf-8")
    result = self.run_case(grader=lambda items, workers: {"job": {"score": 0}})
    self.assertEqual(result["tasks"]["job"]["out_graded"], 0)
    self.assertIn("GRADER HEALTH", self.stdout)

  def test_process_failure_is_accounted_for(self):
    from concurrent.futures import Future

    def failed(*args):
      future = Future()
      future.set_exception(RuntimeError("worker offline"))
      return future

    with patch.object(score, "ProcessPoolExecutor") as pool:
      pool.return_value.__enter__.return_value.submit.side_effect = failed
      report = self.run_case("--batch", "1")
    self.assertIn("worker offline", report["tasks"]["job"]["error"])
    self.assertAlmostEqual(report["tasks"]["job"]["final"], .7)

  def test_no_grading_job_for_malformed_finish(self):
    (self.ws / "finish.json").write_text("[]", encoding="utf-8")
    report = self.run_case()
    self.assertEqual(report["unfinished"], ["job"])
    self.assertFalse(self.calls)
