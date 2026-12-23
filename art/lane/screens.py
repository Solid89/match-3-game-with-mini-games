"""Slice the owner's enlarged artwork into the sample page's images.
usage: python screens.py FOLDER   (FOLDER holds F_0ec7.png F_0095.png F_23a1.png F_4382.png, the 4x versions of art/original)"""
import sys,os,glob,numpy as np; from PIL import Image
U=sys.argv[1]+'/'; O='../../samples/lane/img/'
def put(im,n,w,q=84): im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS) if im.width>w else im; im.save(O+n+'.webp',quality=q,method=6)
def box(im,b): return im.crop([int(v*4) for v in b])
A,B,C,D=[Image.open(U+f'F_{k}.png').convert('RGB') for k in('0ec7','0095','23a1','4382')]
for n,(s,x0,x1) in dict(home=(A,3,432),map=(A,438,866),level=(A,873,1302),lambs=(A,1307,1736),fair=(A,1743,2169),renovate=(B,4,450),collections=(B,875,1307),goals=(B,1315,1718),festival=(B,1727,2169)).items(): put(box(s,(x0,2,x1,722)),n,1000)
put(C,'island',1000)
for i,n in enumerate('sewing living kitchen bedroom dressing hall cottage garden'.split()): x=(0,446,890,1334)[i%4]; y=(0,446)[i//4]; put(box(D,(x+2,y+2,x+440,y+440)),'r_'+n,900)
