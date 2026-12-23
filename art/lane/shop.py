from pieces import *
R_=np.random.RandomState(3)
def shingles(xe,ze,xr,zr,y0,y1,cols,rows=11,cw=.24):
    d=V(xr-xe,0,zr-ze);L=np.linalg.norm(d);d/=L;s=1 if xe<xr else -1;ang=math.degrees(math.atan2(zr-ze,abs(xr-xe)));nc=int((y1-y0)/cw); box(((xe+xr)/2,(y0+y1)/2,(ze+zr)/2-.05),(L/2,(y1-y0)/2,.05),wood(DARKOAK),.02,r=(0,-s*ang,0)); n=V(-s*math.sin(math.radians(ang)),0,math.cos(math.radians(ang)))
    for i in range(rows):
        for k in range(nc+(i%2)):
            q=V(xe,0,ze)+d*(L*(i+.45)/rows)+n*(.05+R_.uniform(0,.02)); y=min(max(y0+(k+.5-(i%2)*.5)*(y1-y0)/nc,y0+.06),y1-.06); box((q[0],y,q[2]),(L/rows*.70,cw*.47,.032),paint(cols[R_.randint(len(cols))],var=.3,edge=.8,bump=.4),.03,r=(R_.uniform(-3,3),-s*(ang-7)+R_.uniform(-2,2),R_.uniform(-3,3)))
RC=['#7a2449','#8d2d54','#6b1f42','#a03c62','#84325a']
def beam(a,b,w=.075,m=None): 
    a,b=V(*a),V(*b); d=b-a; L=np.linalg.norm(d); o=box((a+b)/2,(w,w*.8,L/2),m or wood(OAK),.025); from mathutils import Vector as X; o.rotation_euler=X(d).to_track_quat('Z','Y').to_euler(); return o
def leaded(c,w,h):
    c=V(*c); box(c+V(0,.05,0),(w,.03,h),glow('#ffb347',1.25),.01)
    for s in(-1,1): box(c+V(s*w,0,0),(.05,.07,h+.05),wood('#7a4a28'),.02); box(c+V(0,0,s*h),(w+.05,.07,.05),wood('#7a4a28','x'),.02)
    k=.20; 
    for i in range(-8,9):
        for s in(-1,1):
            pts=[]
            for t in np.linspace(-1,1,60): x=t*w; z=s*x*1.5+i*k; 
            zs=[(x,s*x*1.5+i*k) for x in np.linspace(-w,w,60) if abs(s*x*1.5+i*k)<h]
            if len(zs)>1: tube([c+V(zs[0][0],.0,zs[0][1]),c+V(zs[-1][0],.0,zs[-1][1])],.010,paint('#5b3a22'),res=1)
def planter(c,w,kinds,seed): 
    c=V(*c); box(c,(w,.13,.10),wood(OAK,'x'),.03); r=np.random.RandomState(seed)
    for i in range(int(w*2/.19)+1): hydrangea(c+V(-w+.09+i*.19,-.05+r.uniform(-.05,.05),.18+r.uniform(-.03,.06)),.145,kinds[i%len(kinds)],seed+i)
    leaves([c+V(r.uniform(-w,w),-.15,r.uniform(-.12,.10)) for _ in range(int(w*46))],[(0,-1,-.3)]*int(w*46),.13,['#4f7a2c','#6b9238','#3d6a2a'],seed)
def rose(c,s,m1='#e58bb0'):
    c=V(*c); orb(c,s,paint(m1,var=.25,ao=.9),n=14); d=sph(14); florets(c+d*s*.9,d,s*.55,HY['pink'],int(abs(c[0]*77)))
def vine(P,n,seed,rs=.075,w=.16,every=.3):
    r=np.random.RandomState(seed); from heroine import spl; C=spl(P,n); tube(P,.025,wood(DARKOAK)); K=C[r.randint(0,n,n*3)]+r.normal(size=(n*3,3))*[w,.05,w]; leaves(K,[(r.normal()*.4,-1,.2) for _ in K],.15,['#4f7a2c','#6b9238','#3d6a2a','#7fa544'],seed,.4)
    for i in range(int(n*every)): rose(C[r.randint(n)]+r.normal(size=3)*[w*.9,.02,w*.9]+V(0,-.10,0),rs*r.uniform(.7,1.2))
def lantern(c,k=1,post=0):
    with group(c,k=k):
        if post: cyl((0,0,-post/2),.04,post/2,paint('#3a2a2c',edge=.7)); cyl((0,0,-post),.12,.06,paint('#3a2a2c',edge=.7))
        ir=paint('#3a2a2c',rough=.5,edge=.9); box((0,0,.16),(.10,.10,.15),glow('#ffb84d',2.2),.02)
        for x in(-.11,.11):
            for y in(-.11,.11): box((x,y,.16),(.014,.014,.17),ir,.004)
        cyl((0,0,.0),.15,.022,ir,n=4,r=(0,0,45)); cyl((0,0,.40),.17,.07,ir,R2=.03,n=4,r=(0,0,45)); orb((0,0,.50),.03,brass()); point((0,-.25,.16),7,'#ffb050')
def dressform(c,k,top,sk):
    with group(c,k=k):
        cyl((0,0,.15),.025,.2,wood()); cyl((0,0,.0),.14,.02,wood()); f=lambda p:U(.06,egg(p,(0,0,1.0),(.20,.14,.13)),egg(p,(0,-.02,.88),(.17,.15,.14)),egg(p,(0,0,.68),(.125,.10,.18))); sculpt(f,(-.3,-.3,.45),(.3,.3,1.25),cloth(top),res=60); cyl((0,0,1.16),.05,.05,wood())
        def g(p): t=np.clip((.68-p[:,2])/.48,0,1); a=np.arctan2(p[:,1],p[:,0]); return smax(smax(np.hypot(p[:,0],p[:,1]*1.2)-(.12+.26*t**.8+.025*t*np.cos(a*10)),p[:,2]-.68,.02),.2-p[:,2],.02)*.8
        sculpt(g,(-.5,-.5,.1),(.5,.5,.8),cloth(sk),res=80); tube([(.13*math.cos(a),.11*math.sin(a)-.0,.67) for a in np.linspace(0,2*math.pi,13)[:-1]],.022,cloth(BERRY),closed=True)
def fox(c,k,m=None):
    m=m or brass('#e0a43c')
    with group(c,k=k):
        f=lambda p:U(.10,egg(p,(0,.12,.32),(.27,.33,.32)),path(p,[(0,.02,.45),(0,-.10,.85),(0,-.12,1.08)],[.24,.19,.14],.08),egg(p,(-.17,.12,.18),(.16,.24,.17)),egg(p,(.17,.12,.18),(.16,.24,.17)))
        sculpt(f,(-.6,-.6,-.1),(.6,.7,1.4),m,res=110)
        for s in(-1,1): sculpt(lambda p:path(p,[(s*.10,-.16,.62),(s*.11,-.24,.3),(s*.11,-.27,.05),(s*.11,-.36,.04)],[.09,.06,.055,.06],.03),(s*.11-.25,-.6,-.1),(s*.11+.25,.1,.8),m,res=60)
        sculpt(lambda p:path(p,[(.15,.35,.12),(.42,.15,.11),(.46,-.18,.10),(.22,-.42,.09),(.0,-.47,.08)],[.09,.13,.15,.11,.03],.05),(-.2,-.7,-.1),(.7,.6,.35),m,res=80)
        with group((0,-.12,1.18),(0,-3,38)):
            h=lambda p:U(.07,egg(p,(0,.02,.05),(.20,.19,.17)),path(p,[(0,-.10,.0),(0,-.30,-.05),(0,-.38,-.05)],[.12,.055,.035],.05),egg(p,(-.13,-.04,-.03),(.09,.09,.08)),egg(p,(.13,-.04,-.03),(.09,.09,.08))); sculpt(h,(-.4,-.5,-.3),(.4,.3,.35),m,res=90)
            for s in(-1,1): sculpt(lambda p:smax(cap(p,(s*.12,.02,.15),(s*.17,.03,.40),.095,.012),-egg(p,(s*.145,-.07,.24),(.045,.05,.10)),.02),(s*.14-.2,-.2,0),(s*.14+.2,.2,.5),m,res=50); orb((s*.085,-.155,.075),.022,paint('#5b3110'),n=10)
            orb((0,-.41,-.045),.03,paint('#5b3110'),n=10)
def bench(c,rz=0):
    t=paint('#2f7f80',rough=.55,edge=.8,var=.25)
    with group(c,(0,0,rz)):
        for y in(-.16,-.02,.12): box((0,y,.36),(.62,.055,.02),t,.012)
        for s in(-1,1): tube([(s*.62,-.24,0),(s*.62,-.2,.34),(s*.62,-.26,.55),(s*.62,.1,.60),(s*.62,.24,.62)],.03,brass()); tube([(s*.62,.22,0),(s*.62,.2,.4),(s*.62,.28,.85)],.03,brass())
        tube([(-.62,.28,.82),(-.3,.28,.95),(0,.28,1.0),(.3,.28,.95),(.62,.28,.82)],.032,t); box((0,.24,.48),(.6,.02,.025),t,.01)
        for i in range(9): x=-.52+i*.13; tube([(x,.25,.48),(x+.05*(-1)**i,.26,.68),(x,.28,.86+.09*(1-abs(x)/.6))],.016,t)
def cobble(w,d,cz=lambda x,y:0,seed=0,cen=(0,-6),y1=0):
    r=np.random.RandomState(seed); vs=[];fs=[];cs=[];o=0; cols=['#a2807a','#8d6d70','#b8937f','#7c6472','#a98b86','#c0a08a']; y=y1; row=0
    while y>y1-d:
        h=r.uniform(.17,.22); x=-w+r.uniform(-.2,0)
        while x<w:
            l=r.uniform(.22,.42); X=x+l/2; Y=y-h/2-.035*(X**2)*.35; b=.018; hw,hh=l/2-.014,h/2-.014; top=r.uniform(.012,.034); v=[]
            for k,z in((1.0,-.05),(1.0,top-.02),(.86,top)):
                for i in range(8): a=(i+.5)*math.pi/4; sx=math.copysign(min(1,abs(math.cos(a))*1.25),math.cos(a)); sy=math.copysign(min(1,abs(math.sin(a))*1.25),math.sin(a)); v.append((X+hw*k*sx+r.normal()*.004,Y+hh*k*sy+r.normal()*.004,z))
            f=[(j*8+i,j*8+(i+1)%8,(j+1)*8+(i+1)%8,(j+1)*8+i) for j in(0,1) for i in range(8)]+[tuple(range(16,24))]; c=np.array(lin(cols[r.randint(6)]))*r.uniform(.8,1.15); vs.append(np.array(v));cs.append(np.tile(c,(24,1)));fs+=[tuple(o+q for q in g) for g in f];o+=24; x+=l
        y-=h
    bulk(vs,fs,stone(vcol=True,edge=.6),cs,smooth=False); box((0,y1-d/2-.5,-.07),(w+1,d/2+1.5,.03),paint('#6b5550'),.01)
def house():
    pl=paint('#e2a3a4',var=.3,scale=1.3,bump=.45,rough=.95); W,D,H=1.45,1.2,2.0; box((0,0,H/2),(W,D,H/2),pl,.03); 
    for z in(.10,.30): 
        x=-W
        while x<W: l=R_.uniform(.2,.4); box((x+l/2,-D-.03,z),(l/2-.012,.07,.09),stone(['#b39c8c','#a18b80','#c4ad98'][R_.randint(3)]),.03); x+=l
    RZ=H+1.62; poly([(-W,-D,H),(W,-D,H),(0,-D,RZ-.1),(-W,D,H),(W,D,H),(0,D,RZ-.1)],[(0,1,2),(5,4,3),(0,3,4,1)],pl)
    shingles(-W-.36,H-.36,0,RZ,-D-.30,D+.2,RC); shingles(W+.36,H-.36,0,RZ,-D-.30,D+.2,RC)
    for s in(-1,1): beam((s*(W+.40),-D-.33,H-.42),(0,-D-.33,RZ+.02),.09); beam((s*W,-D-.05,0.38),(s*W,-D-.05,H),.09); 
    beam((-W,-D-.06,H),(W,-D-.06,H),.09); beam((-.88,-D-.05,H+.62),(.88,-D-.05,H+.62),.06); beam((-.62,-D-.05,H),(-.62,-D-.05,H+.9),.055); beam((.62,-D-.05,H),(.62,-D-.05,H+.9),.055); beam((-1.3,-D-.05,H+.05),(-.66,-D-.05,H+.6),.05); beam((1.3,-D-.05,H+.05),(.66,-D-.05,H+.6),.05)
    for i in range(9): orb((0,-D-.36,RZ+.05),.10,paint(RC[0]),n=16)
    leaded((0,-D-.05,H+.62),.30,.38); planter((0,-D-.22,H+.12),.50,['pink','pink','lilac'],5)
    # bay window
    with group((-.52,-D-.32,0)):
        box((0,.05,.52),(.86,.36,.18),stone(),.04); box((0,0,.72),(.90,.40,.04),wood(OAK,'x'),.02); box((0,.33,1.20),(.80,.02,.48),glow('#e88f45',.55),.01); box((0,0,.75),(.80,.34,.02),wood('#c08a52','x'),.01)
        for x,y in((-.84,-.10),(-.5,-.36),(0,-.38),(.5,-.36),(.84,-.10)): beam((x,y,.74),(x,y,1.70),.038)
        for z in(1.44,1.70): beam((-.84,-.10,z),(-.5,-.36,z),.03); beam((-.5,-.36,z),(.5,-.36,z),.03); beam((.5,-.36,z),(.84,-.10,z),.03)
        for i in range(10): x=-.45+i*.1; beam((x,-.37,1.46),(x+.05,-.37,1.68),.008); beam((x+.05,-.37,1.46),(x,-.37,1.68),.008)
        dressform((.0,-.10,.76),.60,CREAM,'#f4e6cc'); dressform((-.50,.02,.76),.50,BERRY,WINE); dressform((.48,.02,.76),.52,'#c86a86',BERRY); point((0,-.1,1.55),14,'#ffb050')
        for i in range(4):
            for k in range(9-i): 
                t=(k+.5)/(9-i)*2-1; w=.98-.13*i; box((t*w,-.48+.13*i+.32*abs(t)**2.5,1.80+.10*i),(w/(9-i)*.96,.10,.03),paint(RC[(i*3+k)%5],var=.3,edge=.8),.03,r=(38,0,-24*t*abs(t)))
    # door
    with group((.92,-D-.06,0)):
        t=paint('#256a6d',var=.3,edge=.8,rough=.6); 
        for i in range(5): x=-.24+i*.12; box((x,0,.95+.0*i),(.056,.04,.58+.10*math.cos(x*5)),t,.015)
        P=[(.36*math.cos(a),.0,1.36+.36*math.sin(a)) for a in np.linspace(0,math.pi,11)]
        for i in range(10): q=(V(*P[i])+V(*P[i+1]))/2; a=(i+.5)*18; box(q*V(1.05,1,1)-V(0,.02,.0),(.09,.10,.062),stone(['#c4ad98','#a99384','#b8a08c'][i%3]),.025,r=(0,-a,0))
        for z in(.5,.72,.94,1.16): 
            for s in(-1,1): box((s*.39,-.02,z),(.09,.10,.10),stone(['#c4ad98','#a99384'][int(z*50)%2]),.025)
        leaded((0,-.05,1.28),.13,.20); orb((.17,-.07,.85),.035,brass()); box((0,-.25,.32),(.5,.22,.07),stone(),.03); box((0,-.45,.18),(.62,.26,.08),stone(),.03)
    lantern((.42,-D-.22,1.52),.9); 
    with group((W+.03,.25,0),(0,0,90)): leaded((0,-.02,1.25),.32,.42); planter((0,-.16,.72),.42,['pink','lilac'],8)
    # hanging banner
    beam((1.42,-D-.05,2.02),(1.42,-D-.75,2.02),.03,paint('#3a2a2c')); 
    from heroine import ribbon; b=lambda y:(1.40,y,0)
    with group((1.42,-D-.45,1.62)):
        poly([(-.0,-.24,.36),(0,.24,.36),(0,.24,-.22),(0,0,-.42),(0,-.24,-.22)],[(0,1,2,3,4)],cloth(WINE,edge=.6)) if 0 else None
        poly([(-.25,-.05,.36),(.25,-.05,.36),(.25,-.05,-.24),(0,-.05,-.44),(-.25,-.05,-.24)],[(0,1,2,3,4)],cloth(WINE)); tube([(-.21,-.07,.32),(.21,-.07,.32),(.21,-.07,-.22),(0,-.07,-.38),(-.21,-.07,-.22),(-.21,-.07,.32)],.012,brass())
        for s in(-1,1): tube([(s*-.09,-.09,.20),(0,-.09,.0),(s*.06,-.09,-.10)],.017,brass()); tube([(s*.09+.05*math.cos(a),-.09,-.14+.05*math.sin(a)) for a in np.linspace(0,2*math.pi,11)[:-1]],.012,brass(),closed=True)
    # chimney
    with group((-.95,.15,RZ-.45)):
        for i in range(9):
            for k in range(3): box((-.2+.2*k+(i%2)*.04,-.0,-.75+i*.15),(.094,.24,.066),stone(['#b0685c','#9c564e','#c27d6c'][(i*2+k)%3],scale=1.4),.02)
        box((0,0,.62),(.36,.30,.05),stone(),.02); cyl((0,0,.76),.13,.10,paint('#9c564e'))
    vine([(-W-.05,-D-.12,.2),(-W+.0,-D-.15,1.0),(-W-.12,-D-.18,1.7),(-W+.1,-D-.36,2.15)],46,1); vine([(W+.05,-D-.36,2.3),(W-.35,-D-.40,2.75),(W-.75,-D-.42,3.2)],34,2,w=.12)
def scene():
    cobble(5.2,6.6,y1=-.9,seed=1); 
    with group((-.95,.25,0),(0,0,-17)): house()
    bush((-2.95,-1.3,.35),(.55,.45,.5),260,.16,1); 
    for i,(x,y,z,r,k) in enumerate(((-2.75,-1.75,.5,.27,'pink'),(-2.35,-1.72,.33,.24,'pink'),(-3.0,-2.0,.25,.26,'lilac'),(-2.6,-2.1,.18,.22,'lilac'),(-3.15,-1.6,.7,.24,'pink'),(-2.9,-2.6,.2,.28,'lilac'),(-3.2,-3.0,.3,.30,'lilac'),(-2.85,-3.3,.14,.24,'pink'))): hydrangea((x,y,z),r,k,i)
    bench((-1.95,-2.35,0),16)
    def pot(x,y,k,s=1): 
        with group((x,y,0),k=s): cyl((0,0,.16),.17,.16,wood('#a06a3c'),R2=.22,bevel=.03); hydrangea((-.10,-.05,.44),.18,k,int(x*9)%9); hydrangea((.13,-.02,.46),.17,k,int(y*9)%9); hydrangea((.02,.05,.60),.16,k,2)
    pot(-.95,-2.05,'pink'); pot(-.38,-1.55,'pink',.85); pot(.86,-1.35,'pink'); pot(2.9,-2.1,'pink',1.2)
    lantern((-2.55,-2.0,1.75),1.15,1.7); lantern((1.15,-1.55,1.65),1.05,1.6)
    # rose arch
    with group((2.15,-.95,0)):
        A=[(-.85,0,0),(-.88,0,.9),(-.80,0,1.7),(-.45,0,2.25),(0,0,2.42),(.45,0,2.25),(.80,0,1.7),(.88,0,.9),(.85,0,0)]
        for y in(-.12,.12): tube([(a,y,c) for a,b,c in A],.045,wood('#a06a3c'))
        vine(A,120,9,.12,.13,.62)
    # fox fountain bed
    with group((1.35,-3.35,0)):
        cyl((0,0,.05),1.0,.07,stone('#bda79a'),bevel=.03)
        for i in range(24): a=i*math.pi/12; box((.96*math.cos(a),.96*math.sin(a),.10),(.11,.115,.075),stone(['#c4ad98','#a99384','#b8a08c'][i%3]),.03,r=(0,0,math.degrees(a)))
        box((0,0,.32),(.36,.32,.24),stone('#a99a92'),.04); box((0,0,.55),(.41,.37,.045),stone(),.03); box((0,-.34,.32),(.19,.02,.10),brass(),.02); fox((0,.05,.59),.80)
        for i in range(17): a=i*2*math.pi/17; hydrangea((.68*math.cos(a),.66*math.sin(a),.27+.08*(i%2)),.20,['lilac','lilac','pink'][i%3],i) if not(-2.0<a-2*math.pi<-1.15 and 1) else None
    for i,(x,y,z,r,k) in enumerate(((-3.1,-4.6,.55,.33,'lilac'),(-2.7,-5.0,.35,.30,'lilac'),(-3.2,-5.2,.15,.36,'pink'),(3.0,-4.5,.5,.32,'lilac'),(2.6,-4.95,.3,.32,'lilac'),(3.05,-5.2,.1,.36,'pink'))): hydrangea((x,y,z),r,k,i+20)
if __name__=='__main__':
    q=float(sys.argv[1]); begin('#bfaee0',.42); shapes._parent[0]=None; scene(); area((-6,-8,9),(0,-1,1),2.4,1150,'#ffd9a0'); area((7,-6,4),(0,-1,1),5,230,'#c9b4ea'); area((3,7,7),(0,0,2),4,600,'#ffc489'); cam((.35,-15.5,4.6),(-.12,-1.5,1.50),lens=66); s=bpy.context.scene; w,h=int(900*q),int(1100*q); bpy.context.scene.camera.data.sensor_fit='VERTICAL'; bpy.context.scene.camera.data.lens=49; snap('shop',w,h,int(sys.argv[2]),r=2 if q>.8 else 1,edge_px=0)
