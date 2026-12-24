"""Pictures for Secret Letters, the Clock Tower and the fairground screen, from the owner's paintings."""
import numpy as np,cv2; from PIL import Image,ImageDraw,ImageFilter; from game_art import save; from scene_art import fit; from assets import clean
from town_art import cut
X='../original/expansion/Extra_Locations/'; D='/tmp/claude-0/s/185457699903/scratchpad/'
def tramp_cut(im):                                         # the trampoline alone, for the shelf and the town
    return cut(im,(85,1650,1200,2190),[(.5,.35,.46,.24),(.5,.62,.3,.1)],[(.5,.98,.12,.12) if 0 else (.32,.97,.1,.1),(.68,.97,.1,.1)])
if __name__=='__main__':
    L=Image.open(X+'Secret_Letters.png').convert('RGB'); save(L.resize((1000,2154),3),'letters',82)
    F=Image.open('../original/fair_island.png').convert('RGB'); k=1024/1000; crop=lambda x0,y0,s:F.crop([round(v*k) for v in(x0,y0,x0+s,y0+s*.86)]).resize((560,482),3).filter(ImageFilter.UnsharpMask(1.4,70,2))
    T=Image.open(X+'Trampoline_Garden.png').convert('RGB'); q=[crop(560,452,335),L.crop((0,170,1300,1288)).resize((560,482),3),crop(530,905,400)]
    for n,i in zip(('garden','letters','clock'),q): save(i,'game-'+n,84)
    save(F.resize((720,1080),3),'fair',76)
    ch=fit(cut(L,(380,280,950,790),[(.5,.55,.36,.34),(.5,.25,.3,.12)],[(.06,.08,.1,.1),(.97,.1,.13,.2)]),235); tr=fit(tramp_cut(T),250); o=[ch,tr]
    sh=fit(clean('../original/pack/fairground/sheep-roundup.png'),240); save(sh,'town/bell-sheep'); o.append(sh)
    for i in o[:3]: d=Image.new('RGBA',i.size,(40,20,10,255)); d.putalpha(i.getchannel('A')); o.append(d)
    save(ch,'town/letter-chest'); save(tr,'town/trampoline'); s=Image.new('RGB',(1600,1500),'#8fb59a'); x=0
    for i in o: s.paste(i,(x,0),i); x+=262
    for j,i in enumerate(q): s.paste(i.resize((400,344)),(700+j%2*420,290+j//2*360))
    M=Image.open('../../game/img/map.webp').convert('RGB'); M.save(D+'map.png'); s.save(D+'a1.png')
