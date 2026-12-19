import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createHmac,createHash} from 'node:crypto';
import {createDb,one} from '../server/db.js';
import {makeHandler} from '../server/app.js';
import {telegramIdentity,passwordHash,passwordCheck} from '../server/security.js';
const secret='test-bot-token';
function signed(id,offset=0){const data={auth_date:String(Math.floor(Date.now()/1000)+offset),query_id:'query-'+id,user:JSON.stringify({id,first_name:'Test'})};const normalized=Object.entries(data).sort().map(([k,v])=>k+'='+v).join('\n');const key=createHmac('sha256','WebAppData').update(secret).digest();return new URLSearchParams({...data,hash:createHmac('sha256',key).update(normalized).digest('hex')}).toString();}
test('Telegram and password signatures reject tampering, stale input and incorrect passwords',async()=>{assert.equal(telegramIdentity({initData:signed(1)},secret).id,'1');assert.equal(telegramIdentity({initData:signed(2,-1000)},secret),null);assert.equal(telegramIdentity({initData:signed(1).replace('Test','Fake')},secret),null);const fields={id:'123',first_name:'Test',auth_date:String(Math.floor(Date.now()/1000))};const payload=Object.entries(fields).sort().map(([k,v])=>k+'='+v).join('\n');fields.hash=createHmac('sha256',createHash('sha256').update(secret).digest()).update(payload).digest('hex');assert.equal(telegramIdentity({widget:fields},secret).id,'123');const pw=await passwordHash('test-password-123');assert.equal(await passwordCheck('test-password-123',pw),true);assert.equal(await passwordCheck('fake-password',pw),false);});
test('Stage 01 integration: accounts, onboarding, couple flow, reminders, reset, deletion',async()=>{
 const cfg={production:false,secret:'secret-used-only-in-tests-123456789',botToken:secret,botUsername:'TestBot',webhookSecret:'webhook_secret',cronSecret:'cron_secret'};
 const db=await createDb(cfg,{memory:true}),messages=[];const server=http.createServer(makeHandler(db,cfg,{fetcher:async(url,options)=>{messages.push(JSON.parse(options.body));return {ok:true,json:async()=>({ok:true,result:{}})};}}));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));cfg.appUrl='http://127.0.0.1:'+server.address().port;
 const client=()=>{let cookie='';return async(path,data,override={})=>{const r=await fetch(cfg.appUrl+'/api/'+path,{method:data===undefined?'GET':'POST',headers:{origin:cfg.appUrl,cookie,'content-type':'application/json',...override},...(data===undefined?{}:{body:JSON.stringify(data)})});for(const s of r.headers.getSetCookie()){const [part]=s.split(';');const [key,value]=part.split('=');const jar=Object.fromEntries(cookie.split('; ').filter(Boolean).map(x=>x.split('=')));if(value)jar[key]=value;else delete jar[key];cookie=Object.entries(jar).map(([k,v])=>k+'='+v).join('; ');}return {status:r.status,...await r.json()};};};
 const a=client(),b=client(),c=client();
 try{
 assert.equal((await a('register',{username:'alpha1',password:'strong-password'})).status,200);
 assert.equal((await c('register',{username:'alpha1',password:'strong-password'})).status,409);
 assert.equal((await a('complete',{})).status,403);
 const linked=(await a('telegram',{initData:signed(111)})).user;assert.equal(linked.telegramLinked,true);assert.equal(linked.telegramAccount.name,'Test');assert.equal(linked.telegramAccount.id,'111');
 assert.equal((await c('telegram',{initData:signed(111)})).status,409);
 assert.equal((await b('telegram',{initData:signed(222)})).registrationRequired,true);
 assert.equal((await b('register',{username:'beta22',password:'strong-password'})).user.telegramLinked,true);
 for(const [x,name] of [[a,'Aziza'],[b,'Aziz']]){assert.equal((await x('profile',{name,gender:name==='Aziza'?'female':'male',birthDate:'2000-01-01',goal:'relationship',language:'uz'})).status,200);}
 const inv=await a('invite/create',{});assert.equal(inv.status,200);assert.match(inv.code,/^\d{6}$/);
 assert.equal((await a('invite/accept',{value:inv.code})).status,400);
 assert.equal((await b('invite/preview',{value:inv.link})).name,'Aziza');
 assert.equal((await b('invite/accept',{value:inv.code})).user.partner.name,'Aziza');
 assert.equal((await a('me')).user.partner.name,'Aziz');
 assert.equal((await b('invite/accept',{value:inv.code})).status,404);
 assert.equal((await a('complete',{})).user.onboarded,true);
 assert.equal((await b('complete',{})).user.onboarded,true);
 assert.equal((await a('couple/leave',{})).user.partner,null);
 assert.equal((await b('me')).user.partner,null);
 const inv2=await b('invite/create',{});assert.equal((await b('invite/cancel',{})).status,200);assert.equal((await a('invite/preview',{value:inv2.code})).status,404);
 const utcTime=new Date().toISOString().slice(11,16);
 assert.equal((await a('reminders',{enabled:true,time:utcTime,timezone:'UTC'})).user.reminders,true);
 assert.equal((await c('cron/reminders',undefined,{authorization:'Bearer wrong'})).status,403);
 assert.equal((await c('cron/reminders',undefined,{authorization:'Bearer '+cfg.cronSecret})).sent,1);
 assert.equal((await c('cron/reminders',undefined,{authorization:'Bearer '+cfg.cronSecret})).sent,0);
 const expired=await b('invite/create',{});await db.query("UPDATE qalb.invites SET expires_at=now()-interval '1 minute'");assert.equal((await a('invite/preview',{value:expired.code})).status,404);
 assert.equal((await a('profile',{name:'invalid'},{origin:'https://evil.invalid'})).status,403);
 assert.equal((await c('telegram/webhook',{message:{chat:{type:'private',id:111},from:{id:111},text:'/reset'}},{'x-telegram-bot-api-secret-token':'wrong'})).status,403);
 const bot=async text=>c('telegram/webhook',{message:{chat:{type:'private',id:111},from:{id:111},text}},{'x-telegram-bot-api-secret-token':cfg.webhookSecret});
 assert.equal((await bot('/start')).status,200);assert.equal(messages.at(-1).reply_markup.is_persistent,true);assert.equal(messages.at(-1).reply_markup.keyboard[1][0],'🤍 Juftlik');
 assert.equal((await bot('🤍 Juftlik')).status,200);assert.ok(messages.at(-1).reply_markup.inline_keyboard[0][0].web_app.url.endsWith('?view=pair'));
 assert.equal((await bot('🔔 Eslatmalar')).status,200);assert.ok(messages.at(-1).reply_markup.inline_keyboard[0][0].web_app.url.endsWith('?view=reminders'));
 assert.equal((await bot('🔑 Parolni tiklash')).status,200);
 const token=messages.at(-1).reply_markup.inline_keyboard[0][0].url.match(/#reset=([\w-]+)/)[1];assert.equal((await c('reset',{token,password:'new-password-123'})).status,200);
 assert.equal((await a('me')).user,null);assert.equal((await c('reset',{token,password:'new-password-123'})).status,400);
 assert.equal((await a('login',{username:'alpha1',password:'new-password-123'})).status,200);
 assert.equal((await a('account/delete',{password:'new-password-123'})).status,200);assert.equal((await a('me')).user,null);
 assert.equal(await one(db,'SELECT id FROM qalb.accounts WHERE username=$1',['alpha1']),null);
 }finally{await new Promise(r=>server.close(r));await db.close();}
});
