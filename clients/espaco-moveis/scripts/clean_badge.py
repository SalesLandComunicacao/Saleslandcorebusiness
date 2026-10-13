from PIL import Image
import numpy as np, glob, sys
def badge(a):
    r,g,b=a[...,0].astype(int),a[...,1].astype(int),a[...,2].astype(int)
    return ((r>200)&(g>100)&(g<185)&(b<100)) | ((r>200)&(g<120)&(b>60)&(b<200))
n=0
for f in sorted(glob.glob(sys.argv[1]+"/*.webp")):
    im=Image.open(f).convert("RGB"); a=np.array(im); H,W,_=a.shape; o=badge(a)
    # faixa laranja residual no topo (header)
    top=o[:int(0.06*H)].mean(axis=1); y_top=0
    hits=np.where(top>0.5)[0]
    if len(hits): y_top=int(hits.max())+2
    reg=o[:int(0.4*H), int(0.6*W):]
    ybad=xbad=None
    if reg.mean()>=0.02:
        rows=np.where(reg.mean(axis=1)>0.04)[0]; cols=np.where(reg.mean(axis=0)>0.04)[0]
        if len(rows) and len(cols): ybad=int(rows.max())+4; xbad=int(0.6*W)+int(cols.min())-4
    x1=W; y0=y_top
    if ybad is not None:
        if ybad*W <= (W-xbad)*H: y0=max(y0,min(ybad,int(0.4*H)))
        else: x1=max(xbad,int(0.6*W))
    if y0>0 or x1<W:
        im.crop((0,y0,x1,H)).save(f,"WEBP",quality=78); n+=1
print("limpos:",n)
