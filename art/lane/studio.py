from shop import *; from heroine import ribbon,spl
def machine(c,k):
    m=paint('#3b1a28',rough=.35,spec=.5,edge=.7)
    with group(c,k=k):
        box((0,0,.05),(.55,.2,.05),wood(OAK,'x'),.03); sculpt(lambda p:U(.05,path(p,[(.38,0,.12),(.38,0,.40),(.30,0,.55),(-.30,0,.52),(-.36,0,.40)],[.11,.09,.09,.075,.07],.05),cap(p,(-.36,0,.45),(-.36,0,.25),.065,.05)),(-.6,-.25,0),(.65,.25,.8),m,res=110); cyl((-.36,0,.17),.015,.09,brass()); box((-.3,0,.11),(.2,.13,.012),brass(),.005)
        cyl((.53,0,.42),.16,.03,brass(),r=(0,90,0)); cyl((.2,0,.68),.045,.06,cloth(TEAL)); tube([(.1,-.10,.50),(-.05,-.10,.54),(-.2,-.09,.50)],.012,brass()); orb((.38,-.12,.30),.03,brass())
def bolt(c,l,r,col): cyl(c,r,l,cloth(col),r=(90,0,0),bevel=.03,n=24); cyl(V(*c)+V(0,-l-.0,0),r*.35,.012,paint('#5a3318'),r=(90,0,0),n=16)
def room(old):
    W=2.0; D=2.2; H=3.1; r=np.random.RandomState(6)
    wl=paint('#8c8583',var=.5,bump=.7,rough=1,scale=.9) if old else paint('#e7cba6',var=.25,bump=.3,rough=.95); bm=wood('#5b4c44') if old else wood('#7c4a28')
    fl=['#7a6d66','#6b5f5a','#857871'] if old else ['#b9793f','#a96c36','#c78a4c','#b0733a']
    n=13
    for i in range(n):
        x=-W+(i+.5)*2*W/n; y=-D
        while y<D: 
            l=r.uniform(.9,1.6); y2=min(D,y+l); hole=old and ((x-.3)**2/.35+((y+y2)/2+.7)**2/.5<1)
            if not hole: box((x,(y+y2)/2,-.04+(r.uniform(-.02,.02) if old else 0)),(W/n-.010,(y2-y)/2-.008,.035),wood(fl[r.randint(len(fl))],'y'),.01,r=(r.uniform(-1,1)*old,r.uniform(-3,3)*old,0))
            y=y2
    box((0,0,-.35),(W,D,.03),paint('#1c1214'),.01)
    if old:
        for i in range(5): box((.3+r.uniform(-.7,.7),-.7+r.uniform(-.6,.6),.05+.02*i),(.07,r.uniform(.3,.5),.022),wood('#74665e','y'),.01,r=(r.uniform(-12,12),r.uniform(-6,6),r.uniform(-70,70)))
    # walls: back has a window, left has shelves
    wx,wz,ww,wh=.55,1.55,.62,.80
    for c,h in(((-W+(wx-ww+W)/2,D,H/2),((wx-ww+W)/2,.06,H/2)),((W-(W-wx-ww)/2,D,H/2),((W-wx-ww)/2,.06,H/2)),((wx,D,(wz-wh)/2),(ww,.06,(wz-wh)/2)),((wx,D,(H+wz+wh)/2),(ww,.06,(H-wz-wh)/2))): box(c,h,wl,.005)
    box((-W-.05,0,H/2),(.05,D,H/2),wl,.005)
    for i in range(9): box((-W+.02,-D+.25+i*.49,.42),(.02,.235,.42),wl if old else paint('#d9b98f',var=.25),.01)
    for x in(-W+.04,W-.04): beam((x,D-.08,0),(x,D-.08,H),.09,bm)
    beam((-W,D-.1,H-.05),(W,D-.1,H-.05),.10,bm); beam((-W+.05,-D,H-.05),(-W+.05,D,H-.05),.10,bm)
    for y in(.75,): beam((-W+.06,y,1.9),(-W+.95,y,H+.0),.07,bm); beam((-W,y,H),(W,y,H),.085,bm)
    # window
    fr=wood('#6b5a50') if old else wood('#8a5530'); box((wx,D+.25,wz),(ww*1.4,.02,wh*1.4),glow('#c3cbe0' if old else '#ffe0a0',.55 if old else 1.1),.01)
    if not old: 
        for i in range(26): orb((wx+r.uniform(-ww,ww),D+.17,wz+r.uniform(-wh,wh*.6)),r.uniform(.06,.15),paint(['#e58bb0','#7fa544','#a7bf62','#f2abc6','#b99be2'][i%5],emit=.35),s=(1,.3,1),n=12)
    for s in(-1,1): beam((wx+s*ww,D-.05,wz-wh),(wx+s*ww,D-.05,wz+wh),.055,fr)
    for z in(-1,-.35,.3,1): beam((wx-ww,D-.05,wz+z*wh),(wx+ww,D-.05,wz+z*wh),.055 if abs(z)==1 else .022,fr)
    for x in(-.33,.33): beam((wx+x*ww,D-.05,wz-wh),(wx+x*ww,D-.05,wz+wh),.022,fr)
    if old:
        for z,a in((-.5,8),(-.18,-14),(.1,5),(.38,-9),(.62,16)): box((wx+r.uniform(-.05,.05),D-.15,wz+z),(ww+.18,.025,.085),wood('#7d6a5c','x'),.012,r=(0,a,0))
        box((-1.45,.9,.25),(.32,.26,.25),wood('#6d5c50','x'),.03); box((-1.3,.2,.16),(.24,.24,.16),wood('#756357','x'),.03,r=(0,0,20)); box((1.45,1.2,.22),(.3,.3,.22),wood('#6d5c50'),.03,r=(0,0,-15))
        with group((-.75,1.3,0),(0,7,0)): dressform((0,0,0),1.35,'#8f8578','#766b62')
        with group((-1.62,-.9,.42),(0,80,0)): bolt((0,0,0),.4,.11,'#6b6468')
        for a,b in(((-1.9,1.9,2.8),(-1.3,2.05,2.95)),((1.9,2.0,2.9),(1.4,2.05,2.6))): 
            for t in(0,.3,.6): tube([V(*a)-V(0,0,t),(V(*a)+V(*b))/2-V(0,0,t*.7+.1),V(*b)-V(0,0,t*.4)],.005,paint('#d9d6d6'),res=1)
        for z,x in((2.2,-.8),(1.75,-1.25)): box((x,D-.09,z),(.2,.012,.27),paint('#a79d8e',var=.5),.004,r=(0,r.uniform(-9,9),0))
        return
    for s in(-1,1): # curtains
        def cur(p): x=p[:,0]-(wx+s*(ww+.10)); t=np.clip((2.55-p[:,2])/1.7,0,1); return smax(smax(np.hypot(x/(.21-.09*np.sin(t*3.14)),(p[:,1]-D+.24)/.08)-1+.16*np.cos(x*52),p[:,2]-2.55,.03),.78-p[:,2],.03)*.07
        sculpt(cur,(wx+s*(ww+.10)-.35,D-.4,.7),(wx+s*(ww+.10)+.35,D-.05,2.62),cloth(BERRY),res=230)
    tube([(wx-1.0,D-.24,2.57),(wx+1.0,D-.24,2.57)],.028,brass()); planter((wx,D-.24,wz-wh-.02),.5,['pink','lilac'],4)
    # shelves of fabric
    with group((-1.72,.55,0)):
        for y in(-1.05,1.05): box((0,y,1.15),(.24,.035,1.15),wood(),.015)
        cl=['#6d1a3f','#1f6a6c','#e6cfa6','#c86a86','#93254f','#3c8d8a','#d9a653','#8f7bb8']
        for k,z in enumerate((.12,.62,1.12,1.62,2.28)):
            box((0,0,z),(.25,1.06,.03),wood(OAK,'y'),.012)
            if k<4: 
                y=-.95
                while y<.86:
                    if (k+int(y*10))%4==0: box((0,y+.17,z+.16),(.17,.15,.13),wood('#c99a5c','y'),.03); y+=.38; continue
                    for q in range(3): box((.02,y+.17,z+.085+q*.105),(.19,.155,.048),cloth(cl[r.randint(8)]),.035)
                    y+=.36
        for y in(-.6,.55): 
            cyl((.02,y,2.40),.11,.10,paint(CREAM)); bush((.02,y,2.60),(.22,.24,.18),70,.13,int(y*10)%5)
    # table
    with group((.95,.35,0),(0,0,-6)):
        box((0,0,.86),(.88,.48,.045),wood('#a5672f','x'),.02); box((0,0,.74),(.80,.40,.09),wood(OAK,'x'),.02)
        for x in(-.74,.74):
            for y in(-.36,.36): box((x,y,.35),(.055,.055,.36),wood(),.02)
        machine((.18,.05,.90),.95); ribbon([(-.10,-.30,.925),(-.35,-.38,.93),(-.52,-.51,.88),(-.55,-.53,.5),(-.60,-.54,.3)],[.13,.14,.14,.13,.12],cloth(BERRY),[(0,-.1,1),(0,-.3,1),(-.1,-1,.6),(0,-1,0),(0,-1,0)],.012,curl=.15)
        cyl((-.62,.16,1.0),.085,.10,paint(CREAM)); 
        for i in range(5): tube([(-.62+.02*i-.04,.16,1.05),(-.66+.05*i,.13,1.32)],.012,wood('#d9a653'),res=2)
        for i,c in enumerate((TEAL,BERRY,'#d9a653')): cyl((-.35+.14*i,.26,.97),.045,.065,cloth(c),n=20)
    dressform((-.72,1.25,0),1.45,CREAM,'#f0e2c6'); cyl((-.95,-.85,.28),.24,.03,cloth(TEAL),bevel=.03); cyl((-.95,-.85,.33),.25,.05,cloth(TEAL),bevel=.05)
    for i in range(3): a=i*2.1; tube([(-.95+.12*math.cos(a),-.85+.12*math.sin(a),.28),(-.95+.21*math.cos(a),-.85+.21*math.sin(a),0)],.028,wood())
    # quilt rug
    m1=[cloth(c,scale=.7) for c in(BERRY,CREAM,TEAL,'#c98a9d')]
    for i in range(8):
        for k in range(6): box((-.62+i*.27-.0,-1.55+k*.24,.012),(.130,.115,.012),m1[(i*2+k*3+(i*k)%2)%4],.008)
    box((.32,-.95,.004),(1.16,.80,.008),cloth(WINE),.005); lantern((1.72,1.95,2.05),1.0)
    for z,x in((2.15,-.55),(2.2,-1.1)): box((x,D-.09,z),(.20,.015,.26),wood(OAK),.012); box((x,D-.11,z),(.16,.01,.22),paint(CREAM),.005); hydrangea((x,D-.12,z),.08,'pink',int(x*10)%5,False)
if __name__=='__main__':
    old=sys.argv[1]=='before'; q=float(sys.argv[2]); begin('#a9b2d0' if old else '#e6c3b0',.55 if old else .5); room(old)
    area((3.4,-4.5,5.5),(0,.3,.8),2.4,380 if old else 620,'#d5dcf0' if old else '#ffdca8'); area((.6,3.6,2.4),(0,-.6,0),1.0,120 if old else 300,'#cfd8f2' if old else '#ffd390'); area((-1,-6,3),(0,0,1),4,110,'#d9c4ea')
    cam((3.7,-7.6,4.5),(-.12,.30,1.20),lens=50); bpy.context.scene.camera.data.sensor_fit='VERTICAL'; bpy.context.scene.camera.data.lens=60; snap('studio_'+sys.argv[1],int(900*q),int(860*q),int(sys.argv[3]),r=2 if q>.8 else 1,edge_px=0)
