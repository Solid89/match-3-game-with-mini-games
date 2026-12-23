"""Turn the owner's heroine artwork (art/original) into the sample page's images, with recolored outfits."""
import numpy as np; from PIL import Image
from scipy.ndimage import gaussian_filter
from skimage.color import rgb2hsv,hsv2rgb
S='../original/'; O='../../samples/lane/img/'
def recolor(im,blazer,skirt):   # each is (hue 0-1, saturation x, brightness x); paint strokes and embroidery stay
    a=np.asarray(im).astype(float)/255; h=rgb2hsv(a[...,:3]); H=h[...,0]*360; y=np.linspace(0,1,a.shape[0])[:,None]; x=np.linspace(0,1,a.shape[1])[None]; out=a[...,:3].copy()
    for col,m in((blazer,(H>165)&(H<250)&(y>.18)),(skirt,(((H>310)&(H<354))&(h[...,1]>.35)&((y>.40)|(y<.20)))|(((H>335)|(H<7))&(x>.80)&(x<.885)&(y>.54)&(y<.69)))):
        if not col: continue
        n=h.copy(); n[...,0]=col[0]; n[...,1]=np.clip(n[...,1]*col[1],0,1); n[...,2]=np.clip(n[...,2]*col[2],0,1); w=gaussian_filter(m.astype(float),.8)[...,None]; out=out*(1-w)+hsv2rgb(n)*w
    return Image.fromarray((np.dstack([out,a[...,3]])*255).astype('uint8'))
def put(im,n): im.save(O+n+'.webp',quality=90,method=6)
if __name__=='__main__':
    put(Image.open(S+'heroine_happy.png'),'happy'); put(Image.open(S+'heroine_hopeful.png'),'hopeful'); f=Image.open(S+'heroine_full.png').convert('RGBA')
    put(f,'atelier'); put(recolor(f,(.93,.85,1.75),(.50,.95,.80)),'meadow'); put(recolor(f,(.100,1.75,2.15),(.035,1.05,.95)),'harvest')
