// Share completion timestamps only with the configured dashboard.
async function notify(){
 const values=await chrome.storage.local.get();
 const checks=Array.from({length:134},(_,i)=>values['item'+i]);
 window.postMessage({type:'desk-checks',checks},location.origin);
}
window.addEventListener('message',async event=>{
 if(event.source!==window||event.origin!==location.origin||event.data?.type!=='desk-status')return;
 const stored=await chrome.storage.local.get(),updates={};
 for(let i=0;i<134;i++){
  const v=event.data.checks?.[i],k='item'+i;
  if(typeof v?.done==='boolean'&&Number.isSafeInteger(v.t)&&v.t>(stored[k]?.t||0))updates[k]={done:v.done,t:v.t};
 }
 if(Object.keys(updates).length)await chrome.storage.local.set(updates);
});
chrome.storage.onChanged.addListener(notify);
notify();
