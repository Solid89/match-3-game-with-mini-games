import glob,os; from PIL import Image,ImageDraw,ImageFilter; import numpy as np
R='../renders/'; O='../samples/img/'
def put(n,w=None,crop=False):
    i=Image.open(R+n+'.png').convert('RGBA')
    if crop: i=i.crop(i.getbbox())
    if w: i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    i.save(O+n+'.webp',quality=86,method=6)
for n in 'heart button tree mitten gem spool bomb yarn'.split(): put('p_'+n,180)
for n in 'ice crate i_spool i_ripper i_swap'.split(): put('t_'+n,180)
put('t_stall',180,True); put('t_hedge',330,True); put('t_cowfloat',360,True); put('t_ufo',460,True); put('t_wardrobe',240,True)
for n in 'm_soldier m_scout'.split(): put('t_'+n,240,True)
put('t_m_queen',420,True)
for f in glob.glob(R+'[ab]_*_*_*_*.png'):
    n=os.path.basename(f)[:-4]
    if n.split('_')[1] in('braids','curls','puff') and Image.open(f).size in((440,880),(480,480)): put(n)
for a in('before','rose','berry','mint'): put('h_'+a,900)
# village backdrop
W,H=900,1500; y=np.linspace(0,1,H)[:,None,None]; st=[(0,(38,32,110)),(.28,(92,64,176)),(.46,(224,140,206)),(.56,(255,208,214)),(1,(255,230,226))]
sky=np.stack([np.interp(y[:,0,0],[s[0] for s in st],[s[1][k] for s in st]) for k in range(3)],1)[:,None].repeat(W,1)
im=Image.fromarray(sky.astype('uint8')).convert('RGBA'); a=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(a); x=np.arange(0,W,4)
for b,c,h in((150,(70,240,200),190),(250,(150,120,255),170),(90,(90,200,255),130)):
    for q in x: t=b+60*np.sin(q/140+b)+25*np.sin(q/47); k=.5+.5*np.sin(q/33+b)*np.sin(q/90); d.line([(q,t-h*.7),(q,t+h*.4)],fill=(*c,int(30+70*k)),width=5)
im.alpha_composite(a.filter(ImageFilter.GaussianBlur(16))); r=np.random.RandomState(3); d=ImageDraw.Draw(im)
for _ in range(90): q,t,s=r.uniform(0,W),r.uniform(0,420),r.uniform(.6,2); d.ellipse((q-s,t-s,q+s,t+s),fill=(255,255,255,255))
def hill(y0,amp,ph,c0,c1):
    m=Image.new('L',(W*2,H*2)); p=[(q*2,2*(y0+amp*np.sin(q/W*5+ph)+amp*.4*np.sin(q/W*11+ph*2))) for q in range(0,W+8,8)]; ImageDraw.Draw(m).polygon(p+[(W*2+20,H*2),(0,H*2)],fill=255); m=m.resize((W,H),Image.LANCZOS)
    g=np.clip((np.arange(H)-y0+amp)/420,0,1)[:,None,None]; L=(np.array(c0)*(1-g)+np.array(c1)*g).repeat(W,1); im.paste(Image.fromarray(L.astype('uint8')),(0,0),m)
def house(n,w,x,yb,bl):
    h=Image.open(R+f'h_{n}.png').convert('RGBA'); h=h.crop(h.getbbox()); h=h.resize((w,round(h.height*w/h.width)),Image.LANCZOS); p=Image.new('RGBA',(W,H)); p.paste(h,(x,yb-h.height)); im.alpha_composite(p.filter(ImageFilter.GaussianBlur(bl)))
hill(640,46,.4,(214,196,246),(186,170,232)); house('mint',250,560,720,2.2); hill(720,40,2.2,(232,218,252),(196,184,238)); house('berry',360,-40,840,1.6); house('rose',400,520,900,1.4); hill(850,34,4.4,(250,243,255),(205,196,242))
im.convert('RGB').save(O+'bg.webp',quality=84)
print(sum(os.path.getsize(f) for f in glob.glob(O+'*'))/1e6,'MB',len(glob.glob(O+'*')))
