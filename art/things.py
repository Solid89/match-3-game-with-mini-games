import sys; from sculpt import *
T={}
def thing(size=2.1,w=320,h=None,to=(0,0,0),cy=2.6):
    def d(f): T[f.__name__]=(f,size,w,h or w,to,cy); return f
    return d
def eyes(c,r,gap,look=(0,0),angry=0,m=None):
    for x in(-1,1):
        e=V(c[0]+x*gap,c[1],c[2]); orb(e,r,mat('eyew','#ffffff',rough=.12,coat=1),s=(1,.7,1.08)); orb(e+V(look[0]*r,-r*.55,look[1]*r),r*.5,mat('pup','#150c10',rough=.1,coat=1),s=(1,.5,1)); orb(e+V(look[0]*r-r*.18,-r*.80,look[1]*r+r*.2),r*.14,mat('hl','#ffffff',emit=1),n=12)
        if angry: tube([e+V(-x*r*1.0,-r*.75,r*.45),e+V(x*r*.9,-r*.75,r*1.15)],r*.26,m or matte('#33202c'))
@thing()
def ice():
    box((0,.2,0),(.94,.2,.94),mat('ice','#8fdcff',rough=.05,coat=1,alpha=.5),.14)
    im=mat('icer','#d8f4ff',rough=.1,coat=1,alpha=.9)
    for q in(-.85,.85): box((q,0,0),(.09,.12,.94),im,.06); box((0,0,q),(.94,.12,.09),im,.06)
    for a,b in(((-.6,.2),(-.2,.62)),((-.6,-.1),(.1,.6)),((.25,-.6),(.6,-.25))): tube([(a[0],-.02,a[1]),(b[0],-.02,b[1])],.035,mat('fro','#ffffff',alpha=.8))
    sculpt(lambda p:rbox(p,(0,.05,.86),(.9,.22,.10),.1)+.05*noise(p,9),(-1.05,-.4,.6),(1.05,.5,1.1),snow())
@thing()
def crate():
    w=wood('#c98242'); d=wood('#a8622c'); box((0,.2,0),(.86,.25,.86),wood('#7c451f'),.05)
    for i in range(4): box((-.63+.42*i,0,0),(.195,.12,.84),w,.05)
    for z in(-.68,.68): box((0,-.14,z),(.92,.09,.17),d,.06)
    for x in(-.75,.75):
        for z in(-.68,.68): orb((x,-.23,z),.06,gold('#e8d3a0'),n=16)
    star((0,-.16,0),.36,.17,.09,gold('#ffd23a'),.03)
@thing(size=4.2,w=520)
def hedge():
    r=np.random.RandomState(2); gs=[candy(c,sss=0,rough=.4,coat=.3) for c in('#1f9a3d','#2fb54a','#46c95a','#168238')]
    box((0,.5,0),(1.75,.4,1.75),matte('#0d5a2a'),.4)
    for i in range(420):
        x,z=r.uniform(-1.85,1.85,2)
        if math.hypot(x,z+.05)<.66 or max(abs(x),abs(z))>1.82 and r.rand()<.4: continue
        orb((x,-.05-r.uniform(0,.25)+.2*max(abs(x),abs(z)),z),.21,gs[i%4],s=(1,.35,.62),rt=(r.uniform(-25,25),r.uniform(0,180),r.uniform(-30,30)),n=14)
    orb((0,-.12,-.05),.70,matte('#0a2413'),s=(1.05,.3,.85)); eyes((0,-.36,.02),.23,.27,(.18,.1))
    for x,z,c in((-1.2,1.0,'#ff8fb8'),(1.15,.55,'#ffb03a'),(-1.05,-1.05,'#ffb03a'),(.95,-1.2,'#ff8fb8'),(.2,1.35,'#ff8fb8')):
        for a in range(5): t=a*2*math.pi/5; orb((x+.17*math.cos(t),-.38,z+.17*math.sin(t)),.14,candy(c),s=(1,.5,1),n=20)
        orb((x,-.47,z),.09,gold('#ffe04a',metal=0),n=16)
    sculpt(lambda p:rbox(p,(0,.1,1.78),(1.7,.42,.16),.15)+.10*noise(p,4),(-2,-.6,1.3),(2,.8,2.1),snow())
def cow(k='float'):
    bl=np.array(lin('#2b2430')); wh=np.array(lin('#ffffff'))
    def c(v):
        s=noise(v*V(1,1,1),6.2,seed=4); m=1/(1+np.exp(-(s-.12)*60)); return wh*(1-m[:,None])+bl*m[:,None]
    B=mat('cow','#ffffff',rough=.4,coat=.4,vcol=True); K=candy('#2b2430',sss=0); pk=candy('#ff8f86')
    sculpt(lambda p:egg(p,(0,.1,-.25),(.80,.72,.74)),(-1,-1,-1.1),(1,1,.7),B,col=c)
    sculpt(lambda p:U(.12,egg(p,(0,-.35,.52),(.52,.46,.46)),egg(p,(0,-.62,.30),(.40,.30,.28))),(-.8,-1.1,-.2),(.8,.3,1.1),mat('cowh','#ffffff',rough=.4,coat=.4,vcol=True),col=lambda v:np.where((np.abs(v[:,0])>.13+.1*(v[:,2]<.4))[:,None]&(v[:,2]>.33)[:,None],bl,wh))
    sculpt(lambda p:smax(smax(egg(p,(0,-.76,.24),(.43,.30,.27)),-egg(p,(-.15,-1.05,.34),(.05,.06,.07)),.02),-egg(p,(.15,-1.05,.34),(.05,.06,.07)),.02),(-.6,-1.2,-.2),(.6,-.3,.6),pk)
    orb((0,-1.0,.12),.10,matte('#7a1f2c'),s=(1,.5,1.2)); eyes((0,-.74,.70),.17,.19,(.1,.25))
    for x in(-1,1):
        orb((x*.60,-.25,.62),.2,K,s=(1,.4,.55),rt=(0,x*25,0)); tube([(x*.30,-.3,.92),(x*.42,-.3,1.06),(x*.38,-.3,1.2)],.075,candy('#ffe2a6'),radii=[1,.9,.3])
        for z,a in((.0,(.95,-.35,.22)),(-.75,(.72,-.45,-1.05))): cap_=lambda p:cap(p,(x*.6,-.1,z-.05),(x*a[0],a[1],a[2]),.17,.14); sculpt(cap_,(min(x*.4,x*1.2),-.7,-1.4),(max(x*.4,x*1.2),.3,.6),mat('cw','#ffffff',rough=.4,coat=.4),res=60); orb((x*a[0],a[1],a[2]),.17,K,s=(1,1,.8))
    sculpt(lambda p:path(p,[(0,-.28,.98),(.12,-.25,1.35),(.42,-.25,1.35)],[.32,.2,.06],.1),(-.5,-.8,.6),(.7,.3,1.7),cloth('#e0223c'),res=80); sculpt(lambda p:ring(p,(0,-.28,1.0),.31,.10,ax=2)+.015*noise(p,30),(-.6,-.8,.8),(.6,.3,1.2),snow(),res=80); orb((.46,-.25,1.33),.12,snow())
@thing(size=3.0,w=420,to=(0,0,.1))
def cowfloat():
    with group((0,0,0),(0,14,0)): cow()
@thing(size=4.2,w=270,h=520)
def stall():
    box((0,.55,0),(.95,.1,1.95),wood('#8a4a22'),.05)
    for x in(-.9,.9): box((x,.1,0),(.12,.5,1.98),wood('#d98a3c'),.06)
    for z in(-1.9,1.9): box((0,.1,z),(1.0,.52,.13),wood('#d98a3c'),.06)
    with group((0,.55,.35),k=.80): cow()
    r=np.random.RandomState(1)
    for i in range(60): x=r.uniform(-.78,.78); y=r.uniform(-.55,.0); orb((x,y,-1.25),.4,candy(['#3fbf4a','#58d45a','#2a9d3c'][i%3],sss=0,rough=.45,coat=.2),s=(.16,.12,1.2+r.uniform(-.3,.3)),rt=(r.uniform(-12,12),r.uniform(-16,16),0),n=12)
    box((0,-.52,-1.35),(1,.07,.13),wood('#f0a652'),.05); box((0,-.52,-1.75),(1,.07,.13),wood('#f0a652'),.05)
@thing(size=5.2,w=620,h=360,cy=-3.2)
def ufo():
    orb((0,0,0),1,candy('#6a35d9',coat=1),s=(2.4,2.4,.55)); sculpt(lambda p:ring(p,(0,0,0),2.3,.16,ax=2),(-2.6,-2.6,-.3),(2.6,2.6,.3),gold()); orb((0,0,.35),1.1,mat('dome','#7fe6ff',rough=.05,coat=1,alpha=.6),s=(1,1,.85))
    for i in range(12): a=i*math.pi/6; orb((1.6*math.cos(a),1.6*math.sin(a),-.40),.2,mat('lamp','#ff9cf4',emit=1.6),s=(1,1,.5),n=20)
    with group((0,0,.4),k=.5): orb((0,0,.35),.62,candy('#6fe08a')); eyes((0,-.5,.45),.2,.24,(0,-.2)); 
    cyl((0,0,-.52),.9,.05,mat('beam','#fff3a0',emit=1.5))
@thing()
def i_spool():
    for z in(-.80,.80): cyl((0,0,z),.66,.12,wood('#d08a48'),bevel=.06)
    cs=['#ff3050','#ff8a1f','#ffd21f','#2fc35a','#2a92ff','#9b3df0']
    for i in range(12): orb((0,0,-.61+i*.111),1,candy(cs[i//2],sss=.05),s=(.60,.60,.085))
    tube([(.55,-.2,-.55),(.8,-.3,-.7),(.95,-.2,-.45),(.9,-.2,-.1)],.05,candy('#ff3050'))
@thing()
def i_ripper():
    with group((0,0,0),(0,38,0)):
        cyl((0,0,-.55),.2,.55,candy('#ff4f9a'),R2=.25,bevel=.08); cyl((0,0,.08),.17,.09,gold()); m=mat('steel','#dfe8f5',rough=.12,metal=.9)
        tube([(0,0,.1),(0,0,.55),(0,0,.75),(-.03,0,1.15)],.075,m,radii=[1.1,1,.9,.25]); tube([(0,0,.5),(.2,0,.55),(.30,0,.72),(.32,0,.86)],.07,m,radii=[1,.9,.8,.8]); orb((.32,0,.88),.11,candy('#ff2a48'))
    for a,b in((-.7,.5),(.62,-.6),(-.35,.85)): star((a,-.1,b),.17,.05,.04,mat('spark','#ffe36a',emit=1.2),.005,pts=4)
@thing()
def i_swap():
    g=gold(); tube([(0,0,.28),(0,0,.45),(.16,0,.55),(.15,0,.78),(-.04,0,.86),(-.16,0,.74)],.06,g)
    sculpt(lambda p:U(.06,cap(p,(0,0,.26),(-.52,0,.02),.075),cap(p,(0,0,.26),(.52,0,.02),.075)),(-.7,-.2,-.2),(.7,.2,.4),wood('#d08a48'),res=70)
    f=lambda p:smax(np.abs(p[:,1])-.13,U(.06,rbox(p*V(1,1,1),(0,0,-.08),(.24,.3,.2),.08),smax(np.abs(p[:,0])-.2-(-.18-p[:,2])*.75-.02*np.cos(p[:,0]*22),np.maximum(p[:,2]+.15,-.72-p[:,2]),.05)),.06); sculpt(f,(-.8,-.3,-.9),(.8,.3,.2),candy('#ff5aa5'))
    for s,c in((0,'#2a92ff'),(180,'#2fc35a')):
        with group((0,.1,0),(0,s,0)):
            t=np.radians(np.linspace(-58,48,9)); tube([(.92*math.cos(a),0,.92*math.sin(a)) for a in t],.085,candy(c)); a=t[-1]; poly([(-.22,-.08,0),(.22,-.08,0),(0,-.08,.32),(-.22,.08,0),(.22,.08,0),(0,.08,.32)],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],candy(c),.03,at=(.92*math.cos(a),0,.92*math.sin(a)),r=(0,-math.degrees(a),0))
def moth(body,wing,wing2,queen=False):
    b=mat('fuzz',body,rough=.8,sheen=.6)
    def wc(v):
        a=np.array(lin(wing));c=np.array(lin(wing2)); q=np.full((len(v),3),0.)+a
        for X,Z,r in((.98,.50,.24),(.78,-.42,.15)):
            d=np.hypot(np.abs(v[:,0])-X,v[:,2]-Z); m=(d<r)[:,None]; w=np.clip((r-d)/.03,0,1)[:,None]; q=q*(1-w)+c*w; w=np.clip((r*.5-d)/.03,0,1)[:,None]; q=q*(1-w)+np.array(lin('#fff3d0'))*w
        e=np.clip((np.hypot(np.abs(v[:,0])*.95,v[:,2])-1.30-.04*np.cos(np.arctan2(v[:,2],np.abs(v[:,0]))*16))/.03,0,1)[:,None]; return q*(1-e)+c*e
    def wf(p):
        q=p*V(1,1,1); q=np.stack([np.abs(p[:,0]),p[:,1]+.12*np.abs(p[:,0]),p[:,2]],1)
        return U(.06,egg(rot(q,-28,1),(.86,.1,.08),(.78,.10,.50)) if 0 else egg(q,(.86,.12,.48),(.68,.10,.50)),egg(q,(.68,.12,-.42),(.50,.09,.38)))
    sculpt(wf,(-1.7,-.4,-1),(1.7,.5,1.2),mat('wing','#ffffff',rough=.55,sheen=.5,vcol=True),res=260,col=wc)
    sculpt(lambda p:U(.1,egg(p,(0,-.1,-.25),(.40,.36,.55)),egg(p,(0,-.2,.35),(.46,.42,.42)))+.022*noise(p,26)-.02*np.cos(p[:,2]*22)*(p[:,2]<-.1),(-.7,-.8,-1),(.7,.5,1),b,res=130)
    sculpt(lambda p:ring(p*V(1,1.1,1),(0,-.2,.0),.32,.16,ax=2)+.035*noise(p,24),(-.6,-.8,-.3),(.6,.5,.3),mat('fuzz2','#fff1dc',rough=.8,sheen=.6),res=90)
    eyes((0,-.54,.40),.17,.19,(0,-.1),angry=1)
    tube([(-.13,-.60,.13),(0,-.63,.18),(.13,-.60,.13)],.028,matte('#33202c'))
    for x in(-1,1):
        P=[(x*.18,-.15,.72),(x*.32,-.2,1.0),(x*.6,-.2,1.15)]; tube(P,.035,matte('#5a3a34'))
        for i in range(6): t=.35+i*.12; q=V(*P[0])*(1-t)**2+2*t*(1-t)*V(*P[1])+t*t*V(*P[2]); tube([q,q+V(x*.05,0,.16-.012*i)],.022,matte('#5a3a34')); tube([q,q+V(x*.06,0,-.12)],.022,matte('#5a3a34'))
        orb((x*.42,-.42,-.12),.10,b,s=(1,1,1))
    if queen:
        cyl((0,-.2,.82),.30,.09,gold(),bevel=.03)
        for i in range(7): a=i*2*math.pi/7-math.pi/2; tube([(.29*math.cos(a),-.2+.29*math.sin(a),.85),(.33*math.cos(a),-.2+.33*math.sin(a),1.16)],.075,gold(),radii=[1,.2]); orb((.33*math.cos(a),-.2+.33*math.sin(a),1.18),.055,candy('#ff3f7f'),n=16)
        for x in(-1,1): tube([(x*.10,-.72,.28),(x*.2,-.70,.26),(x*.32,-.6,.30)],.0,b)
    else:   # thimble helmet
        cyl((0,-.2,.82),.32,.19,mat('thim','#cfd9ea',rough=.2,metal=.8),R2=.24,bevel=.05); cyl((0,-.2,.66),.36,.045,mat('thim','#cfd9ea',rough=.2,metal=.8),bevel=.03)
@thing(size=3.3,w=420,to=(0,0,.12))
def m_soldier(): moth('#b89a86','#d9b48c','#8a5a3c')
@thing(size=3.3,w=420,to=(0,0,.12))
def m_scout(): moth('#8fa6c9','#b9cdf0','#4a6aa8')
@thing(size=3.3,w=640,to=(0,0,.12))
def m_queen(): moth('#7a3fc0','#c65fe0','#5a1f96',True)
@thing(size=3.7,w=420,h=520,to=(0,0,.1))
def wardrobe():
    w=candy('#ff86b4',sss=0,coat=.5); d=candy('#ffc2d9',sss=0,coat=.5); box((0,.3,0),(1.1,.5,1.35),w,.08); box((0,-.18,-.02),(.96,.06,1.15),matte('#6a2347'),.02)
    for i,c in enumerate(('#d8213a','#0f9c6c','#ffd23a','#2a92ff','#ffffff')): sculpt(lambda p:rbox(p,(-.6+i*.3,-.28,-.05-(i%2)*.1),(.13,.09,.72+.1*(i%2)),.08)+.02*np.cos(p[:,0]*40),(-.85+i*.3,-.5,-1),(-.35+i*.3,0,.8),cloth(c),res=70)
    tube([(-.9,-.28,.82),(.9,-.28,.82)],.04,gold())
    for x in(-1,1):
        with group((x*1.08,-.2,0),(0,0,-x*62)): box((x*-.48 if 0 else -x*.48,0,0),(.48,.06,1.2),d,.05); orb((-x*.85,-.1,0),.08,gold())
    box((0,.25,1.42),(1.2,.6,.1),w,.06); star((0,-.4,1.5),.26,.12,.08,gold(),.02); sculpt(lambda p:rbox(p,(0,.2,1.56),(1.1,.5,.08),.08)+.06*noise(p,6),(-1.3,-.6,1.3),(1.3,.9,1.8),snow())
if __name__=='__main__':
    for n in sys.argv[1:]:
        f,size,w,h,to,cy=T[n]; reset(); studio(max(1,size/2.1)); f(); cam((to[0],-10,to[2]+cy),to,ortho=size); shoot('t_'+n,w,h,40)
