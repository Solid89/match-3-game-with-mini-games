const {chromium}=require('playwright');(async()=>{const S=require('os').tmpdir()+'/';const b=await chromium.launch();
for(const [n,w,h] of [['m',390,844],['d',1000,800]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('requestfailed',r=>console.log('FAIL',r.url().slice(-50)));p.on('response',r=>r.status()>=400&&console.log(r.status(),r.url().slice(-50)));
await p.goto('http://localhost:8123/');await p.waitForTimeout(1500);console.log(n,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
if(process.argv[2]=='t'){await p.click('[data-v=time]');await p.click('[data-v=curls]');await p.click('[data-v=party]');await p.click('[data-v=deep]');await p.waitForTimeout(23500)}
await p.screenshot({path:S+'pg_'+n+'.png',fullPage:true});}await b.close()})()
