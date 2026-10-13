import json, fitz, re
P=json.load(open("src/data/products.json"))
d=fitz.open("/Users/ivesgabriel/Saleslandcorebusiness/clients/espaco-moveis/catalogos/Mesa de jantar/MESA DE JANTAR.pdf")
FIX={"cozinhas-balcao-para-68":"Balcão para Cooktop 1 Porta 1 Gaveta","cozinhas-balcao-para-69":"Balcão para Cooktop 1 Gaveta","cozinhas-kit-cozinha-16":"Kit Cozinha Sicília Largo","cozinhas-armario-multiuso-67":"Armário Multiuso Sollys","cozinhas-aereo-reflecta-70":"Aéreo Reflecta Valência","cozinhas-cantinho-do-cafe-66":"Cantinho do Café Mantiqueira","mesa-de-jantar-mesa-21":"Mesa Berlim com Tampo Redondo"}
for p in P:
    if p["id"] in FIX: p["name"]=FIX[p["id"]]; p["variants"]=[v for v in p["variants"] if v.upper() not in FIX[p["id"]].upper()]
    if p["cat"]=="Mesa de Jantar" and p["id"]!="mesa-de-jantar-mesa-21":
        pg=int(p["id"].rsplit("-",1)[1]); page=d[pg-1]
        spans=[s for b in page.get_text("dict")["blocks"] if b["type"]==0 for l in b["lines"] for s in l["spans"] if s["text"].strip()]
        nm=[s for s in spans if abs(s["size"]-17.3)<1]
        if nm:
            y=nm[0]["bbox"][1]
            subs=[s["text"].strip() for s in spans if 9.5<=s["size"]<=11 and abs(s["bbox"][1]-y)<12 and s["text"].strip() not in p["name"]]
            if subs: p["name"]=re.sub(r"\s+"," ",p["name"]+" "+" ".join(subs)).strip()
            cols=[s["text"].strip() for s in spans if 9<=s["size"]<=12 and y+14<s["bbox"][1]<y+40 and not re.search(r"R\$|\d", s["text"])]
            if cols and not p["variants"]: p["variants"]=[" ".join(cols)[:60]]
    if p["cat"]=="Cozinhas":
        p["info"]=[re.sub(r"Produzidoem|Produtoem","Produzido em",i).replace("10096","100%").replace("IOO%","100%").replace("10046","100%").replace("100gb","100%").replace("IOOOh","100%").replace("l(M)96","100%").replace("MDPeMDF","MDP e MDF").replace("MDPe MDF","MDP e MDF").replace("pollmero","polímero").replace("polimero","polímero").strip(" .,;") for i in p["info"]]
        p["info"]=[i for i in p["info"] if len(i)>4 and not re.search(r"[^\w\sÀ-ÿ%,./()\-:;+\"']", i)]
json.dump(P, open("src/data/products.json","w"), ensure_ascii=False, indent=1)
for p in P:
    if p["cat"]=="Mesa de Jantar" or p["id"] in FIX: print(p["id"],"|",p["name"],"|",p["variants"])
