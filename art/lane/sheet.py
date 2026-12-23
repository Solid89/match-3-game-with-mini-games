import sys; from PIL import Image
fs=sys.argv[3:]; H=int(sys.argv[2]); ims=[Image.open(f'../../renders/lane/{f}.png').convert('RGBA') for f in fs]; ims=[i.resize((round(i.width*H/i.height),H)) for i in ims]; rows=[[]]; x=0
for i in ims:
    if x+i.width>1600: rows.append([]); x=0
    rows[-1].append((i,x)); x+=i.width
s=Image.new('RGBA',(1600,H*len(rows)),'#e3d5c0')
for y,r in enumerate(rows):
    for i,x in r: s.alpha_composite(i,(x,y*H))
s.convert('RGB').save(sys.argv[1])
