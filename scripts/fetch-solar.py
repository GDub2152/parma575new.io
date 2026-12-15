import json, urllib.request, datetime, pathlib
base='https://services.swpc.noaa.gov/products/'
def get(path):
    with urllib.request.urlopen(base+path, timeout=15) as r: return json.load(r)
def norm(s): return ''.join(c for c in str(s).lower() if c.isalnum())
def value(data, keys, low, high):
    if isinstance(data,dict): rows=[data]
    elif data and isinstance(data[0],list): rows=[dict(zip(data[0],r)) for r in data[1:]]
    else: rows=data
    for row in reversed(rows):
        if not isinstance(row,dict): continue
        for k,v in row.items():
            if norm(k) in keys:
                try:
                    n=float(v)
                    if low<=n<=high: return n
                except (ValueError,TypeError): pass
    raise ValueError('No valid reading')
out={}
for name,paths,keys,lo,hi in [('flux',['summary/10cm-flux.json'],['observedflux','flux','f107'],1,1000),('kp',['noaa-planetary-k-index.json','noaa-estimated-planetary-k-index-1-minute.json'],['kp','kpindex','estimatedkp','kindex','planetarykindex'],0,9)]:
    for path in paths:
        try:
            out[name]={'value':value(get(path),keys,lo,hi),'retrieved':datetime.datetime.now(datetime.timezone.utc).isoformat()}; break
        except Exception as e: print(name,path,e)
path=pathlib.Path('assets/data/solar575.json'); path.parent.mkdir(parents=True,exist_ok=True); path.write_text(json.dumps(out))
