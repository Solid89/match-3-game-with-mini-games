"""Fit every accessory to every look: find her face and hands in each picture, then tuck the accessory behind hair, chin, fur or arm.
Writes one strip per accessory (one cell per look) and the two gowns, for the wardrobe on the sample page."""
import numpy as np; from PIL import Image,ImageFilter; from scipy.ndimage import label,distance_transform_edt as edt,gaussian_filter as blur
O='../../samples/lane/img/'; P='../original/pack/'; G='../original/expansion/Gowns/'
FITS=['teal-atelier','rose-evening','golden-market','patchwork-wrap-dress','teal-jumpsuit','winter-coat','cable-knit']
LOOKS=FITS+['box-braids','curly-puff','head-wrap']+[f+'-head-wrap' for f in FITS[1:]]
Z=2                                                     # accessories are kept at twice the size of her 532 x 1044 picture
def gown(n):                                            # remove specks and the colored fringe left by the cut-out
    a=np.asarray(Image.open(G+n+'.png').convert('RGBA')).astype(float).copy(); A=a[...,3]; l,k=label(A>120); c=np.bincount(l.ravel()); c[0]=0; body=l==c.argmax()
    d=edt(body); _,ix=edt(d<4,return_indices=True); ii=edt(~(d>=4),return_distances=False,return_indices=True); edge=d<4; a[edge,:3]=a[ii[0][edge],ii[1][edge],:3]
    a[...,3]=np.clip(blur((d>1.2).astype(float),.7)*255*1.15-18,0,255); im=Image.fromarray(a.astype('uint8')); im=im.crop(im.getchannel('A').point(lambda v:255*(v>20)).getbbox())
    r=min(528/im.width,1036/im.height); im=im.resize((round(im.width*r),round(im.height*r)),3); o=Image.new('RGBA',(532,1044)); o.paste(im,((532-im.width)//2,1040-im.height)); return o
def find(a,t,box):                                      # best place for patch t inside box, by normalized matching on brightness
    x0,y0,x1,y1=box; h,w=t.shape; T=t-t.mean(); T/=np.linalg.norm(T); b=(-2,0,0)
    for y in range(y0,y1-h):
        for x in range(x0,x1-w):
            q=a[y:y+h,x:x+w]; q=q-q.mean(); s=(q*T).sum()/(np.linalg.norm(q)+1e-6)
            if s>b[0]: b=(s,x,y)
    return b
def main():
    pic={n:np.asarray(Image.open(O+f'mira-{n}.webp').convert('RGBA')).astype(float) for n in LOOKS}; lum={n:p[...,:3].mean(2)*p[...,3]/255 for n,p in pic.items()}
    base=lum['teal-atelier']; ft=base[72:148,238:304]; ht=base[352:396,322:362]; acc={k:Image.open(P+f'accessories/{f}.png').convert('RGBA') for k,f in A_FILES.items()}
    out={k:[] for k in SPOT}; info={}
    for n in LOOKS:
        s,fx,fy=find(lum[n],ft,(218,52,328,170)); dx,dy=fx-238,fy-72; s2,hx,hy=find(lum[n],ht,(292,325,392,425)); ax,ay=hx-322,hy-352; info[n]=(round(s,2),dx,dy,round(s2,2),ax,ay)
        for k in SPOT: out[k].append(fit(k,n,pic[n],dx,dy,ax,ay,acc))
    print(info)
    for k,c in out.items():
        w,h=c[0].size; s=Image.new('RGBA',(w*len(c),h)); [s.paste(q,(i*w,0)) for i,q in enumerate(c)]; s.save(O+f'wear-{k}.webp',quality=90,method=6)
# the window each strip shows, on her picture: left, top, width, height
SPOT={'gold-hoops':(200,105,150,60),'pearl-drops':(200,105,150,60),'berry-headband':(180,0,190,150),'flower-clip':(290,20,90,90),'silk-scarf':(200,130,150,150),'gem-brooch':(300,200,70,80),'plum-purse':(340,290,140,190)}
A_FILES={}
import glob,os
for f in glob.glob(P+'accessories/*.png'): A_FILES[os.path.basename(f)[:-4]]=os.path.basename(f)[:-4]
def fit(k,n,p,dx,dy,ax,ay,acc):
    L,T,W,H=SPOT[k]; cell=Image.new('RGBA',(W*Z,H*Z)); wrap='wrap' in n and n!='patchwork-wrap-dress'
    def put(im,x,y,w,turn=0):                          # x,y: middle of the top edge, on her picture
        im=im.crop(im.getchannel('A').point(lambda v:255*(v>40)).getbbox()); h=w*im.height/im.width; im=im.resize((round(w*Z),round(h*Z)),3)
        if turn: im=im.rotate(turn,3,expand=True)
        cell.alpha_composite(im,(max(0,round((x-L)*Z-im.width/2)),max(0,round((y-T)*Z)))); return h
    im=acc[k]; r=p[T:T+H,L:L+W]; yy,xx=np.mgrid[T:T+H,L:L+W].astype(float); yy-=dy; xx-=dx     # yy, xx: in the first picture's measure
    R,Gr,Bl=r[...,0],r[...,1],r[...,2]; lu=(R+Gr+Bl)/3; hide=np.zeros((H,W))
    hair=(lu<78)&(R>=Bl-4)&(R-Bl<62)&(Gr<82)&(R>=Gr) if not wrap else np.zeros((H,W),bool)
    if k in('gold-hoops','pearl-drops'):
        w=13 if k=='gold-hoops' else 9.5; h=im.width//2
        put(im.crop((0,0,h,im.height)),229.5+dx,121+dy,w); put(im.crop((h,0,im.width,im.height)),313.5+dx,121+dy,w)
    elif k=='berry-headband':
        put(im,272+dx,(3 if wrap else 12)+dy,112 if wrap else 128); hide=np.clip((yy-(52 if wrap else 58))/12,0,1)*(1-0)
    elif k=='flower-clip': put(im,(309 if not wrap else 299)+dx,(44 if not wrap else 30)+dy,40,-38)
    elif k=='silk-scarf':
        put(im,272+dx,150+dy,84)
        neck=((np.abs(xx-271)<25)&(yy<179)&(yy<186-np.abs(xx-271)*.45))|(yy<161); jaw=((xx-271)/40)**2+((yy-112)/43)**2<1
        hide=np.maximum(blur((neck|jaw).astype(float),.8),blur((hair&(np.abs(xx-271)>27)&(yy<196)).astype(float),1.2)*1.3)
        if 'winter' in n: hide=np.maximum(hide,blur(((lu>150)&(np.abs(xx-271)>21+np.clip(yy-190,0,60)*.12)).astype(float),1.4)*1.4)
    elif k=='gem-brooch': put(im,331+dx,(224 if 'winter' not in n else 236)+dy,19)
    elif k=='plum-purse':
        x,y=404+ax,330+ay; put(im,x,y,82)
    a=np.asarray(cell).astype(float).copy(); m=np.clip(hide,0,1); m=np.asarray(Image.fromarray((m*255).astype('uint8')).resize((W*Z,H*Z),3))/255.; a[...,3]*=1-m
    # a soft shadow on her, so it rests on the cloth instead of floating
    al=a[...,3]/255; on=np.asarray(Image.fromarray(p[T:T+H,L:L+W,3].astype('uint8')).resize((W*Z,H*Z),3))/255.; q=2.2*Z/2; sh=np.roll(np.roll(blur(al,q*1.3),round(q*1.5),0),round(q*.7),1)*on*.55*(1-m); o=al+sh*(1-al); a[...,:3]=np.where(o[...,None]>0,(a[...,:3]*al[...,None]+np.array([40,14,24])*(sh*(1-al))[...,None])/np.maximum(o,1e-6)[...,None],0); a[...,3]=o*255
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))
if __name__=='__main__':
    for n in('royal-gown','evening-gown'): gown(n).save(O+f'mira-{n}.webp',quality=90,method=6)
    main()
