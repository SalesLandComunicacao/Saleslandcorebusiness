import fitz, json, os, re, sys, unicodedata
import Vision, Quartz
from Foundation import NSURL
def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii","ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+","-",s).strip("-")
def ocr_pdf(pdf, tag):
    doc=fitz.open(pdf); os.makedirs(f"ocr_{tag}", exist_ok=True); res={}
    for i,p in enumerate(doc):
        path=f"ocr_{tag}/p{i+1}.png"
        if not os.path.exists(path): p.get_pixmap(dpi=110).save(path)
        url=NSURL.fileURLWithPath_(path); src=Quartz.CGImageSourceCreateWithURL(url,None); img=Quartz.CGImageSourceCreateImageAtIndex(src,0,None)
        req=Vision.VNRecognizeTextRequest.alloc().init(); req.setRecognitionLevel_(1); req.setRecognitionLanguages_(["pt-BR"]); req.setUsesLanguageCorrection_(True)
        h=Vision.VNImageRequestHandler.alloc().initWithCGImage_options_(img,None); h.performRequests_error_([req],None)
        lines=[]
        for o in req.results() or []:
            bb=o.boundingBox(); lines.append(dict(text=o.topCandidates_(1)[0].string().strip(), x=bb.origin.x, y=1-bb.origin.y-bb.size.height, w=bb.size.width, h=bb.size.height))
        lines.sort(key=lambda l:(round(l["y"],2), l["x"])); res[i+1]=lines
    return doc,res
def money(t):
    m=re.search(r"R\$\s*([\d\.]+(?:,\d{2})?)", t)
    if not m: return None
    try: return float(m.group(1).replace(".","").replace(",","."))
    except: return None
JUNK=re.compile(r"^(E3|ESPA[CÇ]O|M[OÓ]VEIS|.?OVEIS|OIACK.*|6LACK.*|f?[BR]IDAY|FRIDAY|.*TECIPADA|M0?8?1?L?I?[AÁ]RIO PARA TODA CASA|MOBILI[AÁ]RIO PARA TODA CASA|ESPA[CÇ]O M[OÓ]VEIS|CONDI.*|@.*|Dinheiro.*)$", re.I)
LABEL=re.compile(r"^(EM AT[EÉ]|[AÀ]\s?VISTA|AVISTA|IIICT|15\s*X|1[25]x|R\$|RS |Total|Tolal|Tgtal|INFORMA|LARGURA|ALTURA|PROFUNDIDADE|COMPRIMENTO|MEDIDAS|DETALHES|OUTRO|VISTA|DIMENS)", re.I)
def parse(lines, name_band=(0.40,0.64)):
    full="\n".join(l["text"] for l in lines)
    if re.search(r"M[OÓ]DULOS?\b", full) and "15X R$" not in full.replace(" ","")[:0]+full and full.count("R$")>3: return None
    if "R$" not in full: return None
    names=[l for l in lines if name_band[0]<=l["y"]<=name_band[1] and not JUNK.match(l["text"]) and not LABEL.match(l["text"]) and re.search(r"[A-Za-zÀ-ú]{3}", l["text"]) and len(l["text"])>3 and l["h"]>0.012]
    if not names: return None
    name=names[0]["text"]; sub=" ".join(n["text"] for n in names[1:3])
    name_y=names[0]["y"]
    parcel=None; avista=None
    for l in lines:
        t=l["text"]; v=money(t)
        if v is None: continue
        pre=t[:t.find("R$")].upper()
        if re.search(r"1[25]\s*X", pre) or re.search(r"^\d{2}X", pre): parcel=v
        elif re.search(r"TOTAL|TOLAL|TGTAL", pre): pass
        else: avista=v if (avista is None or v>avista) else avista
    if avista is None: return None
    total=round(avista*1.111)
    if not parcel or abs(parcel*15-total)>total*0.03: parcel=round(total/15,2)
    info=[]; on=False
    for l in lines:
        t=l["text"]
        if re.match(r"INFORMA", t, re.I): on=True; continue
        if on:
            if LABEL.match(t) or JUNK.match(t) or l["y"]>0.9: 
                if re.match(r"(LARGURA|ALTURA|PROFUNDIDADE|MEDIDAS|DETALHES|@)", t, re.I): break
                continue
            t=re.sub(r"^[•\-\.\s]+","",t).strip(" .,;")
            if len(t)>3: info.append(t)
    dims={}
    labels=[l for l in lines if re.match(r"^(LARGURA|ALTURA|PROFUNDIDADE|COMPRIMENTO)", l["text"], re.I) and l["y"]>0.8]
    for lb in labels:
        cands=[l for l in lines if l["y"]>lb["y"] and l["y"]-lb["y"]<0.06 and abs(l["x"]-lb["x"])<0.12 and re.match(r"^[\d,\.]+\s*(mm|m|cm)", l["text"])]
        if cands: dims[lb["text"].split()[0].lower()]=cands[0]["text"]
    return dict(name=name, sub=sub, avista=avista, total=total, parcel=parcel, n=15, info=info[:10], dims=dims, name_y=name_y)
jobs=[("pdfs/Armário cozinha/COZINHAS_compressed.pdf","coz","Cozinhas",(0.44,0.64),0.865),("pdfs/Mesa de jantar/MESA DE JANTAR.pdf","mesa","Mesa de Jantar",(0.44,0.62),0.95)]
out=[]
os.makedirs("site_img",exist_ok=True)
for pdf,tag,cat,band,xr in jobs:
    doc,res=ocr_pdf(pdf,tag)
    for pg,lines in res.items():
        r=parse(lines,band)
        if not r: print("skip",tag,pg); continue
        p=doc[pg-1]; W,H=p.rect.width,p.rect.height
        clip=fitz.Rect(0.06*W, 0.12*H, xr*W, r["name_y"]*H-6)
        pid=f"{slug(cat)}-{slug(r['name'])}-{pg}"
        path=f"site_img/{pid}.jpg"; p.get_pixmap(dpi=110, clip=clip).save(path, jpg_quality=82)
        r.update(cat=cat, id=pid, image=path, page=pg, pdf=pdf, section=None); out.append(r)
        print(tag,pg,"|",r["name"],"|",r["sub"],"|",r["avista"],r["parcel"],r["total"],"|",r["dims"],"|",len(r["info"]))
json.dump(out, open("products_ocr.json","w"), ensure_ascii=False, indent=1)
