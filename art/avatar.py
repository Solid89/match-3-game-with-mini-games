import sys; from sculpt import *
SKINS={'deep':'#5e3626','rich':'#7d4a33','warm':'#9c6446'}
SK=SKINS['rich']
skin=lambda: mat('skin',SK,rough=.5,coat=.10,sss=.08)
HZ=4.25
def headf(p):
    s=V(1,1,1)
    d=U(.22,egg(p,(0,.03,HZ+.08),(.72,.70,.70)),egg(p,(0,-.13,HZ-.26),(.55,.50,.46)),egg(p,(0,-.24,HZ-.55),(.24,.24,.18)))
    for x in(-1,1): d=smin(d,egg(p,(x*.33,-.42,HZ-.27),(.2,.2,.17)),.12)     # cheeks
    d=smin(d,egg(p,(0,-.665,HZ-.165),(.078,.070,.056)),.09)                    # nose: soft bridge, rounded tip, fuller sides
    for x in(-1,1): d=smin(d,egg(p,(x*.072,-.640,HZ-.180),(.048,.050,.040)),.06)
    return d
def surf(f,x,z,lo=-1.4,hi=0):
    ys=np.linspace(lo,hi,1500); d=f(np.stack([np.full(1500,x),ys,np.full(1500,z)],1)); return ys[np.argmax(d<0)]
def on(pts,f=headf,out=0): return [(x,surf(f,x,z)-out,z) for x,z in pts]
def face(expr):
    def blush(v):
        c=np.tile(np.array(lin(SK)),(len(v),1)); 
        for x in(-1,1):
            w=np.exp(-(((v[:,0]-x*.42)/.15)**2+((v[:,2]-(HZ-.25))/.10)**2))*(v[:,1]<0)*.34
            c=c*(1-w[:,None])+np.array(lin('#a03f3c'))*w[:,None]
        return c
    sculpt(headf,(-.9,-1,HZ-.9),(.9,.9,HZ+.9),mat('face','#ffffff',rough=.5,coat=.10,sss=.08,vcol=True),res=130,col=blush)
    for x in(-1,1): sculpt(lambda p:smax(egg(p,(x*.72,.02,HZ-.12),(.09,.13,.18)),-egg(p,(x*.80,-.05,HZ-.11),(.05,.08,.1)),.03),(x*.72-.2,-.3,HZ-.4),(x*.72+.2,.3,HZ+.2),skin(),res=50)
    dark=mat('lash','#140a08',rough=.4)
    for x in(-1,1):
        ex,ez=x*.285,HZ+.0; y=surf(headf,ex,ez)
        tilt=x*13
        if expr=='cheer':
            tube(on([(ex-.17,ez-.05),(ex-.1,ez+.08),(ex,ez+.12),(ex+.1,ez+.08),(ex+.17,ez-.05)],out=.015),.034,dark)
        else:
            orb((ex,y+.045,ez),1,mat('eyew','#ffffff',rough=.15,coat=1),s=(.180,.09,.215),rt=(0,0,tilt))
            dx=-x*.015; 
            orb((ex+dx,y+.006,ez-.005),1,mat('iris','#6b3413',rough=.1,coat=1),s=(.135,.068,.166),rt=(0,0,tilt))
            orb((ex+dx,y-.018,ez-.0),1,mat('pup','#120a08',rough=.08,coat=1),s=(.078,.054,.100),rt=(0,0,tilt))
            orb((ex+dx-.045,y-.066,ez+.062),.034,mat('hl','#ffffff',emit=1.2),n=16); orb((ex+dx+.04,y-.066,ez-.055),.017,mat('hl','#ffffff',emit=1.2),n=12)
            # upper lid + lashes
            L=[(ex-x*.165,ez+.115),(ex-x*.115,ez+.185),(ex-x*.02,ez+.226),(ex+x*.10,ez+.195),(ex+x*.18,ez+.09),(ex+x*.26,ez+.13)]
            tube([(a,surf(headf,a,b)-.045,b) for a,b in L],.027,dark,radii=[.4,.9,1.1,1.2,1.1,.15])
            for q in((.10,.17,.17,.25),(.16,.11,.245,.17)): 
                a=(ex+x*q[0],ez+q[1]);b=(ex+x*q[2],ez+q[3]); tube([(a[0],surf(headf,*a)-.04,a[1]),(b[0],surf(headf,*b)-.06,b[1])],.018,dark,radii=[1,.2])
        up={'happy':0,'worried':.0,'cheer':.06}[expr]; inn=.09 if expr=='worried' else 0
        B=[(x*.14,HZ+.355+up+inn),(x*.29,HZ+.40+up),(x*.45,HZ+.325+up-inn*.6)]
        tube(on(B,out=.012),.028,mat('brow','#1a0d0a',rough=.6),radii=[1.0,1.05,.35])
    lip=mat('lip','#9a3843',rough=.3,coat=.6); mz=HZ-.37
    if expr=='worried':
        tube(on([(-.10,mz-.05),(-.04,mz-.0),(.04,mz-.0),(.10,mz-.05)],out=.01),.034,lip,radii=[.4,1,1,.4])
    else:
        w,h=(.17,.13) if expr=='cheer' else (.155,.085)
        n=20; top=[(w*t,mz+.062*t*t-.02+.012) for t in np.linspace(-1,1,n)]; bot=[(w*t,mz+.062*t*t-.02+.012-h*math.sqrt(max(0,1-t*t))) for t in np.linspace(1,-1,n)][1:-1]
        ring_=top+bot; v=on(ring_,out=.012); c=(0,surf(headf,0,mz-.03)-.012,mz-.03)
        poly(v+[c],[(i,(i+1)%len(v),len(v)) for i in range(len(v))],mat('mouth','#7d1426',rough=.5))
        T=[(w*.86*t,mz+.062*t*t-.02+.010) for t in np.linspace(-1,1,n)]; T+=[(w*.8*t,mz+.062*t*t-.02-.028) for t in np.linspace(1,-1,n)]
        v=on(T,out=.022); poly(v+[(0,v[n//2][1],mz-.005)],[(i,(i+1)%len(v),len(v)) for i in range(len(v))],mat('teeth','#ffffff',rough=.2))
        tube(on(top[::3]+[top[-1]],out=.008),.024,lip,radii=[.35]+[1]*(len(top[::3])-1)+[.35]); tube(on(bot[::3]+[bot[-1]],out=.006),.033,lip)
HAIR='#120a08'
def spline(P,n=40):
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); out=[]
    for u in np.linspace(0,len(P)-1-1e-6,n):
        i=int(u); t=u-i; a,b,c,d=Q[i:i+4]; out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(out)
def strand(P,rs,m,flat=.62,k=5,tw=1.5,g=.09,out=(0,-1,0),n=48,seg=60):
    """A lock of hair: grooves run along its length; 'out' is the way its flat face looks."""
    C=spline(P,n); r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(rs)),rs); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]
    o=V(*out); v=[]; th=np.linspace(0,2*math.pi,seg+1)[:-1]
    for i in range(n):
        N=o-T[i]*(o@T[i]); N/=np.linalg.norm(N); B=np.cross(T[i],N); q=1-g*np.abs(np.sin(th*k/1+tw*i/n))**.6*1.2
        e=min(1,math.sin(min(1,(i+.6)/4)*math.pi/2)); v+=list(C[i]+(r[i]*e*q*np.cos(th))[:,None]*B+(r[i]*e*flat*q*np.sin(th))[:,None]*N)
    f=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)]
    f+=[tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))]; return poly(v,f,m,smooth=True)
def sweep(P,r,m,pat,n,seg=12):
    """Rope-like lock; pat(along,around) gives the relief."""
    C=spline(P,n); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))])
    N=np.cross(T,(0,1,.01)); N/=np.linalg.norm(N,axis=1)[:,None]; B=np.cross(T,N); th=np.linspace(0,2*math.pi,seg+1)[:-1]
    k=r*pat(L[:,None],th[None,:]); k*=np.minimum(1,np.minimum(np.arange(n)+.5,n-np.arange(n)-.5)/3)[:,None]
    v=C[:,None]+k[...,None]*(np.cos(th)[None,:,None]*N[:,None]+np.sin(th)[None,:,None]*B[:,None])
    f=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)]
    return poly(v.reshape(-1,3),f,m,smooth=True)
def plait(P,r,m):   # three-strand braid relief
    return sweep(P,r,m,lambda L,t:.72+.42*np.abs(np.sin(L*math.pi/(r*2.5)+np.abs(((t+math.pi/2)%math.pi)-math.pi/2)*1.0)),110)
def coils(pts,nrm,r,m,seed=0):   # many springy little curls, joined in one mesh
    R_=np.random.RandomState(seed); vs=[];fs=[];o=0; A,Bn=30,6
    for c,n in zip(pts,nrm):
        n=n+R_.normal(size=3)*.45; n/=np.linalg.norm(n); u=np.cross(n,R_.normal(size=3)); u/=np.linalg.norm(u); w=np.cross(n,u); q=r*R_.uniform(.8,1.25)
        a=np.linspace(0,2*math.pi*1.9,A); C=c+q*(np.cos(a)[:,None]*u+np.sin(a)[:,None]*w)*(1-.25*a/a[-1])[:,None]+n*(a/a[-1]-.4)[:,None]*q*1.3
        T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.cross(T,n); N/=np.linalg.norm(N,axis=1)[:,None]; B=np.cross(T,N); t=np.linspace(0,2*math.pi,Bn+1)[:-1]
        k=q*.40*np.sin(np.linspace(.12,math.pi-.12,A))**.4
        vs.append((C[:,None]+k[:,None,None]*(np.cos(t)[None,:,None]*N[:,None]+np.sin(t)[None,:,None]*B[:,None])).reshape(-1,3))
        fs+=[(o+i*Bn+j,o+i*Bn+(j+1)%Bn,o+(i+1)*Bn+(j+1)%Bn,o+(i+1)*Bn+j) for i in range(A-1) for j in range(Bn)]; o+=A*Bn
    return poly(np.concatenate(vs),fs,m,smooth=True)
def shell(c,r,n,keep):
    i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); t=math.pi*(1+5**.5)*i; d=np.stack([np.cos(t)*np.sin(ph),np.sin(t)*np.sin(ph),np.cos(ph)],1); p=V(*c)+d*V(*r); k=keep(p); return p[k],d[k]
def hoops(R=.15,z=-.40):
    for x in(-1,1): tube([(x*.80+R*.35*math.cos(a)*x,-.06+R*.75*math.cos(a),HZ+z+R*math.sin(a)) for a in np.linspace(0,2*math.pi,17)[:-1]],.026,gold(),closed=True)
def hair(kind):
    m=mat('hair',HAIR,rough=.5,coat=.12); cut=lambda p:egg(p,(0,-.90,HZ-.16),((.76,.62,.90) if kind=='puff' else (.72,.60,.83)))
    def cap_(grow,groove): return lambda p:smax(egg(p,(0,.05,HZ+.10),(.745+grow,.725+grow,.735+grow)),-cut(p),.04)+groove(p)
    if kind=='braids':
        rows=lambda p:.012*np.abs(np.sin(p[:,1]*16))*(p[:,2]>HZ)
        sculpt(cap_(.02,rows),(-1,-1,HZ-.9),(1,1.1,HZ+1.1),m,res=150); R_=np.random.RandomState(5); g=gold()
        for x in(-1,1):
            for layer,cnt in((0,13),(1,11)):
                for i in range(cnt):
                    u=i/(cnt-1); az=math.radians(-14+u*98); ca,sa=math.cos(az),math.sin(az); ph=math.radians(38+u*120); ro=.82+.10*layer; j=R_.uniform(-.03,.03,4)
                    y0,z0=.05-.76*math.cos(ph),HZ+.10+.79*math.sin(ph); fwd=max(0,.5-u)*.6; end=HZ-1.95-R_.uniform(0,.22)
                    P=[(x*.02,y0,z0),(x*(.40+.04*layer),.05-.66*math.cos(ph),HZ+.10+.70*math.sin(ph)+.03*layer),(x*ro*ca,ro*sa*.9+.02,HZ+.12),
                       (x*(ro+.08)*ca+x*.05+j[0],ro*sa*.9-fwd*.1,HZ-.45),(x*(ro+.10)*ca+x*.03+j[1],ro*sa*.8-fwd*.5,HZ-1.1),(x*(ro+.04)*ca+j[2],ro*sa*.75-fwd*.6,end)]
                    plait(P,.062,m)
                    if R_.rand()<.42:
                        C=spline(P,60); q=C[R_.choice((38,44,50))]; cyl(q,.078,.045,g,bevel=.012,n=20)
    if kind=='curls':
        sculpt(cap_(.06,lambda p:0*p[:,0]),(-1,-1,HZ-.9),(1,1.1,HZ+1.1),m,res=110)
        f=lambda p:U(.2,egg(p,(0,.16,HZ+.34),(1.12,.92,.98)),egg(p,(-.62,.10,HZ-.22),(.52,.62,.58)),egg(p,(.62,.10,HZ-.22),(.52,.62,.58)))
        face_=lambda p:egg(p,(0,-1.05,HZ-.20),(.72,1.0,.80)); g_=lambda p:smax(f(p),-face_(p),.10)+.07
        sculpt(g_,(-1.4,-1.1,HZ-1),(1.4,1.3,HZ+1.6),m,res=90)
        r=np.random.RandomState(2); C=r.uniform((-1.35,-1.1,HZ-.95),(1.35,.7,HZ+1.45),(60000,3)); d=g_(C); C=C[np.abs(d+.01)<.028]
        keep=[]                      # even spacing
        for c in C:
            if not keep or np.min(np.linalg.norm(np.array(keep)-c,axis=1))>.098: keep.append(c)
        K=np.array(keep); e=1e-3; G=np.stack([g_(K+e*np.eye(3)[i])-g_(K-e*np.eye(3)[i]) for i in range(3)],1); G/=np.linalg.norm(G,axis=1)[:,None]+1e-9
        coils(K,G,.088,m,1)
    if kind=='puff':
        slick=lambda p:.004*np.cos(np.arctan2(p[:,0],-(p[:,1]-.12))*46)
        sculpt(cap_(.015,slick),(-1,-1,HZ-.9),(1,1.1,HZ+1.1),mat('hairs',HAIR,rough=.28,coat=.5),res=190)
        c=(0,.10,HZ+1.10); orb(c,.52,m,s=(1.15,1,.86)); p,n=shell(c,(.65,.56,.49),400,lambda p:p[:,2]>HZ+.72); coils(p,n,.092,m,3)
        tube([(.36*math.cos(a),.10+.34*math.sin(a),HZ+.80) for a in np.linspace(0,2*math.pi,17)[:-1]],.075,gold(),closed=True)
        for x in(-1,1):              # laid edges
            S_=[((.46,.58),(.42,.49),(.35,.47),(.31,.52)),((.60,.40),(.58,.30),(.53,.27),(.49,.32))]
            for Q in S_: tube(on([(x*a,HZ+b) for a,b in Q],out=.006),.020,m,radii=[1.3,1,.8,.2])
    if kind=='curls':
        for x in(-1,1): tube([(x*.70+.11*math.cos(a),-.40,HZ-.46+.16*math.sin(a)) for a in np.linspace(0,2*math.pi,17)[:-1]],.026,gold(),closed=True)
    else: hoops()
SH=3.12
ARM_L=[(-.40,.02,SH),(-.80,.0,2.62),(-1.12,-.32,3.02)]   # raised, presenting
ARM_R=[(.40,.02,SH),(.88,.10,2.60),(.52,-.20,2.18)]      # hand on hip
def hand(c,d,m,side):
    c=V(*c); d=V(*d); d/=np.linalg.norm(d); u=np.cross(d,(0,1,0)); u/=np.linalg.norm(u); n=np.cross(u,d)
    P=[c+d*.10]; f=[]
    def g(p):
        q=cap(p,c,c+d*.13,.10,.115)
        for i,o in enumerate((-.10,-.035,.035,.10)):
            a=c+d*.17+u*o; b=a+d*(.17-.02*abs(i-1.4))+u*o*.45-n*.02; q=smin(q,cap(p,a,b,.042,.034),.03)
        return smin(q,cap(p,c+d*.04+u*side*.08,c+d*.15+u*side*.21,.046,.036),.04)
    sculpt(g,c-.5,c+.5,m,res=80)
def body(base=True):
    s=skin()
    f=lambda p:U(.10,cap(p,(0,.05,3.0),(0,-.0,3.75),.155,.15),egg(p,(0,.03,3.0),(.44,.24,.22)),egg(p,(0,-.02,2.8),(.36,.27,.3)),egg(p,(0,.02,2.4),(.27,.2,.35)))
    sculpt(f,(-.6,-.5,2),(.6,.5,3.8),s)
def arms(m,r=(.12,.105,.085),end=1.0):
    for A in(ARM_L,ARM_R):
        a,b,c=[V(*q) for q in A]; c=b+(c-b)*end; g=lambda p,a=a,b=b,c=c:path(p,[a,b,c],r,.05)
        lo=np.minimum(np.minimum(a,b),c)-.25; hi=np.maximum(np.maximum(a,b),c)+.25; sculpt(g,lo,hi,m,res=100)
def hands(m):
    a,b=V(*ARM_L[1]),V(*ARM_L[2]); hand(b,(b-a)+V(-.12,-.05,.12),m,1)
    a,b=V(*ARM_R[1]),V(*ARM_R[2]); hand(b,(b-a)*.6+V(-.05,-.05,-.25),m,-1)
def legs(m,r=(.19,.145,.105),z0=.35):
    for x in(-1,1): sculpt(lambda p:path(p,[(x*.17,.02,1.95),(x*.20,-.03,1.15),(x*.22,.04,z0)],r,.08),(x*.2-.4,-.4,z0-.2),(x*.2+.4,.4,2.2),m,res=130)
def boots(c,h=.8,trim=None):
    m=candy(c,rough=.3,coat=.6,sss=0)
    for x in(-1,1):
        X=x*.22; f=lambda p:smax(U(.09,cap(p,(X,.04,.25),(X*.98,.02,h),.125,.17),egg(p,(X+x*.03,-.14,.15),(.135,.27,.13))),-(p[:,2]-.055),.02)
        f2=lambda p:smax(f(p),p[:,2]-h,.03); sculpt(f2,(X-.35,-.5,0),(X+.35,.4,h+.1),m,res=100)
        box((X+x*.02,-.12,.035),(.13,.24,.03),matte('#3a2420'),.03); box((X,.1,.07),(.09,.08,.07),matte('#3a2420'),.02)
        if trim: sculpt(lambda p:disc(p,(X*.98,.02,h),.24,.10,.09,ax=2)+.018*noise(p,30),(X-.35,-.35,h-.2),(X+.35,.35,h+.2),snow(),res=80)
def skirtf(p,z0,z1,r0,r1,w=.03,k=10,th=.03):
    t=np.clip((z1-p[:,2])/(z1-z0),0,1); a=np.arctan2(p[:,1],p[:,0]); R=r1+(r0-r1)*t**.8+w*t*np.cos(a*k)
    r=np.hypot(p[:,0],p[:,1]*1.18); return smax(smax(r-R,p[:,2]-z1,.03),z0-p[:,2],.04)*.8
def outfit(k):
    body()
    if k=='coat':
        c=cloth('#b5102a'); fur=snow()
        arms(c,(.185,.16,.15),.9); hands(candy('#2b2130',rough=.5,coat=.1)); legs(matte('#33263a',rough=.5)); boots('#7a3b22',.85,True)
        t=lambda p:U(.12,egg(p,(0,.03,2.98),(.52,.32,.28)),egg(p,(0,-.02,2.75),(.43,.34,.34)),egg(p,(0,.02,2.38),(.34,.27,.3)))
        f=lambda p:smin(t(p),skirtf(p,1.45,2.42,.66,.32,.035,9),.08); sculpt(f,(-.9,-.8,1.4),(.9,.8,3.4),c,res=170)
        for z,R,r in((1.47,.63,.09),): 
            q=np.linspace(0,2*math.pi,60)[:-1]; pts=[((R+.035*math.cos(a*9))*math.cos(a),(R+.035*math.cos(a*9))*math.sin(a)/1.18,z) for a in q]; 
            sculpt(lambda p:np.min([np.linalg.norm(p-V(*w),axis=1) for w in pts],0)-r+.02*noise(p,28),(-.85,-.75,z-.15),(.85,.75,z+.15),fur,res=150)
        sculpt(lambda p:U(.05,ring(p*V(1,1.15,1),(0,-.02,3.30),.27,.145,ax=2),egg(p,(0,-.3,3.16),(.17,.1,.14)))+.022*noise(p,28),(-.6,-.6,3.0),(.6,.6,3.6),fur,res=110)
        for A,s in((ARM_L,1),(ARM_R,1)):
            b,e=V(*A[1]),V(*A[2]); u=(e-b)/np.linalg.norm(e-b); q=b+(e-b)*.9; sculpt(lambda p:cap(p,q-u*.04,q+u*.04,.175)+.02*noise(p,30),q-.35,q+.35,fur,res=70)
        sculpt(lambda p:smax(ring(p*V(1,1.2,1),(0,.0,2.42),.345,.07,ax=2),np.abs(p[:,2]-2.42)-.065,.02),(-.5,-.5,2.3),(.5,.5,2.55),matte('#3a1d22'),res=100); 
        with group((0,-.345,2.42)): tube([(-.09,0,-.08),(.09,0,-.08),(.09,0,.08),(-.09,0,.08)],.022,gold(),closed=True)
        for z in(2.62,2.82,3.0): 
            y=surf(t,.0,z); orb((0,y-.01,z),.045,gold(),s=(1,.6,1),n=20)
    if k=='party':
        arms(skin()); hands(skin()); legs(skin(),z0=.2)
        r=np.random.RandomState(1); c=mat('satin','#f59a0c',rough=.25,coat=.5,sheen=.3,metal=.25)
        t=lambda p:U(.10,egg(p,(0,-.03,2.80),(.40,.315,.27)),egg(p,(0,.02,2.38),(.295,.235,.33)))
        bod=lambda p:smax(t(p),p[:,2]-2.97+.05*np.cos(p[:,0]*9),.03)
        f=lambda p:smin(bod(p),skirtf(p,1.12,2.36,.80,.27,.06,11),.07); sculpt(f,(-1,-.9,1.05),(1,.9,3.1),c,res=190)
        for x in(-1,1): tube([(x*.24,surf(t,x*.24,2.88),2.88),(x*.28,-.23,3.05),(x*.27,-.05,3.19),(x*.25,.2,3.05)],.028,c)
        for i in range(260):  # sequins
            x=r.uniform(-.75,.75); z=r.uniform(1.2,2.9); y=surf(f,x,z)
            if y>-1.3 and y<-.05: orb((x,y-.004,z),.018 if z<2.3 else .022,gold('#fff0b0',metal=.5),n=8)
        sculpt(lambda p:ring(p*V(1,1.2,1),(0,.0,2.40),.29,.04,ax=2),(-.5,-.5,2.3),(.5,.5,2.5),gold(),res=90)
        for x in(-1,1):
            X=x*.22; m=gold(); sculpt(lambda p:smax(egg(rot(p,-14,0,(X,-.05,.15)),(X+x*.015,-.08,.11),(.105,.33,.085)),p[:,2]-.16-.35*np.abs(p[:,1]+.02),.02),(X-.3,-.5,0),(X+.3,.4,.5),m,res=90); cyl((X,.14,.09),.03,.09,m,R2=.05,bevel=.005); tube([(X-.12,.02,.33),(X,-.09,.33),(X+.12,.02,.33),(X,.12,.33)],.022,m,closed=True)
        tube([(.24*math.cos(a),-.02+.25*math.sin(a),3.27-.10*(math.sin(a)<0)*abs(math.sin(a))) for a in np.linspace(0,2*math.pi,17)[:-1]],.026,mat('pearl','#fff6ec',rough=.15,coat=1),closed=True)
    if k=='puffer':
        c=mat('puff','#dd1a70',rough=.24,coat=.7,sheen=.2); w=cloth('#e6d6bd')
        for A in(ARM_L,ARM_R):
            a,b_,e=[V(*q) for q in A]; pts=[a+(b_-a)*t for t in(.12,.45,.78)]+[b_+(e-b_)*t for t in(.12,.45,.76)]; dr=[b_-a]*3+[e-b_]*3
            def g(p,pts=pts,dr=dr):
                q=9
                for c0,d0 in zip(pts,dr): u=d0/np.linalg.norm(d0); q=smin(q,cap(p,c0-u*.035,c0+u*.035,.205),.025)
                return q
            sculpt(g,np.minimum(np.minimum(a,b_),e)-.3,np.maximum(np.maximum(a,b_),e)+.3,c,res=110)
            u=(e-b_)/np.linalg.norm(e-b_); q=b_+(e-b_)*.95; sculpt(lambda p:cap(p,q-u*.04,q+u*.04,.125),q-.3,q+.3,w,res=50)
        hands(skin()); legs(cloth('#2f4f9e',bump=.1),(.25,.175,.13)); boots('#e6d6bd',.62)
        sculpt(lambda p:U(.1,egg(p,(0,.03,2.75),(.38,.29,.55)),egg(p,(0,-.03,2.82),(.40,.33,.30)),egg(p,(0,.02,2.2),(.36,.28,.3)),cap(p,(0,.0,3.0),(0,-.02,3.40),.2,.2)),(-.6,-.5,1.9),(.6,.5,3.7),w,res=100)
        sculpt(lambda p:U(.1,egg(p,(0,.02,2.12),(.385,.30,.27))),(-.6,-.5,1.8),(.6,.5,2.5),cloth('#2f4f9e',bump=.1),res=80)
        def jk(p):
            q=9
            for z,R_ in((2.42,.44),(2.60,.47),(2.78,.49),(2.96,.48),(3.12,.41)): q=smin(q,egg(p,(0,.02,z),(R_,R_*.80,.155)),.03)
            q=smin(q,ring(p*V(1,1.1,1),(0,.02,3.30),.27,.125,ax=2),.04)
            return smax(q,-(np.abs(p[:,0])-(.075+.14*np.clip(p[:,2]-2.4,0,1)))*1.0 if 0 else -np.maximum(np.abs(p[:,0])-(.07+.13*np.clip(p[:,2]-2.35,0,1.1)),p[:,1]+.05),.03)
        sculpt(jk,(-.75,-.65,2.2),(.75,.65,3.6),c,res=170)
        tube([(-.13,-.34,2.38),(0,-.36,2.36),(.13,-.34,2.38)],.03,gold()); star((.0,-.385,2.80),.11,.05,.03,gold(),.01)
        t_=[(.20*math.cos(a),-.03+.24*math.sin(a),3.18-.16*(math.sin(a)<0)*abs(math.sin(a))) for a in np.linspace(0,2*math.pi,17)[:-1]]; tube(t_,.024,gold(),closed=True)
def hat(k):
    if k=='coat':
        c=cloth('#b5102a'); f=lambda p:U(.05,egg(rot(p,-14,1,(0,0,HZ+.7)),(-.14,-.06,HZ+1.0),(.80,.80,.25)),cap(p,(-.36,-.06,HZ+1.22),(-.39,-.06,HZ+1.34),.045)); sculpt(f,(-1.2,-1,HZ+.4),(1.2,1.2,HZ+1.4),c,res=130)
        star((.40,-.70,HZ+.86),.12,.055,.04,gold(),.01,rt=(-15,0,30))
def scene(hk,ok,expr='happy'):
    reset('#fff0e4',.85); studio(1.6,(0,0,2.8),.82); area((-.8,-7,3.9),(0,0,4.0),2.5,210,'#fff0e2'); area((3.5,-5,4.5),(0,0,4),2.5,110,'#ffeedd'); face(expr); hair(hk); outfit(ok)
    if hk=='braids': hat(ok)
if __name__=='__main__':
    # usage: avatar.py full|bust hair outfit expr [samples]
    k,h,o,e,sk=sys.argv[1:6]; n=int(sys.argv[6]); SK=SKINS[sk]
    scene(h,o,e)
    if k in('full','both'): cam((0,-14,3.6),(0,0,3.0),ortho=6.6); shoot(f'a_{h}_{o}_{e}_{sk}',440,880,n)
    if k in('bust','both'): cam((0,-14,4.7),(0,0,4.35),ortho=2.95); shoot(f'b_{h}_{o}_{e}_{sk}',480,480,n)
