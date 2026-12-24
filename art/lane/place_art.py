"""Backdrops for the sixteen places of the lane, and the board pieces that come after level 30. Backdrops are the owner's paintings, softened so the board stands out."""
import math,numpy as np; from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
D='/tmp/claude-0/s/185457699903/scratchpad/'; O='../../game/img/'; X='../original/expansion/'
def save(im,n,q=88): im.save(O+n+'.webp',quality=q,method=6)
W,H=560,1210
def cover(im,cx=.5,top=0,zoom=1):
    """Cut a tall piece out of a painting: cx is the middle, top the upper edge (0 to 1), zoom 1 fits the height."""
    h=im.height/zoom; w=h*W/H*1.0
    if w>im.width: w=im.width; h=w*H/W
    x=min(max(0,cx*im.width-w/2),im.width-w); y=min(top*im.height,im.height-h); return im.crop([round(v) for v in(x,y,x+w,y+h)]).resize((W,H),3)
def back(im,color,blur=5,fade=.5,keep=.9):
    im=im.convert('RGB').filter(ImageFilter.GaussianBlur(blur)); im=ImageEnhance.Color(im).enhance(1.08); a=np.asarray(im).astype(float); c=np.array([int(color[i:i+2],16) for i in(1,3,5)],float)
    y=np.linspace(0,1,H)[:,None,None]; m=np.clip((y-fade)/.34,0,1); m=m*m*(3-2*m)*keep; a=a*(1-m)+c*m; return Image.fromarray(np.clip(a,0,255).astype('uint8'))
def room(k):
    """One of the eight mended rooms, tall: the square room on top, its floor carried on below."""
    im=Image.open('../original/rooms.png').convert('RGB'); w=im.width/4; h=im.height/2; x,y=k%4*w,k//4*h; q=im.crop([round(v) for v in(x+4,y+4,x+w-4,y+h-4)]); s=W*1.5; q=q.resize((round(s),round(s)),3); q=q.crop(((q.width-W)//2,0,(q.width+W)//2,q.height))
    o=Image.new('RGB',(W,H)); o.paste(q,(0,0)); low=q.crop((0,q.height-(H-q.height),W,q.height)).transpose(1); o.paste(low,(0,q.height)); return o
def places():
    M=Image.open(X+'Backgrounds/Map_Clean.png').convert('RGB'); S=Image.open(X+'Backgrounds/Street_Clean.png').convert('RGB'); T=Image.open(X+'Extra_Locations/Trampoline_Garden.png').convert('RGB'); L=Image.open(X+'Extra_Locations/Secret_Letters.png').convert('RGB'); F=Image.open('../original/fair_island.png').convert('RGB'); N=Image.open('../../game/img/festival.webp').convert('RGB')
    d={'frost':(cover(M,.42,.60,2.6),'#33507a'),'orchard':(cover(M,.62,.25,2.9),'#5c3a18'),'cherry':(cover(M,.3,.0,3.0),'#6b2350'),'falls':(cover(M,.75,.36,3.2),'#12494f'),'village':(cover(S,.45,.02,1.25),'#5a2638'),'garden':(cover(T,.5,.0,1.1),'#2c5130'),
       'desk':(cover(L,.5,.0,1.15),'#4a2410'),'fair':(cover(F,.5,.02,1.35),'#6b1b3c'),'night':(cover(N,.8,0,1),'#261542'),'studio':(room(0),'#4b2430'),'sitting':(room(1),'#23484a'),'kitchen':(room(2),'#5b2f1c'),'bedroom':(room(3),'#46264f'),'dressing':(room(4),'#5e1f47'),'entry':(room(5),'#54182c'),'yard':(room(6),'#2f5237')}
    R=Image.open('../original/rooms.png').convert('RGB'); w,h=R.width/4,R.height/2
    def tall(im,cx,top,z):                                  # a 3 by 4 picture for the map, not softened
        H2=im.height/z; W2=H2*.75
        if W2>im.width: W2=im.width; H2=W2/.75
        x=min(max(0,cx*im.width-W2/2),im.width-W2); y=min(top*im.height,im.height-H2); return im.crop([round(v) for v in(x,y,x+W2,y+H2)]).resize((660,880),3)
    def rm(k): q=R.crop([round(v) for v in(k%4*w+5,k//4*h+5,k%4*w+w-5,k//4*h+h-5)]); return tall(q,.5,0,1).filter(ImageFilter.UnsharpMask(2,60,2))
    m={'frost':tall(M,.42,.62,2.9),'orchard':tall(M,.62,.26,3.2),'cherry':tall(M,.3,.0,3.2),'falls':tall(M,.75,.36,3.4),'village':tall(S,.45,.16,1.55),'garden':tall(T,.5,.3,1.5),'desk':tall(L,.5,.0,1.6),'fair':tall(F,.5,.1,1.7),'night':tall(N,.8,0,1),'studio':rm(0),'sitting':rm(1),'kitchen':rm(2),'bedroom':rm(3),'dressing':rm(4),'entry':rm(5),'yard':rm(6)}
    for n,q in m.items(): save(q,'place/map-'+n,72)
    s2=Image.new('RGB',(8*220,2*294)); [s2.paste(q.resize((216,288)),(i%8*220,i//8*294)) for i,q in enumerate(m.values())]; s2.save(D+'a3.png')
    sh=Image.new('RGB',(8*200,2*435)); 
    for i,(n,(im,c)) in enumerate(d.items()): b=back(im,c); save(b,'place/'+n,74); sh.paste(b.resize((198,428)),(i%8*200,i//8*435))
    sh.save(D+'a1.png')
S=384
def noise(seed,amt,size=S): r=np.random.default_rng(seed); g=r.normal(0,1,(size,size)); w=np.repeat(r.normal(0,1,(size//4,size)),4,0); v=np.repeat(r.normal(0,1,(size,size//4)),4,1); return (g*.5+w*.5+v*.5)[...,None]*amt
def rrect(x0,y0,x1,y1,r,blur=0): m=Image.new('L',(S,S)); ImageDraw.Draw(m).rounded_rectangle((x0,y0,x1,y1),r,fill=255); return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m
def stitch(d,pts,col,w=7,on=20,off=13):
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        n=math.hypot(x1-x0,y1-y0); k=max(1,round(n/(on+off))); 
        for i in range(k): a=(i+.18)/k; b=(i+.78)/k; d.line((x0+(x1-x0)*a,y0+(y1-y0)*a,x0+(x1-x0)*b,y0+(y1-y0)*b),fill=col,width=w)
def cloth(base,check=None,seed=1,edge=16):
    """A soft square of woven cloth, a little puffed, with a dashed seam."""
    yy,xx=np.mgrid[0:S,0:S]; a=np.ones((S,S,3))*np.array(base,float)
    if check is not None:
        c=np.array(check,float); g=((xx//32)%2).astype(float)*.5+((yy//32)%2)*.5; a=a*(1-g[...,None])+c*g[...,None]
    u=(xx-S/2)/(S/2); v=(yy-S/2)/(S/2); puff=1+.10*(1-np.maximum(abs(u),abs(v))**4)-.13*np.clip(np.maximum(abs(u),abs(v))-.72,0,1)/.28-.05*v; a=a*puff[...,None]+noise(seed,5)
    im=Image.fromarray(np.clip(a,0,255).astype('uint8')).convert('RGBA'); im.putalpha(rrect(edge,edge,S-edge,S-edge,34)); return im
def drop(im,off=6,blur=7,al=90): s=Image.new('RGBA',(S,S),(70,30,20,0)); m=im.getchannel('A').filter(ImageFilter.GaussianBlur(blur)).point(lambda v:v*al//255); s.putalpha(m); o=Image.new('RGBA',(S,S)); o.alpha_composite(s,(0,off)); o.alpha_composite(im); return o
def out(im,n,s=192): im=im.resize((s,s),3); save(im,n); return im
def patches():
    r=[]
    p=cloth((246,196,200),(222,120,140),2); d=ImageDraw.Draw(p); stitch(d,[(42,42),(342,42),(342,342),(42,342),(42,42)],'#fff6e6',8); r.append(out(drop(p),'patch'))
    p=cloth((110,190,182),(48,140,138),3); d=ImageDraw.Draw(p); stitch(d,[(42,42),(342,42),(342,342),(42,342),(42,42)],'#fff1cf',8); r.append(out(drop(p),'patch2'))
    for n,b,c in(('cloth0',(122,32,72),(96,20,56)),('cloth1',(24,104,106),(14,82,86))):       # the two kinds of locked cloth
        p=cloth(b,None,5,3); d=ImageDraw.Draw(p); 
        for q in(-S,-S//2,0,S//2,S): 
            for w,cc in((10,tuple(int(v*.72) for v in b)),): d.line((q,0,q+S,S),fill=cc,width=w); d.line((q+S,0,q,S),fill=cc,width=w)
            stitch(d,[(q,-0),(q+S,S)],'#e9c06a',5,16,14); stitch(d,[(q+S,0),(q,S)],'#e9c06a',5,16,14)
        m=rrect(3,3,S-3,S-3,30); p.putalpha(m); rim=Image.new('RGBA',(S,S)); ImageDraw.Draw(rim).rounded_rectangle((8,8,S-8,S-8),27,outline='#d7a24a',width=9); p.alpha_composite(rim); r.append(out(p,n))
    g=Image.open('../original/expansion/Garden_Paths/Garden_Paths_Gate.png').convert('RGBA'); lock(g); return r
def lock(g):
    """The gold lock plate alone, cut from the owner's gate."""
    bb=g.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); g=g.crop(bb); w,h=g.size; cx,cy,q=w*.4985,h*.578,w*.072; k=g.crop([round(v) for v in(cx-q,cy-q*1.12,cx+q,cy+q*1.12)]); k=k.resize((300,336),3); m=Image.new('L',k.size); ImageDraw.Draw(m).ellipse((8,8,292,328),fill=255); k.putalpha(m.filter(ImageFilter.GaussianBlur(2))); o=Image.new('RGBA',(S,S)); o.alpha_composite(k,(42,24)); out(drop(o),'lock'); return o
def yarn():
    """A ball of wool: strands wound round a shaded ball, with a loose end."""
    s=768; yy,xx=np.mgrid[0:s,0:s]; R=300; cx,cy=s/2,s/2-14; X_,Y_=(xx-cx)/R,(yy-cy)/R; rr=X_**2+Y_**2; Z=np.sqrt(np.clip(1-rr,0,1)); V=np.stack([X_,Y_,Z],-1); base=np.array([240,128,82.]); hgt=np.zeros((s,s)); own=np.full((s,s),-1)
    rng=np.random.default_rng(8); 
    for i,(ax,wid) in enumerate([((.2,.9,.4),1),((.95,-.15,.35),.62),((-.6,.65,.45),.48),((.55,.6,-.55),.4),((-.25,-.95,.2),.3)]):
        ax=np.array(ax,float); ax/=np.linalg.norm(ax); d=V@ax; band=abs(d)<wid; ph=np.arcsin(np.clip(d,-1,1))*24+i; st=np.abs(np.sin(ph*math.pi/2)); own=np.where(band,i,own); e=np.clip((wid-abs(d))/.05,0,1); hgt=np.where(band,st*(.55+.45*e)+i*.02,hgt)
    lit=np.clip(V@np.array([-.42,-.6,.68]),0,1); shade=(.42+.72*lit)*(.58+.5*hgt); a=base*shade[...,None]; spec=np.clip(lit-.8,0,1)*2.2*hgt; a=a*(1-spec[...,None]*.6)+np.array([255,236,205])*spec[...,None]*.6; a+=noise(4,4,s)
    al=np.clip((1-np.sqrt(rr))*R/2,0,1)*255; o=Image.new('RGBA',(s,s)); d=ImageDraw.Draw(o); pts=[(cx-120+t*3.9,cy+278+26*math.sin(t/14)+t*.12) for t in range(0,118)]
    for w,c in((34,'#8f3c1e'),(24,'#e07a4a'),(8,'#f8b48c')): d.line(pts,fill=c,width=w,joint='curve'); [d.ellipse((x-w/2,y-w/2,x+w/2,y+w/2),fill=c) for x,y in(pts[0],pts[-1])]
    o.alpha_composite(Image.fromarray(np.dstack([np.clip(a,0,255),al]).astype('uint8'))); return out(o,'yarn')
def tie():
    """Two crossing threads that hold a piece down."""
    s=768; o=Image.new('RGBA',(s,s)); d=ImageDraw.Draw(o)
    for a,b in(((70,70),(698,698)),((698,70),(70,698))):
        for w,c in((44,'#5b1f38'),(32,'#c23b6a')): d.line((*a,*b),fill=c,width=w)
        n=26
        for i in range(n): t=(i+.5)/n; x=a[0]+(b[0]-a[0])*t; y=a[1]+(b[1]-a[1])*t; d.line((x-9,y-9 if a[0]>b[0] else y+9,x+9,y+9 if a[0]>b[0] else y-9),fill='#f08fb0',width=6)
        for x,y in(a,b): d.ellipse((x-46,y-46,x+46,y+46),fill='#8a5a1c'); d.ellipse((x-38,y-38,x+38,y+38),fill='#e6b84e'); d.ellipse((x-24,y-28,x+8,y+2),fill='#fff0b4')
    return out(o,'tie')
def clock():
    """The face of a small gold clock; the game writes the number."""
    s=768; o=Image.new('RGBA',(s,s)); d=ImageDraw.Draw(o); c=s/2
    for q,y in((-1,150),(1,150)): d.ellipse((c+q*190-90,y-90,c+q*190+90,y+90),fill='#8a5a1c'); d.ellipse((c+q*190-74,y-74,c+q*190+74,y+74),fill='#e6b84e')
    for r,col in((330,'#7d4f16'),(312,'#e6b84e'),(262,'#9a6a22'),(250,'#fff6e2')): d.ellipse((c-r,c+24-r,c+r,c+24+r),fill=col)
    d.arc((c-290,c-266,c+290,c+314),195,290,fill='#fff3c0',width=22); 
    for i in range(12): a=math.radians(i*30); x,y=c+math.cos(a)*218,c+24+math.sin(a)*218; d.ellipse((x-9,y-9,x+9,y+9),fill='#c79a4a')
    yy,xx=np.mgrid[0:s,0:s]; a=np.asarray(o).astype(float); k=1.12-.34*np.clip(((xx+yy)/(2*s)-.25)/.6,0,1); a[...,:3]=np.clip(a[...,:3]*k[...,None],0,255); o=Image.fromarray(a.astype('uint8')); d=ImageDraw.Draw(o)
    k=out(o,'clock'); d.line((c,c+24,c,c-130),fill='#5a1638',width=30); d.line((c,c+24,c+110,c+80),fill='#5a1638',width=30); d.ellipse((c-26,c-2,c+26,c+50),fill='#a62f63'); return [k,out(o,'clock-goal')]
if __name__=='__main__':
    import os; os.makedirs(O+'place',exist_ok=True); places(); r=patches()+[yarn(),tie()]+clock()+[Image.open(O+'lock.webp')]; s=Image.new('RGB',(5*210,3*210),'#e4d8c8')
    for i,m in enumerate(r): s.paste(m,(i%5*210+9,i//5*210+9),m)
    p=Image.open(O+'p1.webp').convert('RGBA'); s.paste(p,(9,429),p) ; s.paste(r[0],(219,429),r[0]); q=p.resize((172,172)); s.paste(q,(229,439),q); s.paste(q,(439+9,439),q); s.paste(r[5],(439,429),r[5]); s.save(D+'a2.png')
