"""Collectibles, town decorations and the festival scene, cut from the owner's painted screens and asset pack. Needs opencv-python-headless."""
import cv2,numpy as np; from PIL import Image; from scipy.ndimage import label,binary_fill_holes,gaussian_filter as blur
from game_art import save; from scene_art import fit
S='../../samples/lane/img/'
def cut(im,box,inner=(),out=()):                          # find the object in a box; inner and out are ellipses (x, y, rx, ry in parts of the box) known to be on or off it
    a=np.asarray(im.crop(box).convert('RGB').resize(((box[2]-box[0])*2,(box[3]-box[1])*2),3)); h,w=a.shape[:2]; m=np.full((h,w),cv2.GC_PR_FGD,'uint8'); e=round(min(h,w)*.02)
    m[:e]=m[:,:e]=m[:,-e:]=cv2.GC_BGD; yy,xx=np.mgrid[0:h,0:w]
    for L,v in((out,cv2.GC_BGD),(inner,cv2.GC_FGD)):
        for x,y,rx,ry in L: m[((xx/w-x)/rx)**2+((yy/h-y)/ry)**2<1]=v
    cv2.grabCut(cv2.cvtColor(a,cv2.COLOR_RGB2BGR),m,None,np.zeros((1,65)),np.zeros((1,65)),7,cv2.GC_INIT_WITH_MASK); on=(m==1)|(m==3)
    l,n=label(on); c=np.bincount(l.ravel()); c[0]=0; on=l==c.argmax(); al=np.clip(blur(on.astype(float),1.6)*2-.62,0,1); return Image.fromarray(np.dstack([a,al*255]).astype('uint8'))
if __name__=='__main__':
    c=Image.open(S+'collections.webp').convert('RGB'); g=Image.open(S+'goals.webp').convert('RGB'); f=Image.open(S+'festival.webp').convert('RGB'); k=1000/780; b=lambda x0,y0,x1,y1:[round(v*k) for v in(x0-737,y0,x1-737,y1)]; O=[]
    for n,box,inn,out in(('fox-gold',b(820,388,1000,621),[(.5,.55,.1,.2),(.5,.93,.3,.02)],[(.12,.2,.2,.25),(.95,.6,.1,.25)]),('banner',b(1040,384,1224,642),[(.5,.5,.3,.18),(.5,.27,.36,.02)],[(.06,.6,.07,.3),(.94,.6,.07,.3),(.1,.05,.2,.08),(.9,.05,.2,.08)]),
      ('lamb-flower',b(1250,424,1434,621),[(.55,.5,.25,.12),(.5,.92,.35,.02)],[(.75,.12,.25,.12),(.06,.5,.07,.2)]),('cloche',b(838,680,995,870),[(.5,.42,.36,.36),(.5,.9,.43,.05),(.5,.8,.38,.06)],[(.02,.03,.12,.1),(.98,.03,.12,.1)]),
      ('scissors',b(1060,660,1202,866),[(.5,.93,.3,.03)],[(.12,.7,.14,.12),(.88,.68,.16,.16),(.5,.08,.05,.08)]),('pins',b(1250,682,1442,874),[(.5,.62,.35,.14),(.5,.9,.38,.03)],[(.06,.3,.08,.2),(.95,.35,.05,.2)])):
        q=fit(cut(c,box,inn,out),230); save(q,'town/'+n); O.append(q)
    k2=1000/727; q=fit(cut(g,[round(v*k2) for v in(52,944,334,1252)],[(.5,.17,.2,.08),(.5,.93,.4,.03)],[(.1,.12,.2,.14),(.9,.12,.2,.14),(.22,.1,.1,.06),(.78,.1,.1,.06)]),330); save(q,'town/gazebo'); O.append(q)
    for s,n,w in(('hydrangea-planter','planter',230),('market-sort','crate',215),('pattern-spin','carousel',245),('runway-recall','hat',240),('clock-tower','clock',249),('lantern-arch','arch',262),('lantern-echo','lantern',235),('brass-mirror','mirror',233)): q=fit(Image.open(S+s+'.webp').convert('RGBA'),w); save(q,'town/'+n); O.append(q)
    k3=1000/798; sc=f.crop((8,round(250*k3),992,round(836*k3))); save(sc,'festival',80); s=Image.new('RGB',(2000,1150),'#8fb59a'); x=y=0
    for q in O:
        if x+260>2000: x=0; y+=345
        s.paste(q,(x,y),q); x+=265
    s.paste(sc.resize((600,round(600*sc.height/sc.width))),(1390,690)); s.save('/tmp/claude-0/s/185457699903/scratchpad/a1.png')
