"""Mira's painted expressions as patches (game/img/face-*.webp) that sit on her face in any outfit: brows, eyes and mouth, faded at the edge."""
import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as blur
G='../../game/img/'; EYES={'happy':(405.5,169,486.4,167.4),'cheering':(403.3,174.2,487.8,167.4),'surprised':(399.4,167.4,480.4,167.4),'worried':(391.5,177.4,480.8,165.8)}; HOME=(408.8,167,485.8,167)
BOX=(370,105,526,293)                                    # where a patch sits on the 871 x 801 portrait
def main():
    base=np.asarray(Image.open(G+'mira.webp').convert('RGB')).astype(float); yy,xx=np.mgrid[BOX[1]:BOX[3],BOX[0]:BOX[2]].astype(float)
    ring=lambda a:a[215:235,372:392].reshape(-1,3).mean(0)*.5+a[196:206,436:458].reshape(-1,3).mean(0)*.5
    for n,(a,b,c,d) in EYES.items():
        im=Image.open(G+f'mira-{n}.webp').convert('RGB'); z=complex(c-a,d-b)/complex(HOME[2]-HOME[0],HOME[3]-HOME[1]); o=complex(a,b)-z*complex(HOME[0],HOME[1])
        q=im.transform((871,801),Image.AFFINE,(z.real,-z.imag,o.real,z.imag,z.real,o.imag),Image.BICUBIC); q=np.asarray(q).astype(float)
        e=np.sqrt(((xx-447.5)/66)**2+((yy-198)/(84 if n!='worried' else 74))**2); m=np.clip((1-e)/.2,0,1); m=m*m*(3-2*m)
        if n=='worried': m=m*np.clip((250-yy)/7,0,1)            # her fingertip rests on her chin in that painting; leave it out
        p=q[BOX[1]:BOX[3],BOX[0]:BOX[2]]; b0=base[BOX[1]:BOX[3],BOX[0]:BOX[2]]; w=((e>.8)&(e<.97)&(yy>175))[...,None]; gain=(b0*w).sum((0,1))/(p*w).sum((0,1)); p=np.clip(p*gain,0,255)
        Image.fromarray(np.dstack([p,m*255]).astype('uint8')).save(G+f'face-{n}.webp',quality=90,method=6); print(n,gain.round(2))
if __name__=='__main__': main()
