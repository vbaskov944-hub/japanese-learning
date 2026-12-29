"""Generate the public project-site artifact without publishing repository files."""
from build import ROOT, make_html, make_zip
import hashlib
import json
import shutil

site = ROOT / '_site'
site.mkdir(exist_ok=True)
for old in site.glob('speech-*.json'):
    old.unlink()
html = make_html(require_complete=True, audio_folder=site)
packs = sorted(file.name for file in site.glob('speech-*.json'))
(site / 'start.html').write_bytes(html)
(site / 'index.html').write_bytes(html)
manifest = json.loads((ROOT / 'kana.webmanifest').read_text())
manifest['start_url'] = './'
(site / 'kana.webmanifest').write_text(json.dumps(manifest, ensure_ascii=False))
for icon in manifest['icons']:
    shutil.copyfile(ROOT / icon['src'], site / icon['src'])
worker = (ROOT / 'kana-sw.js').read_text().replace("'kana-start.html'", "'index.html'").replace(
    "'kana-icon.png']", "'kana-icon.png', 'kana-icon-192.png']")
worker = worker.replace("url.hash = '';", "url.hash = ''; url.search = '';")
worker = worker.replace("'kana-icon-192.png']", "'kana-icon-192.png','start.html'," + json.dumps(packs)[1:])
digest = hashlib.sha256(worker.encode())
for asset in ('index.html','kana.webmanifest','kana-icon.png','kana-icon-192.png'):
    digest.update((site / asset).read_bytes())
worker = worker.replace('n5-v1.0-13', 'pages-' + digest.hexdigest()[:16])
assert 'pages-' in worker and "'index.html'" in worker and 'kana-icon-192.png' in worker
(site / 'kana-sw.js').write_text(worker)
from compare.render import render
(site/"audio-check.html").write_text(render())
# Serve explicit downloads separately. Neither binary belongs in the PWA cache.
offline = make_html(require_complete=True)
(site / "kana-start.html").write_bytes(offline)
(site / "kana-n5-web.zip").write_bytes(make_zip(offline))
shutil.copyfile(ROOT / "src/n5-download.html", site / "download.html")
assert len(list(site.iterdir())) == 10 + len(packs)
