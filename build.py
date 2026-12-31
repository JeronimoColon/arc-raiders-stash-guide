from pathlib import Path
import base64, hashlib, html, json, re, shutil

root = Path(__file__).resolve().parent
src, out = root / 'src', root / 'docs'
out.mkdir(exist_ok=True)
def read(name):
    return (src / name).read_text(encoding='utf8')
items = json.loads(read('items.json'))
fields = ['name', 'category', 'rarity', 'coins', 'stack', 'recycling', 'reserve', 'surplus', 'note', 'goals', 'furniture']
d = [[r[k] for k in fields] for r in items]
names = [r['name'] for r in items]
sources = json.loads(read('sources.json'))
assert set(names) == set(sources)
loot = json.loads(read('loot.json'))
assert set(loot) <= set(names)
for row in d:
    hint = sources[row[0]]
    targets = loot.get(row[0], {})
    assert set(targets) <= {'arc', 'search', 'loose'}
    assert hint.strip() or targets
    for values in targets.values():
        assert isinstance(values, list) and values and len(values)==len(set(values))
        assert all(isinstance(v,str) and v.strip() for v in values)
    row.append(html.escape(hint, quote=False))
    row.append({k:[html.escape(v, quote=False) for v in values] for k,values in targets.items()})
ids = [r['icon'] for r in items]
hist = json.loads(read('holds.json'))
assert len(set(names)) == len(names) and set(hist) <= set(names)
icons=read('icons.css')
assert all('.ic%d{' % i in icons for i in set(ids))
rows=[];letters=[]
for i,(n,c,r,price,z,y,res,action,note,goals,f,source,targets) in enumerate(d):
 late=max(res,hist.get(n,[0])[0]);early=late+sum(goals.values())
 l=re.sub('[^A-Za-z]','',n)[0].upper();anchor=''
 if l not in letters:letters.append(l);anchor=' id="jump'+l+'"'
 bp=c=='Blueprint';pic=ids[names.index(n[:-10])] if bp else ids[i]
 tag='<span class="art badge ic%d"></span>'%ids[i] if bp else ''
 if bp:action='Learn'
 rows.append(f'<tr{anchor}><td><div class=identity><span class="tile {"bp" if bp else r}"><span class="art ic{pic}"></span>{tag}</span><span>{html.escape(n)}<span class=cat>{c}</span></span></div></td><td>{early}</td><td>{late}</td><td><span class="tag {action}">{action}</span></td></tr>')
basic='<div id=basic><p><b>Quick reference · 600 items</b><br>Keep the quantity in your stage column. The last column applies to extras. Learn each blueprint before selling duplicates. Early includes all goals. Both include optional holds.</p><p>For search, filters and saved progress, <a href="./">open the interactive guide in Safari</a>.</p>'+''.join(f'<a href="#jump{l}">{l}</a>' for l in letters)+'<table><thead><tr><th>Item</th><th>Early</th><th>Late</th><th>Extras</th></tr></thead><tbody>'+''.join(rows)+'</tbody></table></div>'

# Use the same Speranza recycling recipes for both lookup directions.
weapons = json.loads(read('weapon-yields.json'))
assert set(weapons) == {r['name'] for r in items if r['category']=='Weapon'}
reverse = [[] for _ in names]
for i, row in enumerate(d):
    variants = weapons.get(row[0], [row[5]] if row[5] else [])
    if not variants:
        continue
    assert len(variants) in (1,4)
    outputs = {}
    for level, recipe in enumerate(variants):
        for part in re.split(r' (?=\d+× )', recipe):
            quantity, target = part.split('× ')
            assert target in names and int(quantity)>0 and target != row[0], part
            amounts = outputs.setdefault(target, [0]*len(variants))
            assert not amounts[level], (row[0],target)
            amounts[level] = int(quantity)
    for target, amounts in outputs.items():
        reverse[names.index(target)].append([i, amounts])
    row[5] = variants[0] if len(variants)==1 else '<br>'.join(
        tier+' · '+recipe for tier,recipe in zip(('I','II','III','IV'),variants))
release='2.4.0'
s=read('index.html').replace('{{VERSION}}',release)
for f in ['style.css','guide.js','setup.js']:
    s=s.replace('{{'+f+'}}',read(f))
s=s.replace('{{ICONS}}',read('icons.css')).replace('{{BASIC}}',basic)
for tag,value in [('DATA',d),('IDS',ids),('HOLDS',hist),('REVERSE',reverse)]:
    s=s.replace('{{'+tag+'}}',json.dumps(value).replace('<',r'\u003c'))
files={}
for name in ['manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png']:
    shutil.copyfile(src/name,out/name)
    files[name]=['image/png' if name.endswith('png') else 'application/manifest+json',base64.b64encode((src/name).read_bytes()).decode()]
w=read('worker.js')
v=hashlib.sha256((s+w+json.dumps(files)).encode()).hexdigest()[:12]
s=s.replace('BUILD',v)
(out/'version.json').write_text(json.dumps(dict(version=release,build=v))+'\n',encoding='utf8')
(out/'index.html').write_text(s,encoding='utf8')
(out/'sw.js').write_text(w.replace('BUILD',v).replace('STATIC_FILES',json.dumps(files)).replace('GUIDE_HTML',json.dumps(s)),encoding='utf8')
(out/'.nojekyll').touch()
print(len(items),'items, build',v)
