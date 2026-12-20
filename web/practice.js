const sources={"0": ["LangChain \u00b7 Building persistent agents", "https://www.langchain.com/blog/building-persistent-agents"], "5": ["Signadot \u00b7 Shared infrastructure and isolated previews", "https://www.signadot.com/docs/overview"], "20": ["AWS \u00b7 AgentCore Policy", "https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy-core-concepts.html"]};
const el=id=>document.getElementById(id);
const lessons=[
 [0,'Resume work','Skim the section on persistent agents. Look for the information an agent needs after a restart.','Will the agent repeat work after a crash?','Start the job. It stops after two of three steps. Resume without a checkpoint, then repeat with a checkpoint. Compare total step executions.','What must survive a restart?',()=>{
  let saved=0,steps=[];
  function run(checkpoint){
   steps=[];saved=0;
   for(let i=1;i<=2;i++){steps.push(i);if(checkpoint)saved=i}
   show('Stopped after steps 1 and 2.\nLast saved step · '+saved);
   resume.disabled=false;
  }
  action('Start without saving',()=>run(false));action('Start with checkpoints',()=>run(true));
  const resume=action('Resume',()=>{
   for(let i=saved+1;i<=3;i++)steps.push(i);
   show('Executed · '+steps.join(' → ')+'\nTotal executions · '+steps.length,
   saved?'The agent resumed at step 3. Now imagine a crash after an external action but before saving the checkpoint. Retrying safely also requires a way to detect a duplicate action.':'The agent repeated steps 1 and 2. Try saving progress after each step.');
   resume.disabled=true;
  });resume.disabled=true;show('Goal · complete three steps once each.');
 }],
 [5,'Isolate changes','Skim the overview of service previews. Look for the way a request reaches the intended version of a service.','Does a database branch isolate outgoing messages?','Two branches apply a 10% discount to different orders. Run the same test twice. First share the message queue, then route messages by branch. Watch the simulated live inbox.','Why did the original data stay intact while messages escaped?',()=>{
  const rows=[100,200,300];
  function run(route){
   const inbox={live:[],A:[],B:[]},totals=[];
   for(const [branch,min] of [['A',250],['B',150]]){
    const changes=new Map();
    rows.forEach((v,i)=>{if(v>=min)changes.set(i,v*.9)});
    const total=rows.reduce((a,v,i)=>a+(changes.get(i)??v),0);
    totals.push(total);inbox[route?branch:'live'].push(total);
   }
   show('Original · '+rows.reduce((a,b)=>a+b)+'   A · '+totals[0]+'   B · '+totals[1]+'\nLive inbox · '+inbox.live.length+' messages\nA inbox · '+inbox.A.length+'   B inbox · '+inbox.B.length,route?'The totals stayed the same. The worker used the branch identity to route each message to its test inbox.':'The data stayed separate, but the worker sent both messages to the live inbox. Change the routing and rerun.');
  }
  action('Shared queue',()=>run(false));action('Route by branch',()=>run(true));show('Orders · 100, 200, 300\nDiscount thresholds · A ≥ 250, B ≥ 150');
 }],
 [20,'Revoke access','Scan the policy overview. Find the point at which the system authorizes an action.','Can a queued job still run after access expires?','Queue an approved job and revoke its access. Compare a worker that trusts the earlier approval with one that checks again before writing.','Where should the worker enforce permission?',()=>{
  let job=null,allowed=true;
  const queue=action('Queue job',()=>{job={approved:allowed};queue.disabled=true;revoke.disabled=false;show('Queued · approved\nCurrent access · allowed')});
  const revoke=action('Revoke access',()=>{allowed=false;revoke.disabled=true;old.disabled=check.disabled=false;show('Queued · approved\nCurrent access · revoked')});
  function run(fresh){
   const ok=fresh?allowed:job.approved;
   show('Current access · revoked\nSample writes · '+Number(ok),ok?'The worker trusted a stale approval. Replay the same job with a fresh check.':'The worker checked current permission and blocked the write. The earlier approval remained in the queue.');
  }
  const old=action('Trust earlier approval',()=>run(false)),check=action('Check before write',()=>run(true));
  revoke.disabled=old.disabled=check.disabled=true;show('No pending jobs. Access allowed.');
 }]
];
function action(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;el('controls').append(b);return b}
function show(text,result=''){el('log').textContent=text;el('result').textContent=result}
function openLesson(n){
 const [id,title,read,q,instructions,recall,run]=lessons[n];
 el('intro').innerHTML='<small>01 / READ</small><p>'+read+'</p><a target="_blank" rel="noopener" href="'+sources[id][1]+'">'+sources[id][0]+' ↗</a>';
 el('question').textContent=q;el('instructions').textContent=instructions;el('recall').textContent=recall;
 el('write').href='./index.html?note='+id;
 el('controls').replaceChildren();el('reset').onclick=()=>openLesson(n);
 [...el('nav').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 run()
}
lessons.forEach((l,i)=>{const b=document.createElement('button');b.textContent=(i+1)+' · '+l[1];b.onclick=()=>openLesson(i);el('nav').append(b)});
openLesson(0);
