import fitz, glob, os, json, re, unicodedata
OUT_IMG = "site_img"; os.makedirs(OUT_IMG, exist_ok=True)
LABELS = {"ESPAÇO","MÓVEIS","ESPAÇO MÓVEIS","INFORMAÇÕES","INFORMAÇÕES:","DETALHES","OUTRO ÂNGULO","VISTA DO PRODUTO","DIMENSÕES","MEDIDAS","MEDIDAS:","LARGURA","ALTURA","PROFUNDIDADE","COMPRIMENTO","À VISTA / PIX","ÀVISTA / PIX","EM ATÉ 15X NO CARTÃO","EM ATÉ 12X NO CARTÃO","15X","12X","MOBILIÁRIO PARA TODA CASA","CATÁLOGO DE OFERTAS","TAMPO ABERTO","USO COMO ESCRIVANINHA","ALTURA DO COLCHÃO","OPÇÕES DE COR DO DETALHE (MÓVEL FLEX)","CADEIRA LONDRES","À VISTA EM DINHEIRO,","DÉBITO OU PIX .","EM ATÉ 12X NO","CARTÃO DE CRÉDITO.","DE CRÉDITO.","EM ATÉ 12X NO CARTÃO"}
def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii","ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+","-",s).strip("-")
def money(s):
    m = re.search(r"R\$\s*([\d\.]+(?:,\d{2})?)", s)
    if not m: return None
    v = m.group(1).replace(".","").replace(",",".")
    try: return float(v)
    except: return None
def parse_page(p, pdf, idx):
    spans=[]
    imgs=[]
    for b in p.get_text("dict")["blocks"]:
        if b["type"]==0:
            for l in b["lines"]:
                for s in l["spans"]:
                    t=s["text"].strip()
                    if t: spans.append(dict(size=s["size"],bold=bool(s["flags"]&16) or s["flags"]==20 or s["flags"]==4,bbox=s["bbox"],text=t))
        else:
            x0,y0,x1,y1=b["bbox"]; imgs.append(((x1-x0)*(y1-y0), b["bbox"]))
    full = p.get_text()
    has_price = "R$" in full
    if not has_price:
        if 1 <= len(spans) <= 5:
            return {"section": spans[0]["text"]}
        return None
    W,H = p.rect.width, p.rect.height
    # name: largest bold-ish span not label/price, not in header strip (y<115 unless big page)
    cands=[s for s in spans if s["text"].upper() not in LABELS and "R$" not in s["text"] and not re.match(r"^[\d,\.]+\s*(m|cm)$", s["text"]) and not s["text"].startswith("@") and "Total" not in s["text"] and s["size"]>=11.3 and s["bbox"][1] < H-150 and re.search(r"[A-Za-zÀ-ú]{3}", s["text"]) and not re.search(r"[\u0250-\u02ff]", s["text"]) and not re.match(r"^(Box|Para cama)", s["text"]) and not (s["bbox"][1]<115 and H<900 and s["text"].upper().startswith(("ESPAÇO"," MÓVEIS","MÓVEIS")))]
    name=""; sub=""
    if cands:
        mx = max(s["size"] for s in cands)
        nm = [s for s in cands if abs(s["size"]-mx)<0.6]
        nm.sort(key=lambda s:(round(s["bbox"][1]/8), s["bbox"][0]))
        name=" ".join(s["text"] for s in nm)
        name=re.sub(r"\s+"," ",name).strip()
    subs=[s for s in spans if s["bold"] and 11<=s["size"]<=16.5 and s["text"].upper() not in LABELS and "R$" not in s["text"] and not re.search(r"\d\s*(mm|m|cm)\b", s["text"]) and s["text"]!=name and s["text"].upper()!=name.upper() and not s["text"].startswith("@") and "Total" not in s["text"] and not s["text"].endswith(";") and "Fabricante" not in s["text"] and s["size"]< (max(x["size"] for x in cands) if cands else 99)]
    if subs:
        subs.sort(key=lambda s:(round(s["bbox"][1]/8), s["bbox"][0]))
        y0=subs[0]["bbox"][1]
        sub=" ".join(s["text"] for s in subs if abs(s["bbox"][1]-y0)<10)[:70]
    # prices
    totals=[]; parcels=[]; plain=[]
    for s in spans:
        t=s["text"]
        for m in re.finditer(r"R\$\s*[\d\.]+(?:,\d{2})?", t):
            v=money(m.group(0))
            if v is None: continue
            pre=t[:m.start()].upper()
            if "TOTAL" in pre: totals.append(v)
            elif re.search(r"1[25]\s*X", pre): parcels.append((v, s["size"]))
            else: plain.append((v,s["size"],s["bbox"][1]))
    total = totals[-1] if totals else None
    n_parc = 15 if re.search(r"15\s*X", full, re.I) else 12
    avista=None; parcel=None
    vals=[v for v,_,_ in plain]
    if total:
        big=[v for v in vals if 0.75*total<=v<=total]
        avista = big[-1] if big else None
        small=[v for v in vals+[pv for pv,_ in parcels] if v< total/5]
        parcel = parcels[-1][0] if parcels else (small[-1] if small else None)
    else:
        if parcels:
            parcel=parcels[-1][0]; avista=max(vals) if vals else None; total=round(parcel*n_parc,2)
        elif len(vals)>=2 and max(vals)/min(vals)>5:
            parcel=min(vals); avista=max(vals); total=round(parcel*n_parc,2)
        elif len(vals)>=2:
            avista=min(vals); total=max(vals); n_parc=12
        elif vals: avista=vals[0]
    if avista and (not total or total<avista or (parcel and parcel>avista/5)):
        total=round(avista*1.111); parcel=None
    if parcel is None and total: parcel=round(total/n_parc,2)
    # dims
    dims={}
    for key,pat in [("largura",r"LARGURA[:\s]*\n?\s*([\d,\.]+\s*(?:mm|m|cm))"),("altura",r"ALTURA(?: DO COLCHÃO)?[:\s]*\n?\s*([\d,\.]+\s*(?:mm|m|cm))"),("profundidade",r"PROFUNDIDADE[:\s]*\n?\s*([\d,\.]+\s*(?:mm|m|cm)(?:\s*\(Fechado\)\s*/\s*[\d,\.]+\s*(?:mm|m|cm)\s*\(Aberto\))?)"),("comprimento",r"COMPRIMENTO[:\s]*\n?\s*([\d,\.]+\s*(?:mm|m|cm))")]:
        m=re.search(pat, full, re.I)
        if m: dims[key]=m.group(1).strip()
    # info bullets
    info=[]
    lines=full.split("\n"); on=False
    for ln in lines:
        u=ln.strip()
        if not u or u=="●": continue
        if u.upper().startswith("INFORMAÇÕES"): on=True; continue
        if on:
            if re.match(r"^(LARGURA|ALTURA|PROFUNDIDADE|MEDIDAS|DIMENSÕES|DETALHES|@|OUTRO|VISTA|COMPRIMENTO|EM ATÉ|À VISTA|ÀVISTA|R\$|Total|15X|12X|Dinheiro|TAMPO|USO COMO|CADEIRA)", u, re.I): 
                if u.upper().startswith(("MEDIDAS","DIMENSÕES","LARGURA","DETALHES","@","OUTRO","VISTA")): on=False
                continue
            if "R$" in u or u.upper() in LABELS or u.upper()==name.upper(): continue
            info.append(u.strip("●•; ").strip())
    info=[i for i in info if len(i)>2][:10]
    if not info:
        ys=[x["bbox"][1] for x in spans if x["text"].upper().startswith(("LARGURA","MEDIDAS","DIMENSÕES"))]
        ylim=min(ys) if ys else H-120
        info=[x["text"].strip("●•; ") for x in spans if not x["bold"] and 7.5<=x["size"]<=14 and 120<x["bbox"][1]<ylim and "R$" not in x["text"] and not x["text"].startswith("@") and "Dinheiro" not in x["text"] and x["text"].upper() not in LABELS][:10]
    # image: largest image block not in header
    img=None
    page_area=W*H
    allimgs=imgs[:]
    try:
        for xo in p.get_xobjects():
            bb=xo[3]
            if bb and (bb[2]-bb[0])>10 and (bb[3]-bb[1])>10:
                allimgs.append((( bb[2]-bb[0])*(bb[3]-bb[1]), tuple(bb)))
    except Exception: pass
    imgs=[(a,bb) for a,bb in imgs if not (bb[3]<120 and (bb[2]-bb[0])<200) and a<0.6*page_area]
    if not imgs and allimgs: imgs=[max(allimgs)]
    if imgs:
        a,bb=max(imgs); x0,y0,x1,y1=bb
        # clip below header and above product name
        y0=max(y0, 0.11*H)
        nm_y=[s["bbox"][1] for s in spans if s["text"]==name or (name and s["text"] in name and s["size"]>=11.3)]
        below=[y for y in nm_y if y>y0+40]
        if below: y1=min(y1, min(below)-4)
        # remove overlapping small blocks (badges, color tabs)
        for a2,b2 in allimgs:
            if a2>=0.35*a: continue
            ox0,oy0,ox1,oy1=max(x0,b2[0]),max(y0,b2[1]),min(x1,b2[2]),min(y1,b2[3])
            if ox1-ox0<5 or oy1-oy0<5: continue
            opts=[]
            if oy1-y0 < (y1-y0)*0.3: opts.append(("top",(x1-x0)*(y1-oy1)))
            if y1-oy0 < (y1-y0)*0.3: opts.append(("bot",(x1-x0)*(oy0-y0)))
            if ox1-x0 < (x1-x0)*0.3: opts.append(("left",(x1-ox1)*(y1-y0)))
            if x1-ox0 < (x1-x0)*0.3: opts.append(("right",(ox0-x0)*(y1-y0)))
            if not opts: continue
            side=max(opts,key=lambda o:o[1])[0]
            if side=="top": y0=oy1
            elif side=="bot": y1=oy0
            elif side=="left": x0=ox1
            else: x1=ox0
        # selo "Black Friday" desenhado como form xobject no template de guarda-roupas: fica entre y=5 e y=140
        try: tem_xobj = len(p.get_xobjects())>0
        except Exception: tem_xobj = False
        if tem_xobj and H<900 and y0<145 and x1>400: y0=max(y0,152)
        if x1-x0>60 and y1-y0>60: img=(x0,y0,x1,y1)
    return dict(name=name, sub=sub, avista=avista, total=total, parcel=parcel, n=n_parc, dims=dims, info=info, img=img, page=idx+1, pdf=pdf)
CATS = {"Aparador Buffet":"Aparadores e Buffets","Armário cozinha":"Cozinhas","Box casal":"Cama Box Casal","Box solteiro":"Cama Box Solteiro","Cabeceira cama":"Cabeceiras","Cama madeira casal":"Cama de Madeira Casal","Cama madeira solteiro":"Cama de Madeira Solteiro","Colchão casal":"Colchão Casal","Colchão Solteiro":"Colchão Solteiro","Cômoda":"Cômodas","Guarda roupas":"Guarda-roupas","Home office":"Home Office","Linha infantil":"Linha Infantil","Mesa de cabeceira":"Mesa de Cabeceira","Mesa de centro":"Mesa de Centro e Apoio","Mesa de jantar":"Mesa de Jantar","Multiusos":"Multiusos","Penteadeiras":"Penteadeiras","Rack":"Racks, Homes e Painéis","Sofás":"Sofás"}
products=[]; sections_log=[]
OCR={x["page"]:x for x in json.load(open("products_ocr.json")) if x["cat"]=="Mesa de Jantar"}
for folder,cat in CATS.items():
    section=None
    for pdf in sorted(glob.glob(f"pdfs/{folder}/*.pdf")):
        doc=fitz.open(pdf)
        for i,p in enumerate(doc):
            r=parse_page(p,pdf,i)
            if r is None: continue
            if "section" in r:
                section=r["section"]; sections_log.append((cat,section)); continue
            if cat=="Mesa de Jantar":
                o=OCR.get(i+1)
                if o: r.update(avista=o["avista"], parcel=o["parcel"], total=o["total"], n=15)
            if not r["name"] or r["avista"] is None:
                sections_log.append((cat,f"SKIP p{i+1} name={r['name']!r} avista={r['avista']}")); continue
            r["cat"]=cat; r["section"]=section
            pid=f"{slug(cat)}-{slug(r['name'])}-{i+1}"
            r["id"]=pid
            if r["img"]:
                clip=fitz.Rect(*r["img"])
                pix=p.get_pixmap(dpi=110, clip=clip)
                path=f"{OUT_IMG}/{pid}.jpg"; pix.save(path, jpg_quality=82); r["image"]=path
            products.append(r)
json.dump(products, open("products_raw.json","w"), ensure_ascii=False, indent=1)
json.dump(sections_log, open("sections_log.json","w"), ensure_ascii=False, indent=1)
print(len(products), "produtos")
for cat in CATS.values():
    ps=[p for p in products if p["cat"]==cat]; print(f"{cat}: {len(ps)}")
