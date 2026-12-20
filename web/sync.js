// Merge notes and completion independently. Only completion crosses the extension boundary.
function fields(v={}) {
 return {openedAt:v.openedAt||(!v.done?v.date||0:0),done:!!v.done,checkedAt:v.checkedAt||(v.done?v.date||1:0),note:v.note||'',noteAt:v.noteAt||(v.note?1:0)};
}
function mergeEntry(a,b){
 const x=fields(a),y=fields(b);
 return {...(x.checkedAt>y.checkedAt?x:y),openedAt:Math.max(x.openedAt,y.openedAt),...(x.noteAt>y.noteAt?{note:x.note,noteAt:x.noteAt}:{note:y.note,noteAt:y.noteAt})};
}
function materialize(v){
 return {...v,date:v.done?v.checkedAt:v.openedAt>v.checkedAt?v.openedAt:null};
}
function mergeBackup(current,backup){
 if(!backup||!backup.data||Array.isArray(backup.data)||typeof backup.data!=='object'||typeof backup.key!=='string'||!backup.key.endsWith('-reader-v1'))throw Error('Invalid backup');
 const result={...current};
 for(const [k,v] of Object.entries(backup.data)){
  if(!/^(0|[1-9]\d*)$/.test(k)||+k>=125||!v||typeof v!=='object'||Array.isArray(v)||typeof(v.done??false)!=='boolean'||typeof(v.note??'')!=='string'||v.note?.length>30000)throw Error('Invalid item');
  for(const t of [v.date,v.openedAt,v.checkedAt,v.noteAt])if(t!=null&&(!Number.isSafeInteger(t)||t<0||t>Date.now()+300000))throw Error('Invalid time');
  const a=fields(current[k]),b=fields(v);
  const merged=mergeEntry(a,b);
  if(b.note&&!a.note){merged.note=b.note;merged.noteAt=Date.now()}
  if(a.note&&b.note&&a.note!==b.note){
   merged.note=a.note.includes(b.note)?a.note:a.note+'\n\n'+b.note;
   if(merged.note.length>30000)throw Error('Combined notes too long');
   merged.noteAt=Date.now()
  }
  if(!b.note&&a.note){merged.note=a.note;merged.noteAt=a.noteAt}
  result[k]=materialize(merged);
 }
 return result
}
let collection,unsubscribe,timer;
const remote=new Map();
const statusText=s=>$('syncStatus').textContent=s;
function pushChanges(){
 clearTimeout(timer);
 if(!collection)return;
 timer=setTimeout(async()=>{
  const writes=[];
  for(const i of ids){
   const v=fields(data[i]),prev=remote.get(i);
   if(!v.openedAt&&!v.checkedAt&&!v.noteAt)continue;
   const patch={};
   if(!prev||v.openedAt>prev.openedAt)patch.openedAt=v.openedAt;
   if(!prev||v.checkedAt>prev.checkedAt)Object.assign(patch,{checkedAt:v.checkedAt,done:v.done});
   if(!prev||v.noteAt>prev.noteAt)Object.assign(patch,{noteAt:v.noteAt,note:v.note});
   if(Object.keys(patch).length)writes.push(collection.doc(String(i)).set(patch,{merge:true}));
  }
  if(!writes.length)return;
  statusText('Saving…');
  try{await Promise.all(writes);statusText('Synced')}catch{statusText('Saved locally · sync failed')}
 },600);
}
function refreshView(){
 if(document.activeElement?.tagName==='TEXTAREA'){
  document.activeElement.addEventListener('blur',()=>setTimeout(render,100),{once:true});
 }else render();
}
function shareChecks(){
 window.postMessage({type:'desk-status',checks:ids.map(i=>{const v=fields(data[i]);return {done:v.done,t:v.checkedAt}})},location.origin);
}
window.addEventListener('message',e=>{
 if(e.source!==window||e.origin!==location.origin||e.data?.type!=='desk-checks')return;
 let changed=false;
 for(const i of ids){
  const v=e.data.checks?.[i];
  if(!Number.isSafeInteger(v?.t)||typeof v.done!=='boolean'||v.t<=fields(data[i]).checkedAt)continue;
  data[i]=materialize({...fields(data[i]),done:v.done,checkedAt:v.t});changed=true;
 }
 if(changed){save();refreshView()}else shareChecks();
});
async function start(){
 if(location.protocol!=='https:'||!location.hostname.endsWith('.web.app'))return;
 const cfg=await (await fetch('/__/firebase/init.json')).json();
 for(const name of ['app','auth','firestore']){
  await new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src='https://www.gstatic.com/firebasejs/11.10.0/firebase-'+name+'-compat.js';
   s.onload=resolve;s.onerror=reject;document.head.append(s);
  });
 }
 firebase.initializeApp(cfg);
 const auth=firebase.auth(),btn=$('account');
 btn.hidden=false;
 btn.onclick=async()=>{
  try{
   if(auth.currentUser)await auth.signOut();
   else await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  }catch{statusText('Sign-in unavailable · retry in Safari or Chrome')}
 };
 auth.onAuthStateChanged(user=>{
  unsubscribe?.();clearTimeout(timer);collection=null;remote.clear();
  btn.textContent=user?'Disconnect sync':'Sign in with Google';
  statusText('On this device');
  if(!user)return;
  statusText('Connecting…');
  const ref=firebase.firestore().collection('readers').doc(user.uid).collection('items');
  unsubscribe=ref.onSnapshot({includeMetadataChanges:true},snap=>{
   if(snap.metadata.fromCache)return;
   collection=ref;
   let changed=false;
   snap.docChanges().forEach(change=>{
    const i=Number(change.doc.id);if(!ids.includes(i))return;
    const r=fields(change.doc.data());remote.set(i,r);
    const v=mergeEntry(data[i],r);
    if(JSON.stringify(v)===JSON.stringify(fields(data[i])))return;
    data[i]=materialize(v);changed=true;
   });
   statusText('Connected');
   if(changed){save();refreshView()}else pushChanges();
  },()=>{collection=null;statusText('Sync unavailable · check account')});
 });
}
window.addEventListener('online',pushChanges);
window.addEventListener('focus',pushChanges);
start().catch(()=>statusText('Offline · saved on this device'));
