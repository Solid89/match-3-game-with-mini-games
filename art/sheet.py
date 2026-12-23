import sys; from PIL import Image
fs=sys.argv[2:]; ims=[Image.open(f'../renders/{f}.png').convert('RGBA') for f in fs]; h=max(i.height for i in ims); c=5
w=max(i.width for i in ims); s=Image.new('RGBA',(w*min(c,len(ims)),h*((len(ims)-1)//c+1)),'#c5cff0')
for k,i in enumerate(ims): s.alpha_composite(i,((k%c)*w,(k//c)*h))
s.convert('RGB').save(sys.argv[1])
