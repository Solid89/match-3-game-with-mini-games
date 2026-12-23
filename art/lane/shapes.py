"""Sculpting toolkit: smooth shapes described with numpy distance fields, meshed and rendered in Blender."""
import bpy, numpy as np, math, os
from mathutils import Vector
from skimage.measure import marching_cubes
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','renders')
V=lambda *a: np.array(a,float)

# ---------- distance fields (p is N x 3) ----------
def ball(p,c,r): return np.linalg.norm(p-V(*c),axis=1)-r
def egg(p,c,r):
    q=p-V(*c); r=V(*r); k0=np.linalg.norm(q/r,axis=1); k1=np.linalg.norm(q/r**2,axis=1)
    return np.where(k1>1e-9,k0*(k0-1)/np.maximum(k1,1e-9),-r.min())
def cap(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a=V(*a); d=V(*b)-a
    h=np.clip((p-a)@d/(d@d),0,1); return np.linalg.norm(p-a-h[:,None]*d,axis=1)-(ra+(rb-ra)*h)
def path(p,pts,rs,k=.02):
    d=cap(p,pts[0],pts[1],rs[0],rs[1])
    for i in range(1,len(pts)-1): d=smin(d,cap(p,pts[i],pts[i+1],rs[i],rs[i+1]),k)
    return d
def rbox(p,c,h,r):
    q=np.abs(p-V(*c))-(V(*h)-r); return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def ring(p,c,R,r,ax=1):
    q=p-V(*c); o=[i for i in range(3) if i!=ax]
    return np.hypot(np.hypot(q[:,o[0]],q[:,o[1]])-R,q[:,ax])-r
def disc(p,c,R,h,r,ax=1):
    q=p-V(*c); o=[i for i in range(3) if i!=ax]
    a=np.hypot(q[:,o[0]],q[:,o[1]])-(R-r); b=np.abs(q[:,ax])-(h-r)
    return np.hypot(np.maximum(a,0),np.maximum(b,0))+np.minimum(np.maximum(a,b),0)-r
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def U(k,*d):
    r=d[0]
    for x in d[1:]: r=smin(r,x,k)
    return r
def rot(p,ang,ax=1,c=(0,0,0)):
    q=p-V(*c); a=math.radians(ang); s,co=math.sin(a),math.cos(a); i,j=[(1,2),(2,0),(0,1)][ax]
    o=q.copy(); o[:,i]=co*q[:,i]+s*q[:,j]; o[:,j]=-s*q[:,i]+co*q[:,j]; return o+V(*c)
def noise(p,s=6,seed=0):
    r=np.random.RandomState(seed); t=0
    for _ in range(9):
        d=r.normal(size=3); d/=np.linalg.norm(d); t=t+np.sin(p@d*s*r.uniform(.6,1.5)+r.uniform(0,6.3))
    return t/9

# ---------- materials ----------
def lin(h):
    if not isinstance(h,str): return tuple(h)
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
def mat(name,col='#ffffff',rough=.3,coat=.0,sss=0,metal=0,glass=0,emit=0,vcol=False,bump=0,bscale=30,sheen=0,ior=1.45,alpha=1):
    key=f'{name}_{col}_{rough}_{coat}_{sss}_{metal}_{glass}_{emit}_{vcol}_{bump}_{bscale}_{sheen}_{alpha}'
    if key in bpy.data.materials: return bpy.data.materials[key]
    m=bpy.data.materials.new(key); m.use_nodes=True; n=m.node_tree.nodes; b=n['Principled BSDF']; L=m.node_tree.links
    c=(*lin(col),1)
    def S(k,v):
        if k in b.inputs: b.inputs[k].default_value=v
    S('Base Color',c);S('Roughness',rough);S('Coat Weight',coat);S('Coat Roughness',.06);S('Metallic',metal);S('IOR',ior)
    S('Transmission Weight',glass);S('Alpha',alpha);S('Sheen Weight',sheen)
    if sss: S('Subsurface Weight',sss);S('Subsurface Radius',(1,.45,.3));S('Subsurface Scale',.12)
    if emit: S('Emission Color',c);S('Emission Strength',emit)
    if vcol:
        a=n.new('ShaderNodeVertexColor'); a.layer_name='Col'; L.new(a.outputs['Color'],b.inputs['Base Color'])
    if bump:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bscale; t.inputs['Detail'].default_value=3
        g=n.new('ShaderNodeTexCoord'); L.new(g.outputs['Object'],t.inputs['Vector'])
        u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.05
        L.new(t.outputs['Fac'],u.inputs['Height']); L.new(u.outputs['Normal'],b.inputs['Normal'])
    return m
candy=lambda c,**k: mat('candy',c,**{**dict(rough=.22,coat=.9,sss=.15),**k})
matte=lambda c,**k: mat('matte',c,**{**dict(rough=.6),**k})
cloth=lambda c,**k: mat('cloth',c,**{**dict(rough=.75,sheen=.4,bump=.15,bscale=60),**k})
gold=lambda c='#ffc02e',**k: mat('gold',c,**{**dict(rough=.22,metal=.75,coat=.4),**k})
snow=lambda **k: mat('snow','#f6faff',**{**dict(rough=.55,sss=.4,bump=.12,bscale=14),**k})
wood=lambda c='#b8713a',**k: mat('wood',c,**{**dict(rough=.45,coat=.3,bump=.25,bscale=9),**k})

# ---------- meshing ----------
_parent=[None]
def _link(o,m):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if _parent[0]: o.parent=_parent[0]
    return o
def sculpt(f,lo,hi,m,res=110,col=None,name='s',at=None,scale=1):
    lo,hi=V(*lo),V(*hi); st=(hi-lo).max()/res; n=np.ceil((hi-lo)/st).astype(int)+1
    ax=[lo[i]+st*np.arange(n[i]) for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
    d=np.concatenate([f(G[i:i+400000]) for i in range(0,len(G),400000)]).reshape(n)
    d=np.pad(d,1,constant_values=st)
    v,t,_,_=marching_cubes(d,0); v=(v-1)*st+lo
    me=bpy.data.meshes.new(name); me.from_pydata(v.tolist(),[],t[:,::-1].tolist()); me.update()
    if col is not None:
        c=np.ones((len(v),4),'f'); c[:,:3]=col(v); a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',c.ravel())
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=_link(bpy.data.objects.new(name,me),m)
    s=o.modifiers.new('s','SMOOTH'); s.iterations=3; s.factor=.5
    if at is not None: o.location=at
    o.scale=(scale,)*3
    return o
def poly(v,f,m,bevel=0,smooth=False,name='p',at=(0,0,0),r=(0,0,0),s=(1,1,1),seg=3):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in v],[],[tuple(x) for x in f]); me.update(); me.validate()
    o=_link(bpy.data.objects.new(name,me),m); o.location=at; o.rotation_euler=[math.radians(a) for a in r]; o.scale=s
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'
        for q in me.polygons: q.use_smooth=True
        w=o.modifiers.new('w','WEIGHTED_NORMAL')
    if smooth:
        for q in me.polygons: q.use_smooth=True
    return o
CV=[(x,y,z) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
CF=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
def box(c,h,m,bevel=.04,r=(0,0,0)): return poly([(x*h[0],y*h[1],z*h[2]) for x,y,z in CV],CF,m,min(bevel,min(h)*.9),at=c,r=r)
def cyl(c,R,h,m,R2=None,n=48,bevel=.03,r=(0,0,0)):
    R2=R if R2 is None else R2; a=[2*math.pi*i/n for i in range(n)]
    v=[(R*math.cos(t),R*math.sin(t),-h) for t in a]+[(R2*math.cos(t),R2*math.sin(t),h) for t in a]
    f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))]
    return poly(v,f,m,bevel,smooth=True,at=c,r=r)
def orb(c,r,m,s=(1,1,1),rt=(0,0,0),n=48):
    v=[];f=[]
    for i in range(n//2+1):
        t=math.pi*i/(n//2)
        for j in range(n): a=2*math.pi*j/n; v.append((r*math.sin(t)*math.cos(a),r*math.sin(t)*math.sin(a),r*math.cos(t)))
    for i in range(n//2):
        for j in range(n): f.append((i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n))
    return poly(v,f,m,smooth=True,at=c,s=s,r=rt)
def tube(pts,r,m,closed=False,res=6,radii=None):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=res; cu.use_fill_caps=True
    s=cu.splines.new('NURBS'); s.points.add(len(pts)-1)
    for i,q in enumerate(pts): s.points[i].co=(*q,1); s.points[i].radius=1 if radii is None else radii[i]
    s.use_cyclic_u=closed; s.use_endpoint_u=not closed; s.order_u=min(4,len(pts)); s.resolution_u=8
    return _link(bpy.data.objects.new('t',cu),m)
def star(c,R,r,d,m,bevel=.06,rt=(0,0,0),pts=5):
    n=pts*2; v=[(math.sin(math.pi*i/pts)*(R if i%2==0 else r),0,math.cos(math.pi*i/pts)*(R if i%2==0 else r)) for i in range(n)]
    V_=[(x,-d*.35,z) for x,y,z in v]+[(x,d*.35,z) for x,y,z in v]+[(0,-d,0),(0,d,0)]
    F=[]
    for i in range(n): j=(i+1)%n; F+=[(i,j,2*n),(j+n,i+n,2*n+1),(j,i,i+n,j+n)]
    return poly(V_,F,m,bevel,at=c,r=rt)
class group:
    def __init__(s,at=(0,0,0),r=(0,0,0),k=1): s.a=(at,r,k)
    def __enter__(s):
        e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e); e.location=s.a[0]; e.rotation_euler=[math.radians(x) for x in s.a[1]]
        e.scale=(s.a[2],)*3 if np.isscalar(s.a[2]) else s.a[2]; e.parent=_parent[0]; s.o=_parent[0]; _parent[0]=e; return e
    def __exit__(s,*a): _parent[0]=s.o

# ---------- scene ----------
def reset(world='#cfe0ff',amb=.75):
    bpy.ops.wm.read_factory_settings(use_empty=True); _parent[0]=None
    s=bpy.context.scene; s.render.engine='CYCLES'; s.render.film_transparent=True
    s.view_settings.view_transform='Standard'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*lin(world),1); b.inputs[1].default_value=amb
def aim(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def area(loc,to,size,power,col='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=lin(col); o=bpy.data.objects.new('a',l); bpy.context.scene.collection.objects.link(o); o.location=loc; aim(o,to); return o
def point(loc,power,col='#ffc070',r=.1):
    l=bpy.data.lights.new('p','POINT'); l.energy=power; l.color=lin(col); l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); _l=bpy.context.scene.collection.objects.link(o); o.location=loc; o.parent=_parent[0]; return o
def studio(k=1,t=(0,0,0),p=1):
    t=V(*t)
    area(t+V(-3,-4.5,5)*k,t,3.2*k,330*k*k*p,'#fff4e4'); area(t+V(4.5,-4,1)*k,t,4*k,90*k*k*p,'#dfe6ff')
    area(t+V(3,4,4)*k,t,2.5*k,260*k*k*p,'#ffe0f4'); area(t+V(-4,3.5,1.5)*k,t,2.5*k,140*k*k*p,'#bfe0ff')
def cam(loc,to,ortho=None,lens=70):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); o.location=loc; aim(o,to)
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    else: c.lens=lens
    bpy.context.scene.camera=o; return o
def shoot(name,w,h=None,samples=64):
    s=bpy.context.scene; s.render.resolution_x=w; s.render.resolution_y=h or w; s.cycles.samples=samples
    s.cycles.use_denoising=True
    try: s.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception as e: print('no OIDN',e)
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.render.filepath=os.path.join(OUT,name+'.png'); bpy.ops.render.render(write_still=True)
