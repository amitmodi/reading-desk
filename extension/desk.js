const topic=document.querySelector('#topic'),time=document.querySelector('#time'),list=document.querySelector('section');
['Core reading','Agent swarms','Hands-on labs','Further reading','Build and test an inventory app','Custom Reports'].forEach((x,i)=>topic.add(new Option(x,i)));
[10,15,30,60,90,120].forEach(x=>time.add(new Option('≤ '+x+' min',x)));
function update(){
 let total=0,n=0,m=0;
 entries.forEach(([g,,,minutes],i)=>{
 const checked=!!readCheck(i)?.done;
 const box=document.getElementById('check'+i);if(box)box.checked=checked;
 if(Math.max(0,g-4)!=topic.value)return;
 total++;if(checked)n++;else m+=minutes;
 });
 document.querySelector('#summary').textContent=n+' of '+total+' complete · '+(m>=60?Math.floor(m/60)+'h ':'')+m%60+'m left';
 const bar=document.querySelector('progress');bar.max=total;bar.value=n;
}
restore();
function render(){
 list.replaceChildren();
 for(const [i,[g,title,url,m]] of Array.from(entries.entries()).sort((a,b)=>a[1][0]===8&&b[1][0]===8?a[1][1].localeCompare(b[1][1],'en',{numeric:true}):a[0]-b[0])){
 if(Math.max(0,g-4)!=topic.value||m>+time.value)continue;
 const a=document.createElement('a'),sub=document.createElement('small');
 a.href=g===9?chrome.runtime.getURL(new URL(url).pathname.slice(1)):url;a.target='_blank';a.rel='noopener';a.textContent=title;
 if(url.startsWith("file:"))a.onclick=e=>{e.preventDefault();chrome.tabs.create({url})};
 sub.textContent=(g===8?'Build':g===6?'Try':'Read')+' · '+m+' min';a.append(sub);const row=document.createElement('article'),box=document.createElement('input');
 box.type='checkbox';box.id='check'+i;box.setAttribute('aria-label','Completed: '+title);
 box.onchange=()=>{setCheck(i,{done:box.checked,t:Date.now()});update()};
 row.append(box,a);list.append(row)
 }
 if(!list.children.length)list.textContent='Try a longer session.';
 update();list.scrollTop=0
}
time.onchange=topic.onchange=render;render();
document.querySelector('button').onclick=()=>chrome.tabs.create({url:dashboardURL});
