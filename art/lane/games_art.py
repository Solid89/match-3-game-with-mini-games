"""Pictures for Secret Letters, the Trampoline, the Clock Tower and the fairground screen, from the owner's paintings."""
import numpy as np,cv2; from PIL import Image,ImageDraw,ImageFilter; from game_art import save; from scene_art import fit; from assets import clean
from town_art import cut
X='../original/expansion/Extra_Locations/'; D='/tmp/claude-0/s/185457699903/scratchpad/'
def sky():
    """The trampoline garden, with the branches at the very top painted out and more linen sky above, for high jumps. 1000 wide; the painting starts 1350 down."""
    im=Image.open(X+'Trampoline_Garden.png').convert('RGB'); a=np.asarray(im).astype(float); k=1300/696; p=lambda v:round(v*k)
    def patch(x0,x1,y1,src,flip):                          # cover with clean sky from beside it, soft at the edges
        w=x1-x0; s=a[:y1,src:src+w].copy(); s=s[:,::-1] if flip else s; m=np.zeros((y1,w)); m[:max(1,y1-30),(0 if x0==0 else 30):(w if x1>=1300 else w-30)]=1; m=cv2.GaussianBlur(m,(0,0),12,borderType=cv2.BORDER_REPLICATE)[...,None]; a[:y1,x0:x1]=a[:y1,x0:x1]*(1-m)+s*m
    patch(0,p(140),p(112),p(150),True); patch(p(90),p(160),p(36),p(320),False); patch(p(660),1300,p(40),p(560),False)
    E=1755; row=a[2:60,250:1150].mean((0,1)); top=np.array([62,120,196.]); t=np.linspace(0,1,E)[:,None,None]**.8; up=top*(1-t)+row*t; rng=np.random.default_rng(4)
    det=a[8:150,330:1150]-cv2.GaussianBlur(a[8:150,330:1150],(0,0),14); H,W=det.shape[:2]; tile=np.block([[[det],[det[:,::-1]]],[[det[::-1]],[det[::-1,::-1]]]]); tile=np.tile(tile,(E//(2*H)+1,2,1))[-E:,:1300]; up=np.broadcast_to(up,(E,1300,3))+tile*.8
    full=np.vstack([up,a]); s=cv2.GaussianBlur(full[E-80:E+80],(0,0),18); b=(1-np.abs(np.linspace(-1,1,160)))[:,None,None]; full[E-80:E+80]=full[E-80:E+80]*(1-b*.7)+s*b*.7
    big=Image.fromarray(np.clip(full,0,255).astype('uint8'))
    def cloud(x0,y0,x1,y1):
        c=a[p(y0):p(y1),p(x0):p(x1)]; mx,mn=c.max(2),c.min(2); al=np.clip((.33-(mx-mn)/mx)/.13,0,1); al=cv2.GaussianBlur(al,(0,0),1.2); h,w=al.shape; e=np.minimum.reduce([np.arange(w)[None]*np.ones((h,1)),np.arange(w)[::-1][None]*np.ones((h,1)),np.arange(h)[:,None]*np.ones((1,w)),np.arange(h)[::-1][:,None]*np.ones((1,w))]); return Image.fromarray(np.dstack([c,al*np.clip(e/14,0,1)*255]).astype('uint8'))
    B=cloud(486,262,636,330)
    for q,x,y,s,f in((B,700,1420,1.5,1),(B,90,1230,1.9,0),(B,880,1010,1.2,0),(B,420,830,2.1,1),(B,60,640,1.3,1),(B,850,520,1.8,0),(B,260,330,1.5,0),(B,780,130,2.0,1),(B,40,60,1.2,0)):
        q=q.resize((round(q.width*s),round(q.height*s)),3); q=q.transpose(0) if f else q; big.paste(q,(x,y),q)
    return big.resize((1000,round(big.height/1.3)),3)
def tramp_cut(im):                                         # the trampoline alone, for the shelf and the town
    return cut(im,(85,1650,1200,2190),[(.5,.35,.46,.24),(.5,.62,.3,.1)],[(.5,.98,.12,.12) if 0 else (.32,.97,.1,.1),(.68,.97,.1,.1)])
if __name__=='__main__':
    g=sky(); save(g,'tramp-sky',80); print(g.size)
    m=clean(X+'Mira_Jumping.png'); m=m.resize((round(m.width*900/m.height),900),3); save(m,'mira-jump',90); print('mira',m.size)
    L=Image.open(X+'Secret_Letters.png').convert('RGB'); save(L.resize((1000,2154),3),'letters',82)
    F=Image.open('../original/fair_island.png').convert('RGB'); k=1024/1000; crop=lambda x0,y0,s:F.crop([round(v*k) for v in(x0,y0,x0+s,y0+s*.86)]).resize((560,482),3).filter(ImageFilter.UnsharpMask(1.4,70,2))
    T=Image.open(X+'Trampoline_Garden.png').convert('RGB'); q=[crop(560,452,335),L.crop((0,170,1300,1288)).resize((560,482),3),T.crop((0,1060,1300,2178)).resize((560,482),3),crop(530,905,400)]
    for n,i in zip(('garden','letters','tramp','clock'),q): save(i,'game-'+n,84)
    save(F.resize((720,1080),3),'fair',76)
    ch=fit(cut(L,(380,280,950,790),[(.5,.55,.36,.34),(.5,.25,.3,.12)],[(.06,.08,.1,.1),(.97,.1,.13,.2)]),235); tr=fit(tramp_cut(T),250); o=[ch,tr]
    sh=fit(clean('../original/pack/fairground/sheep-roundup.png'),240); save(sh,'town/bell-sheep'); o.append(sh)
    for i in o[:3]: d=Image.new('RGBA',i.size,(40,20,10,255)); d.putalpha(i.getchannel('A')); o.append(d)
    save(ch,'town/letter-chest'); save(tr,'town/trampoline'); s=Image.new('RGB',(1600,1500),'#8fb59a'); x=0
    for i in o: s.paste(i,(x,0),i); x+=262
    s.paste(g.resize((332,1200)),(0,290)); s.paste(m.resize((300,300*m.height//m.width)),(350,290),m.resize((300,300*m.height//m.width)))
    for j,i in enumerate(q): s.paste(i.resize((400,344)),(700+j%2*420,290+j//2*360))
    M=Image.open('../../game/img/map.webp').convert('RGB'); M.save(D+'map.png'); s.save(D+'a1.png')
