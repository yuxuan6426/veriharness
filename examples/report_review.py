# SPDX-License-Identifier: Apache-2.0
"""Rehearse the fictional FY2025 example using only the Python standard library."""

import argparse
import json
from pathlib import Path
import re
import tempfile

from harness import driver
from harness import score
from harness.score_cache import valid_score

ROOT = Path(__file__).resolve().parent / "fy2025"
CASES = ("none", "document", "unit", "both")
FILES = ("ledger_elim.json", "ledger_fals.json", "finish.json", "repair.json", "report.json")


def load_records():
  """Read the three candidates and check the minimal schema for this example."""
  candidates = {}
  for name in ("r01", "r02", "r03"):
    path = ROOT / "rollouts" / name / "deliverables" / "report.json"
    record = json.loads(path.read_text(encoding="utf-8"))
    if (
        not isinstance(record, dict)
        or record.get("year") != 2025
        or type(record.get("revenue_millions")) is not int
        or not isinstance(record.get("source"), str)
        or not isinstance(record.get("currency"), str)
    ):
      raise ValueError("expected the FY2025 candidate schema")
    candidates[name] = record
  if len({r["currency"] for r in candidates.values()}) != 1:
    raise ValueError("exercise expects a shared currency label")
  return candidates


def document():
  """Read the amount only when the source is marked final."""
  path = ROOT / "workspace" / "FY2025_FINAL.md"
  lines = path.read_text(encoding="utf-8").splitlines()
  if len(lines) != 4 or lines[0] != "# FY2025" or lines[2] != "Status: final":
    raise ValueError("missing final status")
  match = re.fullmatch(r"Revenue \(millions\): ([0-9]+)", lines[3])
  if not match:
    raise ValueError("expected the FY2025 revenue line")
  return int(match[1])


def currency():
  """Bind the unit to the exact source, separately from the amount."""
  path = ROOT / "workspace" / "FY2025_FINAL.metadata.json"
  info = json.loads(path.read_text(encoding="utf-8"))
  if (
      not isinstance(info, dict)
      or info.get("source") != "FY2025_FINAL.md"
      or info.get("scale") != "millions"
      or not isinstance(info.get("currency"), str)
      or not re.fullmatch(r"[A-Z]{3}", info["currency"])
  ):
    raise ValueError("unexpected report metadata")
  return info["currency"]


def delivery(base, revised):
  """Exercise the native file gate and changed-file detection with temporary files."""
  with tempfile.TemporaryDirectory(prefix="vh-fy25-") as temp:
    ws = Path(temp)
    current = ws / "rollouts" / base / "deliverables" / "report.json"
    current.parent.mkdir(parents=True)
    current.write_bytes((ROOT / current.relative_to(ws)).read_bytes())
    output = ws / "out" / "deliverables" / current.name
    output.parent.mkdir(parents=True)
    body = json.dumps(revised, indent=2) + "\n"
    output.write_text(body, encoding="utf-8")
    return {
        **driver.validate_delivery(ws, base),
        "changed": driver.changed_files(ws, base),
    }


def review(case):
  """Separately track a contested value and a common assumption."""
  if case not in CASES:
    raise ValueError("unknown case")
  rows = load_records()
  amount = document() if case in ("document", "both") else None
  unit = currency() if case in ("unit", "both") else None
  target = "FY2025_FINAL.md"
  label = rows["r01"]["currency"]
  matching = [
      k for k, r in rows.items()
      if r["source"] == target and r["revenue_millions"] == amount
  ]
  if amount is not None and len(matching) != 1:
    raise ValueError("no unique candidate matches the verified report")
  base = matching[0] if matching else None
  a_ref = "workspace/FY2025_FINAL.md#L3-L4"
  u_ref = "workspace/FY2025_FINAL.metadata.json#L2-L4"
  split = {
      "question": "Which amount in millions does the final FY2025 report give?",
      "checked": a_ref if base else "nothing",
      "found": ", ".join(
          f"{key} = {row['revenue_millions']} ({row['source']})" for key, row in rows.items()
      ),
      "verdict": f"{base} matches the final report at {amount} million." if base else "cannot tell",
  }
  shared = {
      "claim": f"The final report uses {label}.",
      "tried": u_ref if unit else "nothing",
      "found": f"{target} uses {unit} in millions." if unit else "Metadata withheld.",
      "holds": label == unit if unit else "untested",
      "because": "Use the currency of the final report." if unit else "Request the unit label.",
  }
  files = {
      "ledger_elim.json": {"disagreements": [split], "notes": "Check the named version."},
      "ledger_fals.json": {"challenges": [shared], "notes": "Check the shared label."},
  }
  result = {
      "case": case, "synthetic": True, "amount_millions": amount, "currency": unit,
      "base": base, "unresolved": [], "files": files,
  }
  if amount is None:
    result["unresolved"].append("amount")
  if unit is None:
    result["unresolved"].append("currency")
  if not base:
    return result
  plan = {
      "base": base, "work": [], "open": [],
      "notes": f"Source and amount match {a_ref}.",
  }
  files["finish.json"] = plan
  if not unit:
    plan["open"].append({
        "item": "Currency of the final report",
        "readings": [f"Unverified candidate label {label}", "Another reporting currency"],
        "prefer": "",
    })
    return result
  corrected = {**rows[base], "currency": unit}
  if unit != label:
    plan["work"].append({"what": "Currency label", "to": unit, "evidence": u_ref})
  gate = delivery(base, corrected)
  if not gate["valid"]:
    raise ValueError("incomplete bundle")
  revisions = [
      {"file": "report.json", "what": f"Relabel {label} as {unit}. No conversion.",
       "evidence": u_ref}
  ] if unit != label else []
  files["repair.json"] = {
      "base": base, "applied": bool(revisions), "changes": revisions, "open": [],
      "summary": f"Verified {unit} {amount} million in {target}.",
  }
  plan["repair"] = {
      "written": True, **gate, "restored": [], "applied": bool(revisions), "changes": revisions,
  }
  files["report.json"] = corrected
  return result


def paired(archived, regraded, delivered):
  """Use the project's own paired-difference rule on three illustrative grades."""
  if not all(valid_score(v) for v in (archived, regraded, delivered)):
    raise ValueError("three finite scores in [0, 1] are required")
  row = score._row(
      "base", {"base": archived}, {"valid": True, "changed": ["example"]},
      {"score": regraded}, {"score": delivered},
  )
  return {k: row[k] for k in ("select", "base_regraded", "out_graded", "final")}


def main(argv=None):
  parser = argparse.ArgumentParser(description=__doc__)
  mode = parser.add_mutually_exclusive_group(required=True)
  mode.add_argument("--case", choices=CASES)
  mode.add_argument("--scores", type=float, nargs=3, metavar=("SELECT", "BASE", "OUT"))
  parser.add_argument("--file", choices=FILES)
  args = parser.parse_args(argv)
  if args.file and not args.case:
    parser.error("--file requires --case")
  try:
    answer = paired(*args.scores) if args.scores else review(args.case)
    if args.file:
      if args.file not in answer["files"]:
        parser.error("that record is unavailable with the current evidence")
      answer = answer["files"][args.file]
    print(json.dumps(answer, indent=2, allow_nan=False))
  except (OSError, ValueError) as exc:
    parser.error(str(exc))


if __name__ == "__main__":
  main()
