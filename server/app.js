import {randomUUID,randomInt} from 'node:crypto';
import {one} from './db.js';
import {stage45Dispatch} from './stage45.js';
import {stage2Dispatch} from './stage2.js';
import {queueReminders,flushNotifications} from './notifications.js';
import {sha,keyed,equal,randomToken,passwordHash,passwordCheck,telegramIdentity,telegramProfile} from './security.js';
import {oidcEnabled,startOidc,readOidcState,exchangeOidc} from './telegram-oidc.js';
const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
const goals=['cycle','planning','pregnancy','relationship','support','wellness','fatherhood'];
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
const cookies=req=>Object.fromEntries((req.headers.cookie||'').split(';').map(v=>v.trim().split('=',2)).filter(v=>v.length===2));
const sessionCookie=(cfg,value,age,name='qalb_session')=>name+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+age+(cfg.appUrl.startsWith('https:')?'; Secure':'');
function parseBirth(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return null;const d=new Date(v+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==v||d>new Date()||d.getUTCFullYear()<1900)return null;return v;}
function credentials(body){const username=clean(body.username,64).toLowerCase();if(!/^[a-z0-9_]{5,32}$/.test(username))fail(400,'Login 5–32 ta lotin harfi, raqam yoki _ dan iborat bo‘lsin.');if(typeof body.password!=='string'||body.password.length<8||body.password.length>128)fail(400,'Parol 8–128 belgidan iborat bo‘lsin.');return username;}
async function readBody(req,limit=16384){if(req.body!==undefined){if(typeof req.body==='object'&&req.body&&!Array.isArray(req.body)){if(Buffer.byteLength(JSON.stringify(req.body))>limit)fail(413,'So‘rov juda katta.');return req.body;}try{if(typeof req.body!=='string'||Buffer.byteLength(req.body)>limit)fail(400,'Noto‘g‘ri so‘rov.');const b=JSON.parse(req.body);if(!b||typeof b!=='object'||Array.isArray(b))fail(400,'Noto‘g‘ri so‘rov.');return b;}catch{fail(400,'Noto‘g‘ri so‘rov.');}}let input='';for await(const chunk of req){input+=chunk;if(Buffer.byteLength(input)>limit)fail(413,'So‘rov juda katta.');}try{const b=JSON.parse(input||'{}');if(!b||typeof b!=='object'||Array.isArray(b))fail(400,'Noto‘g‘ri so‘rov.');return b;}catch{fail(400,'Noto‘g‘ri so‘rov.');}}
export function makeHandler(db,cfg,{fetcher=fetch}={}){
 let botNavigationReady=false;
 const rate=async(key,limit,seconds=600)=>{const row=await one(db,`INSERT INTO qalb.rate_limits(key,count,expires_at) VALUES($1,1,now()+$2*interval '1 second') ON CONFLICT(key) DO UPDATE SET count=CASE WHEN qalb.rate_limits.expires_at<=now() THEN 1 ELSE qalb.rate_limits.count+1 END, expires_at=CASE WHEN qalb.rate_limits.expires_at<=now() THEN EXCLUDED.expires_at ELSE qalb.rate_limits.expires_at END RETURNING count`,[keyed(cfg.secret,key),seconds]);if(row.count>limit)fail(429,'Urinishlar ko‘p. Birozdan keyin qayta urinib ko‘ring.');};
 const userFor=async req=>{const token=cookies(req).qalb_session;if(!token)return null;return one(db,'SELECT a.* FROM qalb.accounts a JOIN qalb.sessions s ON s.user_id=a.id WHERE s.token_hash=$1 AND s.expires_at>now()',[sha(token)]);};
 const newSession=async(res,id,old)=>{const token=randomToken();await db.transaction(async tx=>{if(old)await tx.query('DELETE FROM qalb.sessions WHERE token_hash=$1',[sha(old)]);await tx.query("INSERT INTO qalb.sessions VALUES($1,$2,now()+interval '30 days')",[sha(token),id]);});res.setHeader('Set-Cookie',sessionCookie(cfg,token,2592000));};
 const publicUser=async u=>{if(!u)return null;const partner=await one(db,`SELECT a.id,a.name,a.avatar,m.couple_id FROM qalb.couple_members me JOIN qalb.couple_members m ON m.couple_id=me.couple_id AND m.user_id<>me.user_id JOIN qalb.accounts a ON a.id=m.user_id WHERE me.user_id=$1`,[u.id]);return {id:u.id,username:u.username,name:u.name,avatar:u.avatar||null,gender:u.gender,birthDate:u.birth_date?new Date(u.birth_date).toISOString().slice(0,10):null,goal:u.goal,language:u.language,telegramLinked:!!u.telegram_id,telegramAccount:u.telegram_id?{id:u.telegram_id,...(u.telegram_profile||{})}:null,onboarded:u.onboarded,reminders:u.reminders,coupleNotifications:u.couple_notifications,reminderTime:String(u.reminder_time).slice(0,5),timezone:u.timezone,partner};};
 const requireUser=u=>{if(!u)fail(401,'Avval akkauntingizga kiring.');return u;};
 const ready=u=>{requireUser(u);if(!u.telegram_id||!u.name||!u.birth_date||!u.goal||!u.gender)fail(403,'Avval profilingizni to‘ldiring.');return u;};
 const telegram=async(method,payload)=>{if(!cfg.botToken)fail(503,'Telegram bot sozlanmagan.');const r=await fetcher('https://api.telegram.org/bot'+cfg.botToken+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(10000)});const j=await r.json();if(!r.ok||!j.ok)throw Error('Telegram API request failed');return j.result;};
 const lookupInvite=async(tx,value)=>{let v=clean(value,500);
  try{const link=new URL(v);if(link.protocol==='https:'&&link.hostname==='t.me'&&link.pathname.toLowerCase()==='/'+cfg.botUsername.toLowerCase())v=link.searchParams.get('startapp')||'';else if(link.origin===cfg.appUrl)v=link.searchParams.get('invite')||'';else return null;}catch{}
  v=v.replace(/^invite_/,'');if(/^\d{6}$/.test(v))return one(tx,'SELECT i.*,a.name FROM qalb.invites i JOIN qalb.accounts a ON a.id=i.owner_id WHERE code_hash=$1 AND expires_at>now()',[keyed(cfg.secret,v)]);if(!/^[\w-]{43}$/.test(v))return null;return one(tx,'SELECT i.*,a.name FROM qalb.invites i JOIN qalb.accounts a ON a.id=i.owner_id WHERE token_hash=$1 AND expires_at>now()',[sha(v)]);};
 const applyIdentity=async(req,res,u,identity)=>{
   const existing=await one(db,'SELECT * FROM qalb.accounts WHERE telegram_id=$1',[identity.id]);
   const meta=JSON.stringify(identity.profile||{});
   if(u?.telegram_id===identity.id){const refreshed=await one(db,'UPDATE qalb.accounts SET telegram_profile=$1 WHERE id=$2 RETURNING *',[meta,u.id]);return {user:await publicUser(refreshed)};}
   if(u&&(u.telegram_id||existing))fail(409,'Bu Telegram akkauntini bog‘lab bo‘lmaydi.');
   const proof=randomToken();
   try{await db.transaction(async tx=>{await tx.query("INSERT INTO qalb.telegram_replays VALUES($1,now()+interval '6 minutes')",[identity.fingerprint]);if(u){const linked=await one(tx,'UPDATE qalb.accounts SET telegram_id=$1,telegram_profile=$3 WHERE id=$2 AND telegram_id IS NULL RETURNING id',[identity.id,u.id,meta]);if(!linked)fail(409,'Telegram allaqachon bog‘langan.');}else if(!existing)await tx.query("INSERT INTO qalb.telegram_proofs(token_hash,telegram_id,expires_at,telegram_profile) VALUES($1,$2,now()+interval '15 minutes',$3)",[sha(proof),identity.id,meta]);});}catch(e){if(e.code==='23505')fail(409,'Telegram tasdiqlovi ishlatilgan. Qayta oching.');throw e;}
   if(u)return {user:await publicUser(await one(db,'SELECT * FROM qalb.accounts WHERE id=$1',[u.id]))};
   if(existing){const refreshed=await one(db,'UPDATE qalb.accounts SET telegram_profile=$1 WHERE id=$2 RETURNING *',[meta,existing.id]);await newSession(res,existing.id,cookies(req).qalb_session);return {user:await publicUser(refreshed)};}
   res.setHeader('Set-Cookie',sessionCookie(cfg,proof,900,'qalb_proof'));return {registrationRequired:true,telegramAccount:{id:identity.id,...identity.profile}};
 };
 async function dispatch(req,res,path,b,u){
  const method=req.method, ip=String((process.env.VERCEL&&req.headers['x-vercel-forwarded-for'])||req.socket?.remoteAddress||'unknown').slice(0,100);
  if(path.startsWith('/stage45/'))return stage45Dispatch({db,req,res,path,b,u,rate,cfg,telegram,url:new URL(req.url,cfg.appUrl)});
  if(path.startsWith('/stage2/'))return stage2Dispatch({db,req,res,path,b,u,rate,cfg,telegram,url:new URL(req.url,cfg.appUrl)});
  if(method==='GET'&&path==='/config')return {botUsername:cfg.botUsername,telegramEnabled:!!cfg.botToken,oidcEnabled:oidcEnabled(cfg),appUrl:cfg.appUrl};
  if(method==='GET'&&path==='/me'){
   const proof=cookies(req).qalb_proof;
   const pending=!u&&proof?await one(db,'SELECT telegram_id,telegram_profile FROM qalb.telegram_proofs WHERE token_hash=$1 AND expires_at>now()',[sha(proof)]):null;
   return {user:await publicUser(u),registrationPending:!!pending,registrationAccount:pending?{id:pending.telegram_id,...(pending.telegram_profile||{})}:null};
  }
  if(method==='POST'&&path==='/telegram/oidc/start'){
   if(!oidcEnabled(cfg))fail(503,'Telegram Login hali sozlanmagan.');
   await rate('oidc-start:'+ip,30);
   const flow=startOidc(cfg,cookies(req).qalb_session||'');
   res.setHeader('Set-Cookie',sessionCookie(cfg,flow.cookie,600,'qalb_oidc'));
   return {url:flow.url};
  }
  if(method==='GET'&&path==='/telegram/oidc/callback'){
   // Callback errors return users to Qalb without exposing credentials or Telegram errors.
   let fragment='telegram_error';
   try{
    if(!oidcEnabled(cfg))fail(503,'Telegram Login hali sozlanmagan.');
    await rate('oidc-callback:'+ip,30);
    const params=new URL(req.url,cfg.appUrl).searchParams;
    const flow=readOidcState(cfg,cookies(req).qalb_oidc,params.get('state'),cookies(req).qalb_session||'');
    if(!flow||params.has('error')||params.getAll('state').length!==1||params.getAll('code').length!==1)fail(401,'Telegram tasdiqlovi yaroqsiz.');
    const identity=await exchangeOidc(cfg,params.get('code'),flow.verifier,fetcher);
    const result=await applyIdentity(req,res,u,identity);
    fragment=result.registrationRequired?'telegram_register':'';
   }catch(e){if(!e.status)console.error('Telegram OIDC failed:',e.name);}
   const previous=res.getHeader('Set-Cookie');
   res.setHeader('Set-Cookie',[...(Array.isArray(previous)?previous:previous?[previous]:[]),sessionCookie(cfg,'',0,'qalb_oidc')]);
   res.statusCode=303;res.setHeader('Location',cfg.appUrl+'/'+(fragment?'#'+fragment:''));res.end();return null;
  }
  if(method==='POST'&&path==='/register'){
   if(u)fail(409,'Avval joriy akkauntdan chiqing.');await rate('register:'+ip,12,3600);
   const username=credentials(b);const hash=await passwordHash(b.password);const id=randomUUID(),proof=cookies(req).qalb_proof;
   try{await db.transaction(async tx=>{let tid=null,meta=null;if(proof){const consumed=await one(tx,'DELETE FROM qalb.telegram_proofs WHERE token_hash=$1 AND expires_at>now() RETURNING telegram_id,telegram_profile',[sha(proof)]);tid=consumed?.telegram_id||null;meta=consumed?.telegram_profile?JSON.stringify(consumed.telegram_profile):null;}await tx.query('INSERT INTO qalb.accounts(id,username,password_hash,telegram_id,telegram_profile,language) VALUES($1,$2,$3,$4,$5,$6)',[id,username,hash,tid,meta,b.language==='ru'?'ru':'uz']);});}catch(e){if(e.code==='23505')fail(409,'Login yoki Telegram akkaunti band.');throw e;}
   await newSession(res,id);res.setHeader('Set-Cookie',[res.getHeader('Set-Cookie'),sessionCookie(cfg,'',0,'qalb_proof')]);return {user:await publicUser(await one(db,'SELECT * FROM qalb.accounts WHERE id=$1',[id]))};
  }
  if(method==='POST'&&path==='/login'){
   const username=clean(b.username,64).toLowerCase();await rate('login-ip:'+ip,30);await rate('login-user:'+username,8);const account=await one(db,'SELECT * FROM qalb.accounts WHERE username=$1',[username]);if(!(await passwordCheck(b.password,account?.password_hash)))fail(401,'Login yoki parol noto‘g‘ri.');await newSession(res,account.id,cookies(req).qalb_session);return {user:await publicUser(account)};
  }
  if(method==='POST'&&path==='/telegram'){
   await rate('telegram:'+ip,30);const identity=telegramIdentity(b,cfg.botToken);if(!identity)fail(401,'Telegram tasdiqlovi yaroqsiz. Mini App’ni qayta oching.');
   return applyIdentity(req,res,u,identity);
  }
  if(method==='POST'&&path==='/telegram/profile'){
   requireUser(u);if(!u.telegram_id)fail(409,'Telegram bog‘lanmagan.');
   await rate('telegram-profile:'+u.id,8,600);
   if(b.initData){const identity=telegramIdentity({initData:b.initData},cfg.botToken);if(identity?.id===u.telegram_id){const updated=await one(db,'UPDATE qalb.accounts SET telegram_profile=$1 WHERE id=$2 RETURNING *',[JSON.stringify(identity.profile),u.id]);return {user:await publicUser(updated)};}}
   // The bot obtains metadata for the already-linked private Telegram ID; no client-supplied ID.
   try{const chat=await telegram('getChat',{chat_id:u.telegram_id});if(String(chat?.id)===u.telegram_id&&chat.type==='private'){const updated=await one(db,'UPDATE qalb.accounts SET telegram_profile=$1 WHERE id=$2 RETURNING *',[JSON.stringify(telegramProfile(chat)),u.id]);return {user:await publicUser(updated)};}}catch{}
   return {user:await publicUser(u)};
  }
  if(method==='POST'&&path==='/logout'){const token=cookies(req).qalb_session;if(token)await db.query('DELETE FROM qalb.sessions WHERE token_hash=$1',[sha(token)]);res.setHeader('Set-Cookie',[sessionCookie(cfg,'',0),sessionCookie(cfg,'',0,'qalb_proof')]);return {ok:true};}
  if(method==='POST'&&path==='/profile/avatar'){
   ready(u);await rate('avatar:'+u.id,15,600);const avatar=b.avatar;
   if(avatar!==null){
    if(typeof avatar!=='string'||avatar.length>12000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(avatar))fail(400,'Rasm formati noto‘g‘ri.');
    const code=avatar.slice(23),raw=Buffer.from(code,'base64');
    if(raw.toString('base64')!==code||raw.length<32||raw[0]!==255||raw[1]!==216||raw.at(-2)!==255||raw.at(-1)!==217)fail(400,'Rasm formati noto‘g‘ri.');
    let sizeOK=false;for(let i=2;i+8<raw.length;){if(raw[i]!==255)break;let marker=raw[i+1];if(marker===255){i++;continue;}if(marker===218||marker===217)break;const len=raw.readUInt16BE(i+2);if(len<2||i+2+len>raw.length)break;if([192,193,194].includes(marker)&&len>=8){const height=raw.readUInt16BE(i+5),width=raw.readUInt16BE(i+7);sizeOK=height>0&&height<=160&&width>0&&width<=160;break;}i+=2+len;}
    if(!sizeOK)fail(400,'Rasm o‘lchami noto‘g‘ri.');
   }
   const a=await one(db,'UPDATE qalb.accounts SET avatar=$1 WHERE id=$2 RETURNING *',[avatar,u.id]);return {user:await publicUser(a)};
  }
  if(method==='POST'&&path==='/profile'){
   requireUser(u);const name=b.name===undefined?u.name:clean(b.name,50);if(!name)fail(400,'Ismingizni kiriting.');const gender=b.gender??u.gender,birth=b.birthDate===undefined?(u.birth_date?new Date(u.birth_date).toISOString().slice(0,10):null):parseBirth(b.birthDate),goal=b.goal??u.goal,language=b.language==='ru'?'ru':b.language==='uz'?'uz':u.language;
   if(gender&&!['female','male','other'].includes(gender)||b.birthDate!==undefined&&!birth||goal&&!goals.includes(goal))fail(400,'Profil ma’lumotlarini tekshiring.');
   const updated=await db.transaction(async tx=>{if(gender!=='female')await tx.query('UPDATE qalb.couple_members SET share_cycle=false WHERE user_id=$1',[u.id]);return one(tx,'UPDATE qalb.accounts SET name=$1,gender=$2,birth_date=$3,goal=$4,language=$5 WHERE id=$6 RETURNING *',[name,gender,birth,goal,language,u.id]);});return {user:await publicUser(updated)};
  }
  if(method==='POST'&&path==='/complete'){ready(u);const a=await one(db,'UPDATE qalb.accounts SET onboarded=true WHERE id=$1 RETURNING *',[u.id]);return {user:await publicUser(a)};}
  if(method==='POST'&&path==='/invite/create'){
   ready(u);await rate('invite-create:'+u.id,12,3600);const token=randomToken(),code=String(randomInt(100000,1000000));let invite;
   try{invite=await db.transaction(async tx=>{await tx.query('SELECT id FROM qalb.accounts WHERE id=$1 FOR UPDATE',[u.id]);if(await one(tx,'SELECT * FROM qalb.couple_members WHERE user_id=$1',[u.id]))fail(409,'Siz juftlikka bog‘langansiz.');await tx.query('DELETE FROM qalb.invites WHERE owner_id=$1 OR expires_at<=now()',[u.id]);return one(tx,"INSERT INTO qalb.invites VALUES($1,$2,$3,$4,now()+interval '24 hours') RETURNING expires_at",[randomUUID(),u.id,keyed(cfg.secret,code),sha(token)]);});}catch(e){if(e.code==='23505')fail(409,'Kodni qayta yarating.');throw e;}
   return {code,link:cfg.botUsername?'https://t.me/'+cfg.botUsername+'?startapp=invite_'+token:cfg.appUrl+'/?invite='+token,expiresAt:invite.expires_at};
  }
  if(method==='POST'&&(path==='/invite/preview'||path==='/invite/accept')){
   ready(u);await rate('invite-guess:'+u.id,12,600);
   const invite=await lookupInvite(db,b.value);if(!invite)fail(404,'Taklif topilmadi yoki muddati tugagan.');if(invite.owner_id===u.id)fail(400,'O‘zingizni taklif qila olmaysiz.');
   if(path.endsWith('preview')){if(await one(db,'SELECT user_id FROM qalb.couple_members WHERE user_id IN ($1,$2)',[u.id,invite.owner_id]))fail(409,'Juftlikdan biri allaqachon bog‘langan.');return {name:invite.name};}
   await db.transaction(async tx=>{
    await tx.query('SELECT id FROM qalb.accounts WHERE id IN ($1,$2) ORDER BY id FOR UPDATE',[u.id,invite.owner_id]);
    const current=await lookupInvite(tx,b.value);if(!current||current.id!==invite.id)fail(409,'Taklif endi amal qilmaydi.');
    if(await one(tx,'SELECT user_id FROM qalb.couple_members WHERE user_id IN ($1,$2)',[u.id,invite.owner_id]))fail(409,'Juftlikdan biri allaqachon bog‘langan.');
    const cid=randomUUID();await tx.query('INSERT INTO qalb.couples(id) VALUES($1)',[cid]);await tx.query('INSERT INTO qalb.couple_members(user_id,couple_id) VALUES($1,$3),($2,$3)',[u.id,invite.owner_id,cid]);await tx.query('DELETE FROM qalb.invites WHERE owner_id IN ($1,$2)',[u.id,invite.owner_id]);
   });return {user:await publicUser(u)};
  }
  if(method==='POST'&&path==='/invite/cancel'){requireUser(u);await db.query('DELETE FROM qalb.invites WHERE owner_id=$1',[u.id]);return {ok:true};}
  if(method==='POST'&&path==='/couple/leave'){requireUser(u);await db.transaction(async tx=>{await tx.query('SELECT id FROM qalb.accounts WHERE id=$1 FOR UPDATE',[u.id]);await tx.query('DELETE FROM qalb.couples WHERE id IN (SELECT couple_id FROM qalb.couple_members WHERE user_id=$1)',[u.id]);});return {user:await publicUser(u)};}
  if(method==='POST'&&path==='/notifications'){ready(u);if(typeof b.enabled!=='boolean')fail(400,'Sozlamani tekshiring.');const a=await one(db,'UPDATE qalb.accounts SET couple_notifications=$2 WHERE id=$1 RETURNING *',[u.id,b.enabled]);return {user:await publicUser(a)};}
  if(method==='POST'&&path==='/reminders'){ready(u);if(typeof b.enabled!=='boolean')fail(400,'Sozlamani tanlang.');const time=clean(b.time||u.reminder_time,5);if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))fail(400,'Vaqt noto‘g‘ri.');const tz=clean(b.timezone||u.timezone,64);try{new Intl.DateTimeFormat('en',{timeZone:tz});}catch{fail(400,'Vaqt mintaqasi noto‘g‘ri.');}const a=await one(db,'UPDATE qalb.accounts SET reminders=$1,reminder_time=$2,timezone=$3 WHERE id=$4 RETURNING *',[b.enabled,time,tz,u.id]);return {user:await publicUser(a)};}
  if(method==='POST'&&path==='/password'){requireUser(u);await rate('password:'+u.id,6);if(!await passwordCheck(b.current,u.password_hash))fail(403,'Joriy parol noto‘g‘ri.');credentials({username:u.username,password:b.password});const h=await passwordHash(b.password);await db.transaction(async tx=>{await tx.query('UPDATE qalb.accounts SET password_hash=$1 WHERE id=$2',[h,u.id]);await tx.query('DELETE FROM qalb.sessions WHERE user_id=$1',[u.id]);});await newSession(res,u.id);return {ok:true};}
  if(method==='POST'&&path==='/reset'){await rate('reset:'+ip,10);credentials({username:'reset_user',password:b.password});if(typeof b.token!=='string'||!/^[-\w]{43}$/.test(b.token))fail(400,'Tiklash havolasi yaroqsiz.');const h=await passwordHash(b.password);await db.transaction(async tx=>{const token=await one(tx,'DELETE FROM qalb.resets WHERE token_hash=$1 AND expires_at>now() RETURNING user_id',[sha(b.token)]);if(!token)fail(400,'Tiklash havolasi yaroqsiz.');await tx.query('UPDATE qalb.accounts SET password_hash=$1 WHERE id=$2',[h,token.user_id]);await tx.query('DELETE FROM qalb.sessions WHERE user_id=$1',[token.user_id]);await tx.query('DELETE FROM qalb.resets WHERE user_id=$1',[token.user_id]);});res.setHeader('Set-Cookie',sessionCookie(cfg,'',0));return {ok:true};}
  if(method==='POST'&&path==='/account/delete'){requireUser(u);await rate('delete:'+u.id,5);if(!await passwordCheck(b.password,u.password_hash))fail(403,'Parol noto‘g‘ri.');await db.transaction(async tx=>{await tx.query('SELECT id FROM qalb.accounts WHERE id=$1 FOR UPDATE',[u.id]);await tx.query('DELETE FROM qalb.couples WHERE id IN (SELECT couple_id FROM qalb.couple_members WHERE user_id=$1)',[u.id]);await tx.query('DELETE FROM qalb.accounts WHERE id=$1',[u.id]);});res.setHeader('Set-Cookie',sessionCookie(cfg,'',0));return {ok:true};}
  if(method==='POST'&&path==='/telegram/webhook'){
   if(!cfg.webhookSecret||!equal(req.headers['x-telegram-bot-api-secret-token'],cfg.webhookSecret))fail(403,'Forbidden');
   const m=b.message;if(!m||m.chat?.type!=='private'||String(m.from?.id)!==String(m.chat?.id))return {ok:true};
   const id=String(m.from.id),raw=String(m.text||'').trim(),command=raw.split(/\s+/)[0].split('@')[0];
   if(!botNavigationReady){try{await telegram('deleteMyCommands',{});botNavigationReady=true;}catch{}}
   const labels={open:'🌷 Ilovani ochish',pair:'🤍 Juftlik',reminders:'🔔 Eslatmalar',reset:'🔑 Parolni tiklash',help:'❔ Yordam',stop:'🔕 Eslatmalarni o‘chirish'};
   const keyboard={keyboard:[[labels.open],[labels.pair,labels.reminders],[labels.reset,labels.help]],resize_keyboard:true,is_persistent:true,input_field_placeholder:'Menyudan tanlang'};
   const launch=(view='',text='Ilovani ochish')=>({inline_keyboard:[[{text,web_app:{url:cfg.appUrl+'/'+(view?'?view='+view:'')}}]]});
   const send=(text,reply_markup=keyboard,extra={})=>telegram('sendMessage',{chat_id:id,text,reply_markup,...extra});
   const reset=command==='/reset'||raw===labels.reset||(command==='/start'&&raw.split(/\s+/)[1]==='reset');
   if(command==='/stop'||raw===labels.stop){await db.query('UPDATE qalb.accounts SET reminders=false,couple_notifications=false WHERE telegram_id=$1',[id]);await send('Eslatmalar o‘chirildi.');}
   else if(reset){await rate('bot-reset:'+id,5,3600);const a=await one(db,'SELECT id FROM qalb.accounts WHERE telegram_id=$1',[id]);if(a){const token=randomToken();await db.transaction(async tx=>{await tx.query('DELETE FROM qalb.resets WHERE user_id=$1',[a.id]);await tx.query("INSERT INTO qalb.resets VALUES($1,$2,now()+interval '10 minutes')",[sha(token),a.id]);});await send('Parolni tiklash uchun tugmani bosing. Havola 10 daqiqa amal qiladi.',{inline_keyboard:[[{text:'Parolni tiklash',url:cfg.appUrl+'/#reset='+token}]]},{link_preview_options:{is_disabled:true}});}else await send('Avval Yangi Qalb akkauntingizni bog‘lang.',launch());}
   else if(raw===labels.open)await send('Yangi Qalb',launch());
   else if(raw===labels.pair)await send('Juftingizni taklif qilish yoki taklifni qabul qilish.',launch('pair','Juftlikni ochish'));
   else if(raw===labels.reminders||command==='/settings')await send('Eslatmalar va vaqt sozlamalari.',launch('reminders','Eslatmalarni ochish'));
   else if(raw===labels.help||command==='/help')await send('Ilovani ochish, juftingizni qo‘shish, eslatmalarni sozlash va parolni tiklash uchun menyudagi tugmalardan foydalaning.');
   else{await send('Yangi Qalb’ga xush kelibsiz 🌷\nQuyidagi tugmalardan foydalaning.');}
   return {ok:true};
  }
  if((method==='GET'||method==='POST')&&path==='/cron/reminders'){
   if(![cfg.cronSecret,cfg.schedulerSecret].filter(Boolean).some(secret=>equal(req.headers.authorization,'Bearer '+secret)))fail(403,'Forbidden');
   const queued=await queueReminders(db),delivered=await flushNotifications(db,cfg,telegram,{limit:40});
   for(const table of ['sessions','telegram_proofs','telegram_replays','resets','rate_limits','invites'])await db.query('DELETE FROM qalb.'+table+' WHERE expires_at<=now()');
   await db.query("DELETE FROM qalb.notification_outbox WHERE created_at<now()-interval '2 days'");
   return {sent:delivered.sent,claimed:delivered.claimed,queued};
  }
  fail(404,'Sahifa topilmadi.');
 }
 return async(req,res)=>{
  res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
  try{const url=new URL(req.url,cfg.appUrl),path=(url.pathname==='/api/index'&&url.searchParams.get('route'))?'/'+url.searchParams.get('route'):url.pathname.replace(/^\/api(?=\/|$)/,'');const external=path==='/telegram/webhook'||path==='/cron/reminders';
   if(req.method==='POST'&&!external&&req.headers.origin!==cfg.appUrl)fail(403,'So‘rov manbasi ruxsat etilmagan.');
   if(req.method==='POST'&&String(req.headers['content-type']||'').split(';')[0]!=='application/json')fail(415,'JSON talab qilinadi.');
   const b=req.method==='POST'?await readBody(req,['/stage2/wish','/stage2/wish/update','/stage45/photo'].includes(path)?210000:16384):{};const u=external?null:await userFor(req);const result=await dispatch(req,res,path,b,u);if(res.writableEnded)return;res.statusCode=200;res.end(JSON.stringify(result));
  }catch(e){res.statusCode=e.status||500;if(!e.status)console.error('Qalb API error:',e.code||e.name);res.end(JSON.stringify({error:e.status?e.message:'Xatolik yuz berdi. Qayta urinib ko‘ring.'}));}
 };
}
