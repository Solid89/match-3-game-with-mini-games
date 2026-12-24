"""Everything Mira can wear, for the game: one picture per look in game/img/looks, and beside it a sheet of accessories already fitted
to that look (<look>-acc.webp). game/js/wear.js says where each accessory sits. Uses the placing and tucking rules in wear.py."""
import json,os,re,sys,numpy as np; from PIL import Image; from scipy.ndimage import label,distance_transform_edt as edt,gaussian_filter as blur
import wear; from wear import LOOKS,SPOT,A_FILES,P,Z
O='../../game/img/looks/'; S='../../samples/lane/img/'; X='../original/expansion/Xhosa/'
def tidy(im,keep=.01,lo=120):                            # drop specks, and repaint the colored fringe a cut-out tool leaves with the color just inside it
    a=np.asarray(im.convert('RGBA')).astype(float).copy(); A=a[...,3]; l,n=label(A>lo); c=np.bincount(l.ravel()); c[0]=0; on=np.isin(l,[i for i in range(1,n+1) if c[i]>keep*c.max()])
    d=edt(on); deep=d>=3; ii=edt(~deep,return_distances=False,return_indices=True); e=(d<3); a[e,:3]=a[ii[0][e],ii[1][e],:3]
    a[...,3]=np.clip(blur((d>1.2).astype(float),.7)*275-15,0,255); return Image.fromarray(a.astype('uint8'))
def cut(im,box,keep=.01): q=tidy(im.crop(box),keep); return q.crop(q.getchannel('A').point(lambda v:255*(v>40)).getbbox())
def pieces():
    a=Image.open(X+'Accessories.png'); w=Image.open(X+'Watch_And_Rings.png'); half=lambda im,t,b:im.crop((0,round(im.height*t),im.width,round(im.height*b)))
    r={'iqhiya':cut(a,(20,40,410,400)),'induku':cut(a,(980,20,1110,430)),'watch-silver':cut(a,(530,455,735,785)),'watch-rose':cut(w,(150,20,500,680)),
       'band':half(cut(a,(85,540,330,705)),.42,1),'ring-v':half(cut(w,(730,190,1240,500)),0,.66),'ring-oval':half(cut(w,(1400,130,1930,510)),0,.74),
       'daisies':cut(a,(485,140,775,290),.3),'beads-l':cut(a,(430,905,620,1165),.002),'beads-r':cut(a,(640,905,820,1165),.002),'cuff-l':cut(a,(890,930,1040,1115),.05),'cuff-r':cut(a,(1060,930,1205,1115),.05)}
    for k in('daisies',): r[k]=r[k].crop((0,0,int(r[k].width*.45),r[k].height)); r[k]=r[k].crop(r[k].getchannel('A').point(lambda v:255*(v>40)).getbbox())
    return r
def lay(size,z,im,x,y,w,h=None,turn=0):                  # x,y: the middle, on her picture
    h=h or w*im.height/im.width; im=im.convert('RGBa').resize((max(1,round(w*z)),max(1,round(h*z))),1).convert('RGBA')
    if turn: im=im.rotate(turn,3,expand=True)
    c=Image.new('RGBA',(round(size[0]*z),round(size[1]*z))); c.alpha_composite(im,(max(0,round(x*z-im.width/2)),max(0,round(y*z-im.height/2)))); return c
def skin(p): R,G,B=p[...,0],p[...,1],p[...,2]; return (p[...,3]>120)&(R>105)&(R>G*1.18)&(G>B*1.08)&(R-B>45)
def finish(c,base,z,hide=None,shadow=1):                 # tuck the hidden parts away and let it rest on her with a soft shadow
    a=np.asarray(c).astype(float).copy(); up=lambda m:np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).resize(c.size,3))/255.
    m=up(hide) if hide is not None else 0; a[...,3]*=1-m; al=a[...,3]/255; on=up(base[...,3]/255.); q=z*.8
    sh=np.roll(np.roll(blur(al,q*1.1),round(q*1.3),0),round(q*.6),1)*on*.5*shadow*(1-m); o=al+sh*(1-al)
    a[...,:3]=np.where(o[...,None]>0,(a[...,:3]*al[...,None]+np.array([40,14,24])*(sh*(1-al))[...,None])/np.maximum(o,1e-6)[...,None],0); a[...,3]=o*255; return Image.fromarray(np.clip(a,0,255).astype('uint8'))
def sheet(name,layers,where):                            # pack the layers into one picture
    L=[]; 
    for k,(im,ox,oy) in layers.items():
        b=im.getchannel('A').point(lambda v:255*(v>6)).getbbox()
        if b: L.append((k,im.crop(b),ox+b[0]/Z,oy+b[1]/Z))
    L.sort(key=lambda t:-t[1].height); W=max(700,max(t[1].width for t in L)+2); x=y=row=0; at=[]
    for k,im,px,py in L:
        if x+im.width>W: x=0; y+=row+2; row=0
        at.append((im,x,y)); where[k]=[x,y,im.width,im.height,round(px,1),round(py,1)]; x+=im.width+2; row=max(row,im.height)
    s=Image.new('RGBA',(W,y+row)); [s.paste(i,(a,b)) for i,a,b in at]; s.save(O+name+'-acc.webp',quality=88,method=6)
def look(n,pc,acc,base,ft,ht):
    im=Image.open(S+f'mira-{n}.webp').convert('RGBA'); im.save(O+n+'.webp',quality=88,method=6); p=np.asarray(im).astype(float); lum=p[...,:3].mean(2)*p[...,3]/255
    _,fx,fy=wear.find(lum,ft,(218,52,328,170)); dx,dy=fx-238,fy-72; _,hx,hy=wear.find(lum,ht,(292,325,392,425)); ax,ay=hx-322,hy-352
    # her other hand mirrors the first in every pose; find it too
    hl=base[356:400,196:240]; _,lx,ly=wear.find(lum,hl,(170,330,262,428)); bx,by=lx-196,ly-356; FACE[n]=(dx,dy)
    L={k:(wear.fit(k,n,p,dx,dy,ax,ay,acc),SPOT[k][0],SPOT[k][1]) for k in SPOT if not(k=='silk-scarf' and 'cable' in n)}
    sz=im.size; sk=blur(skin(p).astype(float),.7)
    for k in('watch-silver','watch-rose'): L[k]=(finish(lay(sz,Z,pc[k],181+bx,386+by,15 if k=='watch-silver' else 12,29,-38),p,Z,1-sk),0,0)
    for k,w in(('band',9),('ring-v',9.5),('ring-oval',10.5)): L[k]=(finish(lay(sz,Z,pc[k],347+ax,384.5+ay,w,None,68),p,Z,None,.6),0,0)
    e=pc['daisies']; c=lay(sz,Z,e,229.5+dx,125+dy,11); c.alpha_composite(lay(sz,Z,e,313.5+dx,125+dy,11)); L['daisies']=(finish(c,p,Z),0,0); return L
def gown(n,src,pc,which):
    im=tidy(Image.open(X+src+'.png')); b=im.getchannel('A').point(lambda v:255*(v>20)).getbbox(); full=Image.open(O+n+'.webp') if 0 else None
    r=min(528/(b[2]-b[0]),1036/(b[3]-b[1])) if which is None else SC[which]; ox,oy=(532-(b[2]-b[0])*r)/2-b[0]*r,1040-b[3]*r
    def shrink(q,z=1): return q.convert('RGBa').transform((round(532*z),round(1044*z)),Image.AFFINE,(1/(r*z)*q.width/im.width,0,-ox/r*q.width/im.width,0,1/(r*z)*q.width/im.width,-oy/r*q.width/im.width),Image.BICUBIC).convert('RGBA')
    big=im.convert('RGBa').resize((round(im.width*r),round(im.height*r)),1).convert('RGBA'); o=Image.new('RGBA',(532,1044)); o.paste(big,(round(ox),round(oy))); o.save(O+n+'.webp',quality=90,method=6)
    if which is None: SC[n]=r; return None
    p=np.asarray(im).astype(float); sz=im.size; z=1.2; sk=blur(skin(p).astype(float),1); yy,xx=np.mgrid[0:sz[1],0:sz[0]].astype(float); L={}
    def add(k,parts,hide=None,shadow=1):
        c=parts[0]; [c.alpha_composite(q) for q in parts[1:]]; q=finish(c,p,z,hide,shadow); f=q.width/sz[0]
        L[k]=(q.convert('RGBa').transform((532*Z,1044*Z),Image.AFFINE,(f/(r*Z),0,-ox/r*f,0,f/(r*Z),-oy/r*f),Image.BICUBIC).convert('RGBA'),0,0)
    wed=n=='umtshakazi-plain'; f=lambda k,*a:lay(sz,z,pc[k],*a)
    if wed:
        add('iqhiya',[f('iqhiya',441,203,292,206)],np.clip((yy-292)/16,0,1)); add('induku',[f('induku',632,578,80,392,-7)],blur((skin(p)&(((xx-625)/40)**2+((yy-558)/47)**2<1)).astype(float),1.2))
        add('intsimbi',[f('beads-l',276,487,120,186,-14),f('beads-r',566,490,58,176)]); add('cuffs',[f('cuff-l',243,646,44,78,42)],1-sk)
        for k in('watch-silver','watch-rose'): add(k,[f(k,292,692,26 if k=='watch-silver' else 21,54,-42)],1-sk)
        for k,w in(('ring-v',17),('ring-oval',19)): add(k,[f(k,630,558,w,None,-80)],None,.5)
    else:
        add('iqhiya',[f('iqhiya',452,203,298,210)],np.clip((yy-294)/16,0,1))
        add('intsimbi',[f('beads-l',306,494,82,166,-4),f('beads-r',603,472,92,146,24)]); add('cuffs',[f('cuff-l',262,768,40,76),f('cuff-r',640,652,42,72,-42)],1-sk)
        for k in('watch-silver','watch-rose'): add(k,[f(k,606,688,26 if k=='watch-silver' else 21,54,44)],1-sk)
        for k,w in(('band',16),('ring-v',17),('ring-oval',19)): add(k,[f(k,549,690,w,None,68)],None,.5)
    return L
SC={}; FACE={}
def main():
    pc=pieces(); acc={k:Image.open(P+f'accessories/{f}.png').convert('RGBA') for k,f in A_FILES.items()}
    base=np.asarray(Image.open(S+'mira-teal-atelier.webp').convert('RGBA')).astype(float); base=base[...,:3].mean(2)*base[...,3]/255; ft,ht=base[72:148,238:304],base[352:396,322:362]; W={}
    todo=sys.argv[1:] or LOOKS+['gowns']
    if 'gowns' in todo:
        for a,b in(('umtshakazi','Wedding'),('umbhaco','Evening')):
            gown(a,b+'_Dressed',pc,None); W[a+'-plain']={}; sheet(a+'-plain',gown(a+'-plain',b+'_Plain',pc,a),W[a+'-plain'])
    for n in todo:
        if n in LOOKS: W[n]={}; sheet(n,look(n,pc,acc,base,ft,ht),W[n])
    if 'gowns' in todo:                                  # where her face is in the gowns
        for n in('umtshakazi','umtshakazi-plain','umbhaco','umbhaco-plain'):
            q=np.asarray(Image.open(O+n+'.webp').convert('RGBA')).astype(float); q=q[...,:3].mean(2)*q[...,3]/255; m,fx,fy=wear.find(q,ft,(200,60,340,215)); FACE[n]=(fx-238,fy-72); print(n,round(m,2),FACE[n])
    for n in FACE: W.setdefault(n,{})['face']=[int(v) for v in FACE[n]]
    F='../../game/js/fits.js'; old=json.loads('{'+re.search(r'\{\n(.*),\n\}',open(F).read(),re.S).group(1)+'}') if os.path.exists(F) else {}
    old.update(W); open(F,'w').write('// Written by art/lane/dress.py. For each look: where her face is, and each accessory as [x, y, width, height on its sheet, then x, y on her picture].\nexport const FITS = {\n'+'\n'.join(f'  {json.dumps(k)}: {json.dumps(old[k],separators=(",",":"))},' for k in sorted(old))+'\n};\n')
if __name__=='__main__': main()
