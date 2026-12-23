from paint import *; P={}
def piece(size=2.25,w=300,cam_z=2.4,to=(0,0,0),h=None):
    def d(f): P[f.__name__]=(f,size,w,cam_z,to,h or w); return f
    return d
@piece()
def flower():
    def petal(p,a):
        q=rot(p,a); r=egg(q,(0,-.02,.56),(.43,.17,.46)); return smax(r,-(egg(q,(0,-.42,.62),(.26,.26,.36))),.10)
    f=lambda p: np.minimum.reduce([petal(p,a+0) for a in range(0,360,72)])
    def col(v):
        r=np.hypot(v[:,0],v[:,2]); t=np.clip(r/1.0,0,1)[:,None]; a=np.arctan2(v[:,0],v[:,2]); vein=(.5+.5*np.cos(a*35))[:,None]*.12*(1-t)
        return np.clip(np.array(lin('#c22d63'))*(1-t)+np.array(lin('#f283a6'))*t-vein*.3,0,1)
    sculpt(f,(-1.1,-.4,-1.1),(1.1,.4,1.1),paint(vcol=True,rough=.5,spec=.35,var=.12,bump=.1,ao=.75),res=170,col=col)
    orb((0,-.16,0),.17,paint('#e8a93a'),s=(1,.6,1))
    for i in range(12): a=i*math.pi/6; R=.30 if i%2 else .36; tube([(0,-.18,0),(R*.6*math.cos(a),-.30,R*.6*math.sin(a)),(R*math.cos(a),-.28,R*math.sin(a))],.018,paint('#f7d98a')); orb((R*math.cos(a),-.29,R*math.sin(a)),.05,paint('#f2b33a',edge=.8),n=14)
@piece()
def button():
    def f(p):
        d=disc(p,(0,.05,0),.94,.2,.13); d=smax(d,-disc(p,(0,-.24,0),.64,.16,.08),.07); 
        for x in(-.18,.18):
            for z in(-.18,.18): d=smax(d,-cap(p,(x,-1,z),(x,.05,z),.095),.04)
        return d
    sculpt(f,(-1,-.5,-1),(1,.5,1),paint('#dd9422',rough=.42,spec=.5,var=.22,edge=.6,ao=.8,bump=.12),res=150)
@piece()
def spool():
    for z in(-.74,.74): cyl((0,0,z),.70,.15,wood('#c98d4e','x'),bevel=.07)
    cyl((0,0,.90),.17,.012,paint('#5a3318'),bevel=.004)
    r=np.random.RandomState(1); cs=['#1c7d7d','#239191','#166a6e','#2a9c98']
    for i in range(17): z=-.55+i*.069; orb((0,0,z),1,paint(cs[i%4],rough=.5,spec=.4,var=.3,edge=.5,bump=0),s=(.55+r.uniform(-.012,.02),.55,.082),rt=(r.uniform(-2.5,2.5),r.uniform(-3,3),0),n=40)
@piece()
def drop():
    f=lambda p:U(.10,ball(p*V(1,1.35,1),(0,0,-.32),.64),cap(p*V(1,1.35,1),(0,0,-.1),(0,0,.93),.46,.015))*.72
    def col(v): t=np.clip((v[:,2]+.95)/1.9,0,1)[:,None]; g=np.array(lin('#5cc2f2'))*(1-t)+np.array(lin('#1767b4'))*t; e=np.clip(np.hypot(v[:,0],v[:,2]+.3)/.72,0,1)[:,None]**3; return g*(1-.45*e)
    sculpt(f,(-.8,-.7,-1.05),(.8,.7,1.05),paint(vcol=True,rough=.12,spec=.7,coat=.7,var=.1,bump=0,ao=.2,edge=0),res=120,col=col)
    for x,z,s,q in((-.24,-.10,(.07,.03,.20),18),(.22,-.62,(.17,.03,.05),-28)): orb((x,surfy(f,x,z)-.0,z),1,paint('#e8f8ff',emit=.9,ao=0,edge=0,var=0),s=s,rt=(0,q,0),n=20)
def surfy(f,x,z,lo=-1.5): ys=np.linspace(lo,.2,1200); d=f(np.stack([np.full(1200,x),ys,np.full(1200,z)],1)); return ys[np.argmax(d<0)]
@piece()
def bow():
    m=paint('#7d35a0',rough=.42,spec=.45,var=.2,edge=.6,ao=.85,bump=.08)
    for s in(-1,1):
        def loop(p,s=s):
            q=p*V(s,1,1); x=np.clip(q[:,0],0,1.05); zc=.24+.16*x; d=U(.12,cap(q*V(1,0,1),(.05,0,.2),(.60,0,.42),.13,.40),cap(q*V(1,0,1),(.05,0,.2),(.62,0,.22),.13,.34)); 
            out=smax(d,np.abs(q[:,1]+.02)-.19,.16); out=smax(out,-egg(q,(.66,-.32,.33),(.26,.17,.17)),.10); a=np.arctan2(q[:,2]-.2,q[:,0]); return (out+.030*np.cos(a*13)*np.clip(1-x*.9,0,1))*.6
        sculpt(loop,(-1.1,-.5,-.6),(1.1,.5,1.1),m,res=130)
        def tail(p,s=s):
            q=p*V(s,1,1); t=np.clip((.12-q[:,2])/1.0,0,1); xc=.08+.52*t; hw=.12+.17*t; d=np.maximum(np.abs(q[:,0]-xc)-hw,np.maximum(q[:,2]-.12,-.86+.18*np.abs(q[:,0]-xc)/hw*-1+.18-q[:,2]))
            return smax(d,np.abs(q[:,1]+.02-.06*np.cos(t*5))-.07,.05)*.6
        sculpt(tail,(-1.1,-.4,-1.1),(1.1,.4,.3),m,res=120)
    sculpt(lambda p:rbox(p,(0,-.14,.20),(.17,.20,.22),.13)+.012*np.cos(p[:,0]*38),(-.3,-.5,-.2),(.3,.3,.6),m,res=60)
@piece()
def hydra(): hydrangea((0,0,.08),.80,'lilac',3)
@piece()
def i_gem():
    n=6; a=[math.pi/2+i*math.pi/3 for i in range(n)]; O=[(.95*math.cos(t),0,.98*math.sin(t)) for t in a]; I=[(.48*math.cos(t+math.pi/6),-.36,.48*math.sin(t+math.pi/6)) for t in a]; cs=['#f6d04c','#f08a3c','#ee5f7c','#8a55d8','#3f9be8','#49c48a']
    for i in range(n):
        j=(i+1)%n; poly([O[i],O[j],I[i]],[(0,1,2)],paint(cs[i],rough=.15,coat=.5,var=.12,bump=0,emit=.12)); poly([I[i],O[j],I[j]],[(0,1,2)],paint(cs[(i+3)%6],rough=.15,coat=.5,var=.12,bump=0,emit=.2))
        poly([I[i],I[j],(0,-.46,0)],[(0,1,2)],paint(['#fff3cf','#ffd6de','#dcc9ff','#cdeaff','#d4ffe2','#fff'+'fff'][i],rough=.15,coat=.5,var=.08,bump=0,emit=.25))
        for q in((O[i],O[j]),(I[i],I[j]),(O[i],I[i]),(I[i],O[j]),(I[i],(0,-.46,0))): tube([q[0],q[1]],.014,paint('#fff4d8',emit=.3,bump=0))
@piece()
def i_ripper():
    with group((-.05,0,-.05),(0,42,0)):
        cyl((0,0,-.58),.17,.50,paint('#b01e3c',rough=.35,spec=.5,edge=.6),R2=.22,bevel=.10); cyl((0,0,-.02),.20,.09,brass()); cyl((0,0,.09),.15,.04,brass()); m=paint('#c9ccd4',rough=.25,metal=.7,edge=.6,bump=0)
        tube([(0,0,.1),(0,0,.55),(.02,0,.8),(-.04,0,1.18)],.07,m,radii=[1.1,1,.9,.25]); tube([(0,0,.55),(.22,0,.62),(.30,0,.80),(.29,0,.98)],.062,m,radii=[1,.9,.8,.6]); orb((.29,0,1.0),.085,paint('#c81e2e'))
@piece(cam_z=5.5,size=2.6,to=(0,0,.22))
def i_compact():
    f=lambda p:smax(disc(p,(0,0,-.35),.84,.17,.12,ax=2),-disc(p,(0,0,-.16),.68,.1,.03,ax=2),.04); sculpt(f,(-1,-1,-.7),(1,1,0),brass(),res=110); cyl((0,0,-.27),.67,.05,paint('#d9808f',rough=.9,var=.2)); 
    with group((0,.72,.42),(18,0,0)):
        sculpt(lambda p:smax(disc(p,(0,0,0),.80,.10,.08),-disc(p,(0,-.12,0),.66,.08,.03),.03),(-1,-.3,-1),(1,.3,1),brass(),res=110); cyl((0,-.03,0),.66,.03,paint(CREAM),r=(90,0,0))
        for i in range(6): a=i*math.pi/3; orb((.27*math.cos(a),-.08,.27*math.sin(a)),.22,paint('#fffaf0'),s=(1,.18,.55),rt=(0,-math.degrees(a),0),n=24)
        orb((0,-.12,0),.09,brass(),n=20)
@piece()
def i_swap():
    m=brass('#e0a436')
    def f(p):
        x,z=p[:,0],p[:,2]; r=np.hypot(x-.0,z); a=ring(p*V(1,1,1),(0,0,0),.52,.15); a=smax(a,-(x+.0+0*z),.02) if 0 else a
        band=np.maximum(np.abs(np.hypot(x+.10,z)-.50)-.14,x-.12); 
        def head(cx,cz): return np.maximum(np.abs(z-cz)-(.36-(x-cx)*.72),-(x-cx))
        d=np.minimum(band,np.minimum(np.maximum(head(.12,.50),x-.75),np.maximum(head(.12,-.50),x-.75))); return smax(d,np.abs(p[:,1])-.13,.09)*.75
    sculpt(f,(-.9,-.3,-1),(.9,.3,1),m,res=150)
@piece()
def lamb():
    wc=['#f3e6d2','#e6d5bd','#fff4e2']; sk=paint('#efcdb8',var=.14); w=None
    B=(-.18,.1,-.16); HD=V(.44,-.12,.42)
    def wool(c,R,n,s,seed): 
        d=sph(n); c=V(*c); R=V(*R); 
        from scipy.spatial import cKDTree; T=cKDTree(c+d*R*.97+np.random.RandomState(seed).normal(size=(n,3))*.012)
        def f(p): D,_=T.query(p,k=3); e=np.exp(-D*26); return np.minimum(-np.log(e.sum(1))/26-s*.92,egg(p,tuple(c),tuple(R*.95)))
        sculpt(f,c-R-.2,c+R+.2,paint('#fff3e0',var=.08,scale=2,ao=.75,edge=.1,bump=.5),res=130)
    wool(B,(.58,.44,.44),150,.10,1)
    for x,y in((-.52,-.12),(-.38,.25),(.14,-.12),(.02,.25)): cyl((x,y,-.70),.085,.20,paint('#ead2bd'),bevel=.03,n=20); cyl((x,y,-.90),.095,.06,paint('#5b3b30'),bevel=.03,n=20)
    sculpt(lambda p:U(.10,egg(p,HD,(.34,.32,.34)),egg(p,HD+V(.13,-.20,-.13),(.21,.20,.17))),HD-.7,HD+.7,sk,res=90); wool(HD+V(-.05,.05,.25),(.29,.26,.16),48,.082,2)
    for s in(-1,1):
        orb(HD+V(s*.42-.02,.02,.04),.21,sk,s=(1,.35,.48),rt=(0,s*22,0)); orb(HD+V(s*.42-.02,-.05,.04),.15,paint('#dc9a94'),s=(1,.3,.42),rt=(0,s*22,0))
        e=HD+V(.08+s*.155,-.30+(.02 if s>0 else 0),.03); orb(e,.082,paint('#2a1712',rough=.15,spec=.8,coat=.8,bump=0,edge=0),s=(.85,.6,1.1)); orb(e+V(-.02,-.055,.035),.024,paint('#ffffff',emit=1,ao=0),n=10)
    orb(HD+V(.15,-.42,-.09),.05,paint('#b8706c'),s=(1.3,.6,.7)); tube([HD+V(.06,-.39,-.20),HD+V(.15,-.40,-.235),HD+V(.25,-.37,-.19)],.012,paint('#6b3a34'))
    sculpt(lambda p:ring(rot(p,-18,1,(.34,0,.1)),(.36,-.05,.10),.25,.065,ax=2),(-.1,-.5,-.3),(.8,.4,.5),cloth(BERRY),res=70)
    for s in(-1,1): orb((.40+s*.12,-.34,.06),.13,cloth(BERRY),s=(1,.45,.65),rt=(0,s*24,0))
    orb((.40,-.38,-.10),.085,brass()); 
def coil(pts,nrm,r,m,cols,seed=0,turns=1.8,thick=.42,lift=1.2,jit=.45,squash=1.0,A=26,Bn=6):
    R_=np.random.RandomState(seed); vs=[];fs=[];cs=[];o=0
    for c,n in zip(pts,nrm):
        n=np.array(n)+R_.normal(size=3)*jit; n/=np.linalg.norm(n); u,w,_=frame(n,R_.uniform(0,6.3)); q=r*R_.uniform(.75,1.3); a=np.linspace(0,2*math.pi*turns,A); C=c+q*(np.cos(a)[:,None]*u+np.sin(a)[:,None]*w)*(1-.3*a/a[-1])[:,None]+n*(a/a[-1]-.4)[:,None]*q*lift
        T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.cross(T,n); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9; B=np.cross(T,N); t=np.linspace(0,2*math.pi,Bn+1)[:-1]; k=q*thick*np.sin(np.linspace(.1,math.pi-.1,A))**.45
        vs.append((C[:,None]+k[:,None,None]*(np.cos(t)[None,:,None]*N[:,None]+np.sin(t)[None,:,None]*B[:,None])).reshape(-1,3)); cs.append(np.tile(np.array(lin(cols[R_.randint(len(cols))]))*R_.uniform(.85,1.12),(A*Bn,1)))
        fs+=[(o+i*Bn+j,o+i*Bn+(j+1)%Bn,o+(i+1)*Bn+(j+1)%Bn,o+(i+1)*Bn+j) for i in range(A-1) for j in range(Bn)]; o+=A*Bn
    return bulk(vs,fs,m,cs)
def hedge(w,h=1,seed=0,fl=3):
    r=np.random.RandomState(seed); W=w-.03; H=h-.03; box((0,.35,0),(W-.12,.3,H-.12),paint('#2c4a1e'),.15); n=int(430*w*h); Pp=np.stack([r.uniform(-W+.06,W-.06,n),r.uniform(-.12,.1,n),r.uniform(-H+.08,H-.06,n)],1); e=np.maximum(np.abs(Pp[:,0])/W,np.abs(Pp[:,2])/H); Pp[:,1]+=.35*e**5
    N=np.stack([Pp[:,0]/W*.7*(e>.7),-np.ones(n),Pp[:,2]/H*.8*(e>.7)+.35],1); leaves(Pp,N,.25,['#5f8f2e','#4a7a28','#78a83a','#8dbb48','#3f6b25'],seed,.55)
    for i in range(fl): x=(-W+.5)+(2*W-1)*(i+.5)/fl+r.uniform(-.12,.12); daisy((x,-.34,r.uniform(-H+.6,H-.5)),.26,r)
def daisy(c,s,r):
    a0=r.uniform(0,1)
    for i in range(5): a=a0+i*2*math.pi/5; orb(V(*c)+V(s*.55*math.cos(a),0,s*.55*math.sin(a)),s*.44,paint('#fbf3e2',var=.1),s=(1,.3,.82),rt=(0,-math.degrees(a),0),n=16)
    orb(V(*c)+V(0,-.05,0),s*.24,paint('#e3a02e'),n=14)
@piece(size=2.1)
def hedge1(): hedge(1,1,1,1)
@piece(size=4.2,w=560,h=300)
def hedge2(): hedge(2,1,2,2)
@piece(size=6.3,w=840,h=300)
def hedge3(): hedge(3,1,3,3)
@piece(size=4.4,w=600)
def pen():   # lamb pen: hedge ring around grass
    box((0,.55,0),(1.95,.05,1.95),paint('#5d8a2f',var=.4,scale=3,bump=.6),.1); r=np.random.RandomState(5); n=2600; x,z=r.uniform(-2,2,(2,n)); k=np.maximum(abs(x),abs(z))>1.52; x,z=x[k],z[k]; P_=np.stack([x,r.uniform(-.25,.15,len(x)),z],1); leaves(P_,np.stack([x*.3,-np.ones(len(x)),z*.3+.3],1),.25,['#5f8f2e','#4a7a28','#78a83a','#8dbb48','#3f6b25'],3,.5)
    for q in((-1.75,1.2),(1.7,1.72),(1.72,-1.0),(-.6,-1.76)): daisy((q[0],-.42,q[1]),.24,r)
@piece(size=4.0,w=520,h=480)
def gate():
    for s in(-1,1): box((s*1.25,0,-.1),(.20,.20,1.25),wood(OAK),.05); cyl((s*1.25,0,1.18),.24,.06,brass(),bevel=.03); orb((s*1.25,0,1.42),.22,brass())
    for i in range(7): x=-.93+i*.31; h=.95+.22*math.cos(x*1.4); box((x,.03,-.35+h*.0),(.145,.07,h),wood('#9a6236'),.03)
    for z in(-.95,.35): box((0,-.08,z),(1.06,.06,.12),wood(DARKOAK,'x'),.03)
    tube([(-1.05,-.05,.62),(-.5,-.05,.93),(0,-.05,1.0),(.5,-.05,.93),(1.05,-.05,.62)],.085,wood(DARKOAK,'x')); quilt((0,-.18,-.28),.62)
    for x,k in((-1.55,'pink'),(1.62,'pink'),(1.25,'lilac'),(-1.2,'lilac')): hydrangea((x,-.5,-1.2+.3*(abs(x)>1.4)),.27,k,int(x*10)%7)
def quilt(c,s,star=(BERRY,TEAL)):
    c=V(*c); box(c,(s,.03,s),cloth(CREAM),.02); box(c+V(0,.02,0),(s*1.09,.02,s*1.09),cloth(WINE),.02)
    for i in range(8): a0=i*math.pi/4; a1=a0+math.pi/8; a_=a0-math.pi/8; q=lambda t,r:c+V(r*s*math.cos(t),-.045,r*s*math.sin(t)); poly([q(a0,0),q(a_,.42),q(a0,.86),q(a1,.42)],[(0,1,2,3)],cloth(star[i%2]))
if __name__=='__main__':
    for n in sys.argv[1:] or list(P):
        f,size,w,z,to,h=P[n]; begin(); sunlight(max(1,size/2.25)); f(); cam((to[0],-10,to[2]+z),to,ortho=size); snap(n,w*2,h*2,24,r=2)
        im=Image.open(f'{OUT}/{n}.png'); im.resize((w,h),Image.LANCZOS).save(f'{OUT}/{n}.png')
