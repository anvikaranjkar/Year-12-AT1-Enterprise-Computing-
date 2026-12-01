/* Supabase Auth + private, versioned progress syncing. No external script dependencies. */
(function(){
 'use strict';
 const PROJECT='scdcscznhoxgotrwzhln',URL_ROOT='https://'+PROJECT+'.supabase.co',GUEST_KEY='enterprise-studio-v1',PREFIX='enterprise-cloud-'+PROJECT+':';
 const uuid=value=>typeof value==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(value);
 const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
 const clone=value=>JSON.parse(JSON.stringify(value));
 const stable=value=>Array.isArray(value)?'['+value.map(stable).join(',')+']':object(value)?'{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stable(value[k])).join(',')+'}':JSON.stringify(value);
 const same=(a,b)=>stable(a)===stable(b);
 function isStudyState(value){return object(value)&&value.version===1&&['days','notes','errors'].every(k=>Array.isArray(value[k]))&&['quiz','lab','mocks'].every(k=>object(value[k]));}
 const BACKUP_LIMIT=5*1024*1024;
 function parseProgressBackup(input){
  let value;try{
   const text=typeof input==='string'?input:JSON.stringify(input);
   if(typeof text!=='string'||new TextEncoder().encode(text).length>BACKUP_LIMIT)throw new Error('Choose a progress backup under 5 MB.');
   value=JSON.parse(text,(key,item)=>{if(['__proto__','prototype','constructor'].includes(key))throw new Error('The backup contains an unsupported field.');return item;});
  }catch(error){throw new Error(error instanceof SyntaxError?'Choose an Enterprise progress backup (.json), not a spreadsheet or ZIP.':error.message);}
  if(!isStudyState(value))throw new Error('This is not a compatible Enterprise progress backup (version 1).');
  for(const field of ['cards','responses','booklet','coach','savedBooklets','personalNotes'])if(value[field]!==undefined&&!object(value[field]))throw new Error('The backup has an invalid '+field+' field.');
  if(value.studyWeek!==undefined&&value.studyWeek!==null&&!object(value.studyWeek))throw new Error('The backup has an invalid study plan.');
  for(const [section,field]of [['personalNotes','items'],['savedBooklets','books'],['savedBooklets','items']])if(value[section]?.[field]!==undefined&&!Array.isArray(value[section][field]))throw new Error('The backup has invalid saved notes or booklets.');
  if(['access_token','refresh_token','session','publishableKey'].some(field=>Object.hasOwn(value,field)))throw new Error('Import a study-progress export, not a sign-in or project configuration file.');
  return value;
 }
 function decodeJwt(token){try{let b=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');b+='='.repeat((4-b.length%4)%4);return JSON.parse(typeof atob==='function'?atob(b):Buffer.from(b,'base64').toString('utf8'));}catch{return {};}}
 function publicKey(value){const key=String(value||'').trim();if(/^sb_publishable_[A-Za-z0-9_-]{12,}$/.test(key))return key;if(key.split('.').length===3){const claims=decodeJwt(key);if(claims.role==='anon'&&(!claims.ref||claims.ref===PROJECT))return key;}throw new Error('Use the publishable key (sb_publishable_…), or a legacy anon key. Secret and service_role keys cannot be used here.');}
 function validSession(value){return object(value)&&uuid(value.user?.id)&&typeof value.access_token==='string'&&typeof value.refresh_token==='string'&&Number.isFinite(value.expires_at);}
 function validCache(value){return object(value)&&isStudyState(value.payload)&&Number.isInteger(value.revision)&&value.revision>=0&&Number.isInteger(value.seq)&&value.seq>=0;}
 function create(options={}){
  const storage=options.storage,fetcher=options.fetch||globalThis.fetch,now=options.now||Date.now,schedule=options.setTimeout||setTimeout,cancel=options.clearTimeout||clearTimeout,tabId=options.tabId||globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2);
  const listeners=new Set();let bridge=null,factory=null,owner=null,session=null,cache=null,ready=false,epoch=0,debounce=null,refreshing=null,work=null,queued=false,problem=null,remotePending=null,mode='local',message='Saved on this device.',lastSyncedAt=null,lastCheckedAt=null,beforeImport=null;
  let key='';try{key=publicKey(options.config?.publishableKey||read(PREFIX+'public-key')||'');}catch{}
  function read(k){try{return JSON.parse(storage.getItem(k)||'null');}catch{return null;}}
  function put(k,value){storage.setItem(k,JSON.stringify(value));}
  function diskSession(){const s=read(PREFIX+'session');return validSession(s)?s:null;}
  function cacheKey(id=owner,tab=tabId){return PREFIX+'cache:'+id+':'+tab;}
  function readCache(id){let c=read(cacheKey(id));if(!validCache(c)){const previous=read(PREFIX+'latest:'+id);if(typeof previous==='string'&&/^[a-z0-9-]{1,100}$/i.test(previous))c=read(cacheKey(id,previous));}return validCache(c)?clone(c):null;}
  function writeCache(){if(!owner||!cache)return;put(cacheKey(),cache);put(PREFIX+'latest:'+owner,tabId);}
  function importBackupKey(){return PREFIX+'before-import:'+(owner||'guest');}
  function loadImportBackup(){const item=read(importBackupKey());beforeImport=isStudyState(item?.payload)?item:null;}
  function snapshot(){return {mode,message,configured:Boolean(key),email:session?.user?.email||'',signedIn:Boolean(session),owner,ready,pending:Boolean(cache?.dirty),revision:cache?.revision||0,lastSyncedAt,lastCheckedAt,hasImportBackup:Boolean(beforeImport),conflict:problem?{cloudRevision:problem.remote?.revision||0}:null,remoteWaiting:Boolean(remotePending)};}
  function emit(nextMode=mode,nextMessage=message){mode=nextMode;message=nextMessage;for(const fn of listeners){try{fn(snapshot());}catch{}}}
  function stale(generation){if(generation!==epoch){const e=new Error('The active account changed.');e.stale=true;throw e;}}
  function resetWork(){epoch++;work=null;refreshing=null;ready=false;problem=null;remotePending=null;queued=false;lastSyncedAt=null;lastCheckedAt=null;beforeImport=null;if(debounce)cancel(debounce);debounce=null;}
  function guest(){const value=read(GUEST_KEY);return isStudyState(value)?clone(value):factory();}
  function apply(payload){if(!isStudyState(payload))throw new Error('This is not a compatible study backup.');bridge?.replaceState(clone(payload));}
  function localState(){return owner?(cache?clone(cache.payload):factory()):guest();}
  function readLocal(initial){factory=()=>clone(initial);session=diskSession();owner=session?.user.id||null;cache=owner?readCache(owner):null;lastSyncedAt=cache?.syncedAt||null;loadImportBackup();return localState();}
  function checkSize(payload){if(!isStudyState(payload))throw new Error('Study data is not compatible. Export a backup before changing accounts.');if(new TextEncoder().encode(JSON.stringify(payload)).length>5*1024*1024)throw new Error('This study backup exceeds 5 MB. Export a backup and reduce large notes before syncing.');}
  function persistLocal(payload){
   checkSize(payload);const actual=diskSession();if((actual?.user.id||null)!==owner){emit('account-changed','The account changed in another tab. Open Account & sync before continuing.');return false;}
   if(!owner){put(GUEST_KEY,payload);emit(key?'local':'setup',key?'Saved on this device. Sign in to sync.':'Saved on this device. Supabase setup is needed for syncing.');return true;}
   if(cache&&same(cache.payload,payload))return true;
   cache={payload:clone(payload),revision:cache?.revision||0,dirty:true,seq:(cache?.seq||0)+1,syncedAt:cache?.syncedAt||null};writeCache();if(problem)problem.device=clone(payload);
   if(ready&&!problem){emit('pending','Saved on this device. Waiting to sync…');if(debounce)cancel(debounce);debounce=schedule(()=>{debounce=null;sync().catch(()=>{});},1200);debounce?.unref?.();}
   else if(problem)emit('conflict','Both copies are kept. Choose which copy to use in Account & sync.');
   else emit(mode,message);
   return true;
  }
  async function raw(path,{method='GET',body,token}={}){
   if(!key)throw new Error('Add your Supabase publishable key first.');
   const controller=new AbortController(),timeout=schedule(()=>controller.abort(),15000);timeout?.unref?.();
   try{const response=await fetcher(URL_ROOT+path,{method,headers:{apikey:key,...(body!==undefined?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{}),signal:controller.signal,cache:'no-store',credentials:'omit'});
    let data;try{data=await response.json();}catch{data=null;}
    if(!response.ok){const e=new Error(data?.msg||data?.message||data?.error_description||data?.error||('Supabase request failed ('+response.status+').'));e.status=response.status;e.code=data?.code;throw e;}return data;
   }catch(e){if(e.name==='AbortError')throw new Error('The connection timed out. Your device copy is kept.');throw e;}finally{cancel(timeout);}
  }
  function sessionFrom(data){if(!uuid(data?.user?.id)||!data.access_token||!data.refresh_token)throw new Error('Supabase did not return a valid account session.');return {access_token:data.access_token,refresh_token:data.refresh_token,expires_at:Number(data.expires_at)||Math.floor(now()/1000)+Number(data.expires_in||3600),user:{id:data.user.id,email:String(data.user.email||'')}};}
  async function refresh(){
   if(refreshing)return refreshing;const generation=epoch;
   const perform=async()=>{const latest=diskSession();if(!latest||latest.user.id!==owner)throw new Error('Sign in again to reconnect your account.');
    if(latest.access_token!==session.access_token&&latest.expires_at>now()/1000+60){session=latest;return latest.access_token;}
    const data=await raw('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:latest.refresh_token}});stale(generation);const next=sessionFrom(data);if(next.user.id!==owner)throw new Error('The account session changed. Sign in again.');session=next;put(PREFIX+'session',session);return session.access_token;
   };
   refreshing=(options.withAuthLock?options.withAuthLock(perform):perform()).finally(()=>{if(generation===epoch)refreshing=null;});return refreshing;
  }
  async function access(){if(!session)throw new Error('Sign in to sync your study data.');if(session.expires_at<=now()/1000+60)return refresh();return session.access_token;}
  async function request(path,opts={}){const generation=epoch;let token=await access();stale(generation);try{return await raw(path,{...opts,token});}catch(e){if(e.status!==401)throw e;stale(generation);token=await refresh();stale(generation);return raw(path,{...opts,token});}}
  async function readRemote(full=true){const generation=epoch,rows=await request('/rest/v1/enterprise_progress?user_id=eq.'+owner+'&select='+(full?'payload,revision,updated_at':'revision,updated_at'));stale(generation);if(!Array.isArray(rows))throw new Error('Unexpected cloud response. Check the SQL setup.');if(!rows.length){lastCheckedAt=new Date(now()).toISOString();lastSyncedAt=null;return null;}const r=rows[0];if(!Number.isInteger(r.revision)||r.revision<1||(full&&!isStudyState(r.payload)))throw new Error('The stored cloud data is not compatible. Export your device copy and check the setup.');lastCheckedAt=new Date(now()).toISOString();lastSyncedAt=r.updated_at||lastSyncedAt;return r;}
  function cloudError(e){if(e.stale)return;const setup=['42P01','PGRST202','PGRST205','42501'].includes(e.code)||e.status===403;emit(setup?'setup-error':'offline',setup?'Run supabase-setup.sql in your project, then Retry sync. '+e.message:'Sync is paused. Your device copy is kept. '+e.message);}
  function adopt(remote,paint=true){checkSize(remote.payload);cache={payload:clone(remote.payload),revision:remote.revision,dirty:false,seq:(cache?.seq||0)+1,syncedAt:remote.updated_at||new Date(now()).toISOString()};writeCache();lastSyncedAt=cache.syncedAt;ready=true;problem=null;remotePending=null;if(paint)apply(cache.payload);emit('synced','Saved to Supabase.');}
  function conflict(remote){problem={remote,device:clone(cache?.payload||factory())};remotePending=null;ready=false;emit('conflict','This device and the cloud both changed. Both copies are kept; choose one in Account & sync.');}
  async function connect(){
   if(!session)return;const generation=epoch;emit('connecting','Connecting your private study account…');
   try{const user=await request('/auth/v1/user');stale(generation);if(user?.id!==owner)throw new Error('The saved account does not match this session. Sign out and sign in again.');session.user.email=String(user.email||session.user.email);put(PREFIX+'session',session);
    const remote=await readRemote();stale(generation);
    if(!remote){ready=false;emit('new-account','Choose the starting copy for this account. Your existing device work is kept.');return;}
    if(cache?.dirty){if(same(cache.payload,remote.payload)){adopt(remote,false);return;}if(cache.revision!==remote.revision){conflict(remote);return;}ready=true;apply(cache.payload);await flush(generation);}
    else if(cache&&same(cache.payload,remote.payload))adopt(remote,false);
    else if(cache&&bridge?.canApplyRemote?.()===false){ready=true;remotePending=remote;emit('update-waiting','A cloud update is ready. Open Account & sync to load it.');}
    else adopt(remote);
   }catch(e){staleOrError(e,generation);}
  }
  function staleOrError(e,generation){if(generation===epoch&&!e.stale)cloudError(e);}
  async function flush(generation=epoch){
   if(!ready||problem||!session||!cache?.dirty)return;
   const sent={payload:clone(cache.payload),seq:cache.seq,revision:cache.revision};emit('syncing','Saving your progress to Supabase…');
   const result=await request('/rest/v1/rpc/save_enterprise_progress',{method:'POST',body:{p_payload:sent.payload,p_expected_revision:sent.revision}});stale(generation);
   if(!result?.ok){const remote=await readRemote();stale(generation);if(remote&&cache&&same(cache.payload,remote.payload)){adopt(remote,false);return;}conflict(remote);return;}
   if(!Number.isInteger(result.revision)||result.revision<1)throw new Error('Unexpected save response. Check the SQL setup.');
   cache.revision=result.revision;cache.syncedAt=result.updated_at||new Date(now()).toISOString();lastSyncedAt=cache.syncedAt;lastCheckedAt=new Date(now()).toISOString();cache.dirty=cache.seq!==sent.seq;writeCache();
   emit(cache.dirty?'pending':'synced',cache.dirty?'Newer changes are saved on this device and waiting to sync.':'Saved to Supabase.');if(cache.dirty)queued=true;
  }
  async function sync(){
   if(!session||!key||problem)return;
   if(work){queued=true;return work;}const generation=epoch;
   work=(async()=>{try{do{
    queued=false;
    if(!ready){await connect();if(ready&&cache?.dirty){queued=true;continue;}break;}
    if(cache?.dirty){await flush(generation);continue;}
    const info=await readRemote(false);stale(generation);
    // Edits can arrive while the revision request is in flight. Save them before
    // reporting success, even when the server revision has not changed.
    if(cache?.dirty){queued=true;continue;}
    if((info?.revision||0)!==(cache?.revision||0)){
     const remote=await readRemote();stale(generation);
     if(cache?.dirty){conflict(remote);return;}
     if(!remote){conflict(null);return;}
     if(bridge?.canApplyRemote?.()===false){remotePending=remote;emit('update-waiting','A cloud update is ready. Open Account & sync to load it.');return;}
     adopt(remote);
    }else if(info&&cache){
     // A verified unchanged copy is synced too. Clear stale setup/retry/offline
     // messages without sending another write or advancing the saved timestamp.
     lastSyncedAt=info.updated_at||cache.syncedAt||lastSyncedAt;
     emit(remotePending?'update-waiting':'synced',remotePending?'A cloud update is ready. Open Account & sync to load it.':'Saved to Supabase.');
    }
   }while(queued&&ready&&!problem);}catch(e){staleOrError(e,generation);}})().finally(()=>{if(generation===epoch)work=null;});return work;
  }
  async function activate(next){resetWork();session=next;owner=next.user.id;put(PREFIX+'session',next);cache=readCache(owner);lastSyncedAt=cache?.syncedAt||null;loadImportBackup();apply(localState());await sync();}
  async function signIn(email,password){const generation=epoch;const data=await raw('/auth/v1/token?grant_type=password',{method:'POST',body:{email:email.trim(),password}});stale(generation);await activate(sessionFrom(data));}
  async function signUp(email,password,redirect){if(password.length<8)throw new Error('Use a password with at least 8 characters.');const generation=epoch;const target=new URL(redirect);if(!['https:','http:'].includes(target.protocol))throw new Error('Deploy the site or open it through localhost before creating an account.');const data=await raw('/auth/v1/signup?redirect_to='+encodeURIComponent(target.origin+target.pathname),{method:'POST',body:{email:email.trim(),password}});stale(generation);if(data?.access_token)await activate(sessionFrom(data));else{put(PREFIX+'pending-signup',{email:email.trim().toLowerCase(),at:now()});emit('confirm-email','Check your email to confirm the account, then sign in here.');}}
  async function chooseStart(source){if(!session||mode!=='new-account')throw new Error('Connect your account first.');const payload=source==='device'?(cache?.payload||guest()):factory();checkSize(payload);cache={payload:clone(payload),revision:0,dirty:true,seq:(cache?.seq||0)+1,syncedAt:null};writeCache();apply(payload);ready=true;await sync();}
  async function resolve(choice){if(!problem)throw new Error('There is no copy conflict to resolve.');const remote=problem.remote;
   if(choice==='cloud'){if(remote)adopt(remote);else{problem=null;ready=false;emit('new-account','There is no cloud copy. Choose whether to upload the device copy or start fresh.');}return;}
   if(choice!=='device')throw new Error('Choose a device or cloud copy.');cache={payload:clone(problem.device),revision:remote?.revision||0,dirty:true,seq:(cache?.seq||0)+1,syncedAt:null};problem=null;writeCache();ready=true;apply(cache.payload);await sync();
  }
  async function loadWaiting(){if(!remotePending)return;const generation=epoch;const remote=await readRemote();stale(generation);if(cache?.dirty||!remote){conflict(remote);return;}adopt(remote);}
  async function importProgress(input){
   const payload=parseProgressBackup(input),generation=epoch;
   if(work)await work;stale(generation);
   if((diskSession()?.user.id||null)!==owner)throw new Error('The account changed in another tab. Check Account & sync before importing.');
   const previous=clone(bridge?.getState?.()||localState()),checkpoint={payload:previous,createdAt:new Date(now()).toISOString()},oldCache=cache?clone(cache):null;
   const destination=owner?cacheKey():GUEST_KEY,oldValue=storage.getItem(destination);
   // Keep a recoverable pre-import copy before changing the current workspace.
   put(importBackupKey(),checkpoint);
   try{if(!persistLocal(payload))throw new Error('The account changed. Import was stopped.');}
   catch(error){cache=oldCache;try{if(oldValue===null)storage.removeItem(destination);else storage.setItem(destination,oldValue);}catch{}throw error;}
   beforeImport=checkpoint;apply(payload);
   if(session){
    if(problem)emit('conflict','Progress imported on this device. Choose the imported or cloud copy in Account & sync.');
    else{emit('pending','Progress imported on this device. Checking the cloud copy…');await sync();stale(generation);if(mode==='new-account')await chooseStart('device');}
   }else emit(key?'local':'setup','Progress imported and saved on this device. Sign in to sync it.');
   return snapshot();
  }
  async function signOut(){const previous=session;resetWork();session=null;owner=null;cache=null;storage.removeItem(PREFIX+'session');loadImportBackup();apply(guest());emit(key?'local':'setup','Signed out. Your account’s device copy is kept for the next sign-in.');if(previous){try{await raw('/auth/v1/logout?scope=local',{method:'POST',token:previous.access_token});}catch{}}}
  async function receiveAuthLink(hash){const p=new URLSearchParams(hash.replace(/^#/,''));if(p.get('error_description')){emit('auth-error',p.get('error_description'));return;}if(!p.get('access_token')||!p.get('refresh_token'))return;const generation=epoch,token=p.get('access_token'),user=await raw('/auth/v1/user',{token});stale(generation);const pending=read(PREFIX+'pending-signup');if(!pending||pending.email!==String(user.email||'').toLowerCase()||now()-pending.at>86400000){emit('confirm-email','Email confirmed. Sign in here with your own email and password.');return;}storage.removeItem(PREFIX+'pending-signup');await activate(sessionFrom({access_token:token,refresh_token:p.get('refresh_token'),expires_in:Number(p.get('expires_in'))||3600,user}));}
  async function externalSessionChanged(){const latest=diskSession();if((latest?.user.id||null)===owner){session=latest;return;}resetWork();session=latest;owner=latest?.user.id||null;cache=owner?readCache(owner):null;lastSyncedAt=cache?.syncedAt||null;loadImportBackup();apply(localState());emit(owner?'connecting':'local',owner?'Account changed in another tab. Reconnecting…':'Signed out in another tab.');if(owner)await sync();}
  function configureKey(value){key=publicKey(value);put(PREFIX+'public-key',key);if(problem){emit('conflict','Both copies are kept. Choose which copy to use in Account & sync.');return;}emit(session?'connecting':'local',session?'Project key saved. Retry sync to connect.':'Project key saved. Sign in to sync.');}
  function init(callbacks){bridge=callbacks;if(callbacks.emptyState)factory=callbacks.emptyState;if(session&&key)sync().catch(()=>{});else emit(key?'local':'setup',key?'Saved on this device. Sign in to sync.':'Saved on this device. Add the publishable key to enable syncing.');}
  function subscribe(fn){listeners.add(fn);fn(snapshot());return ()=>listeners.delete(fn);}
  function exportCopy(which='device'){if(which==='cloud')return problem?.remote?.payload||remotePending?.payload||null;if(which==='before-import')return beforeImport?clone(beforeImport.payload):null;if(which==='guest')return guest();return clone(problem?.device||cache?.payload||guest());}
  return {readLocal,persistLocal,init,subscribe,status:snapshot,configureKey,signIn,signUp,signOut,sync,chooseStart,resolve,loadWaiting,importProgress,receiveAuthLink,externalSessionChanged,exportCopy,sessionStorageKey:PREFIX+'session',isSignedIn:()=>Boolean(session)};
 }
 window.CloudSyncCore={PROJECT,URL_ROOT,GUEST_KEY,PREFIX,BACKUP_LIMIT,parseProgressBackup,isStudyState,publicKey,validSession,stable,same,create};
 if(typeof document!=='undefined'){
  let storage;try{storage=window.localStorage;}catch{storage={getItem(){return null;},setItem(){throw new Error('Browser storage is unavailable.');},removeItem(){}};}
  let tabId;try{tabId=sessionStorage.getItem(PREFIX+'tab');if(!tabId){tabId=crypto.randomUUID();sessionStorage.setItem(PREFIX+'tab',tabId);}}catch{tabId=Math.random().toString(36).slice(2);}
  window.EnterpriseCloud=create({storage,tabId,config:window.ENTERPRISE_SUPABASE||{},withAuthLock:fn=>navigator.locks?navigator.locks.request(PREFIX+'auth-refresh',fn):fn()});
 }
})();
