"""Pictures for the screens around the board: map, studio (broken, restored in three finishes, one mask per repair), animals, chests, web, queen, Home Screen icons."""
import numpy as np; from PIL import Image,ImageDraw,ImageFilter; from assets import clean; from game_art import save,square,O
import os
P='../original/pack/'; X='../original/expansion/'; S='../../samples/lane/img/'
def fit(im,w): im=im.crop(im.getchannel('A').point(lambda v:255*(v>20)).getbbox()); k=w/max(im.size); return im.resize((round(im.width*k),round(im.height*k)),3)
def recolor(im,maps):                                    # maps: (from hue, spread, to hue, saturation, brightness), hues 0-255
    r=np.asarray(im.convert('RGB')).astype(float); H=np.asarray(im.convert('RGB').convert('HSV')).astype(float); G=H.copy(); m=np.zeros(H.shape[:2])
    for h,w,to,s,v in maps:
        d=np.abs((H[...,0]-h+128)%256-128); k=np.clip((w-d)/4,0,1)*np.clip((H[...,1]-70)/30,0,1); on=k>m; G[on,0]=to; G[on,1]=np.clip(H[on,1]*s,0,255); G[on,2]=np.clip(H[on,2]*v,0,255); m=np.maximum(m,k)
    m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))).astype(float)[...,None]/255
    return Image.fromarray((r*(1-m)+np.asarray(Image.fromarray(G.astype('uint8'),'HSV').convert('RGB')).astype(float)*m).astype('uint8'))
ROOM=[[(0,9),(39,4),(39.5,36),(31,38),(13,42),(10,52),(0,52)],[(13,42),(31,37),(40,33),(45,44),(43,50),(36,53),(26,58),(24,71),(17,71),(16,76),(0,78),(0,52),(10,52)],[(39,4),(50,4),(52,12),(52.5,38),(45,44),(40,34)],
 [(50,0),(92,12),(92,20),(82,25),(80,52),(82,64),(73,62),(70,52),(60,47),(52,40)],[(82,20),(96,20),(99,60),(97,78),(79,78),(85,62),(80,50)],[(26,57),(36,52),(46,45),(56,41),(62,47),(77,53),(76,80),(60,84),(52,92),(45,92),(44,97),(25,97),(26,70)]]
if __name__=='__main__':
    g=lambda n:Image.open(S+n+'.webp').convert('RGBA')
    for n,o in(('lamb','lamb'),('rescue-cow','cow'),('bronze-chest','chest1'),('silver-chest','chest2'),('gold-chest','chest3')): save(square(g(n)),o)
    save(square(clean(P+'match-three/flowering-hedge.png'),320,.99),'hedge'); save(square(clean(X+'Moths_And_Web/Moth_Web.png'),224,.98),'web'); save(fit(clean(X+'Moths_And_Web/Moth_Queen.png'),420),'queen')
    save(fit(clean(X+'Moths_And_Web/Moth_Soldier.png'),260),'moth-small'); save(fit(clean(X+'Garden_Paths/Garden_Paths_Gate.png'),240),'gate'); save(fit(clean(X+'Garden_Paths/Garden_Paths_Key.png'),140),'key')
    for n,o,w in(('rescue-balloon','balloon',300),('reward-gift','gift',220),('hammer','hammer',160),('dress-form','form',160),('garden-paths','garden',200),('cottage','cottage',160)): save(fit(g(n),w),o)
    save(Image.open(X+'Backgrounds/Map_Clean.png').convert('RGB').resize((1000,2154),1),'map',76)
    a=Image.open(X+'Broken_Rooms/Studio_Broken.png').convert('RGB').resize((900,900),1); r=Image.open(S+'r_sewing.webp').convert('RGB'); save(a,'room-broken',80)
    fin=[r,recolor(r,[(236,17,131,1.05,1.15),(128,17,238,1.0,1.05)]),recolor(r,[(236,17,25,1.2,1.75),(128,17,213,.75,1.0)])]
    for i,q in enumerate(fin): save(q,f'room-{i}',82)
    k=np.full((900,900),6); 
    for i,p in enumerate(ROOM): m=Image.new('L',(900,900)); ImageDraw.Draw(m).polygon([(x*9,y*9) for x,y in p],fill=1); k[np.asarray(m)>0]=i
    for i in range(7):
        m=Image.fromarray(((k==i)*255).astype('uint8')).resize((300,300)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2.2)); q=Image.new('RGBA',(300,300),(255,255,255,0)); q.putalpha(m); q.save(O+f'room-mask{i}.webp',quality=60,method=6)
    ic=Image.open(P+'scenes/Home_Screen_icon.png').convert('RGB'); print(ic.size); 
    sheet=Image.new('RGB',(2000,1240),'#8fb59a'); t=ic.copy(); t.thumbnail((620,620)); sheet.paste(t,(0,0))
    for i,q in enumerate(fin[1:]+[a]): sheet.paste(q.resize((440,440)),(630+i*450,0))
    c=a.copy(); 
    for i in(0,3,5): c.paste(fin[i%3],(0,0),Image.open(O+f'room-mask{i}.webp').convert('RGBA').getchannel('A').resize((900,900)))
    sheet.paste(c.resize((600,600)),(0,630)); x=620
    for n in 'lamb cow chest1 chest2 chest3 hedge web queen moth-small gate key balloon gift garden'.split(): q=Image.open(O+n+'.webp').convert('RGBA'); q.thumbnail((190,190)); sheet.paste(q,(620+(x-620)%1350,460+(x-620)//1350*200),q); x+=193
    sheet.save('/tmp/claude-0/s/185457699903/scratchpad/a1.png')
