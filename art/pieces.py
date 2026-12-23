import sys; from sculpt import *
P={}
def piece(f): P[f.__name__]=f; return f
sew='#fff0c9'
@piece
def heart():
    s=V(1,1.7,1)
    f=lambda p:(U(.16,cap(p*s,(-.42,0,.32),(0,0,-.72),.5,.13),cap(p*s,(.42,0,.32),(0,0,-.72),.5,.13)))*.6
    sculpt(f,(-1.05,-.7,-1),(1.05,.7,1),candy('#f0203c'))
    g=lambda p:(U(.16,cap(p*s,(-.42,0,.32),(0,0,-.72),.5,.13),cap(p*s,(.42,0,.32),(0,0,-.72),.5,.13)))
    # quilted stitch line following the heart
    t=np.linspace(0,2*math.pi,29)[:-1]; x=.62*np.sin(t)**3*1.05; z=(13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t))/16*.62+.05
    for a,b in zip(x,z):
        ys=np.linspace(-.7,0,200); d=g(np.stack([np.full(200,a),ys,np.full(200,b)],1)); y=ys[np.argmax(d<0)]
        orb((a,y,b),.042,matte('#ffd3d3'),n=12)
@piece
def button():
    def f(p):
        d=disc(p,(0,.05,0),.92,.24,.14); d=smax(d,-ball(p,(0,-1.55,0),1.5),.08)
        d=U(.06,d,ring(p,(0,-.12,0),.76,.15))
        for x in(-.2,.2):
            for z in(-.2,.2): d=smax(d,-cap(p,(x,-1,z),(x,1,z),.105),.05)
        return d
    sculpt(f,(-1,-.5,-1),(1,.5,1),candy('#ffb80a',metal=.15),res=140)
    tube([(-.2,-.1,-.2),(-.1,-.2,-.1),(.1,-.2,.1),(.2,-.1,.2)],.05,cloth('#fff3d6')); tube([(.2,-.1,-.2),(.1,-.22,-.1),(-.1,-.22,.1),(-.2,-.1,.2)],.05,cloth('#fff3d6'))
@piece
def tree():
    def lobes(p,z,R):
        a=np.arctan2(p[:,1],p[:,0]); r=np.hypot(p[:,0],p[:,1]); h=(p[:,2]-z)
        return (smax(r-(R-h*1.02)*(1+.05*np.cos(a*7)),-h,.16))*.65
    f=lambda p:U(.03,lobes(p,-.62,.92),lobes(p,-.18,.76),lobes(p,.24,.56))
    sculpt(f,(-1.05,-1.05,-.8),(1.05,1.05,1),candy('#17a944',sss=.05),res=130)
    cyl((0,0,-.78),.2,.17,wood('#8a4a22'))
    star((0,-.02,.86),.3,.14,.13,gold('#ffd23a'),.03)
    for x,y,z,c in[(-.38,-.62,-.42,'#ff3355'),(.3,-.68,-.42,'#ffd23a'),(-.05,-.6,-.02,'#ffffff'),(.4,-.36,.05,'#ff3355'),(-.33,-.38,.1,'#ffd23a'),(.08,-.33,.42,'#ff3355')]: orb((x,y,z),.095,candy(c),n=24)
@piece
def mitten():
    q=lambda p:rot(p,-10)
    f=lambda p:U(.12,egg(q(p),(-.08,0,.2),(.56,.36,.7)),cap(q(p),(-.1,0,-.3),(-.1,0,.2),.42,.5),cap(q(p),(.25,0,-.12),(.68,0,.3),.2,.21))
    sculpt(f,(-1,-.6,-.8),(1.05,.6,1.05),mat('knit','#1f86f5',rough=.4,coat=.5,sss=.1))
    g=lambda p:disc(q(p),(-.1,0,-.62),.56,.24,.2,ax=2)-.03*np.cos(np.arctan2(q(p)[:,1],q(p)[:,0]+.1)*18)
    sculpt(g,(-.9,-.75,-1.05),(.75,.75,-.2),matte('#ffffff',sss=.3,bump=.3,bscale=16))
    with group((-.1,-.42,.24),(0,10,0)):
        for a in(0,60,120): tube([(-.3*math.cos(math.radians(a)),0,-.3*math.sin(math.radians(a))),(0,-.04,0),(.3*math.cos(math.radians(a)),0,.3*math.sin(math.radians(a)))],.045,matte('#ffffff'))
        for a in range(0,360,60): orb((.3*math.cos(math.radians(a)),0,.3*math.sin(math.radians(a))),.062,matte('#ffffff'),n=16)
@piece
def gem():
    n=8; a=[2*math.pi*(i+.5)/n for i in range(n)]; v=[];
    for R,y in((.48,-.42),(.8,-.24),(.95,.0),(.6,.35)): v+=[(R*math.cos(t),y,R*math.sin(t)) for t in a]
    f=[tuple(range(n))]
    for k in range(3): f+=[(k*n+i,(k+1)*n+i,(k+1)*n+(i+1)%n,k*n+(i+1)%n) for i in range(n)]
    f.append(tuple(range(3*n,4*n))[::-1])
    poly(v,f,mat('gem','#a01ff0',rough=.08,coat=1,sss=.25),.05,seg=4)
    poly([(.40*math.cos(t),-.47,.40*math.sin(t)) for t in a]+[(.40*math.cos(t),-.40,.40*math.sin(t)) for t in a],[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],candy('#d58cff',rough=.1),.02)
    for i in range(0,n): t0,t1=a[i],a[(i+1)%n]; poly([(.50*math.cos(t0),-.435,.50*math.sin(t0)),(.50*math.cos(t1),-.435,.50*math.sin(t1)),(.80*math.cos((t0+t1)/2)*.96,-.285,.80*math.sin((t0+t1)/2)*.96)],[(0,1,2)],candy(['#c25cff','#8a14e0','#b445ff','#7510c4'][i%4],rough=.1))
@piece
def spool():     # clears a line
    for z in(-.72,.72): cyl((0,0,z),.62,.13,gold('#ffc23a'),bevel=.06)
    cols=['#ff3f7f','#ffffff']
    for i in range(9):
        z=-.52+i*.13; orb((0,0,z),1,candy(cols[i%2],sss=.05),s=(.56,.56,.1))
    cyl((0,0,0),.5,.55,candy('#ff3f7f'))
    cyl((0,0,.86),.2,.03,wood('#7a4320'))
@piece
def bomb():      # glitter bomb
    orb((0,0,-.12),.78,candy('#5a35d8')); cyl((0,-.0,.64),.25,.12,gold())
    tube([(0,0,.72),(.05,0,.9),(.25,0,.95),(.36,0,.86)],.045,matte('#f3e2c0')); star((.42,-.02,.86),.22,.09,.08,mat('spark','#ffdf4a',emit=2.2),.02,pts=6)
    r=np.random.RandomState(4)
    for i in range(34):
        d=r.normal(size=3); d[1]=-abs(d[1]); d/=np.linalg.norm(d); q=d*.78+V(0,0,-.12)
        orb(q,r.uniform(.035,.07),gold(['#ffd23a','#ff7ac0','#7fe3ff'][i%3],metal=.4),n=12)
@piece
def yarn():      # rainbow yarn ball
    cs=['#ff3050','#ff8a1f','#ffd21f','#2fc35a','#2a92ff','#9b3df0']
    orb((0,0,0),.72,candy('#7a2fd0')); r=np.random.RandomState(3)
    for b in range(6):
        ax=V(math.cos(b*1.05),-.55,math.sin(b*1.05)); ax/=np.linalg.norm(ax); u=np.cross(ax,(0,1,.2)); u/=np.linalg.norm(u); w=np.cross(ax,u)
        for k in range(-2,3):
            o=k*.13; R=math.sqrt(.76**2-o*o); tube([tuple(ax*o+R*(u*math.cos(t)+w*math.sin(t))*(1+.012*b)) for t in np.linspace(0,2*math.pi,25)[:-1]],.07,cloth(cs[b],bump=.05),closed=True,res=3)
if __name__=='__main__':
    want=sys.argv[1:] or list(P)
    for n in want:
        reset(); studio(); P[n](); cam((0,-10,2.6),(0,0,0),ortho=2.25); shoot('p_'+n,320,samples=48)
