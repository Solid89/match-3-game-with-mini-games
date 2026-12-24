"""Collectibles, town decorations and the festival scene, cut from the owner's painted screens and asset pack. Needs opencv-python-headless."""
import cv2,numpy as np; from PIL import Image,ImageDraw; from scipy.ndimage import label,binary_fill_holes,binary_closing,binary_opening,gaussian_filter as blur
from game_art import save; from scene_art import fit
S='../../samples/lane/img/'
def cut(im,box,inner=(),out=()):                          # find the object in a box; inner and out are ellipses (x, y, rx, ry in parts of the box) known to be on or off it
    a=np.asarray(im.crop(box).convert('RGB').resize(((box[2]-box[0])*2,(box[3]-box[1])*2),3)); h,w=a.shape[:2]; m=np.full((h,w),cv2.GC_PR_FGD,'uint8'); e=round(min(h,w)*.02)
    m[:e]=m[:,:e]=m[:,-e:]=cv2.GC_BGD; yy,xx=np.mgrid[0:h,0:w]
    for L,v in((out,cv2.GC_BGD),(inner,cv2.GC_FGD)):
        for x,y,rx,ry in L: m[((xx/w-x)/rx)**2+((yy/h-y)/ry)**2<1]=v
    cv2.grabCut(cv2.cvtColor(a,cv2.COLOR_RGB2BGR),m,None,np.zeros((1,65)),np.zeros((1,65)),7,cv2.GC_INIT_WITH_MASK); on=(m==1)|(m==3)
    l,n=label(on); c=np.bincount(l.ravel()); c[0]=0; on=l==c.argmax(); al=np.clip(blur(on.astype(float),1.6)*2-.62,0,1); return Image.fromarray(np.dstack([a,al*255]).astype('uint8'))
# The six pieces on the painted shelf. Bright paint is the piece and dark wood is not; shapes (in parts of a 600-tall view of the box) fill in glass, cloth and round bases.
el=lambda x,y,rx,ry:('e',(x-rx,y-ry,x+rx,y+ry)); base=lambda x,rx,t,b,r:[el(x,t,rx,r),('r',(x-rx,t,x+rx,b)),el(x,b,rx,r*1.15)]
SHELF={'fox-gold':((25,20,265,340),base(223,201,528,550,14),[('r',(400,0,460,40))],560,True),'banner':((310,5,550,350),[('p',[(62,160),(355,160),(355,437),(208,556),(62,437)]),('r',(75,153,345,182)),el(205,574,9,18)],[('r',(0,0,430,17))],545,False),'lamb-flower':((585,65,815,335),base(253,237,520,556,16),[],560,True),
 'cloche':((40,380,270,660),[el(241,240,199,198),('r',(42,240,440,470)),el(233,505,231,56)],None,0,False),'scissors':((335,370,520,650),base(190,169,508,540,33),[('r',(262,215,330,480))],520,False),'pins':((580,395,830,655),[el(292,345,242,117)]+base(290,272,480,525,42),[],480,False)}
def shelf(im,n):
    box,add,off,low,fill=SHELF[n]; q=im.crop([box[0]+77,box[1]+474,box[2]+77,box[3]+474]); q=q.resize((round(q.width*600/q.height),600),3); a=np.asarray(q); yy=np.mgrid[0:600,0:q.width][0]; on=np.zeros(a.shape[:2],bool)
    def draw(m,L):
        d=ImageDraw.Draw(m)
        for k,v in L: (d.ellipse if k=='e' else d.rectangle if k=='r' else d.polygon)(v,fill=255)
        return np.asarray(m)>0
    if off is not None:
        on=((a.max(2)>112)|((a[...,0].astype(int)-a[...,2]>58)&(n=='fox-gold')))&(yy<low); on&=~draw(Image.new('L',q.size),off); on=binary_closing(on,iterations=3)
    on|=draw(Image.new('L',q.size),add); l,k=label(on); c=np.bincount(l.ravel()); c[0]=0; on=l==c.argmax(); on=binary_fill_holes(on) if fill else on; on=on|(binary_fill_holes(on)&~(binary_opening(binary_fill_holes(on)&~on,iterations=6)))
    return Image.fromarray(np.dstack([a,np.clip(blur(on.astype(float),1.5)*2.2-.6,0,1)*255]).astype('uint8'))
if __name__=='__main__':
    c=Image.open(S+'collections.webp').convert('RGB'); g=Image.open(S+'goals.webp').convert('RGB'); f=Image.open(S+'festival.webp').convert('RGB'); k=1000/780; b=lambda x0,y0,x1,y1:[round(v*k) for v in(x0-737,y0,x1-737,y1)]; O=[]
    for n in SHELF: q=fit(shelf(c,n),230); save(q,'town/'+n); O.append(q)
    k2=1000/727; q=fit(cut(g,[round(v*k2) for v in(52,944,334,1252)],[(.5,.17,.2,.08),(.5,.93,.4,.03)],[(.1,.12,.2,.14),(.9,.12,.2,.14),(.22,.1,.1,.06),(.78,.1,.1,.06),(.3,.13,.05,.05),(.7,.13,.05,.05)]),330); save(q,'town/gazebo'); O.append(q)
    for s,n,w in(('hydrangea-planter','planter',230),('market-sort','crate',215),('pattern-spin','carousel',245),('runway-recall','hat',240),('clock-tower','clock',249),('lantern-arch','arch',262),('lantern-echo','lantern',235),('brass-mirror','mirror',233)): q=fit(Image.open(S+s+'.webp').convert('RGBA'),w); save(q,'town/'+n); O.append(q)
    k3=1000/798; sc=f.crop((8,round(250*k3),992,round(836*k3))); save(sc,'festival',80); s=Image.new('RGB',(2000,1150),'#8fb59a'); x=y=0
    for q in O:
        if x+260>2000: x=0; y+=345
        s.paste(q,(x,y),q); x+=265
    s.paste(sc.resize((600,round(600*sc.height/sc.width))),(1390,690)); s.save('/tmp/claude-0/s/185457699903/scratchpad/a1.png')
