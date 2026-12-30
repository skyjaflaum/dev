"""Project only the exact P02 aggregate verdict, with no arbitrary output."""
import json
from pathlib import Path
import sys

before = {"experiments": 0, "runs": 0, "parameters": 0, "blueParameters": 0, "metrics": 0}
after = {key: 1 for key in before}
expected = {"before": before, "after": after, "sdk": "passed"}
matches = []
for line in Path(sys.argv[1]).read_text(errors="replace").splitlines():
    try:
        value = json.loads(line)
    except json.JSONDecodeError:
        continue
    if value == expected:
        matches.append(value)
if len(matches) != 1:
    raise SystemExit(1)
print("TENJIN_P02 " + json.dumps(expected, sort_keys=True, separators=(",", ":")))
