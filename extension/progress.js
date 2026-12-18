const readCheck=i=>checks[i];
let checks={};
async function setCheck(i,value){
 checks[i]=value;
 await chrome.storage.local.set({['item'+i]:value});
 const tabs=await chrome.tabs.query({url:new URL(dashboardURL).origin+'/*'});
 if(!tabs.length)await chrome.tabs.create({url:dashboardURL,active:false});
}
async function restore(){
 const all=await chrome.storage.local.get();
 for(const [k,v] of Object.entries(all))if(/^item\d+$/.test(k))checks[k.slice(4)]=v;
 const migrated={};
 for(let i=0;i<entries.length;i++){
  const old=JSON.parse(localStorage.getItem('learning-check-'+i)||'null');
  if(old&&old.t>(checks[i]?.t||0))migrated['item'+i]=checks[i]=old;
 }
 if(Object.keys(migrated).length)await chrome.storage.local.set(migrated);
 update();
}
chrome.storage.onChanged.addListener(restore);
