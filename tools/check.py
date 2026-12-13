"""Validate the extracted static site without starting a web server. Python 3."""
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import unquote,urlsplit
root=Path(__file__).resolve().parent.parent
pages=sorted(root.rglob('*.html'))
ids={p:set() for p in pages}
todo=[]
class Scanner(HTMLParser):
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:ids[p].add(a['id'])
        for attr in ['src','href','poster']:
            if a.get(attr):todo.append((p,a[attr]))
for p in pages:
    parser=Scanner()
    parser.feed(p.read_text(encoding='utf8'))
for p in root.rglob('*.css'):
    todo.extend((p,link) for link in re.findall(r'url\([\'"]?([^\'")]+)',p.read_text(encoding='utf8')))
js=root/'assets/js'
for path,anchor in re.findall(r"\['(career|projects|publications)','([^']+)'",(js/'skills.js').read_text(encoding='utf8')):
    todo.append((root/'skills.html',path+'.html#'+anchor))
for link in re.findall(r"\[.*?,\s*'([^']+)',\s*'(?:page|project|link|pdf|contact)'\]",(js/'portfolio.js').read_text(encoding='utf8')):
    todo.append((root/'index.html',link))
for link in ['story.mp4','ambient.mp4']:todo.append((root/'grid/index.html',link))
for link in ['../assets/video/grid-loop.mp4','../assets/images/grid-poster.webp']:
    todo.append((next((root/'TransmissionPlanning').glob('*.html')),link))
count=0
external=set()
errors=[]
for src,link in todo:
    u=urlsplit(link)
    if u.netloc or u.scheme:
        if u.scheme in ['http','https','mailto']:external.add(link)
        continue
    path=(src.parent/unquote(u.path)).resolve() if u.path else src
    if not path.is_file() or not path.stat().st_size:
        errors.append((src.name,link))
    elif u.fragment and path in ids and unquote(u.fragment) not in ids[path]:
        errors.append((src.name,link))
    count+=1
print(len(pages),'pages,',count,'local references,',len(external),'distinct external links (excluded from offline test)')
if errors:raise SystemExit(str(errors))
print('All local files and fragment targets passed.')
