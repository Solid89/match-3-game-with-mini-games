import sys; from sculpt import *
PAL={'rose':('#ff9dbd','#ffffff','#b8437a','#39c6c0'),'berry':('#d9414f','#fff3df','#3d4f86','#ffc23a'),'mint':('#7fd8c0','#ffffff','#7a4fc0','#ff7aa8')}
STATE=sys.argv[1]; OLD=STATE=='before'
reset('#aebfe0' if not OLD else '#b9bfca',.42 if not OLD else .7)
R_=np.random.RandomState(7)
if OLD: WALL,TRIM,ROOF,DOOR='#8d8175','#a39a8c','#5c5358','#6d5a48'
else: WALL,TRIM,ROOF,DOOR=PAL[STATE]
wall=wood(WALL,bump=.35,rough=.8,coat=0) if OLD else candy(WALL,sss=0,rough=.4,coat=.35); trim=wood(TRIM,rough=.8,coat=0) if OLD else candy(TRIM,sss=0,rough=.4,coat=.4)
roof=matte(ROOF) if OLD else candy(ROOF,sss=0,rough=.35,coat=.4); dark=matte('#1d1820')
glow=dark if OLD else mat('glow','#ffd27a',emit=1.5)
j=lambda a:(R_.uniform(-a,a) if OLD else 0)
def siding(x0,x1,y,z0,z1,side=False,at=0,holes=()):
    n=int((z1-z0)/.19)
    for i in range(n):
        z=z0+(i+.5)*(z1-z0)/n
        if OLD and R_.rand()<.13: continue
        c=((x0+x1)/2,y,z); h=((x1-x0)/2,.05,.088)
        if side: c=(y,(x0+x1)/2,z); h=(.05,(x1-x0)/2,.088)
        box(c,h,wall,.03,r=(0,j(1.8) if not side else 0,0) if not side else (j(1.8),0,0))
def window(x,y,z,w=.32,h=.42,side=False):
    with group((x,y,z),(0,j(5),90 if side else 0)):
        box((0,.02,0),(w,.05,h),glow,.02)
        for s in(-1,1): box((s*w,-.05,0),(.055,.07,h+.06),trim,.03); box((0,-.05,s*h),(w+.06,.07,.055),trim,.03)
        if not OLD:
            box((0,-.05,0),(.022,.04,h),trim,.01); box((0,-.05,.05),(w,.04,.022),trim,.01); box((0,-.10,-h-.07),(w+.13,.14,.05),trim,.03)
            for i in range(7): orb((-w+i*w/3,-.17,-h+.03),.10,candy('#239a44',sss=0),n=14); orb((-w+.05+i*w/3.1,-.24,-h+.09),.05,candy(['#ff3f6f','#ffd23a'][i%2]),n=12)
            sculpt(lambda p:rbox(p,(0,-.07,h+.09),(w+.10,.10,.05),.05)+.02*noise(p,14),(-w-.2,-.3,h-.05),(w+.2,.15,h+.25),snow(),res=50)
        else:
            for a,b in((8,.12),(-14,-.12)): box((0,-.13,b),(w+.12,.03,.075),wood('#7d6a55',rough=.8,coat=0),.015,r=(0,a,0))
def slope(xe,ze,xr,zr,y0,y1):
    """shingled roof side from eave (xe,ze) up to ridge (xr,zr)"""
    d=V(xr-xe,0,zr-ze); L=np.linalg.norm(d); d/=L; s=1 if xe<xr else -1; ang=math.degrees(math.atan2(zr-ze,abs(xr-xe)))
    box(((xe+xr)/2,(y0+y1)/2,(ze+zr)/2-.04),(L/2,(y1-y0)/2,.05),dark if OLD else trim,.02,r=(0,-s*ang,0))
    nr=9; nc=int((y1-y0)/.27)
    for i in range(nr):
        for k in range(nc+(i%2)):
            if OLD and (R_.rand()<.2 or ((i-5)**2/5+(k-4)**2/4<1 and s<0)): continue
            q=V(xe,0,ze)+d*(L*(i+.45)/nr); y=min(max(y0+.02+(k+.5-(i%2)*.5)*(y1-y0)/nc,y0+.1),y1-.1)
            box((q[0]-s*math.sin(math.radians(ang))*.06,y,q[2]+math.cos(math.radians(ang))*.06),(L/nr*.66,(y1-y0)/nc*.48,.045),roof,.05,r=(j(7),-s*(ang-7)+j(6),0))
    # snow blanket with a wavy drip edge
    n=V(-s*math.sin(math.radians(ang)),0,math.cos(math.radians(ang)))
    cov=.30 if OLD else .50
    def f(p):
        q=p-V(xr,0,zr); a=-(q@d); h=q@n; e=L*cov+.13*np.cos(p[:,1]*5.5)+.07*np.cos(p[:,1]*11+1)
        return smax(smax(np.abs(h-.13)-.11,a-e,.10),smax(y0-.03-p[:,1],p[:,1]-y1-.03,.05),.08)*.8
    sculpt(f,(min(xe,xr)-.3,y0-.15,ze-.2),(max(xe,xr)+.25,y1+.15,zr+.4),snow() if not OLD else mat('snow','#cdd2da',rough=.8,bump=.2),res=120)
def lights(a,b,sag=.14,n=11):
    a,b=V(*a),V(*b); P=[a+(b-a)*t-V(0,0,sag*4*t*(1-t)) for t in np.linspace(0,1,n)]; tube([tuple(p) for p in P],.012,matte('#24452c'),res=2)
    for i,p in enumerate(P): c=['#ff4a5e','#ffd23a','#5fe07a','#58b8ff'][i%4]; orb(p-V(0,0,.05),.055,mat('bulb',c,emit=1.6),s=(1,1,1.3),n=12)
def pine(x,y,k=1):
    with group((x,y,gz(x,y)-.05),k=k):
        cyl((0,0,.2),.13,.25,wood('#7a4a2a'))
        if OLD: 
            tube([(0,0,.2),(.05,0,1.0),(-.05,0,1.9)],.09,wood('#5e5048',rough=.8,coat=0),radii=[1.2,.9,.2])
            for i in range(9): a=i*2.2; z=.7+i*.13; tube([(0,0,z),(.3*math.cos(a),.3*math.sin(a),z+.15),(.5*math.cos(a),.5*math.sin(a),z+.42)],.035,wood('#5e5048',rough=.8,coat=0),radii=[1.2,.8,.2])
            return
        def lob(p,z,R): a=np.arctan2(p[:,1],p[:,0]); r=np.hypot(p[:,0],p[:,1]); return smax(r-(R-(p[:,2]-z)*.95)*(1+.06*np.cos(a*7)),z-p[:,2],.12)*.6
        def col(v): 
            w=np.clip(((noise(v,5,3)+.25+.9*(np.sin((v[:,2]-.55)*2*math.pi/.52)))-.35)*4,0,1)[:,None]; return np.array(lin('#1c8a47'))*(1-w)+np.array(lin('#f6faff'))*w
        sculpt(lambda p:U(.03,lob(p,.4,.86),lob(p,.92,.70),lob(p,1.44,.54),lob(p,1.92,.36)),(-1,-1,.3),(1,1,2.5),mat('pine','#ffffff',rough=.5,vcol=True),res=100,col=col)
# ground
gz=lambda x,y:-1.0+1.02*math.sqrt(max(0,1-(x/4.3)**2-(y/3.9)**2))
gs=snow() if not OLD else mat('snow','#c3c8d0',rough=.9,bump=.3)
sculpt(lambda p:smax(egg(p,(0,0,-1.0),(4.3,3.9,1.02))+.03*noise(p,2.0),-.55-p[:,2]-.25+.05*noise(p,5),.15),(-4.5,-4.2,-1.1),(4.5,4.2,.3),gs,res=150)
G=group((0,.55,.0)); G.__enter__()
W,D,H=1.55,1.25,2.05   # half width, half depth, wall height
box((0,0,.02),(W+.12,D+.12,.24),matte('#8d8f9c') if OLD else candy('#b9a8c9',sss=0),.05)
box((0,0,1.1),(W-.08,D-.08,.95),dark,.02)
siding(-W,W,-D,.25,H); siding(-D,D,W,.25,H,True); siding(-D,D,-W,.25,H,True)
for x in(-W,W):
    for y in(-D,D): box((x,y,1.15),(.09,.09,.93),trim,.04,r=(0,j(3),0))
RZ=H+1.42
# gable front
for i in range(8):
    z=H+.09+i*.17; w=(W+.02)*(1-(z-H+.05)/(RZ-H))
    if w>.08 and not(OLD and i in(2,5)): box((0,-D,z),(w,.05,.088),wall,.03,r=(0,j(3),0))
poly([(-W+.1,-D+.12,H),(W-.1,-D+.12,H),(0,-D+.12,RZ-.12)],[(0,1,2)],dark)
slope(-W-.32,H-.22,0,RZ,-D-.32,D+.25); slope(W+.32,H-.22,0,RZ,-D-.32,D+.25)
for s in(-1,1):
    L=math.hypot(W+.32,RZ-H+.22); a=math.degrees(math.atan2(RZ-H+.22,W+.32)); box((s*(W+.32)/2,-D-.36,(RZ+H-.22)/2-.02),(L/2,.06,.10),trim,.04,r=(0,s*a+j(4),0))
cyl((0,-D-.05,H+.52),.31,.05,trim,r=(90,0,0)); cyl((0,-D-.09,H+.52),.23,.04,glow,r=(90,0,0))
if not OLD: box((0,-D-.14,H+.52),(.02,.02,.23),trim,.008); box((0,-D-.14,H+.52),(.23,.02,.02),trim,.008)
# chimney
with group((.85,.5,RZ-.35),(0,16 if OLD else 0,0)):
    for i in range(6):
        for k in range(2): box((-.13+.26*k,0,-.45+i*.17),(.125,.24,.078),matte('#8d6a60' if OLD else ['#c9574a','#d96a55'][(i+k)%2]),.025)
    if not OLD: box((0,0,.58),(.33,.30,.06),trim,.03); sculpt(lambda p:rbox(p,(0,0,.68),(.32,.29,.08),.08)+.03*noise(p,8),(-.5,-.5,.5),(.5,.5,.9),snow(),res=50)
# side bay (right)
with group((W+.55,-.15,0)):
    box((0,0,.75),(.62,.78,.62),dark,.02); siding(-.62,.62,-.78,.2,1.42); siding(-.78,.78,.62,.2,1.42,True)
    for x in(-.62,.62): box((x,-.78,.8),(.07,.07,.65),trim,.03)
    box((.02,0,1.50),(.80,.95,.08),roof,.05,r=(0,9,0))
    sculpt(lambda p:rbox(p,(0,0,1.64),(.74,.88,.09),.09)+.07*noise(p,4),(-1,-1.2,1.4),(1,1.2,1.95),gs,res=70)
    window(.0,-.84,.86,.36,.36); window(.68,0,.86,.4,.36,True)
window(-.98,-D-.05,1.32,.30,.40); window(.98,-D-.05,1.32,.30,.40); window(-W-.05,.1,1.2,.36,.42,True) if False else None
# door + porch
with group((0,-D-.06,0),(0,j(4),0)):
    box((0,0,.92),(.40,.06,.70),candy(DOOR,sss=0) if not OLD else wood(DOOR,rough=.8,coat=0),.05)
    for x in(-.44,.44): box((x,-.03,.95),(.07,.09,.76),trim,.03)
    box((0,-.03,1.68),(.53,.10,.08),trim,.03); orb((.27,-.10,.88),.055,gold() if not OLD else matte('#4d4640'),n=16)
    if not OLD:
        box((0,-.05,1.28),(.24,.03,.17),glow,.03)
        sculpt(lambda p:ring(p,(0,-.13,1.0),.20,.07)+.02*noise(p,30),(-.4,-.4,.6),(.4,.2,1.4),candy('#1f9a3d',sss=0),res=60); orb((0,-.2,.80),.06,candy('#ff2a48'),n=14)
        for s in(-1,1): orb((s*.09,-.2,.80),.08,candy('#ff2a48'),s=(1,.5,.7),n=14)
    else:
        for a in(24,-22): box((0,-.13,.95),(.60,.03,.08),wood('#7d6a55',rough=.8,coat=0),.015,r=(0,a,0))
for i in range(3): box((0,-D-.35-.22*i,.22-.075*i),(.62+.08*i,.20,.06),matte('#a7a9b6') if OLD else candy('#d9cbe6',sss=0),.03,r=(0,j(3),0))
if not OLD:
    # striped awning
    for i in range(8): box((-.70+.2*i,-D-.40,1.98-.0),(.10,.42,.035),candy(['#ffffff',DOOR][i%2],sss=0),.02,r=(24,0,0)); cyl((-.70+.2*i,-D-.79,1.77),.10,.035,candy(['#ffffff',DOOR][i%2],sss=0),r=(90,0,0),n=24,bevel=.01)
    lights((-W-.3,-D-.42,H-.25),(0,-D-.42,RZ-.05),.05,12); lights((0,-D-.42,RZ-.05),(W+.3,-D-.42,H-.25),.05,12); lights((W,-.98,1.42),(W+1.2,-.98,1.42),.08,8)
    star((0,-D-.42,RZ+.22),.24,.11,.07,mat('st','#ffd84a',emit=.7),.02)
    for x in(-.98,0,.98): point((x,-D-.55,1.2 if x else 1.5),14)
    point((W+.55,-1.4,.9),12)
G.__exit__()
# path
for i in range(5): box((.05*math.sin(i*2),-1.45-.42*i,gz(0,-1.45-.42*i)+.03),(.36,.16,.05),matte('#9a9ba6') if OLD else candy('#cdb7dd',sss=0),.05,r=(3+3.5*i,j(4),R_.uniform(-6,6)))
pine(-2.75,1.1,1.05); pine(-3.2,-.35,.72); pine(3.3,1.4,.95)
# fence
for s in(-1,1):
    for i in range(6):
        x=s*(.85+i*.42); y=-2.55+.045*(i+1)**2*.9; z=gz(x,y)-.06
        if OLD and (i+s)%3==0: continue
        box((x,y,z+.34),(.075,.04,.36),trim,.03,r=(j(10),j(16),0)); 
        if not OLD: orb((x,y,z+.72),.085,snow(),s=(1,1,.7),n=16)
    if not OLD: tube([(s*(.75+i*.42),-2.5+.045*(i+1)**2*.9,.42+gz(s*(.85+i*.42),-2.5+.045*(i+1)**2*.9)) for i in range(6)],.045,trim)
if OLD:
    for i in range(9): x,y=R_.uniform(-2.6,2.6),R_.uniform(-2.1,-1.2); box((x,y,gz(x,y)+.05),(R_.uniform(.2,.42),.05,.03),wood('#7d6a55',rough=.8,coat=0),.015,r=(R_.uniform(-10,20),R_.uniform(-14,14),R_.uniform(0,180)))
    for i in range(7): x,y=R_.uniform(1.2,2.9),R_.uniform(-2.0,-1.4); box((x,y,gz(x,y)+.05),(.12,.08,.07),matte('#8d6a60'),.02,r=(R_.uniform(0,40),0,R_.uniform(0,90)))
# trampoline
with group((-2.15,-1.35,gz(-2.15,-1.35)+.05),(0,14 if OLD else 0,0)):
    c=matte('#77706e') if OLD else candy('#ff5aa5',sss=0); cyl((0,0,.36),.66,.03,matte('#2b2c3a' if not OLD else '#4a4648')); sculpt(lambda p:ring(p,(0,0,.38),.70,.10,ax=2),(-1,-1,.2),(1,1,.6),c,res=90)
    for i in range(5): a=i*2*math.pi/5+.3; tube([(.68*math.cos(a),.68*math.sin(a),.36),(.72*math.cos(a),.72*math.sin(a),-.12)],.045,mat('steel','#cfd9ea',metal=.7) if not OLD else matte('#7a5a48'))
if not OLD:
    with group((2.1,-1.75,gz(2.1,-1.75)-.05),k=.62):   # snowman
        for z,r in((.42,.48),(1.05,.36),(1.55,.27)): orb((0,0,z),r,snow())
        for x in(-.09,.09): orb((x,-.24,1.62),.035,matte('#1a1a22'),n=12)
        cyl((0,-.36,1.54),.05,.12,candy('#ff8a1f'),R2=.008,r=(90,0,0),bevel=0); sculpt(lambda p:ring(p,(0,0,1.32),.25,.085,ax=2),(-.5,-.5,1.1),(.5,.5,1.5),cloth('#ff2f87'),res=60); cyl((0,0,1.80),.30,.025,matte('#33263a')); cyl((0,0,1.95),.19,.15,matte('#33263a'))
    with group((1.15,-2.05,gz(1.15,-2.05)-.05)):
        cyl((0,0,.75),.05,.75,matte('#33364a')); box((0,0,1.62),(.13,.13,.17),mat('glow','#ffd27a',emit=1.5),.03); box((0,0,1.83),(.18,.18,.035),matte('#33364a'),.02); orb((0,0,1.90),.15,snow(),s=(1,1,.5),n=20); point((0,-.3,1.6),14)
    for x,y,c,q in((-1.0,-1.75,'#ff3f6f','#ffd23a'),(-1.32,-1.55,'#38b6ff','#ffffff'),(-1.05,-1.45,'#8b4df0','#ffd23a')): box((x,y,gz(x,y)+.15),(.15,.15,.15),candy(c,sss=0),.03); box((x,y,gz(x,y)+.15),(.155,.035,.155),candy(q,sss=0),.01); box((x,y,gz(x,y)+.15),(.035,.155,.155),candy(q,sss=0),.01)
area((-5,-7,8),(0,0,1),3.5,720 if not OLD else 800,'#ffeedd' if not OLD else '#e8ecf4'); area((7,-4,3),(0,0,1),5,(170 if not OLD else 300),'#cfdcff'); area((3,7,6),(0,0,1.5),4,420 if not OLD else 300,'#ffc9ec' if not OLD else '#dfe6f0')
cam((6.2,-13.5,6.6),(0,-.05,1.22),lens=62); 
n=int(sys.argv[2]); shoot('h_'+STATE,n,int(n*.92),int(sys.argv[3]))
