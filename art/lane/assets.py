"""Prepare the owner's asset pack (art/original/pack) for the sample page: solid interiors, stray specks removed, margins trimmed."""
import glob,os,numpy as np; from PIL import Image; from scipy.ndimage import label
S='../original/'; O='../../samples/lane/img/'
def clean(f,trim=True):
    a=np.asarray(Image.open(f).convert('RGBA')).copy(); A=a[...,3].astype(float); A=np.clip((A-6)*255/240,0,255); l,n=label(A>30); c=np.bincount(l.ravel()); c[0]=0
    for i in range(1,n+1):
        if c[i]<.004*c.max(): A[l==i]=0
    ys,xs=np.where(A>30); m=np.zeros_like(A); m[max(0,ys.min()-2):ys.max()+3,max(0,xs.min()-2):xs.max()+3]=1; a[...,3]=A*m; im=Image.fromarray(a); return im.crop(im.getchannel('A').getbbox()) if trim else im
def put(im,n,q=90): im.save(O+n+'.webp',quality=q,method=6)
if __name__=='__main__':
    for f in glob.glob(S+'pack/*/*.png'):
        d,n=f.split('/')[-2:]; n=n[:-4]
        if d=='scenes': continue
        if n in('gold-hoops','pearl-drops'):      # one picture per ear
            im=clean(f); w=im.width//2; put(im.crop((0,0,w,im.height)),n+'-l'); put(im.crop((w,0,im.width,im.height)),n+'-r')
        put(clean(f,d!='wardrobe'),n.lower().replace('_','-'))
    X=S+'expansion/'
    for f in glob.glob(X+'New_Outfits/*.png')+glob.glob(X+'Hairstyles/*.png')+glob.glob(X+'Head_Wrap_Outfits/*.png'): put(clean(f,False).resize((532,1044),3),f.split('/')[-1][:-4].lower().replace('_','-'))
    for a,b in(('Studio','sewing'),('Bedroom','bedroom'),('Front_Yard','cottage'),('Kitchen','kitchen'),('Sitting_Room','living'),('Back_Garden','garden'),('Dressing_Room','dressing'),('Entryway','hall')): put(Image.open(X+f'Broken_Rooms/{a}_Broken.png').convert('RGB'),'b_'+b,82)
    for n in('Gate','Key'): im=clean(X+f'Garden_Paths/Garden_Paths_{n}.png'); im.thumbnail((420,420)); put(im,'paths-'+n.lower())
    for n in('lamb','hydra','fox'): im=Image.open(S+n+'.png'); im.thumbnail((300,300)); put(im,n)
