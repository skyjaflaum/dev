"""Emit only a recognized aggregate from the private verifier output."""
import json
from pathlib import Path
import sys

scenario, path = sys.argv[1:]
fields = {'spans', 'paired', 'gatewayOnly', 'changed', 'unchanged', 'denied'}
matches = []
for line in Path(path).read_text(errors='replace').splitlines():
    try:
        value = json.loads(line)
    except json.JSONDecodeError:
        continue
    if (isinstance(value, dict) and set(value) == fields | {'scenario', 'redaction'} and
            value['scenario'] == scenario and value['redaction'] == 'passed' and
            all(type(value[key]) is int and 0 <= value[key] <= 500 for key in fields) and
            value['spans'] >= value['paired'] + value['gatewayOnly'] > 0):
        matches.append(value)
if len(matches) != 1:
    raise SystemExit(1)
print('TENJIN_OBSERVATION ' + json.dumps(matches[0], sort_keys=True, separators=(',', ':')))
