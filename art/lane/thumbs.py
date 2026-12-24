"""Small pictures of each accessory for the wardrobe (game/img/acc), and the Home Screen icons (game/icons)."""
from PIL import Image; import dress,wear
O='../../game/img/acc/'
def put(im,n):
    im=im.crop(im.getchannel('A').point(lambda v:255*(v>30)).getbbox()); im.thumbnail((132,132),1); s=Image.new('RGBA',(144,144)); s.paste(im,((144-im.width)//2,(144-im.height)//2)); s.save(O+n+'.webp',quality=88,method=6)
pc=dress.pieces()
for k in('iqhiya','induku','watch-silver','watch-rose','band','ring-v','ring-oval','daisies'): put(pc[k],k)
for a,k in(('beads','intsimbi'),('cuff','cuffs')):
    l,r=pc[a+'-l'],pc[a+'-r']; s=Image.new('RGBA',(l.width+r.width+20,max(l.height,r.height))); s.paste(l,(0,0)); s.paste(r,(l.width+20,0)); put(s,k)
for k,f in wear.A_FILES.items(): put(Image.open(wear.P+f'accessories/{f}.png').convert('RGBA'),k)
ic=Image.open('../original/pack/scenes/Home_Screen_icon.png').convert('RGB').crop((24,24,512,512))   # the cut-off sign at the top is left out
for s in(180,192,512): ic.resize((s,s),1).save(f'../../game/icons/icon-{s}.png',optimize=True)
