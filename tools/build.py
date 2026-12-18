"""Reconstruction du jeu autonome avec la bibliothèque standard de Python."""
from pathlib import Path
import base64,re
root=Path(__file__).resolve().parents[1]
src=root/'src'
out=root/'dist'
out.mkdir(exist_ok=True)
def insert(m):
    name=m[1]
    if name.endswith(('.webp','.ttf')):
        mime='image/webp' if name.endswith('webp') else 'font/ttf'
        return 'data:'+mime+';base64,'+base64.b64encode((root/'assets'/name).read_bytes()).decode('ascii')
    return (src/name).read_text('utf-8')
page=re.sub(r'@@([.\w-]+)@@',insert,(src/'index.html').read_text('utf-8'))
page+="\n<!-- "+(root/"assets"/"Nunito-OFL.txt").read_text("utf-8").replace("--","—")+" -->\n"
assert '@@' not in page
(out/'index.html').write_text(page,'utf-8')
print('Yunz 0.16.0 ·',len(page.encode('utf8')),'octets')
