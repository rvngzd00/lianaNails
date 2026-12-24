"""Embed the current Vite output for private file:// viewing without a server."""
from pathlib import Path
import base64
import json
import re

root = Path(__file__).resolve().parent.parent
dist = root / 'dist'
html = (dist / 'index.html').read_text()
css_path, = (dist / 'assets').glob('index-*.css')
js_path, = (dist / 'assets').glob('index-*.js')
css = css_path.read_text()


def data(path, mime):
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode()


for icon in ('favicon.png', 'favicon.svg', 'apple-touch-icon.png'):
    mime = 'image/svg+xml' if icon.endswith('.svg') else 'image/png'
    html = html.replace('/' + icon, data(dist / icon, mime))
for font in (dist / 'fonts').glob('*.woff2'):
    css = css.replace('/fonts/' + font.name, data(font, 'font/woff2'))
assets = {p.stem: data(p, 'image/webp') for p in (dist / 'assets').glob('*.webp')}
script = 'globalThis.lianaEmbedded=' + json.dumps(assets) + ';\n' + js_path.read_text()
html = re.sub(r'<link rel="preload"[^>]+>', '', html)
html = re.sub(r'<link rel="stylesheet"[^>]+>', lambda _: '<style>' + css + '</style>', html)
html = re.sub(r'<script type="module"[^>]*></script>', '', html)
html = html.replace('</body>', '<script>' + script.replace('</script', r'<\/script') + '</script></body>')
(root / 'preview' / 'standalone.html').write_text(html)
