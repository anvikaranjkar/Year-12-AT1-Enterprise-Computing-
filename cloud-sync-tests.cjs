const assert=require('node:assert/strict'),fs=require('node:fs');
global.window=global;require('./cloud-sync.js');const C=CloudSyncCore;
const KEY='sb_publishable_test_public_key_1234567890',A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222';
let time=1800000000000;
const initial=()=>({version:1,days:[],notes:[],errors:[],quiz:{},lab:{},mocks:{},cards:{},responses:{},savedBooklets:{books:[],items:[]},personalNotes:{items:[],draft:{text:''}},studyWeek:{id:'seven-days-2026-11-28',scope:'enterprise',checks:{}}});
const copy=x=>JSON.parse(JSON.stringify(x));
class Storage{constructor(){this.map=new Map();}getItem(k){return this.map.get(k)||null;}setItem(k,v){this.map.set(k,String(v));}removeItem(k){this.map.delete(k);}}
class Server{
 constructor(){this.rows=new Map();this.tokens=new Map();this.refreshTokens=new Map();this.calls=[];this.serial=0;this.offline=false;this.users=new Map([['a@example.test',{id:A,email:'a@example.test'}],['b@example.test',{id:B,email:'b@example.test'}]]);}
 session(user){const token='access-'+(++this.serial),refresh='refresh-'+this.serial;this.tokens.set(token,user);this.refreshTokens.set(refresh,user);return {access_token:token,refresh_token:refresh,expires_at:Math.floor(time/1000)+3600,user:copy(user)};}
 blockNext(){let started,release;this.started=new Promise(r=>started=r);this.blocker={start:started,wait:new Promise(r=>release=r),release};}
 release(){const b=this.blocker;if(b){this.blocker=null;b.release();}}
 async fetch(url,options={}){
  this.calls.push({url,method:options.method||'GET',headers:copy(options.headers||{}),body:options.body?JSON.parse(options.body):null});
  if(this.offline)throw new Error('Network unavailable');
  assert(url.startsWith(C.URL_ROOT+'/'),'Requests stay within the configured project');assert.equal(options.headers.apikey,KEY);assert.equal(options.credentials,'omit');
  const u=new URL(url),body=options.body?JSON.parse(options.body):{},answer=(value,status=200)=>({ok:status<400,status,json:async()=>copy(value)});
  if(u.pathname==='/auth/v1/token'){
   if(u.searchParams.get('grant_type')==='password'){const user=this.users.get(body.email);return user&&body.password==='test-password'?answer(this.session(user)):answer({msg:'Invalid login credentials'},400);}
   if(u.searchParams.get('grant_type')==='refresh_token'){const user=this.refreshTokens.get(body.refresh_token);return user?answer(this.session(user)):answer({msg:'Invalid refresh token'},400);}
  }
  if(u.pathname==='/auth/v1/signup')return answer({user:this.users.get(body.email)||{id:A,email:body.email}});
  const token=(options.headers.Authorization||'').replace('Bearer ',''),user=this.tokens.get(token);if(!user)return answer({message:'Not signed in'},401);
  if(u.pathname==='/auth/v1/user')return answer(user);
  if(u.pathname==='/auth/v1/logout')return answer(null,204);
  if(u.pathname==='/rest/v1/enterprise_progress'){
   assert.equal(u.searchParams.get('user_id'),'eq.'+user.id,'Reads use the authenticated owner');const row=this.rows.get(user.id);return answer(row?[u.searchParams.get('select').startsWith('payload')?copy(row):{revision:row.revision,updated_at:row.updated_at}]:[]);
  }
  if(u.pathname==='/rest/v1/rpc/save_enterprise_progress'){
   assert.deepEqual(Object.keys(body).sort(),['p_expected_revision','p_payload'],'The client cannot choose the row owner');assert(C.isStudyState(body.p_payload));
   const blocker=this.blocker;if(blocker){blocker.start();await blocker.wait;}
   const row=this.rows.get(user.id),revision=row?.revision||0;if(revision!==body.p_expected_revision)return answer({ok:false,conflict:true,revision});
   const saved={payload:copy(body.p_payload),revision:revision+1,updated_at:new Date(time).toISOString()};this.rows.set(user.id,saved);return answer({ok:true,revision:saved.revision,updated_at:saved.updated_at});
  }
  throw new Error('Unexpected test endpoint: '+u.pathname);
 }
}
function device(server,storage=new Storage(),tabId='tab-one',fetchOverride=null){
 const client=C.create({storage,tabId,fetch:fetchOverride||server.fetch.bind(server),now:()=>time,config:{publishableKey:KEY},setTimeout:(fn,ms)=>ms===15000?setTimeout(fn,ms):({pending:true}),clearTimeout:t=>{if(!t?.pending)clearTimeout(t);}});
 const ref={value:client.readLocal(initial())};client.init({emptyState:initial,replaceState:p=>ref.value=p,canApplyRemote:()=>true});return {client,ref,storage};
}
function note(state,text){const s=copy(state);s.personalNotes.items.push({id:'n'+s.personalNotes.items.length,title:text,text,category:'general'});return s;}
(async()=>{
 assert.equal(C.publicKey(KEY),KEY);assert.throws(()=>C.publicKey('sb_secret_not_for_browsers'),/publishable/);const jwt=role=>'e30.'+Buffer.from(JSON.stringify({role,ref:C.PROJECT})).toString('base64url')+'.signature';assert.equal(C.publicKey(jwt('anon')),jwt('anon'));assert.throws(()=>C.publicKey(jwt('service_role')),/publishable/);assert(C.same({b:2,a:1},{a:1,b:2}));
 const server=new Server(),laptopStorage=new Storage(),guest=note(initial(),'My existing notebook');guest.savedBooklets.items=[{id:'h',text:'Keep this highlight'}];guest.studyWeek.checks={'d1:enterprise:scope':true};laptopStorage.setItem(C.GUEST_KEY,JSON.stringify(guest));
 const laptop=device(server,laptopStorage);assert.deepEqual(laptop.ref.value,guest);laptop.client.persistLocal(guest);assert.equal(server.calls.length,0,'Offline study needs no network calls');
 await laptop.client.signIn('a@example.test','test-password');assert.equal(laptop.client.status().mode,'new-account');assert.equal(server.rows.size,0,'No silent first-login upload');assert.deepEqual(laptop.client.exportCopy('guest'),guest);
 await laptop.client.chooseStart('device');assert.equal(server.rows.get(A).revision,1);assert.deepEqual(server.rows.get(A).payload,guest);assert.equal(laptop.client.status().mode,'synced');
 let changed=note(laptop.ref.value,'A new personal note');laptop.ref.value=changed;laptop.client.persistLocal(changed);await laptop.client.sync();assert.equal(server.rows.get(A).revision,2);assert.deepEqual(server.rows.get(A).payload,changed);assert.equal(laptop.client.status().pending,false);
 server.offline=true;changed=note(changed,'Written offline');laptop.ref.value=changed;laptop.client.persistLocal(changed);await laptop.client.sync();assert.equal(laptop.client.status().mode,'offline');assert.equal(laptop.client.status().pending,true);
 const reloaded=device(server,laptopStorage);await reloaded.client.sync();assert.deepEqual(reloaded.ref.value,changed,'Unsynced account progress survives reload');assert.deepEqual(reloaded.client.exportCopy('guest'),guest,'Cloud work does not replace earlier guest progress');server.offline=false;await reloaded.client.sync();assert.deepEqual(server.rows.get(A).payload,changed);
 const phone=device(server,new Storage(),'phone');await phone.client.signIn('a@example.test','test-password');assert.deepEqual(phone.ref.value,changed,'A second device loads the existing cloud copy');
 let laptopWork=note(reloaded.ref.value,'Laptop change');reloaded.ref.value=laptopWork;reloaded.client.persistLocal(laptopWork);await reloaded.client.sync();
 let phoneWork=note(phone.ref.value,'Phone change');phone.ref.value=phoneWork;phone.client.persistLocal(phoneWork);await phone.client.sync();assert.equal(phone.client.status().mode,'conflict');assert.deepEqual(server.rows.get(A).payload,laptopWork,'A stale device cannot silently overwrite newer work');phone.client.configureKey(KEY);await phone.client.sync();assert.equal(phone.client.status().mode,'conflict','Re-saving a key keeps an unresolved copy conflict visible');
 phoneWork=note(phoneWork,'Another note while choosing copies');phone.ref.value=phoneWork;phone.client.persistLocal(phoneWork);assert.deepEqual(phone.client.exportCopy('device'),phoneWork);await phone.client.resolve('device');assert.deepEqual(server.rows.get(A).payload,phoneWork,'Resolving a conflict keeps the latest local edits');
 laptopWork=note(reloaded.ref.value,'A second laptop change');reloaded.client.persistLocal(laptopWork);await reloaded.client.sync();assert.equal(reloaded.client.status().mode,'conflict');await reloaded.client.resolve('cloud');assert.deepEqual(reloaded.ref.value,phoneWork);
 const slow=device(server,new Storage(),'slow-device');await slow.client.signIn('a@example.test','test-password');let early=note(slow.ref.value,'Early write');slow.client.persistLocal(early);server.blockNext();const writing=slow.client.sync();await server.started;const later=note(early,'Typed during upload');slow.client.persistLocal(later);server.release();await writing;assert.deepEqual(server.rows.get(A).payload,later,'A save made during an upload is sent afterwards');assert.equal(slow.client.status().pending,false);
 time+=3700000;const afterExpiry=note(slow.ref.value,'After token expiry');slow.client.persistLocal(afterExpiry);await slow.client.sync();assert(server.calls.some(c=>c.url.includes('grant_type=refresh_token')));assert.deepEqual(server.rows.get(A).payload,afterExpiry);
 server.blockNext();const beforeSwitch=note(slow.ref.value,'Final A-only edit');slow.client.persistLocal(beforeSwitch);const oldRequest=slow.client.sync();await server.started;await slow.client.signOut();assert.equal(slow.client.status().signedIn,false);await slow.client.signIn('b@example.test','test-password');assert.equal(slow.client.status().owner,B);assert.equal(slow.client.status().mode,'new-account');assert.deepEqual(slow.ref.value,initial(),'A new account never sees the previous signed-in account’s notes');server.release();await oldRequest;assert.equal(slow.client.status().owner,B);assert.deepEqual(slow.ref.value,initial(),'An old request cannot restore the previous account');assert(!server.rows.has(B));
 await slow.client.chooseStart('fresh');assert.deepEqual(server.rows.get(B).payload,initial());assert.deepEqual(server.rows.get(A).payload,beforeSwitch);assert(!JSON.stringify(server.rows.get(B)).includes('A-only'));
 const shared=new Storage(),tab1=device(server,shared,'one');await tab1.client.signIn('a@example.test','test-password');const tab2=device(server,shared,'two');await tab2.client.sync();await tab1.client.signOut();assert.equal(tab2.client.persistLocal(note(tab2.ref.value,'Do not send across accounts')),false);await tab2.client.externalSessionChanged();assert.equal(tab2.client.status().signedIn,false);assert.deepEqual(tab2.ref.value,initial());
 const callbackDevice=device(server,new Storage(),'callback');const incoming=server.session(server.users.get('a@example.test'));await callbackDevice.client.receiveAuthLink('#access_token='+incoming.access_token+'&refresh_token='+incoming.refresh_token+'&expires_in=3600');assert.equal(callbackDevice.client.status().signedIn,false,'An unsolicited confirmation link cannot log a visitor into a different account');
 await callbackDevice.client.signUp('a@example.test','test-password','https://study.example.test/');await callbackDevice.client.receiveAuthLink('#access_token='+incoming.access_token+'&refresh_token='+incoming.refresh_token+'&expires_in=3600');assert.equal(callbackDevice.client.status().owner,A,'A matching signup confirmation can complete sign-in');
 const deferred=device(server,new Storage(),'deferred');let canApply=false;deferred.client.init({emptyState:initial,replaceState:p=>deferred.ref.value=p,canApplyRemote:()=>canApply});await deferred.client.signIn('a@example.test','test-password');const external=note(server.rows.get(A).payload,'Newer remote note');server.rows.get(A).payload=external;server.rows.get(A).revision++;await deferred.client.sync();assert.equal(deferred.client.status().remoteWaiting,true);canApply=true;await deferred.client.loadWaiting();assert.deepEqual(deferred.ref.value,external);

 const retryServer=new Server();retryServer.rows.set(A,{payload:initial(),revision:1,updated_at:new Date(time).toISOString()});retryServer.rows.set(B,{payload:initial(),revision:1,updated_at:new Date(time).toISOString()});
 let release401,signal401;const started401=new Promise(r=>signal401=r);let intercept=false;
 const raceFetch=async(url,options)=>{if(intercept&&url.includes('/rpc/save_enterprise_progress')){intercept=false;signal401();return new Promise(r=>release401=()=>r({ok:false,status:401,json:async()=>({message:'Expired old-account token'})}));}return retryServer.fetch(url,options);};
 const race=device(retryServer,new Storage(),'race',raceFetch);await race.client.signIn('a@example.test','test-password');race.client.persistLocal(note(race.ref.value,'A secret must not enter B'));intercept=true;const pending401=race.client.sync();await started401;await race.client.signOut();await race.client.signIn('b@example.test','test-password');release401();await pending401;assert.deepEqual(retryServer.rows.get(B).payload,initial(),'A late 401 must not retry old-account data using the new account token');assert.equal(race.client.status().owner,B);
 // A successful unchanged read must clear old retry/offline messages without rewriting data.
 const statusServer=new Server(),statusDevice=device(statusServer,new Storage(),'status');
 await statusDevice.client.signIn('a@example.test','test-password');await statusDevice.client.chooseStart('fresh');
 const statusRevision=statusServer.rows.get(A).revision,statusSavedAt=statusServer.rows.get(A).updated_at;time+=1000;
 statusDevice.client.configureKey(KEY);await statusDevice.client.sync();
 assert.equal(statusDevice.client.status().mode,'synced','Re-saving a key and checking an unchanged row restores the cloud-saved status');
 assert.equal(statusServer.rows.get(A).revision,statusRevision,'A status check never rewrites an unchanged snapshot');assert.equal(statusDevice.client.status().lastSyncedAt,statusSavedAt,'A connection check does not invent a newer save timestamp');
 statusServer.offline=true;await statusDevice.client.sync();assert.equal(statusDevice.client.status().mode,'offline');
 statusServer.offline=false;await statusDevice.client.sync();
 assert.equal(statusDevice.client.status().mode,'synced','Reconnecting with no new edits clears the offline message');
 assert.equal(statusDevice.client.status().pending,false);assert.equal(statusServer.rows.get(A).revision,statusRevision);
 let resumeRead,readingStarted,holdRead=false;const reading=new Promise(r=>readingStarted=r);
 const readRace=device(statusServer,new Storage(),'status-read-race',async(url,opts)=>{
  if(holdRead&&url.includes('/rest/v1/enterprise_progress?')&&url.includes('select=revision')){holdRead=false;const response=await statusServer.fetch(url,opts);readingStarted();await new Promise(r=>resumeRead=r);return response;}
  return statusServer.fetch(url,opts);
 });
 await readRace.client.signIn('a@example.test','test-password');holdRead=true;const checking=readRace.client.sync();await reading;
 const duringRead=note(readRace.ref.value,'Written during a connection check');readRace.client.persistLocal(duringRead);resumeRead();await checking;
 assert.deepEqual(statusServer.rows.get(A).payload,duringRead,'An edit during an unchanged revision check is uploaded before marking the copy synced');
 assert.equal(readRace.client.status().pending,false);assert.equal(readRace.client.status().mode,'synced');
 const sql=fs.readFileSync('supabase-setup.sql','utf8');for(const text of ['enable row level security','as restrictive','security definer',"set search_path = ''",'caller uuid := auth.uid()','where user_id = caller and revision = p_expected_revision','revoke all on table public.enterprise_progress from public, anon, authenticated','grant select on table public.enterprise_progress to authenticated','revoke all on function public.save_enterprise_progress(jsonb, bigint) from public, anon, authenticated'])assert(sql.includes(text),text);
 assert(!sql.includes('p_user_id'));assert(!/grant\s+(insert|update|delete)/i.test(sql));
 const csp=JSON.parse(fs.readFileSync('vercel.json','utf8')).headers[0].headers.find(x=>x.key==='Content-Security-Policy').value;assert(csp.includes("script-src 'self'"));assert(csp.includes("connect-src 'self' "+C.URL_ROOT));assert(!csp.includes('https://*.supabase.co'));
 const app=fs.readFileSync('app.js','utf8');assert(app.includes('if(hydrating)return true'));assert(app.includes('EnterpriseCloud.persistLocal(state)'));assert(app.includes('history.replaceState'));assert(!app.includes('localStorage.setItem(KEY'));
 console.log('Cloud sync: guest migration, private account caches, offline/reload recovery, token refresh, queued writes, stale-write conflicts, account-switch isolation, cross-tab sign-out, confirmation-link checks, deferred remote updates, unchanged-copy status recovery, edits during a connection check and SQL/CSP safeguards passed. These mocked tests do not verify private live Supabase data access.');
})().catch(error=>{console.error(error);process.exitCode=1;});
