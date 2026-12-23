"""Recolor the heroine's outfit in the owner's artwork."""
import numpy as np; from PIL import Image
from scipy.ndimage import gaussian_filter
from skimage.color import rgb2hsv,hsv2rgb
def recolor(im,blazer,skirt):   # each is (hue 0-1, saturation x, brightness x); paint strokes and embroidery stay
    a=np.asarray(im).astype(float)/255; h=rgb2hsv(a[...,:3]); H=h[...,0]*360; y=np.linspace(0,1,a.shape[0])[:,None]; x=np.linspace(0,1,a.shape[1])[None]; out=a[...,:3].copy()
    for col,m in((blazer,(H>165)&(H<250)&(y>.18)),(skirt,(((H>310)&(H<354))&(h[...,1]>.35)&((y>.40)|(y<.20)))|(((H>335)|(H<7))&(x>.80)&(x<.885)&(y>.54)&(y<.69)))):
        if not col: continue
        n=h.copy(); n[...,0]=col[0]; n[...,1]=np.clip(n[...,1]*col[1],0,1); n[...,2]=np.clip(n[...,2]*col[2],0,1); w=gaussian_filter(m.astype(float),.8)[...,None]; out=out*(1-w)+hsv2rgb(n)*w
    return Image.fromarray((np.dstack([out,a[...,3]])*255).astype('uint8'))
