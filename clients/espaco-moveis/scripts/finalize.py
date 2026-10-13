import json, re, unicodedata, os, shutil
from PIL import Image
P=json.load(open("products_raw.json")); O=[x for x in json.load(open("products_ocr.json")) if x["cat"]=="Cozinhas"]
allp=P+O
def clean_name(n):
    n=re.sub(r"\s+"," ",n).strip(" -—")
    n=n.replace("GUARDA ROUPAS","GUARDA-ROUPAS")
    return n
def title(n):
    small={"de","da","do","com","e","para","c/","em","ou","x"}
    w=[]
    for i,t in enumerate(n.split()):
        tl=t.lower()
        if re.search(r"\d", t) or (len(t)<=3 and t.isupper() and i>0 and not tl in small): w.append(t.upper())
        elif tl in small and i>0: w.append(tl)
        else: w.append(t[:1].upper()+t[1:].lower())
    return " ".join(w)
def fixdims(d):
    out={}
    for k,v in d.items():
        k=k.strip(". ").lower()
        if k not in ("largura","altura","profundidade","comprimento"): continue
        v=v.replace("crn","cm").strip()
        if re.search(r"\d{5}", v) or len(v)>14: continue
        v=re.sub(r"(\d)(cm|mm|m)\b", r"\1 \2", v)
        out[k]=v
    return out
groups={}
order=[]
for p in allp:
    name=clean_name(p["name"]); key=(p["cat"], name.upper(), round(p["avista"]))
    if key not in groups:
        groups[key]=dict(id=p["id"], cat=p["cat"], section=p.get("section"), name=title(name), variants=[], images=[], avista=p["avista"], parcel=p["parcel"], total=p["total"], n=p["n"], dims=fixdims(p["dims"]), info=[i.strip(" .;,") for i in p["info"]])
        order.append(key)
    g=groups[key]
    sub=(p.get("sub") or "").strip()
    if sub and sub not in g["variants"] and not re.search(r"\d\s*mm", sub): g["variants"].append(sub)
    if p.get("image") and os.path.exists(p["image"]): g["images"].append(p["image"])
    if not g["info"] and p["info"]: g["info"]=[i.strip(" .;,") for i in p["info"]]
# convert images to webp
os.makedirs("final_img", exist_ok=True)
out=[]
for key in order:
    g=groups[key]; imgs=[]
    for i,src in enumerate(g["images"][:4]):
        im=Image.open(src).convert("RGB"); im.thumbnail((900,900))
        dst=f"final_img/{g['id']}-{i+1}.webp"; im.save(dst, "WEBP", quality=78); imgs.append(os.path.basename(dst))
    g["images"]=imgs
    g["slug"]=g["id"]
    if imgs: out.append(g)
json.dump(out, open("products_final.json","w"), ensure_ascii=False, indent=1)
print(len(out),"produtos únicos")
import collections
c=collections.Counter(x["cat"] for x in out)
for k,v in c.items(): print(f"{k}: {v}")
print("sem dims:", sum(1 for x in out if not x["dims"]), "sem info:", sum(1 for x in out if not x["info"]))
print(round(sum(os.path.getsize('final_img/'+f) for x in out for f in x['images'])/1e6,1),"MB")
