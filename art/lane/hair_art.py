"""Every outfit with box braids and the curly puff, and the gowns with loose curls too, from the owner's paintings (art/original/expansion/Hair_Outfits).
Outfits go through dress.look like the rest. Gowns take their fitted accessories from the plain gown, moved to wherever her body is in the new painting."""
import cv2,json,re,numpy as np; from PIL import Image; import dress,wear; from dress import O,S,Z,P,FACE,tidy,sheet
H='../original/expansion/Hair_Outfits/'; F='../../game/js/fits.js'; W,T=532,1044; D={'Box_Braids':'braids','Curly_Puff':'puff','Loose_Curls':'curls'}; OUT=['Rose_Evening','Golden_Market','Patchwork_Wrap_Dress','Teal_Jumpsuit','Winter_Coat','Cable_Knit']
def paint(f,r,ox,oy): im=tidy(Image.open(H+f+'.png')); im=im.convert('RGBa').resize((round(im.width*r),round(im.height*r)),1).convert('RGBA'); o=Image.new('RGBA',(W,T)); o.paste(im,(round(ox),round(oy))); return o
def match(a,b,box=None):                                 # how a's body (or only the part in box) sits in b: a 2 x 3 move-turn-scale
    g=lambda p:cv2.resize(cv2.cvtColor(np.asarray(Image.alpha_composite(Image.new('RGBA',p.size,'#888'),p).convert('RGB')),cv2.COLOR_RGB2GRAY),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); s=cv2.SIFT_create(6000,contrastThreshold=.015); m=None
    if box: m=np.zeros((T*2,W*2),'uint8'); m[box[1]*2:box[3]*2,box[0]*2:box[2]*2]=255
    k1,d1=s.detectAndCompute(g(a),m); k2,d2=s.detectAndCompute(g(b),None); q=[x for x,y in cv2.BFMatcher().knnMatch(d1,d2,2) if x.distance<.78*y.distance]
    A,ok=cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in q]),np.float32([k2[x.trainIdx].pt for x in q]),ransacReprojThreshold=5); print('   matched',int(ok.sum()),'of',len(q),'scale',round(float(np.hypot(A[0,0],A[1,0])),3)); assert ok.sum()>=12; return A
def layers(n,fits,keep):                                 # accessories already fitted to a look, each back on a full-size sheet
    s=Image.open(O+n+'-acc.webp').convert('RGBA'); r={}
    for k,(x,y,w,h,px,py) in ((k,v) for k,v in fits[n].items() if k in keep): c=Image.new('RGBA',(W*Z,T*Z)); c.paste(s.crop((x,y,x+w,y+h)),(round(px*Z),round(py*Z))); r[k]=c
    return r
def move(im,A): i=cv2.invertAffineTransform(A); return im.convert('RGBa').transform(im.size,Image.AFFINE,tuple(i.ravel()),Image.BICUBIC).convert('RGBA')
def find(a,t,box):                                      # like wear.find, but quick, and wide enough for the puff, where she stands lower
    x0,y0,x1,y1=box; x0-=30; x1+=30; y1+=50; c=cv2.matchTemplate(a[y0:y1,x0:x1].astype('float32'),t.astype('float32'),cv2.TM_CCOEFF_NORMED); _,m,_,(x,y)=cv2.minMaxLoc(c); return m,x+x0,y+y0
wear.find=find
def main():
    from multiprocessing import Pool
    jobs=[(o,a) for o in OUT for a in('Box_Braids','Curly_Puff')]+[(g,a) for g in('umtshakazi','umbhaco') for a in D]; new={}
    with Pool(4) as p:
        for q,log in p.imap(one,jobs,1): new.update(q); print(log)
    fits=read(); fits.update(new); open(F,'w').write('// Written by art/lane/dress.py and hair_art.py. For each look: where her face is, and each accessory as [x, y, width, height on its sheet, then x, y on her picture].\nexport const FITS = {\n'+'\n'.join(f'  {json.dumps(k)}: {json.dumps(fits[k],separators=(",",":"))},' for k in sorted(fits))+'\n};\n')
def read(): return json.loads('{'+re.search(r'\{\n(.*),\n\}',open(F).read(),re.S).group(1)+'}')
def one(job):
    J,a=job; cv2.setNumThreads(1); fits=read(); new={}
    if J in OUT:
        pc=dress.pieces(); acc={k:Image.open(P+f'accessories/{f}.png').convert('RGBA') for k,f in wear.A_FILES.items()}
        base=np.asarray(Image.open(S+'mira-teal-atelier.webp').convert('RGBA')).astype(float); base=base[...,:3].mean(2)*base[...,3]/255; n=J.lower().replace('_','-')+'-'+D[a]; r=T/1536
        paint(f'Mira_{J}_{a}',r,W/2-512*r,0).save(S+f'mira-{n}.webp',quality=90,method=6); new[n]={}; sheet(n,dress.look(n,pc,acc,base,base[72:148,238:304],base[352:396,322:362]),new[n]); new[n]['face']=[int(v) for v in FACE[n]]; return new,f'{n} {new[n]["face"]}'
    G=J.title(); h=D[a]; n=f'{J}-{h}'; plain=Image.open(O+J+'-plain.webp').convert('RGBA'); q=Image.open(H+f'{G}_{a}.png').getchannel('A').point(lambda v:255*(v>120)).getbbox(); r=min(528/(q[2]-q[0]),1036/(q[3]-q[1]))
    im=paint(f'{G}_{a}',r,W/2-(q[0]+q[2])/2*r,1040-q[3]*r); im.save(O+n+'.webp',quality=90,method=6); A=match(plain,im)
    L={k:(move(c,A),0,0) for k,c in layers(J+'-plain',fits,('induku','intsimbi','cuffs','watch-rose','watch-silver','band','ring-v','ring-oval')).items()}
    src={'braids':'box-braids','puff':'curly-puff','curls':'teal-atelier'}[h]; look=Image.open(S+f'mira-{src}.webp').convert('RGBA'); dx,dy=fits[src]['face']; C=match(look,im,(225+dx,55+dy,317+dx,152+dy))
    L.update({k:(move(c,C),0,0) for k,c in layers(src,fits,('gold-hoops','pearl-drops','daisies','berry-headband','flower-clip')).items()}); new[n]={}; sheet(n,L,new[n])
    m=C@[2*(271.5+dx),2*(110+dy),1]; new[n]['face']=[round(m[0]/2-271.5),round(m[1]/2-110)]; new[n]['size']=round(float(np.hypot(C[0,0],C[1,0])),3); return new,f'{n} {new[n]["face"]} {new[n]["size"]}'
if __name__=='__main__': main()
