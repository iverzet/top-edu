import importlib.util
import json
import sys
import tempfile
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('photos', Path(__file__).with_name('import-school-images.py'))
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
with tempfile.TemporaryDirectory() as t:
    m.ROOT = Path(t)
    for k in ['SCHOOLS_PATH','ENRICHMENT_PATH','OUTPUT_PATH','ATTEMPTS_PATH']:
        setattr(m,k,m.ROOT / k)
    m.SCHOOLS_PATH.write_text('[{"name":"Test","siiirCode":"123"}]')
    m.ENRICHMENT_PATH.write_text('[{"siiirCode":"123","coordinates":{"latitude":45,"longitude":25}}]')
    m.commons_name_candidates = lambda *a: [dict(imageUrl="https://example.test/a?token=hidden",sourceUrl="https://example.test/entry",source="wikimedia",distanceMeters=10)]
    m.commons_candidates = lambda *a: []
    with patch.object(m,'deepseek_balance',side_effect=AssertionError), patch.object(m,'verify_candidates',side_effect=AssertionError), patch.object(sys,'argv',['test','--source','wikimedia']), patch.dict(m.os.environ,{'DEEPSEEK_API_KEY':'old-key'}):
        for _ in range(2): assert m.main()==0
        data = (m.ROOT / '.local-review/images.json').read_text()
        assert 'hidden' not in data and len(json.loads(data)) == 1
        assert not m.OUTPUT_PATH.exists() and not m.ATTEMPTS_PATH.exists()
        assert json.loads(data)['123']['status']=='needs-review'
print('OK: no model, no publication, repeated import, no temporary tokens')
