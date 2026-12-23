"""Enlarge a picture four times. usage: python enlarge.py in.png out.png MODELS
MODELS is the models folder of the Real-ESRGAN ncnn release (github.com/xinntao/Real-ESRGAN, v0.2.5.0). Needs: pip install ncnn pillow numpy"""
import ncnn,numpy as np,sys; from PIL import Image
n=ncnn.Net(); n.load_param(sys.argv[3]+'/realesrgan-x4plus-anime.param'); n.load_model(sys.argv[3]+'/realesrgan-x4plus-anime.bin')
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype('f')/255; H,W,_=a.shape; T,p=128,12; o=np.zeros((H*4,W*4,3),'f'); A=np.pad(a,((p,p+T),(p,p+T),(0,0)),'edge')
for y in range(0,H,T):
    for x in range(0,W,T):
        h,w=min(T,H-y),min(T,W-x); e=n.create_extractor(); e.input('data',ncnn.Mat(A[y:y+h+2*p,x:x+w+2*p].transpose(2,0,1).copy())); r=np.array(e.extract('output')[1]); o[y*4:(y+h)*4,x*4:(x+w)*4]=r[:,p*4:(p+h)*4,p*4:(p+w)*4].transpose(1,2,0)
Image.fromarray((o.clip(0,1)*255).astype('uint8')).save(sys.argv[2])
