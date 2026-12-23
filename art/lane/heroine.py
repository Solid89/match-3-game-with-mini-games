from paint import *; from pieces import coil,surfy
SKINS={'deep':'#5a3222','rich':'#7f4a30','warm':'#a4694a'}; SK=SKINS['rich']
def spl(P,n):
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]
    for u in np.linspace(0,len(P)-1-1e-6,n): i=int(u);t=u-i;a,b,c,d=Q[i:i+4]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
def ribbon(P,w,m,out=(0,-1,0),th=.012,n=50,curl=0):
    """flat strip of cloth along P; 'out' (or one per point) is where its face looks"""
    C=spl(P,n); W=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(w)),w); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; O=np.array(out,float); O=np.tile(O,(n,1)) if O.ndim==1 else spl(O,n); v=[]
    for i in range(n):
        N=O[i]-T[i]*(O[i]@T[i]); N/=np.linalg.norm(N); B=np.cross(T[i],N)
        for x,y in((-1,-1),(-.5,-1),(0,-1),(.5,-1),(1,-1),(1,1),(0,1),(-1,1)): v.append(C[i]+B*W[i]*x-N*(y*th+curl*W[i]*x*x))
    f=[(i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j) for i in range(n-1) for j in range(8)]+[tuple(range(8))[::-1],tuple(range((n-1)*8,n*8))]
    return poly(v,f,m,.006,smooth=True)
EX,EZ=.215,.0
def lipsf(p): return np.minimum(np.minimum(cap(p,(0,-.598,-.338),(.158,-.500,-.318),.036,.012),cap(p,(0,-.598,-.338),(-.158,-.500,-.318),.034,.012)),path(p,[(-.115,-.525,-.366),(0,-.588,-.402),(.115,-.525,-.366)],[.014,.043,.014],.02))
def headf(p,smile=1):
    q=np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],1)
    d=U(.20,egg(p,(0,.10,.16),(.555,.62,.60)),egg(p,(0,-.10,-.20),(.395,.45,.47)))
    d=smin(d,egg(p,(0,-.38,-.55),(.15,.13,.115)),.17); d=smin(d,cap(q,(.40,.02,-.26),(.13,-.32,-.55),.09,.07),.14)
    d=smin(d,egg(q,(.29,-.35,-.17),(.15,.145,.14)),.16); d=smin(d,cap(q,(0,-.475,.15),(.28,-.40,.155),.06,.05),.10)
    d=smax(d,-egg(q,(EX,-.61,EZ+.025),(.135,.10,.060)),.09)
    d=smin(d,cap(p,(0,-.49,.08),(0,-.625,-.15),.030,.050),.075); d=smin(d,egg(p,(0,-.645,-.180),(.064,.058,.050)),.05); d=smin(d,egg(q,(.070,-.585,-.196),(.045,.055,.038)),.035)
    d=smax(d,-egg(q,(.036,-.630,-.232),(.022,.032,.013)),.014)
    d=smin(d,egg(p,(0,-.46,-.36),(.19,.11,.13)),.09); d=smin(d,lipsf(p),.022)
    d=smax(d,-path(p,[(-.190,-.48,-.288),(-.08,-.60,-.360),(0,-.625,-.368),(.08,-.60,-.360),(.190,-.48,-.288)],[.006,.009,.009,.009,.006],.01),.012)
    return smin(d,lidf(q),.040)
def up(x): return .092*(1-(x/.128)**2)
def lo(x): return -.056*(1-(x/.128)**2)
EC=(EX,-.415,EZ); ER=.158
def lidf(q):
    b=ball(q,EC,ER+.017); a=math.radians(7); x=q[:,0]-EC[0]; z=q[:,2]-EC[2]; X=x*math.cos(a)+z*math.sin(a); Z=-x*math.sin(a)+z*math.cos(a)
    op=np.maximum(Z-up(X),lo(X)-Z); return smax(b,-op,.010)
def lidpt(s,X,top=True,off=.02):
    a=math.radians(7); Z=up(X) if top else lo(X); x=X*math.cos(a)-Z*math.sin(a); z=X*math.sin(a)+Z*math.cos(a); y=-math.sqrt(max(1e-4,(ER+off)**2-x*x-z*z)); return (s*(EC[0]+x),EC[1]+y,EC[2]+z)
def facecol(v):
    b=np.array(lin(SK)); c=np.tile(b,(len(v),1)); q=np.abs(v[:,0]); front=v[:,1]<-.1
    def tint(h,w): 
        nonlocal c; w=np.clip(w,0,1)[:,None]; c=c*(1-w)+np.array(lin(h))*w
    tint('#a8432f',np.exp(-(((q-.31)/.13)**2+((v[:,2]+.14)/.09)**2))*front*.40); tint('#9a3f30',np.exp(-((v[:,0]/.09)**2+((v[:,2]+.18)/.07)**2))*front*.22)
    tint('#c98a5e',np.exp(-((v[:,0]/.20)**2+((v[:,2]-.34)/.16)**2))*front*.28); tint('#c98a5e',np.exp(-(((q-.27)/.09)**2+((v[:,2]+.035)/.03)**2))*front*.22)
    tint('#4a1d28',np.exp(-(((q-EX-.02)/.13)**2+((v[:,2]-.085)/.045)**2))*front*.55)
    tint('#8c2f3e',(lipsf(v)<.006)*front*(1-.0*q)); tint('#3a0f18',(np.abs(v[:,2]+.368-2.1*q**2)<.0065)*(q<.185)*(v[:,1]<-.48)*.7)
    return c
def face(look=.02,brow=0,m=None):
    skin=paint(vcol=True,rough=.5,spec=.32,var=.10,bump=.05,ao=.45,edge=0); sculpt(headf,(-.75,-.85,-.85),(.75,.85,.9),skin,res=260,col=facecol)
    for s in(-1,1):
        c=(s*EC[0],EC[1],EC[2]); g=V(look*1.0,-1,-.02); g/=np.linalg.norm(g)
        def ec(v,c=c,g=g):
            d=(v-V(*c)); d/=np.linalg.norm(d,axis=1)[:,None]; a=np.arccos(np.clip(d@g,-1,1))*ER; o=np.tile(np.array(lin('#fff6ee')),(len(v),1)); k=a<.082; t=np.clip(a/.082,0,1)[:,None]; o=np.where(k[:,None],np.array(lin('#6b3517'))*(1-t**3)+np.array(lin('#1d0d08'))*t**3,o); o=np.where((a<.040)[:,None],np.array(lin('#0b0504')),o)
            return o*(1-.45*np.clip((d[:,2]-.12)*3.2,0,1))[:,None]
        sculpt(lambda p:ball(p,c,ER),V(*c)-.17,V(*c)+.17,paint(vcol=True,rough=.35,spec=.25,coat=0,var=0,bump=0,ao=0,edge=0),res=110,col=ec)
        h=V(*c)+g*(ER+.004)+V(-.026,0,.030); orb(h,.0135,paint('#ffffff',emit=1.6,ao=0,edge=0),n=12); orb(h+V(.045,0,-.05),.007,paint('#ffffff',emit=.8,ao=0,edge=0),n=10)
        dk=paint('#170a08',var=0,bump=0,ao=0,edge=0); X=[-.120,-.08,-.03,.03,.08,.118]; P=[lidpt(s,x) for x in X]; e=V(*P[-1]); P.append(tuple(e+V(s*.045,.022,.030))); tube(P,.0125,dk,radii=[.35,.8,1.1,1.25,1.3,1.2,.1])
        for x in(.03,.06,.088,.110): a=V(*lidpt(s,x)); tube([a,a+V(s*.022,-.030,.014),a+V(s*(.035+.2*(x-.03)),-.035,.045)],.0055,dk,radii=[1,.8,.1])
        tube([lidpt(s,x,False,.018) for x in(-.08,-.02,.05,.112)],.0045,paint('#3a1712',var=0,bump=0),radii=[.3,.8,1,1])
        B=[(.085,.205+brow),(.15,.232+brow),(.25,.255),(.34,.232),(.40,.180)]; b=[(s*x,surfy(lambda p:headf(p),s*x,z)-.004,z) for x,z in B]; tube(b,.024,paint('#150a07',rough=1,spec=0,var=.1,edge=0,ao=0),radii=[.65,1.1,1,.7,.12])
        # ear and hoop
        orb((s*.54,.06,-.06),1,paint(SK,rough=.5),s=(.05,.10,.14),rt=(0,s*8,0)); tube([(s*.565+.03*math.cos(a)*s,.0+.075*math.cos(a),-.29+.105*math.sin(a)) for a in np.linspace(0,2*math.pi,15)[:-1]],.016,brass(),closed=True)
CURL=['#130a08','#1b0f0b','#0d0706','#28150e']
def hair(kind='wrap'):
    hm=paint(vcol=True,rough=.5,spec=.45,var=.12,bump=0,ao=.75,edge=0); base=paint('#120908',ao=0,rough=.9)
    cutf=lambda p: egg(p,(0,-.62,-.12),(.53,.46,.69))
    sculpt(lambda p:smax(egg(p,(0,.12,.18),(.60,.655,.64)),-cutf(p),.05),(-.8,-.8,-.7),(.8,1,1),base,res=90)
    def mass(c,R,n,r,seed,keep=lambda p:p[:,0]<9,**k):
        d=sph(n); p=V(*c)+d*V(*R); q=keep(p); orb(c,1,base,s=tuple(V(*R)*.86)); coil(p[q],d[q],r,hm,CURL,seed,**k)
    kw=dict(turns=2.3,thick=.26,lift=1.7,jit=.55,A=38)
    if kind=='wrap':
        mass((-.10,.40,.40),(.84,.62,.68),1000,.092,1,lambda p:p[:,1]>-.14,**kw); mass((-.42,.36,-.06),(.46,.46,.48),420,.092,2,lambda p:(p[:,0]<-.35)|(p[:,1]>.1),**kw); mass((.40,.42,-.02),(.40,.40,.42),340,.090,5,lambda p:(p[:,0]>.45)|(p[:,1]>.1),**kw)
        # headwrap
        th=np.linspace(-.12,math.pi+.12,13); 
        for k,(o,w,c) in enumerate(((0,.105,BERRY),(.10,.075,WINE),(-.085,.06,WINE))): 
            P=[(.625*math.cos(a),-.235+o*.9+.33*(1-math.sin(a))**1.2,.17+.62*math.sin(a)+o*.25) for a in th]; N=[(math.cos(a),-.45,math.sin(a)) for a in th]; ribbon(P,[w]*2,cloth(c,edge=.5),N,.016,80,curl=.25)
        r=np.random.RandomState(4); P=[];N=[]        # loose front curls
        for i in range(150): a=r.uniform(-.10,math.pi+.05); k=r.uniform(.0,1); P.append(((.50+.08*k)*math.cos(a)+r.normal()*.012,-.455+.10*k+.26*(1-math.sin(a)),.12+(.43+.10*k)*math.sin(a)+r.normal()*.012)); N.append((math.cos(a)*.7,-1,math.sin(a)*.5-.35))
        coil(P,N,.058,hm,CURL,7,**{**kw,'lift':2.4,'thick':.24}); P=[(s*.55,-.16,z) for s in(-1,1) for z in(.05,-.05,-.16,-.26)]; coil(P,[(p[0],-.5,-1.6) for p in P],.055,hm,CURL,8,**{**kw,'lift':2.8})
    if kind=='fro':
        f=lambda p:(p[:,1]>-.22)|(p[:,2]>.52)|(np.abs(p[:,0])>.60); mass((0,.26,.36),(1.0,.78,.86),900,.115,1,f,**kw); mass((-.50,.24,-.12),(.44,.46,.44),240,.115,2,lambda p:p[:,0]<-.45,**kw); mass((.50,.24,-.12),(.44,.46,.44),240,.115,3,lambda p:p[:,0]>.45,**kw)
        a=np.random.RandomState(4).uniform(-.05,math.pi+.05,80); coil([(.55*math.cos(t),-.36+.22*(1-math.sin(t)),.10+.52*math.sin(t)) for t in a],[(math.cos(t),-1,math.sin(t)*.6) for t in a],.075,hm,CURL,7,**kw)
    if kind=='braids':
        r=np.random.RandomState(5); bm=paint('#1a0d09',rough=.75,spec=.15,var=.2,ao=.7,edge=0,bump=0)
        def plait(P,rad):
            n=120;seg=10;C=spl(P,n);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]);N=np.cross(T,(0,1,.01));N/=np.linalg.norm(N,axis=1)[:,None];B=np.cross(T,N);t=np.linspace(0,2*math.pi,seg+1)[:-1]
            k=rad*(.72+.42*np.abs(np.sin(L[:,None]*math.pi/(rad*2.5)+np.abs(((t[None]+math.pi/2)%math.pi)-math.pi/2)))); k*=np.minimum(1,np.minimum(np.arange(n)+.5,n-np.arange(n)-.5)/3)[:,None]; v=C[:,None]+k[...,None]*(np.cos(t)[None,:,None]*N[:,None]+np.sin(t)[None,:,None]*B[:,None]); return v.reshape(-1,3),[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)],C
        vs=[];fs=[];o=0
        for x in(-1,1):
            for l in(0,1):
                for i in range(15):
                    u=i/14; az=math.radians(-12+u*100);ca,sa=math.cos(az),math.sin(az);ph=math.radians(40+u*118);ro=.63+.07*l;j=r.uniform(-.03,.03,3);fw=max(0,.55-u)
                    P=[(x*.015,.12-.62*math.cos(ph),.18+.63*math.sin(ph)),(x*(.32+.03*l),.12-.55*math.cos(ph),.18+.56*math.sin(ph)+.03*l),(x*ro*ca,.10+ro*sa,.16),(x*(ro+.05)*ca+j[0],.10+ro*sa-fw*.1,-.40),(x*(ro+.10)*ca+j[1],.08+ro*sa*.95-fw*.45,-1.0),(x*(ro+.02)*ca+j[2],.05+ro*sa*.9-fw*.55,-1.75-r.uniform(0,.2))]
                    v,f,C=plait(P,.044); vs.append(v);fs+=[tuple(o+q for q in g) for g in f];o+=len(v)
                    if r.rand()<.4: cyl(C[r.choice((78,92,104))],.055,.035,brass(),bevel=.01,n=16)
        bulk(vs,fs,bm)
def headgroup(kind,look=.12,at=(0,-.01,-.29),r=(4,-7,17)):
    with group(at,r,.82): face(look); hair(kind)
def hand(c,d,n,side,m,curl=.35,k=1.0):
    c=V(*c);d=V(*d);d/=np.linalg.norm(d);n=V(*n);n-=d*(n@d);n/=np.linalg.norm(n);u=np.cross(d,n)*side
    def g(p):
        q=U(.05,cap(p,c-d*.04*k,c+d*.02*k,.055*k),*[cap(p,c+u*o*.7*k,c+d*.17*k+u*o*k,.045*k,.040*k) for o in(-.055,0,.055)])
        for i,o in enumerate((-.072,-.025,.024,.070)):
            a=c+d*.19*k+u*o*k; b=a+(d*math.cos(curl)+n*math.sin(curl))*(.095-.012*abs(i-1.3))*k; e=b+(d*math.cos(curl*2.2)+n*math.sin(curl*2.2))*(.085-.012*abs(i-1.3))*k; q=smin(q,path(p,[a,b,e],[.028*k,.025*k,.019*k],.008),.014)
        a=c+u*-.055*k+d*.03*k; b=a+(d*.6-u*.75+n*.25)*.10*k; e=b+(d*.95-u*.2+n*.3)*.09*k; return smin(q,path(p,[a,b,e],[.036*k,.030*k,.022*k],.01),.03)
    sculpt(g,c-.45*k,c+.45*k,m,res=130)
OUTF={'atelier':('#16434a','#5c1235'),'meadow':('#efe2c8',TEAL),'harvest':('#c07a1e','#6b2b22')}
NB=(0,.06,-.55)    # neck base at the head
def bodyf(p): # chest under clothes
    return U(.10,cap(p,(0,.05,-1.05),(0,.02,-.42),.165,.150),egg(p,(0,.06,-1.25),(.62,.26,.20)),egg(p,(0,.0,-1.55),(.48,.32,.36)))
def jacket(p,open_=True):
    d=U(.13,egg(p,(0,.07,-1.27),(.70,.30,.23)),egg(p,(0,.0,-1.58),(.52,.37,.34)),egg(p,(0,.05,-2.05),(.40,.29,.36))); a=np.arctan2(p[:,1],p[:,0]); t=np.clip((-2.05-p[:,2])/.62,0,1); R=.385+.32*t**.85+.018*np.cos(a*8)*t
    s=smax(smax(np.hypot(p[:,0],(p[:,1]-.05)*1.28)-R,p[:,2]+2.0,.05),-2.66+.05*np.cos(a*2)-p[:,2],.03)*.85; d=smin(d,s,.07)
    if open_: v=np.maximum(np.abs(p[:,0])-np.clip((p[:,2]+2.06)*.33,0,.32),p[:,1]-.0); d=smax(d,-v,.02)
    return smax(d,p[:,2]+1.10-.35*np.abs(p[:,0]),.04)
def torso(k,skin):
    c1,c2=OUTF[k]; sculpt(lambda p:np.minimum(bodyf(p),egg(p,(0,.05,-1.1),(.3,.2,.2))),(-.9,-.6,-2),(.9,.6,-.3),skin,res=110)
    bl=cloth('#f3e4ca'); sculpt(lambda p:smax(U(.10,egg(p,(0,.06,-1.27),(.64,.265,.20)),egg(p,(0,-.005,-1.57),(.49,.345,.35)),egg(p,(0,.05,-2.0),(.37,.26,.4)))+.010*np.cos(p[:,0]*46)-(.035 if k=='meadow' else 0),-np.maximum(np.abs(p[:,0])-np.clip((p[:,2]+1.62)*.36,0,.3),p[:,1]),.02),(-.8,-.6,-2.5),(.8,.6,-1.0),bl,res=150)
    for s in(-1,1): ribbon([(s*.02,-.375,-1.62),(s*.12,-.36,-1.36),(s*.21,-.20,-1.14),(s*.17,.05,-1.02)],[.02,.07,.085,.07],bl,[(s*.1,-1,.1),(s*.15,-1,.2),(s*.5,-1,.5),(s,-.2,.4)],.012,curl=-.1)
    if k in('atelier','harvest'):
        j=cloth(c1,scale=1.1); sculpt(jacket,(-1,-.8,-2.75),(1,.8,-.95),j,res=210)
        jf=lambda p:jacket(p,False)
        for s in(-1,1):   # lapels, stitched
            L=[(.045,-2.0),(.15,-1.74),(.245,-1.46),(.27,-1.24),(.22,-1.08)]; P=[(s*x,surfy(jf,s*x,z)-.022,z) for x,z in L]; P[-1]=(s*.23,-.02,-1.07); ribbon(P,[.012,.075,.125,.10,.075],cloth(c1,edge=.7,scale=1.2),[(s*.2,-1,.05)]*3+[(s*.5,-1,.5),(s*.8,-.4,.7)],.014,curl=-.12)
            ribbon([V(*q)+V(s*.055*w,-.020,0) for q,w in zip(P,(0,1,1.6,1.2,.5))],[.004]*2,paint('#d9a653'),[(s*.2,-1,.05)]*3+[(s*.5,-1,.5),(s*.8,-.4,.7)],.004)
        for z in(-2.42,): 
            for s in(-1,1): ribbon([(s*.30,surfy(jf,s*.30,z)-.012,z),(s*.42,surfy(jf,s*.42,z+.015)-.012,z+.015),(s*.52,surfy(jf,s*.52,z+.03)-.010,z+.03)],[.045]*2,cloth(c1,edge=.7),[(s*.4,-1,0),(s*.6,-1,0),(s*.8,-1,0)],.012)
        tp=paint('#e8b93c',rough=.6,var=.15); dk=paint('#3a2413',var=0)          # tape measure
        for s,ln in((-1,-2.48),(1,-2.22)):
            Z=[-1.02,-1.18,-1.45,-1.8,-2.05,ln]; X=[.27,.34,.33,.25,.25,.29]; P=[(s*x,min(surfy(jf,s*x,z),.05)-.058,z) for x,z in zip(X,Z)]; O=[(s*.6,-.6,.8),(s*.5,-1,.5)]+[(s*.25,-1,.05)]*4; ribbon(P,[.042]*2,tp,O,.007,70)
            C=spl(P,70)
            for i in range(3,68,3): q=C[i]; box((q[0]+s*.018,q[1]-.012,q[2]),(.013 if i%2 else .022,.003,.0035),dk,.001)
        b=wood('#5b3018','x',rough=.45)
    wa=[(.40*math.cos(a),.05+.315*math.sin(a),-2.05) for a in np.linspace(0,2*math.pi,25)[:-1]]
    ribbon(wa+wa[:1],[.062]*2,paint('#5a2f1a',rough=.45,edge=.7),[(q[0],q[1]-.05,0) for q in wa+wa[:1]],.022,90); y=-.29
    with group((0,y,-2.05)): tube([(-.075,0,-.07),(.075,0,-.07),(.075,0,.07),(-.075,0,.07)],.016,brass(),closed=True); tube([(-.05,-.01,0),(.075,-.01,0)],.009,brass())
    tube([(x,surfy(bodyf,x,z)-.006,z) for x,z in((-.17,-.98),(-.12,-1.12),(-.04,-1.24),(0,-1.28),(.04,-1.24),(.12,-1.12),(.17,-.98))],.008,brass()); orb((0,surfy(bodyf,0,-1.30)-.014,-1.31),.026,brass(),n=16)
def skirt(c,z0=-2.10,z1=-5.35,sway=-.32,plaid=False):
    n,m_=90,360; t=np.linspace(0,1,n)[:,None]; a=np.linspace(0,2*math.pi,m_+1)[:-1][None]; r=np.random.RandomState(2); F=0
    for k,am in((7,.10),(11,.055),(17,.022)): F=F+am*np.sin(a*k+r.uniform(0,6)+t*r.uniform(-1.2,1.2))
    R=.36+.98*t**.85*(1-.12*t)+F*t**.6*2.3; X=R*np.cos(a)+sway*t**1.8; Y=.05+R*np.sin(a)*.74; Z=z0+(z1-z0)*t+.09*np.sin(a*3+1)*t**3+.05*F*0
    v=np.stack([X,Y,np.broadcast_to(Z,X.shape)],2).reshape(-1,3); f=[(i*m_+j,i*m_+(j+1)%m_,(i+1)*m_+(j+1)%m_,(i+1)*m_+j) for i in range(n-1) for j in range(m_)]; C=np.array(lin(c)); fold=(1+3.2*np.broadcast_to(F*t**.5,X.shape))[...,None]; col=np.clip(C*fold,0,1)
    if plaid:
        u=(a*9)%(2*math.pi)/(2*math.pi); w=(t*8)%1; s1=((u<.18)*1.).repeat(n,0); s2=((w<.18)*1.).repeat(m_,1); th=((abs(u-.6)<.03)*1.).repeat(n,0)+((abs(w-.6)<.03)*1.).repeat(m_,1); col=col*(1-.35*(s1+s2))[...,None]+np.array(lin('#d9a653'))*(np.clip(th,0,1)*.6)[...,None]
    me=bulk([v],f,cloth('#ffffff',vcol=True,scale=.8),[col.reshape(-1,3)])
    def at(ang,t_): i=min(n-1,int(t_*(n-1)));j=int(ang/(2*math.pi)*m_)%m_; q=v[i*m_+j]; o=V(math.cos(ang),math.sin(ang),.2); return q+o*.016,o
    if not plaid:       # gold embroidery climbing from the hem
        g=paint('#e0a83e',rough=.45,spec=.5,edge=.6,var=.2)
        for k in range(9):
            a0=math.pi*1.02+k*math.pi*.12; h=r.uniform(.20,.40); P=[];
            for i in range(9): u=i/8; q,o=at(a0+.11*math.sin(u*5+k),.985-h*u); P.append(q)
            tube(P,.010,g,radii=np.linspace(1.2,.4,9))
            for i in range(1,9):
                for s in(-1,1): q=P[i]; o=V(math.cos(a0),math.sin(a0),0); u=np.cross(o,(0,0,1)); leafy=[q,q+u*s*.045+V(0,0,.035),q+u*s*.085+V(0,0,.045)]; tube(leafy,.021,g,radii=[.3,1.3,.2])
            q=P[-1]; o=V(math.cos(a0),math.sin(a0),0)
            for j in range(5): b=j*2*math.pi/5; u=np.cross(o,(0,0,1)); orb(q+u*.034*math.cos(b)+V(0,0,.034*math.sin(b)),.022,paint('#f0c66a'),n=10)
def sleeve(A,B,C,m,r=(.165,.135,.12),end=.62):
    A,B,C=V(*A),V(*B),V(*C); E=B+(C-B)*end
    def g(p):
        d=path(p,[A,B,E],r,.05); ax=(E-B)/np.linalg.norm(E-B); d=d+.010*np.cos((p-B)@ax*38)*np.exp(-((np.linalg.norm(p-B,axis=1)/.2)**2)); return smax(d,(p-E)@ax-.0,.02)
    lo=np.minimum(np.minimum(A,B),E)-.25; hi=np.maximum(np.maximum(A,B),E)+.25; sculpt(g,lo,hi,m,res=150); ax=(C-B)/np.linalg.norm(C-B); q=E
    sculpt(lambda p:smax(smax(cap(p,q-ax*.3,q+ax*.3,r[2]+.012),np.abs((p-q)@ax)-.045,.015),-cap(p,q-ax*.3,q+ax*.3,r[2]-.03),.01),q-.25,q+.25,m,res=70)
def arm(B,C,skin): sculpt(lambda p:cap(p,B,C,.098,.062),np.minimum(V(*B),V(*C))-.15,np.maximum(V(*B),V(*C))+.15,skin,res=70)
def bangles(B,C,t=(.80,.86,.92)):
    B,C=V(*B),V(*C); ax=C-B; ax/=np.linalg.norm(ax); u,w,_=frame(ax,0)
    for k in t: q=B+(C-B)*k; tube([q+.088*(u*math.cos(a)+w*math.sin(a)) for a in np.linspace(0,2*math.pi,13)[:-1]],.012,brass(),closed=True)
def figure(fit,hk,low=True):
    skin=paint(SK,rough=.5,spec=.32,var=.10,bump=.05,ao=.5,edge=.1); torso(fit,skin); c1,c2=OUTF[fit]; m=cloth(c1 if fit!='meadow' else '#f3e4ca',scale=1.1)
    S,E,W=(-.60,.07,-1.28),(-1.10,.26,-1.93),(-.55,-.16,-2.24); sleeve(S,E,W,m); arm(E,W,skin); bangles(E,W); hand(V(*W)+V(.04,-.03,-.01),(.8,-.35,-.42),(.2,.3,-.6),-1,skin,.5,1.0)
    S,E,W=(.60,.07,-1.28),(.86,.10,-2.02),(1.00,-.22,-2.62); sleeve(S,E,W,m); arm(E,W,skin); bangles(E,W); hand(V(*W)+V(.0,-.02,-.02),(.06,-.12,-1),(-.8,-.1,0),1,skin,.35,1.0)
    headgroup(hk)
    if not low: return
    skirt(c2,plaid=fit=='meadow')
    if fit=='harvest': skirt('#a8691c',-2.12,-3.5,-.05)
if __name__=='__main__':
    k,hk,fit,sk=sys.argv[1:5]; q=float(sys.argv[5]) if len(sys.argv)>5 else 1; SK=SKINS[sk]; begin('#d9c2d0',.6)
    if k=='full': figure(fit,hk); sunlight(2.6,(0,0,-1.8)); area((-1.2,-7,1.2),(0,0,-.2),2,120,'#ffe6cc'); cam((0,-16,-1.4),(-.08,0,-2.2),ortho=7.3); w,h=520,940
    else: figure(fit,hk,False); sunlight(1.6,(0,0,-.5)); area((-1.2,-6,.8),(0,0,-.1),1.6,85,'#ffe6cc'); cam((0,-12,-.3),(-.02,0,-.62),ortho=2.75); w=h=560
    n=f'{k}_{hk}_{fit}_{sk}'; W,H=int(w*1.6*q),int(h*1.6*q); snap(n,W,H,20,r=2); Image.open(f'{OUT}/{n}.png').resize((w,h),Image.LANCZOS).save(f'{OUT}/{n}.png')
