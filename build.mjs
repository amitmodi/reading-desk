import {cp,readFile,writeFile} from 'node:fs/promises';
const url=new URL(process.argv[2]);
if(url.protocol!=='https:'||url.search||url.hash||url.username||url.password)throw Error('Supply a private HTTPS dashboard URL without credentials');
const html=await readFile('web/index.html','utf8');
const rows=JSON.parse(html.split('const rows=')[1].split(', groups=')[0]);
const minutes=JSON.parse(html.match(/const minutes=(.*)/)[1]);
const entries=rows.map(([g,title,href],i)=>[g,title,href.includes('desktop.invalid')?url.href:href,minutes[i]]);
await cp('extension','dist',{recursive:true});
await writeFile('dist/list.js','const dashboardURL='+JSON.stringify(url.href)+', entries='+JSON.stringify(entries)+';');
