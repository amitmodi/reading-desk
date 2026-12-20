const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),crypto=require('crypto'),http=require('http');
(async()=>{
const dir=fs.realpathSync(fs.mkdtempSync(path.join(require('os').tmpdir(),'desk-test-')));
fs.cpSync('dist',dir,{recursive:true});
const id=[...crypto.createHash('sha256').update(dir).digest('hex').slice(0,32)].map(x=>String.fromCharCode(97+parseInt(x,16))).join('');
const server=http.createServer((req,res)=>{
 let name=path.basename(req.url.split('?')[0])||'index.html';
 if(!['Backend-customer-insights.html','Backend-architecture-tradeoffs.html','index.html','practice.html','practice.js','sync.js','app.webmanifest','icon.png'].includes(name)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':name.endsWith('.js')?'application/javascript':'text/html'});res.end(fs.readFileSync('web/'+name))
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let b;
try{
const url='http://127.0.0.1:'+server.address().port+'/';
let config=JSON.parse(fs.readFileSync(dir+'/manifest.json'));
config.host_permissions=config.content_scripts[0].matches=['http://127.0.0.1/*'];
fs.writeFileSync(dir+'/manifest.json',JSON.stringify(config));
fs.writeFileSync(dir+'/list.js',fs.readFileSync(dir+'/list.js','utf8').replace(/const dashboardURL=.*?, entries=/,'const dashboardURL='+JSON.stringify(url)+', entries='));
b=await chromium.launchPersistentContext('',{...(process.env.TEST_CHROME?{executablePath:process.env.TEST_CHROME}:{channel:'chromium'}),headless:true,args:['--load-extension='+dir,'--disable-extensions-except='+dir]});
let p=await b.newPage();p.setDefaultTimeout(10000);p.on('pageerror',console.log);
await p.goto('chrome-extension://'+id+'/desk.html');
const wait=b.waitForEvent('page',{timeout:10000});await p.check('#check0');const d=await wait;
d.setDefaultTimeout(10000);
await d.waitForFunction(()=>typeof done==='function'&&done(0));
await d.locator('#list input').nth(3).uncheck();
await p.waitForFunction(()=>!document.querySelector('#check0').checked);
await p.check('#check1');await d.waitForFunction(()=>done(1));
await d.locator('#n1 textarea').evaluate(el=>{el.value='keep me';el.dispatchEvent(new Event('input'))});
await d.locator('#file').setInputFiles({name:'sample.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({key:'old-reader-v1',data:{0:{note:'restore me'},3:{date:1234}}}))});
await d.waitForFunction(()=>state(3).date===1234&&state(0).note==='restore me'&&state(1).note==='keep me');
await d.click('#historyBtn');await d.locator('#copies a').first().waitFor();
await d.reload();await d.waitForFunction(()=>state(1).note==='keep me'&&state(3).date===1234);await d.waitForFunction(()=>done(1)&&!done(0));console.log('Passed dashboard closed, extension check, undo, recheck and reload')
await d.setViewportSize({width:390,height:844});
await d.click('a[href="practice.html"]');
const press=label=>d.getByRole('button',{name:label,exact:true}).click();
const expectLog=async text=>{if(!(await d.innerText('#log')).includes(text))throw Error(text)};
for(const [label,total] of [['Start without saving',5],['Start with checkpoints',3]]){
 await press(label);await press('Resume');await expectLog('executions · '+total);
}
await press('2 · Isolate changes');await press('Shared queue');await expectLog('Live inbox · 2');
await press('Route by branch');await expectLog('Live inbox · 0');
await press('3 · Revoke access');await press('Queue job');await press('Revoke access');
await press('Trust earlier approval');await expectLog('writes · 1');
await press('Check before write');await expectLog('writes · 0');
if(await d.evaluate(()=>document.body.scrollWidth>innerWidth))throw Error('Mobile overflow');
await d.click('#write');await d.locator('#n20 textarea').waitFor();
console.log('Passed all three hands-on experiments and notes link');
await d.click('#track');
if(await d.locator('.guide').count()!==15||!((await d.textContent('#hero')).includes('17h 30m')))throw Error('Build track missing');
if(await d.evaluate(()=>document.body.scrollWidth>innerWidth))throw Error('Build track overflow');
await d.locator('#list input').first().check();
await p.selectOption('#topic','4');await p.waitForFunction(()=>document.querySelector('#check117')?.checked);
await d.reload();await d.waitForFunction(()=>done(117)&&done(1)&&state(1).note==='keep me');
await d.selectOption('#budget','60');await d.waitForFunction(()=>document.querySelectorAll('.guide').length===9);
console.log('Passed track order, time filters and progress preservation');
await d.goto(url+'?verify#reports');
await d.waitForFunction(()=>document.querySelector('#heading').textContent==='Custom Reports');
await p.selectOption('#topic','5');
if(await p.locator('article').count()!==2)throw Error('Reports missing');
const local=await b.newPage();await local.goto(await p.locator('article a').first().getAttribute('href'));await local.locator('h1').waitFor();await local.close();
await d.locator('#list input').first().check();
await p.waitForFunction(()=>document.querySelector('#check132')?.checked);
for(const [name,num] of [['Backend-customer-insights',2],['Backend-architecture-tradeoffs',4]]){
 await d.goto(url+name+'.html');
 if(await d.evaluate(()=>document.body.scrollWidth>innerWidth))throw Error('Report overflow');
 const pdf=await d.pdf({preferCSSPageSize:true});
 const pages=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
 console.log(name,pages);
 if(pages!==num)throw Error('Unexpected pagination');
}
}finally{await b?.close();server.close();fs.rmSync(dir,{recursive:true,force:true})}
})()
