"""Pictures for the playable game (game/img), made from the owner's art plus three drawn board pieces: needle, pincushion colors, quilt star."""
import math,numpy as np; from PIL import Image,ImageDraw,ImageFilter; from assets import clean
O='../../game/img/'; P='../original/pack/match-three/'
def save(im,n,q=88): im.save(O+n+'.webp',quality=q,method=6)
def square(im,s=192,fill=.94):
    k=s*fill/max(im.size); im=im.resize((round(im.width*k),round(im.height*k)),3); o=Image.new('RGBA',(s,s)); o.alpha_composite(im,((s-im.width)//2,(s-im.height)//2)); return o
def tint(im,h,s,v):
    """Recolor the burgundy cloth only; gold and pearl stay."""
    a=np.asarray(im).astype(float); H=np.asarray(im.convert('RGB').convert('HSV')).astype(float); cloth=((H[...,0]>205)|(H[...,0]<4))&(H[...,1]>105); m=np.asarray(Image.fromarray((cloth*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1))).astype(float)[...,None]/255
    G=H.copy(); G[...,0]=h; G[...,1]=np.clip(H[...,1]*s,0,255); G[...,2]=np.clip(H[...,2]*v,0,255); r=np.asarray(Image.fromarray(G.astype('uint8'),'HSV').convert('RGB')).astype(float); a[...,:3]=a[...,:3]*(1-m)+r*m; return Image.fromarray(a.astype('uint8'),'RGBA')
def needle():
    """A golden needle with cream thread, lying flat; the game turns it for the up-and-down kind."""
    S=768; o=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(o); y=S//2
    for w,c in((38,"#8a5a22"),(26,'#fff1d2')):
        p=[(70+t*5.2,y+62*math.sin(t/16)*math.exp(-t/85)+46) for t in range(0,121)]; d.line(p,fill=c,width=w,joint='curve')
    L=np.zeros((S,S,4),'uint8'); a,b=50,718
    for x in range(a,b):
        t=(x-a)/(b-a); h=50*min(1,(t*14)**.5) if t<.72 else 50*(1-(t-.72)/.28)**.8
        for j in range(int(-h),int(h)+1):
            u=j/max(h,1); c=np.array([255,226,130])*(1-abs(u+.35)*.42) if u<.55 else np.array([150,92,28]); L[y+j,x]=[*np.clip(c,0,255),255]
    n=Image.fromarray(L); e=ImageDraw.Draw(n); e.rounded_rectangle((92,y-15,206,y+15),15,fill=(0,0,0,0)); 
    out=Image.new('RGBA',(S,S)); out.paste('#6b3f14',(0,0),n.getchannel('A').filter(ImageFilter.MaxFilter(9))); e2=ImageDraw.Draw(out); e2.rounded_rectangle((97,y-10,200,y+10),10,fill=(0,0,0,0)); out.alpha_composite(n); o.alpha_composite(out); return o.resize((192,192),3)
def star():
    """Eight-point quilt star: sixteen cloth diamonds halves, shaded and stitched like the owner's quilt squares."""
    S=960; c=S/2; R,r=440,335; pt=lambda ang,q:(c+q*math.cos(ang),c+q*math.sin(ang)); o=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(o); cols=['#a62f63','#f3dfb8','#1f7f82','#e2a93b']; tips=[]
    for i in range(8):
        a=math.radians(i*45-90); tips+=[pt(a,R),pt(a+math.radians(22.5),r)]
    big=Image.new('L',(S,S)); ImageDraw.Draw(big).polygon(tips,fill=255); rim=big.filter(ImageFilter.GaussianBlur(12)).point(lambda v:255 if v>70 else 0).filter(ImageFilter.GaussianBlur(2)); o.paste('#8a5a22',(0,0),rim); mid=big.filter(ImageFilter.GaussianBlur(9)).point(lambda v:255 if v>95 else 0).filter(ImageFilter.GaussianBlur(2)); o.paste('#f0c465',(0,0),mid)
    rng=np.random.default_rng(3)
    for i in range(8):
        a=math.radians(i*45-90); col=cols[i%4]
        for s in(-1,1):
            tri=[(c,c),pt(a,R*.95),pt(a+s*math.radians(22.5),r*.96)]; m=Image.new('L',(S,S)); ImageDraw.Draw(m).polygon(tri,fill=255); base=np.array([int(col[j:j+2],16) for j in(1,3,5)],float); lit=1.1 if math.cos(a+s*.2+math.radians(135))>0 else .93; lit*=1.05 if s<0 else .86
            yy,xx=np.mgrid[0:S,0:S]; weave=1+.05*(((xx//4+yy//4)%2)*2-1)+rng.normal(0,.02,(S,S)); soft=np.asarray(m.filter(ImageFilter.GaussianBlur(24))).astype(float)/255; T=np.clip(base*(lit*weave*(.62+.42*soft))[...,None],0,255).astype('uint8'); o.paste(Image.fromarray(T),(0,0),m)
            g=[sum(p[0] for p in tri)/3,sum(p[1] for p in tri)/3]; q=[(p[0]*.78+g[0]*.22,p[1]*.78+g[1]*.22) for p in tri]; d=ImageDraw.Draw(o); st='#fff3d6' if i%4!=1 else '#a62f63'
            for j in range(3):
                A,B=q[j],q[(j+1)%3]; n=max(3,int(math.dist(A,B)/26))
                for k in range(n): d.line([(A[0]+(B[0]-A[0])*(k+.2)/n,A[1]+(B[1]-A[1])*(k+.2)/n),(A[0]+(B[0]-A[0])*(k+.75)/n,A[1]+(B[1]-A[1])*(k+.75)/n)],fill=st,width=6)
    b=clean(P+'amber-button.png').resize((190,190),3); sh=Image.new('RGBA',(S,S)); sh.paste('#3a1424',(385,398),b.getchannel('A').point(lambda v:v//2)); o.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8))); o.alpha_composite(b,(385,385)); return o.resize((192,192),3)
HANDS={'Happy':(470,[(700,420)]),'Cheering':(455,[(130,400),(720,400)])}   # cut line above the cuff, a point on each raised hand
def hands(im,cut,pts):
    """Mask for the puppet. Red: paint that moves with the hand. Green: paint left out of the body (a little less, so no gap shows at the cut)."""
    from scipy.ndimage import label,distance_transform_edt as edt
    a=np.asarray(im.getchannel('A')).astype(float); on=a>40; on[cut:]=0; l,_=label(on); mine=np.isin(l,[l[y,x] for x,y in pts]); other=(a>40)&~mine; other[cut:]=0
    r=(edt(~mine)<edt(~other))&(edt(~mine)<14); r[cut:]=0; g=r.copy(); g[cut-6:]=0
    return Image.fromarray(np.dstack([r*255,g*255,r*0,r*0+255]).astype('uint8'))
if __name__=='__main__':
    L=['pink-flower','amber-button','teal-spool','blue-drop','purple-bow']; base=[]
    for i,n in enumerate(L): q=square(clean(P+n+'.png')); save(q,f'p{i}'); base.append(q)
    h=Image.open('../original/hydra.png').convert('RGBA'); save(square(h.crop(h.getchannel('A').getbbox())),'hydra')
    pin=Image.open('../original/pincushion.png').convert('RGBA'); pin=square(pin.crop(pin.getchannel('A').getbbox()),192,.98); pins=[]
    for i,(H,s,v) in enumerate(((236,.72,1.75),(24,1.15,1.75),(127,1.0,1.05),(148,1.0,1.6),(204,.85,1.25))): q=tint(pin,H,s,v); save(q,f'pin{i}'); pins.append(q)
    nd=needle(); st=star(); save(nd,'needle'); save(st,'star')
    for a,b in(('color-prism','prism'),('seam-ripper','ripper'),('powder-puff','puff'),('tailors-swap','swap')): save(square(clean(P+a+'.png'),160),b)
    save(square(clean('../original/pack/navigation/gold-star.png'),160),'gold-star')
    f=Image.open('../original/fox.png').convert('RGBA'); f.thumbnail((420,420)); save(f,'fox')
    m=clean('../original/pack/wardrobe/Mira_Teal_Atelier.png',False).crop((52,15,482,410)).resize((871,801),3).filter(ImageFilter.UnsharpMask(1.8,80,2)); save(m,'mira',90)
    X='../original/expansion/'
    for n,cx,fy in(('Cheering',516,187),('Happy',519,185),('Surprised',523,192),('Worried',516,203)):  # face placed as in mira.webp, so she doesn't jump between pictures
        q=clean(X+f'Mira_Expressions/Mira_{n}.png',False); q=q.crop((cx-436,fy-176,cx+435,fy+625)); save(q,'mira-'+n.lower(),88)
        if n in HANDS: hands(q,*HANDS[n]).save(O+'mira-'+n.lower()+'-hand.webp',lossless=True)
    mo=clean(X+'Moths_And_Web/Moth_Soldier.png',False); save(mo.resize((800,800),3),'moth',88)
    g=Image.open(X+'Backgrounds/Level_Clean.png').convert('RGB').resize((650,1400),3); save(g,'bg',72); save(Image.open(X+'Backgrounds/Street_Clean.png').convert('RGB').resize((780,1680),3),'street',74)
    s=Image.new('RGB',(192*6,192*3+300),'#e2d6c6'); 
    for i in range(5): s.paste(base[i],(i*192,0),base[i]); s.paste(pins[i],(i*192,192),pins[i]); q=base[i].copy(); q.alpha_composite(nd if i%2 else nd.rotate(90)); s.paste(q,(i*192,384),q)
    s.paste(st,(960,0),st); s.paste(nd,(960,192),nd); t=m.copy(); t.thumbnail((330,300)); s.paste(t,(0,576),t); g.thumbnail((200,300)); s.paste(g,(400,576)); s.save('/tmp/claude-0/s/185457699903/scratchpad/ga.png') if __import__('os').path.isdir('/tmp/claude-0/s/185457699903/scratchpad') else None
