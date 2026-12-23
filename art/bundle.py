import glob,base64,json,os,re
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','samples','')
D=os.path.join(S,'dist',''); os.makedirs(D,exist_ok=True)
m={os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in glob.glob(S+'img/*.webp')}
bg=m.pop('bg'); open(D+'bg.webp','wb').write(open(S+'img/bg.webp','rb').read())
core={k:v for k,v in m.items() if not re.match('[ab]_',k) or k.endswith('braids_coat_happy_rich') or k.endswith('braids_coat_cheer_rich')}
rest={k:v for k,v in m.items() if k not in core}
open(D+'core.js','w').write('window.IMG='+json.dumps(core,indent=0)+';'); open(D+'looks.js','w').write('Object.assign(window.IMG,'+json.dumps(rest,indent=0)+');dispatchEvent(new Event("looks"));')
s=open(S+'index.html').read()
def R(a,b):
    global s
    assert a in s,a; s=s.replace(a,b)
R('url(img/bg.webp)','url(bg.webp)'); R('<img src="img/h_before.webp"','<img id="before"')
R("<script>\n{\n","<script src=\"core.js\"></script>\n<script>\n{\nconst pic=h=>h.replace(/img\\/(\\w+)\\.webp/g,(m,n)=>IMG[n]||'');\n")
R("$('screen').innerHTML=`","$('screen').innerHTML=pic(`"); R("$('arena').innerHTML=`","$('arena').innerHTML=pic(`")
R("<em>${i[1]}</em></div>`).join('')}</div>`;","<em>${i[1]}</em></div>`).join('')}</div>`);"); R("<span>${h}</span></div>`).join('')}</div>`;","<span>${h}</span></div>`).join('')}</div>`);")
R("const set=(el,u)=>{if(el.getAttribute('src')!=u)el.setAttribute('src',u)};","const set=(el,u)=>{const p=pic(u);if(p&&el.src!=p)el.src=p};\nset($('before'),'img/h_before.webp');addEventListener('looks',()=>draw());")
R("</script></body>","</script><script src=\"looks.js\" async></script></body>")
open(D+'index.html','w').write(s)
