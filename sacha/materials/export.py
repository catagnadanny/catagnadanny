"""Manual, deterministic export of approved public teaching documents. Not run by server."""
from pathlib import Path
from html.parser import HTMLParser
import hashlib, json, re
ROOT = Path(__file__).resolve().parents[2]
SOURCES = [
    ('2a', 'Guía 2A · Territorio y fauna', 'map/guias/guia-2A.html', 'map/guias/guia-2A.html'),
    ('2b', 'Guía 2B · Flora y agua', 'map/guias/guia-2B.html', 'map/guias/guia-2B.html'),
    ('3a', 'Guía 3A · Conservación', 'map/guias/guia-3A.html', 'map/guias/guia-3A.html'),
    ('3b', 'Guía 3B · Conservación', 'map/guias/guia-3B.html', 'map/guias/guia-3B.html'),
    ('ecuador', 'Ecuador, país megadiverso · Ficha de trabajo', 'recursos/ecuador-megadiverso/ficha-de-trabajo.md', 'recursos/ecuador-megadiverso/ficha-de-trabajo.html'),
    ('conservacion', 'Conservación de la biodiversidad · Ficha de trabajo', 'recursos/conservacion-biodiversidad/ficha-de-trabajo.md', 'recursos/conservacion-biodiversidad/ficha-de-trabajo.html'),
    ('mapbiomas', 'MapBiomas · Cobertura y uso del suelo', 'map/assets/mapbiomas/README.md', 'map/mapbiomas.html'),
]
class Text(HTMLParser):
    def __init__(self):
        super().__init__(); self.parts=[]; self.skip=0
    def handle_starttag(self, tag, attrs):
        if tag in ('script','style'): self.skip+=1
        if tag in ('h1','h2','h3','p','li','tr'): self.parts.append('\n')
    def handle_endtag(self, tag):
        if tag in ('script','style'): self.skip-=1
        if tag in ('h1','h2','h3','p','li','tr'): self.parts.append('\n')
    def handle_data(self, data):
        if not self.skip: self.parts.append(data+' ')
result=[]
for ident,title,path,url in SOURCES:
    raw=(ROOT/path).read_text()
    if path.endswith('.html'):
        raw_section=raw.split('<div id="guide-content">',1)[1].split('</article>',1)[0]
        parser=Text(); parser.feed(raw_section); text=''.join(parser.parts)
    else: text=raw
    text=re.sub(r'\[([^]]+)\]\([^)]+\)',r'\1',text)
    text='\n'.join(re.sub(r'\s+',' ',line).strip() for line in text.splitlines() if line.strip())
    result.append(dict(id=ident,title=title,path=path,url='https://catagnadanny.vercel.app/'+url,sha256=hashlib.sha256(raw.encode()).hexdigest(),text=text))
(ROOT/'sacha/materials/corpus.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(f'Exported {len(result)} approved documents')
