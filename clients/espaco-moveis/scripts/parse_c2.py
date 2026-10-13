import fitz, glob, os, json, re, unicodedata
OUT="site_img"; os.makedirs(OUT, exist_ok=True)
CATS={"APARADOR, BUFFET E CRISTALEIRA":"Aparadores e Buffets","CABECEIRA PARA CAMA BOX":"Cabeceiras","CAMA BOX CASAL":"Cama Box Casal","CAMA BOX SOLTEIRO":"Cama Box Solteiro","CAMA MADEIRA CASAL":"Cama de Madeira Casal","CAMA MADEIRA SOLTEIRO":"Cama de Madeira Solteiro","COLCHÃO CASAL":"Colchão Casal","COLCHÃO SOLTEIRO":"Colchão Solteiro","COZINHA":"Cozinhas","CÔMODA":"Cômodas","GUARDA ROUPAS":"Guarda-roupas","HOME OFFICE":"Home Office","HOME, RACK E PAINEL":"Racks, Homes e Painéis","MESA DE CABECEIRA":"Mesa de Cabeceira","MESA DE CENTRO E APOIO":"Mesa de Centro e Apoio","MESA DE JANTAR":"Mesa de Jantar","MOVEIS INFANTIS":"Linha Infantil","MULTIUSOS":"Multiusos","PENTEADEIRAS":"Penteadeiras","SOFÁS":"Sofás"}
def slug(s):
    s=unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+","-",s).strip("-")
def money(s):
    m=re.search(r"R\$\s*([\d\.]+(?:,\d{2})?)",s)
    if not m: return None
    try: return float(m.group(1).replace(".","").replace(",","."))
    except: return None
def parse_page(p):
    W,H=p.rect.width,p.rect.height
    spans=[]; imgs=[]
    for b in p.get_text("dict")["blocks"]:
        if b["type"]==0:
            for l in b["lines"]:
                for s in l["spans"]:
                    t=s["text"].strip()
                    if t: spans.append(dict(size=s["size"],bbox=s["bbox"],text=t,dir=l["dir"]))
        else: imgs.append(b["bbox"])
    full="\n".join(s["text"] for s in spans)
    if "R$" not in full: return None
    # name: big spans at top
    nm=[s for s in spans if s["size"]>=28 and s["bbox"][1]<200 and "R$" not in s["text"]]
    nm.sort(key=lambda s:(round(s["bbox"][1]/10),s["bbox"][0]))
    name=re.sub(r"\s+"," "," ".join(s["text"] for s in nm)).strip()
    h=len(name)//2
    if len(name)>8 and name[:h].strip()==name[h:].strip(): name=name[:h].strip()
    if not name: return None
    # variant: vertical text at right (x>690), size ~26
    var=[s for s in spans if s["bbox"][0]>680 and 20<=s["size"]<=30]
    var.sort(key=lambda s:-s["bbox"][0])
    sub=re.sub(r"\s+"," "," ".join(dict.fromkeys(s["text"].strip() for s in var))).strip(" /").replace("0FF","OFF")
    # prices: left column (x<400) = cartão, right (x>400) = à vista; stickers (size~35) override base (41)
    def pick(side):
        c=[(s["size"],money(s["text"])) for s in spans if "R$" in s["text"] and money(s["text"]) and 700<s["bbox"][1]<900 and ((s["bbox"][0]<400) if side=="L" else (s["bbox"][0]>=400))]
        if not c: return None
        st=[v for sz,v in c if sz<38]
        return st[-1] if st else c[-1][1]
    total=pick("L"); avista=pick("R")
    if avista is None and total is None: return None
    if avista is None: avista=total
    if total is None or total<avista: total=round(avista*1.111)
    n=12 if re.search(r"12\s*X",full) else 15
    parcel=round(total/n,2)
    # info
    info=[]; on=False
    for s in spans:
        t=s["text"]
        if t.upper().startswith("INFORMAÇÕES"): on=True; continue
        if t.upper().startswith("MEDIDAS"): on=False
        if on and s["size"]<20 and "R$" not in t: info.append(t)
    # merge continuation lines (lowercase start)
    merged=[]
    for t in info:
        if merged and (t[:1].islower() or merged[-1].endswith((",","(","de","e"))): merged[-1]=merged[-1]+" "+t
        else: merged.append(t)
    info=[re.sub(r"\s+"," ",i).strip(" ;.:,") for i in merged]
    info=[i for i in info if len(i)>2][:12]
    dims={}
    for key,pat in [("largura",r"LARGURA[:\s]*([\d,\.]+\s*(?:mm|cm|m))"),("altura",r"ALTURA(?!\s*(?:COLCH|BASE|DOS|TOTAL))[:\s]*([\d,\.]+\s*(?:mm|cm|m))"),("altura",r"ALTURA\s*COLCH[AÃ]O[:\s]*([\d,\.]+\s*(?:mm|cm|m))"),("profundidade",r"PROFUNDIDADE[:\s]*([\d,\.]+\s*(?:mm|cm|m)(?:\s*\(Fechado\)\s*/\s*[\d,\.]+\s*(?:mm|cm|m)\s*\(Aberto\))?)"),("comprimento",r"COMPRIMENTO[:\s]*([\d,\.]+\s*(?:mm|cm|m))")]:
        m=re.search(pat,full,re.I)
        if m and key not in dims: dims[key]=m.group(1).strip()
    # main image: between title and prices; cut right if variant tab
    y0=max([s["bbox"][3] for s in nm]+[226])+8
    x1=W
    if var: x1=min(s["bbox"][0] for s in var)-6
    main=(0,y0,x1,756)
    extras=[bb for bb in imgs if bb[1]>900 and bb[0]<320 and (bb[2]-bb[0])>120 and (bb[3]-bb[1])>90]
    return dict(name=name,sub=sub,avista=avista,total=total,parcel=parcel,n=n,dims=dims,info=info,main=main,extras=extras)
products=[]
for folder,cat in CATS.items():
    safe=re.sub(r"[^\w.\- ]","_",folder)
    for pdf in sorted(glob.glob(f"catalogo/{safe}/*.pdf")):
        doc=fitz.open(pdf)
        for i,p in enumerate(doc):
            r=parse_page(p)
            if not r: print("skip",cat,i+1); continue
            pid=f"{slug(cat)}-{slug(r['name'])}-{i+1}"
            path=f"{OUT}/{pid}.jpg"; p.get_pixmap(dpi=85,clip=fitz.Rect(*r["main"])).save(path,jpg_quality=82)
            r.update(cat=cat,section=None,id=pid,image=path,page=i+1,pdf=pdf)
            r["extra_images"]=[]
            for k,bb in enumerate(r["extras"][:3]):
                ep=f"{OUT}/{pid}-x{k+1}.jpg"; p.get_pixmap(dpi=110,clip=fitz.Rect(*bb)).save(ep,jpg_quality=82); r["extra_images"].append(ep)
            del r["main"],r["extras"]
            products.append(r)
json.dump(products,open("products_raw.json","w"),ensure_ascii=False,indent=1)
print(len(products),"páginas-produto")
import collections
for c,v in collections.Counter(x["cat"] for x in products).items(): print(f"{c}: {v}")
