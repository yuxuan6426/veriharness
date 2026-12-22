# SPDX-License-Identifier: Apache-2.0
"""Local score checkpoints for yuxuan6426/veriharness."""

import hashlib
import json
import math


def valid_score(value):
  """Benchmark scores are finite numbers in [0, 1]. Missing is distinct from zero."""
  return type(value) in (float, int) and 0 <= value <= 1 and math.isfinite(value)


def checked_grade(value):
  if isinstance(value, dict):
    if valid_score(value.get("score")):
      return value
    if value.get("score") is None and value.get("error"):
      return value
  return {"score": None, "error": "missing or invalid grader score"}


def signature(ws, base, delivery):
  """Identify the exact local grader inputs without copying large deliverables."""
  root = ws / "rollouts" / base
  files = []
  for folder in (root / "deliverables", ws / "out" / "deliverables"):
    if folder.is_dir():
      files.append((folder.relative_to(ws).as_posix(), "directory"))
      for path in sorted(folder.rglob("*")):
        if path.is_file():
          files.append((path.relative_to(ws).as_posix(), _digest(path)))
  trace = root / "trajectory" / "agent.json"
  if trace.is_file():
    files.append((trace.relative_to(ws).as_posix(), _digest(trace)))
  record = [1, ws.parent.name, ws.name, base, bool(delivery.get("valid")), files]
  return hashlib.sha256(json.dumps(record).encode("utf-8")).hexdigest()


def _digest(path):
  digest = hashlib.sha256()
  with path.open("rb") as stream:
    for part in iter(lambda: stream.read(1024 * 1024), b""):
      digest.update(part)
  return digest.hexdigest()


def resume(path, signatures):
  """Read complete rows, tolerating a torn final line and invalid previous records."""
  results = {}
  with path.open("rb") as stream:
    for line in stream:
      try:
        item = json.loads(line.decode("utf-8"))
      except (ValueError, RecursionError):
        continue
      if not isinstance(item, dict):
        continue
      key, row = item.get("key"), item.get("row")
      if not isinstance(key, str) or key not in signatures or not isinstance(row, dict):
        continue
      if item.get("inputs") != signatures[key]:
        continue
      grades = ("base_regraded", "out_graded")
      if any(g not in row or (row[g] is not None and not valid_score(row[g])) for g in grades):
        continue
      results[key] = row
  return results


def append(path, key, row, inputs):
  """Preserve an interrupted line. Never concatenate it with the next valid record."""
  data = json.dumps({"key": key, "row": row, "inputs": inputs}, default=str, allow_nan=False)
  with path.open("a+b") as stream:
    stream.seek(0, 2)
    if stream.tell():
      stream.seek(-1, 2)
      if stream.read(1) != b"\n":
        stream.write(b"\n")
    stream.write(data.encode("utf-8") + b"\n")
