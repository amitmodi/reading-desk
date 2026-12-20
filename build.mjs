import {cp,readFile,writeFile} from 'node:fs/promises';
const url=new URL(process.argv[2]);
if(url.protocol!=='https:'||url.search||url.hash||url.username||url.password)throw Error('Supply a private HTTPS dashboard URL without credentials');
const html=await readFile('web/index.html','utf8');
const rows=JSON.parse(html.split('const rows=')[1].split(', groups=')[0]);
const minutes=JSON.parse(html.match(/const minutes=(.*)/)[1]);
const entries=rows.map(([g,title,href],i)=>[g,g===8?rows[i][3]+' · '+title:title,g===9?new URL(href,url).href:g===8?url.href+'#build':href.includes('desktop.invalid')?url.href:href,minutes[i]]);
await cp('extension','dist',{recursive:true});
await writeFile('dist/list.js','const dashboardURL='+JSON.stringify(url.href)+', entries='+JSON.stringify(entries)+';');
const manifest=JSON.parse(await readFile('extension/manifest.json','utf8'));
const matches=[url.origin+'/*'];
manifest.permissions=['storage'];
manifest.host_permissions=matches;
manifest.content_scripts=[{matches,js:['connect.js']}];
manifest.version='2.0';
await writeFile('dist/manifest.json',JSON.stringify(manifest,null,2));
// Keep public reports readable even during a hosting outage.
for(const [g,,href] of rows){
 if(g!==9)continue;
 if(!/^\/Backend-[a-z-]+\.html$/.test(href))throw Error('Invalid report path');
 const page=await readFile('web'+href,'utf8');
 await writeFile('dist'+href,page.replaceAll('href="/#reports"', 'href="'+url.href+'#reports"'));
}
