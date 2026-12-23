"""Slice the owner's enlarged artwork into the sample page's images.
usage: python screens.py FOLDER   (FOLDER holds F_0ec7.png F_0095.png F_23a1.png F_4382.png, the 4x versions of art/original, and ward_a_g.png, the heroine's cutout mask)"""
import sys,os,glob,numpy as np; from PIL import Image; from skimage.restoration import inpaint_biharmonic
from heroine_art import recolor
U=sys.argv[1]+'/'; O='../../samples/lane/img/'; S='../original/'
def put(im,n,w,q=84): im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS) if im.width>w else im; im.save(O+n+'.webp',quality=q,method=6)
def box(im,b): return im.crop([int(v*4) for v in b])
A,B,C,D=[Image.open(U+f'F_{k}.png').convert('RGB') for k in('0ec7','0095','23a1','4382')]
for n,(s,x0,x1) in dict(home=(A,3,432),map=(A,438,866),level=(A,873,1302),lambs=(A,1307,1736),fair=(A,1743,2169),renovate=(B,4,450),wardrobe=(B,459,866),collections=(B,875,1307),goals=(B,1315,1718),festival=(B,1727,2169)).items(): put(box(s,(x0,2,x1,722)),n,1000)
put(C,'island',1000)
for i,n in enumerate('sewing living kitchen bedroom dressing hall cottage garden'.split()): x=(0,446,890,1334)[i%4]; y=(0,446)[i//4]; put(box(D,(x+2,y+2,x+440,y+440)),'r_'+n,900)
h=box(B,(540,86,780,512)).convert('RGBA'); a=np.asarray(Image.open(U+'ward_a_g.png').resize(h.size)).astype(float)/255; h.putalpha(Image.fromarray((np.clip((a-.12)/.8,0,1)*255).astype('uint8')))
put(recolor(h,(.095,.42,2.7),(.50,.95,.80)),'fit2',840); put(recolor(h,(.100,1.75,2.15),(.035,1.05,.95)),'fit3',840)
t=box(B,(515,524,604,628)).resize((267,312),Image.LANCZOS); z=np.asarray(t)/255.; y,x=np.mgrid[0:312,0:267]; m=((x-225)**2+(y-279)**2)<50**2; put(Image.fromarray((np.clip(inpaint_biharmonic(z,m,channel_axis=-1),0,1)*255).astype('uint8')),'t1',267)
put(box(B,(623,524,709,628)),'t2',267); put(box(B,(728,524,814,628)),'t3',267)
for n in 'flower button spool drop bow i_gem i_ripper i_compact i_swap lamb hydra fox'.split(): put(Image.open(S+n+'.png'),n,260,90)
