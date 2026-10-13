import re, subprocess, html, json, os, urllib.request
def entries(fid):
    h = urllib.request.urlopen(f"https://drive.google.com/embeddedfolderview?id={fid}#list").read().decode()
    ids = re.findall(r'id="entry-([^"]+)"', h)
    titles = [html.unescape(t) for t in re.findall(r'flip-entry-title">([^<]*)', h)]
    return list(zip(ids, titles))
def dl(fid, out):
    if os.path.exists(out) and os.path.getsize(out) > 1000: return
    subprocess.run(["uvx","gdown","-q",fid,"-O",out], stderr=subprocess.DEVNULL)
tree1 = {}
for fid, title in entries("1Ggd6F6AUzbi4NCVpi7d8L909w1MXmcBt"):
    sub = entries(fid); tree1[title] = sub
    safe = re.sub(r'[^\w.\- ]','_', title); os.makedirs(f"pdfs/{safe}", exist_ok=True)
    for sid, sname in sub:
        out = f"pdfs/{safe}/{sname}"; dl(sid, out)
        print("P1", title, "|", sname, os.path.exists(out) and os.path.getsize(out))
json.dump(tree1, open("pdfs/tree.json","w"), ensure_ascii=False, indent=1)
tree = json.load(open("catalogo/tree.json"))
for cat, d in tree.items():
    for fid, name in d["items"]:
        safe = re.sub(r'[^\w.\- ]','_', cat); os.makedirs(f"catalogo/{safe}", exist_ok=True)
        out = f"catalogo/{safe}/{name}"; dl(fid, out)
        print("P2", cat, "|", name, os.path.exists(out) and os.path.getsize(out))
