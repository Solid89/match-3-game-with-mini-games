"""Shrink the finished renders into samples/lane/img and paint the misty backdrop behind the shop."""
import numpy as np; from PIL import Image,ImageEnhance,ImageDraw,ImageFilter
R='../../renders/lane/'; O='../../samples/lane/img/'; op=lambda n:Image.open(R+n+'.png').convert('RGBA')
def put(im,n,w=None,q=86):
    if w and im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(O+n+'.webp',quality=q,method=6)
def pop(im,s=1.18,b=1.10): a=im.getchannel('A'); c=ImageEnhance.Brightness(ImageEnhance.Color(im.convert('RGB')).enhance(s)).enhance(b); c.putalpha(a); return c
def trim(im,p=4): b=im.getchannel('A').point(lambda v:255*(v>12)).getbbox(); return im.crop((max(0,b[0]-p),max(0,b[1]-p),min(im.width,b[2]+p),min(im.height,b[3]+p)))
def square(im): im=trim(im); s=max(im.size); o=Image.new('RGBA',(s,s)); o.alpha_composite(im,((s-im.width)//2,(s-im.height)//2)); return o
def sky(W,H,hor):
    r=np.random.RandomState(4); S=2; h=H*S;w=W*S; y=np.linspace(0,1,h)[:,None,None]; a,b,c=[np.array(v,float) for v in((132,140,196),(214,184,206),(250,216,190))]; t=np.clip(y/(hor/H),0,1); im=Image.fromarray(np.broadcast_to(np.where(t<.55,a+(b-a)*t/.55,b+(c-b)*(t-.55)/.45),(h,w,3)).astype('uint8').copy()).convert('RGBA')
    cl=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(cl)
    for _ in range(46): x=r.uniform(-.1,1)*w; y0=r.uniform(.03,.34)*h; k=r.uniform(.05,.16)*w; d.ellipse((x,y0,x+k*2.6,y0+k*.5),fill=(255,232,226,46))
    im.alpha_composite(cl.filter(ImageFilter.GaussianBlur(20*S)))
    for i,(z,col) in enumerate(((.30,(172,160,204)),(.375,(146,138,186)),(.45,(118,120,160)),(.52,(88,104,122)))):
        L=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(L); X=np.arange(0,w+8,8); p=r.uniform(0,6,4); Y=(z+.030*np.sin(X/w*5+p[0])+.016*np.sin(X/w*13+p[1])+.006*np.sin(X/w*37+p[2]))*h; d.polygon([(0,h),*zip(X.tolist(),Y.tolist()),(w,h)],fill=col+(255,))
        g=lambda x:float(np.interp(x,X,Y))
        if i<3:
            for _ in range((7,16,14)[i]):    # little town
                x=r.uniform(.42,1.0)*w; k=(9,13,18)[i]*S*r.uniform(.7,1.2); b_=g(x)+k*r.uniform(.2,2.2); wl=tuple(int(v*.55+f*.45) for v,f in zip(col,(246,220,214))); rf=tuple(int(v*.55+f*.45) for v,f in zip(col,(150,60,100))); d.rectangle((x-k*.7,b_-k*.8,x+k*.7,b_+k*.3),fill=wl); d.polygon([(x-k*.95,b_-k*.75),(x,b_-k*1.6),(x+k*.95,b_-k*.75)],fill=rf); d.rectangle((x-k*.15,b_-k*.5,x+k*.15,b_-k*.1),fill=(255,214,140))
        if i==0:
            x=.80*w; b_=g(x); 
            for o,hh,ww in((-42,60,9),(0,96,14),(40,66,9),(-20,40,24),(22,42,24)): d.rectangle(((x+(o-ww)*S*.8),b_-hh*S*.8,(x+(o+ww)*S*.8),b_+20*S),fill=col); d.polygon([(x+(o-ww*1.2)*S*.8,b_-hh*S*.8),(x+o*S*.8,b_-(hh+ww*2.4)*S*.8),(x+(o+ww*1.2)*S*.8,b_-hh*S*.8)],fill=col)
        for _ in range((26,46,60,70)[i]): # firs
            x=r.uniform(0,1)*w; k=(16,26,40,60)[i]*S*r.uniform(.6,1.25); b_=g(x)+k*.25; tc=tuple(int(v*r.uniform(.78,.96)) for v in col)
            for j in range(4): d.polygon([(x-k*(.12+.07*j),b_-k*(.95-.26*j)+k*.10),(x,b_-k*(1.25-.24*j)),(x+k*(.12+.07*j),b_-k*(.95-.26*j)+k*.10)],fill=tc)
        im.alpha_composite(L.filter(ImageFilter.GaussianBlur((2.2,1.6,1.2,1)[i]*S)))
        m=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(m)
        for _ in range(9): x=r.uniform(-.2,1)*w; d.ellipse((x,(z+.05)*h,x+.5*w,(z+.10)*h),fill=(244,222,226,92))
        im.alpha_composite(m.filter(ImageFilter.GaussianBlur(16*S)))
    return im.resize((W,H),Image.LANCZOS).filter(ImageFilter.ModeFilter(3))
if __name__=='__main__':
    for n in 'flower button spool drop bow hydra i_gem i_ripper i_compact i_swap'.split(): put(pop(square(op(n))),n,220)
    for n in 'lamb gate'.split(): put(pop(square(op(n)),1.05,1.12),n,340)
    for n in 'hedge1 hedge2 hedge3 pen'.split(): put(pop(trim(op(n),0),1.15,1.45),n,560)
    b=trim(op('bust_wrap_atelier_rich')); put(b.crop((int(b.width*.05),0,int(b.width*.93),int(b.height*.985))),'bust',620)
    F=[('atelier','full_wrap_atelier_rich'),('meadow','full_braids_meadow_rich'),('harvest','full_fro_harvest_rich')]
    for n,f in F: im=op(f); put(im.crop((0,int(im.height*.04),im.width,int(im.height*.985))),n)
    for n in('before','after'): put(Image.alpha_composite(Image.new('RGBA',op('studio_'+n).size,'#2c1a26'),op('studio_'+n)),n,900)
    s=op('shop'); W,H=1000,2000; k=W*1.0/s.width; s=s.resize((round(s.width*k),round(s.height*k)),Image.LANCZOS); y=H-s.height-250; b=sky(W,H,1150); b.paste((96,76,84),(0,1500,W,H)); b.alpha_composite(s,(0,y),((s.width-W)//2,0)); 
    b=b.convert('RGB'); 
    if y+s.height<H: t=b.crop((0,y+s.height-(H-y-s.height),W,y+s.height)); b.paste(t.transpose(Image.FLIP_TOP_BOTTOM),(0,y+s.height))
    A=np.asarray(b).astype(float); yy=np.linspace(0,1,H)[:,None,None]; A*=1-.55*np.clip((yy-.72)/.28,0,1); b=Image.fromarray(A.astype('uint8')); put(b,'home',q=84)
    put(Image.blend(b.resize((390,780)).filter(ImageFilter.GaussianBlur(11)),Image.new('RGB',(390,780),'#5a1a3c'),.42),'blur',q=80)
