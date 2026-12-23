"""Hand-painted storybook look: matte textured materials, warm light, crevice shading, and a brush pass on the picture."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from shapes import *; import shapes
from PIL import Image; from scipy.ndimage import uniform_filter,gaussian_filter
shapes.OUT=OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','renders','lane'); os.makedirs(OUT,exist_ok=True)
WINE='#6d1a3f';BERRY='#93254f';TEAL='#1f6a6c';CREAM='#f1e0c3';BRASS='#c98f2e';OAK='#8f5a30';DARKOAK='#5f3a22';LEAF='#4f7a2c'
_c={}
def paint(col='#ffffff',kind='plain',rough=.72,var=.16,scale=1.0,bump=.3,spec=.25,coat=0,metal=0,vcol=False,emit=0,ao=.55,edge=.35,trans=0):
    key=(col,kind,rough,var,scale,bump,spec,coat,metal,vcol,emit,ao,edge,trans)
    if key in _c:
        try: _c[key].name; return _c[key]
        except ReferenceError: pass
    m=bpy.data.materials.new('p'); m.use_nodes=True; n=m.node_tree.nodes; L=m.node_tree.links.new; b=n['Principled BSDF']
    b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Coat Weight'].default_value=coat; b.inputs['Metallic'].default_value=metal; b.inputs['Transmission Weight'].default_value=trans
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); L(tc.outputs['Object'],mp.inputs['Vector'])
    st={'woodz':(7,7,.7),'woodx':(.7,7,7),'woody':(7,.7,7)}.get(kind,(1,1,1)); mp.inputs['Scale'].default_value=[s*scale for s in st]
    def noise_(s,d=4): t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=s; t.inputs['Detail'].default_value=d; L(mp.outputs[0],t.inputs['Vector']); return t.outputs['Fac']
    def mix(a,b_,f,mode='MIX'):
        x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=mode; x.clamp_result=True
        for i,v in((0,f),(6,a),(7,b_)):
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            elif isinstance(v,tuple): x.inputs[i].default_value=v
            else: L(v,x.inputs[i])
        return x.outputs[2]
    def ramp(v,lo,hi): r=n.new('ShaderNodeMapRange'); L(v,r.inputs[0]); r.inputs[1].default_value=lo; r.inputs[2].default_value=hi; return r.outputs[0]
    if vcol: a=n.new('ShaderNodeVertexColor'); a.layer_name='Col'; base=a.outputs['Color']
    else: base=(*lin(col),1)
    big=noise_(2.2 if 'wood' not in kind else 2.0); small=noise_(11)
    # warm light patches, cool dark patches: the way a painter breaks up a flat color
    c=mix(base,(1,.80,.52,1),mulf(n,L,ramp(big,.50,.75),var*1.1),'SOFT_LIGHT'); c=mix(c,(.20,.10,.30,1),mulf(n,L,ramp(big,.50,.25),var*1.6),'MULTIPLY'); c=mix(c,(.25,.16,.16,1),mulf(n,L,ramp(small,.52,.30),var*1.2),'MULTIPLY')
    if edge: g=n.new('ShaderNodeNewGeometry'); c=mix(c,(1,.86,.62,1),mulf(n,L,ramp(g.outputs['Pointiness'],.52,.62),edge),'SCREEN')
    if ao: a=n.new('ShaderNodeAmbientOcclusion'); a.inputs['Distance'].default_value=.35; a.samples=4; c=mix((.16,.05,.10,1),c,rampinv(n,L,a.outputs['AO'],ao),'MIX')
    L(c,b.inputs['Base Color'])
    if emit: L(c,b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emit
    if bump:
        h=small
        if kind=='cloth':
            w=n.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=16*scale; w.bands_direction='DIAGONAL'; L(tc.outputs['Object'],w.inputs['Vector']); w.inputs['Distortion'].default_value=1.2; h=w.outputs['Fac']
        if kind=='stone': v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=9; L(mp.outputs[0],v.inputs['Vector']); h=v.outputs['Distance']
        u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.04; L(h,u.inputs['Height']); L(u.outputs['Normal'],b.inputs['Normal'])
    _c[key]=m; return m
def mulf(n,L,v,k): x=n.new('ShaderNodeMath'); x.operation='MULTIPLY'; L(v,x.inputs[0]); x.inputs[1].default_value=k; return x.outputs[0]
def rampinv(n,L,v,k): r=n.new('ShaderNodeMapRange'); L(v,r.inputs[0]); r.inputs[1].default_value=.0; r.inputs[2].default_value=.85; r.inputs[3].default_value=1-k; r.inputs[4].default_value=1; return r.outputs[0]
cloth=lambda c,**k: paint(c,'cloth',**{**dict(rough=.85,bump=.22,spec=.1),**k})
wood=lambda c=OAK,d='z',**k: paint(c,'wood'+d,**{**dict(rough=.6,bump=.5,var=.34,spec=.3),**k})
stone=lambda c='#b9a48e',**k: paint(c,'stone',**{**dict(rough=.9,bump=.35,var=.3,spec=.1),**k})
brass=lambda c='#efb548',**k: paint(c,'plain',**{**dict(rough=.34,metal=.65,bump=.12,var=.22,spec=.5,edge=.6),**k})
leaf=lambda c=LEAF,**k: paint(c,'plain',**{**dict(rough=.6,var=.3,edge=.5,bump=.2),**k})
glow=lambda c='#ffbf5a',e=1.5: paint(c,emit=e,ao=0,edge=0,var=.25,bump=0)
def begin(world='#c9b7d6',amb=.55):
    reset(world,amb); _c.clear(); s=bpy.context.scene; s.view_settings.view_transform='AgX'
    for l in('AgX - Punchy','AgX - Medium High Contrast'):
        try: s.view_settings.look=l; break
        except TypeError: pass
    s.view_settings.exposure=.95
def sunlight(k=1,t=(0,0,0),p=1):
    t=V(*t); area(t+V(-3.4,-4.2,5)*k,t,2.0*k,520*k*k*p,'#ffdba6'); area(t+V(4.5,-3.5,.5)*k,t,4*k,85*k*k*p,'#c9b4ea'); area(t+V(2.6,4,4)*k,t,2*k,300*k*k*p,'#ffc489')
# ---------- brush pass ----------
def brush(name,r=2,line=.55,sat=1.28,edge_px=1.3,grain=.012,src=None):
    im=np.asarray(Image.open(os.path.join(OUT,(src or name)+'.png')).convert('RGBA')).astype(float)/255; A=im[...,3]; C=im[...,:3]*A[...,None]
    best=None;bv=None; w=2*r+1; lum=C.mean(2)
    for dy in(-r,r):
        for dx in(-r,r):
            f=lambda X: uniform_filter(X,w,origin=(-dy//1 if abs(dy)<=w//2 else 0,-dx//1 if abs(dx)<=w//2 else 0),mode='nearest')
            m=f(lum); v=f(lum*lum)-m*m+1e-6; c=np.stack([f(C[...,k]) for k in range(3)]+[f(A)],2)
            if best is None: best,bv=c,v
            else: q=v<bv; best=np.where(q[...,None],c,best); bv=np.where(q,v,bv)
    a=np.clip(best[...,3:],1e-3,1); K=best[...,:3]/a; O=im[...,:3]; det=O-gaussian_filter(O,(1.6,1.6,0)); K=K*.80+O*.20+det*.35
    l=gaussian_filter(K.mean(2),1.0); gy,gx=np.gradient(l); e=np.clip(np.hypot(gx,gy)*5-.12,0,1)*line; K=K*(1-e[...,None]*.55)+np.array([.20,.08,.10])*e[...,None]*.25
    if edge_px: rim=np.clip(1-gaussian_filter(A,edge_px*1.6),0,1)*(A>.02); K=K*(1-np.clip(rim*1.5,0,.75)[...,None])+np.array([.22,.09,.10])*np.clip(rim*1.5,0,.75)[...,None]
    K=np.clip(K,0,1)**.92; g=K.mean(2,keepdims=True); K=g+(K-g)*sat; rs=np.random.RandomState(0); K+=gaussian_filter(rs.normal(size=A.shape),.8)[...,None]*grain*2
    Image.fromarray((np.dstack([np.clip(K,0,1),A])*255).astype('uint8')).save(os.path.join(OUT,name+'.png'))
def snap(name,w,h=None,samples=48,**k):
    s=bpy.context.scene; shoot('raw_'+name,w,h,samples); brush(name,src='raw_'+name,**k)
# ---------- shared bits ----------
def leafmesh(c,s,rt,m): # folded leaf
    v=[(0,0,0),(.32,.10,.35),(.36,.12,.7),(0,.0,1.15),(-.36,.12,.7),(-.32,.10,.35),(0,-.03,.5)]; return poly([V(*q)*s for q in v],[(0,1,6),(1,2,6),(2,3,6),(3,4,6),(4,5,6),(5,0,6)],m,smooth=False,at=c,r=rt)
def bulk(verts,faces,m,cols=None,smooth=True):
    me=bpy.data.meshes.new('b'); me.from_pydata(np.concatenate(verts).tolist(),[],faces); me.update()
    if cols is not None: a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); c=np.ones((sum(map(len,verts)),4),'f'); c[:,:3]=np.concatenate(cols); a.data.foreach_set('color',c.ravel())
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return shapes._link(bpy.data.objects.new('b',me),m)
def frame(n,spin):
    n=n/np.linalg.norm(n); u=np.cross(n,(.3,.2,1)); u/=np.linalg.norm(u); w=np.cross(n,u); return u*math.cos(spin)+w*math.sin(spin),-u*math.sin(spin)+w*math.cos(spin),n
LV=np.array([(0,0,0),(.30,.35,.06),(.30,.72,.05),(0,1.12,-.10),(-.30,.72,.05),(-.30,.35,.06),(0,.35,-.03),(0,.75,-.04)]); LF=[(0,1,6),(1,2,7,6),(2,3,7),(3,4,7),(4,5,6,7),(5,0,6)]
def leaves(P,N,size,cols,seed=0,droop=.35):
    r=np.random.RandomState(seed); vs=[];fs=[];cs=[];o=0
    for p,n in zip(P,N):
        n=np.array(n,float)+r.normal(size=3)*.45; u,w,k=frame(n,r.uniform(0,6.3)); w=w*.9+V(0,0,-droop); s=size*r.uniform(.7,1.3)
        v=p+s*(LV[:,:1]*u+(LV[:,1:2]-.4)*w+LV[:,2:]*k*1.2); c=np.array(lin(cols[r.randint(len(cols))])); sh=np.array([.7,1,1.1,1.25,1.1,1,.75,.9])[:,None]*r.uniform(.8,1.2)
        vs.append(v);cs.append(c*sh);fs+=[tuple(o+i for i in f) for f in LF];o+=len(v)
    return bulk(vs,fs,paint(vcol=True,rough=.6,var=.2,edge=0,bump=.1,ao=.8),cs,smooth=False)
FV=np.array([(0,0,.0)]+[q for a in range(4) for q in[(math.cos(a*math.pi/2-.55)*.62,math.sin(a*math.pi/2-.55)*.62,.05),(math.cos(a*math.pi/2-.3)*1.0,math.sin(a*math.pi/2-.3)*1.0,.12),(math.cos(a*math.pi/2+.3)*1.0,math.sin(a*math.pi/2+.3)*1.0,.12),(math.cos(a*math.pi/2+.55)*.62,math.sin(a*math.pi/2+.55)*.62,.05)]]); FF=[(0,1+4*a,2+4*a,3+4*a,4+4*a) for a in range(4)]
def florets(P,N,size,cols,seed=0):
    r=np.random.RandomState(seed); vs=[];fs=[];cs=[];o=0
    for p,n in zip(P,N):
        u,w,k=frame(np.array(n)+r.normal(size=3)*.22,r.uniform(0,6.3)); s=size*r.uniform(.8,1.2); v=p+s*(FV[:,:1]*u+FV[:,1:2]*w+FV[:,2:]*k)
        c=np.array(lin(cols[r.randint(len(cols))]))*r.uniform(.8,1.15); sh=np.ones((17,1)); sh[0]=.45; sh[2::4]=1.25; sh[3::4]=1.25
        vs.append(v);cs.append(np.clip(c*sh,0,1));fs+=[tuple(o+i for i in f) for f in FF];o+=17
    return bulk(vs,fs,paint(vcol=True,rough=.7,var=.15,edge=0,bump=0,ao=.8),cs)
def sph(n,seed=0,front=False):
    i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); t=math.pi*(1+5**.5)*i; return np.stack([np.cos(t)*np.sin(ph),np.sin(t)*np.sin(ph),np.cos(ph)],1)
HY={'pink':['#e58bb0','#d96f9c','#f2abc6','#c85a8c'],'lilac':['#9d7fd0','#8465bd','#b99be2','#7a58ac'],'cream':['#f4ead2','#e8dcb8','#fff6e2']}
def hydrangea(c,r,kind='pink',seed=0,lv=True):
    c=V(*c); d=sph(int(95)); orb(c,r*.86,paint(HY[kind][3],ao=.9)); florets(c+d*r*V(1,1,.88),d,r*.29,HY[kind],seed)
    if lv:
        rs=np.random.RandomState(seed); 
        P=[];N=[]
        for i in range(9): a=i*.7+rs.rand(); P.append(c+r*V(.95*math.cos(a),.95*math.sin(a),-.55)); N.append((math.cos(a),math.sin(a),.8))
        leaves(P,N,r*.75,['#4f7a2c','#3d6a2a','#6b9238'],seed,.1)
def bush(c,R,n,size,seed=0,cols=('#4f7a2c','#3c6526','#6f9636','#5d8730')):
    c=V(*c);R=V(*R); d=sph(n); orb(c,1,paint('#2c4a1e'),s=tuple(R*.88)); leaves(c+d*R,d,size,list(cols),seed)
