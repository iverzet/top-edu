"""Validate the approved public batch without changing the catalog or Sheets."""
import json
import re
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

root = Path(__file__).resolve().parents[1]
entries = json.loads((root / 'src/data/drive-verified-20261228.json').read_text())
schools = json.loads((root / 'src/data/schools.json').read_text())
by_code = {s['siiirCode']: s for s in schools}
assert len(by_code) == len(schools) == 18022
seen = set()
for entry in entries:
    assert entry['status'] == 'VERIFICAT'
    assert isinstance(entry['siiirCode'], str) and re.fullmatch(r'\d{10}', entry['siiirCode'])
    assert entry['siiirCode'] in by_code
    assert entry['field'] in {'website', 'dotari', 'proiecte', 'rezultate_institutionale'}
    assert isinstance(entry['isPublished'], bool)
    assert entry['value'].strip() and len(entry['value']) < 1500
    parsed = urlparse(entry['sourceUrl'])
    assert parsed.scheme in {'http', 'https'} and parsed.hostname
    assert not parsed.username and not parsed.password
    assert not any(key in entry for key in ('photoUrl', 'image', 'rating', 'reviews', 'studentName'))
    assert date.fromisoformat(entry['consultedAt']) == date(2026, 12, 28)
    if entry['eventDate']:
        assert date.fromisoformat(entry['eventDate']) <= date(2026, 12, 28)
    key = entry['siiirCode'], entry['field'], entry['sourceUrl']
    assert key not in seen
    seen.add(key)
print(f'Validated {len(entries)} fields on {len({x["siiirCode"] for x in entries})} existing profiles; catalog {len(schools)} unchanged.')
