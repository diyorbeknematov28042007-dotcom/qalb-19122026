import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {randomUUID} from 'node:crypto';
import {createDb,one} from '../server/db.js';
import {makeHandler} from '../server/app.js';
import {sha,randomToken} from '../server/security.js';
test('Stage 02: private logs, explicit cycle estimates, couple membership and cascades',async()=>{
 const cfg={production:false,secret:'stage2-test-secret-only-123456789',botToken:'fake-token',botUsername:'TestBot'};
 const db=await createDb(cfg,{memory:true}),ids=[randomUUID(),randomUUID(),randomUUID()],tokens=ids.map(()=>randomToken()),cid=randomUUID();
 for(let i=0;i<ids.length;i++){await db.query("INSERT INTO qalb.accounts(id,username,password_hash,telegram_id,name,gender,birth_date,goal,onboarded) VALUES($1,$2,'test',$3,$4,'female','2000-01-01','cycle',true)",[ids[i],'stage2_test_'+i,String(i+200),'Name '+i]);await db.query("INSERT INTO qalb.sessions VALUES($1,$2,now()+interval '1 day')",[sha(tokens[i]),ids[i]]);}
 await db.query('INSERT INTO qalb.couples(id) VALUES($1)',[cid]);await db.query('INSERT INTO qalb.couple_members(user_id,couple_id) VALUES($1,$2),($3,$2)',[ids[0],cid,ids[1]]);
 const server=http.createServer(makeHandler(db,cfg));await new Promise(r=>server.listen(0,'127.0.0.1',r));cfg.appUrl='http://127.0.0.1:'+server.address().port;
 const client=i=>async(path,body={})=>{const r=await fetch(cfg.appUrl+'/api/'+path,{method:'POST',headers:{origin:cfg.appUrl,'content-type':'application/json',cookie:'qalb_session='+tokens[i]},body:JSON.stringify(body)});return {status:r.status,...await r.json()};};
 const a=client(0),b=client(1),c=client(2),day='2026-01-08',month=day.slice(0,7);
 try{
 assert.equal((await a('stage2/health',{month})).cycle,null);
 assert.equal((await a('stage2/cycle',{lastStart:day,cycleLength:28,periodLength:5})).cycle.cycleLength,28);
 assert.equal((await a('stage2/log',{day,mood:'calm',flow:'start',symptoms:['cramps'],sleepHours:7.5,note:'private note'})).status,200);
 const health=await a('stage2/health',{month});assert.equal(health.logs[0].note,'private note');assert.equal(health.logs[0].sleepHours,7.5);assert.deepEqual(health.logs[0].symptoms,['cramps']);
 assert.deepEqual((await b('stage2/health',{month})).logs,[]);assert.deepEqual((await c('stage2/health',{month})).logs,[]);
 assert.equal((await a('stage2/log',{day:'2026-02-31',mood:'calm',symptoms:[]})).status,400);
 assert.equal((await a('stage2/cycle',{lastStart:day,cycleLength:5,periodLength:7})).status,400);
 assert.equal((await a('stage2/message',{body:'hello'})).status,200);assert.equal((await b('stage2/message',{body:'hello back'})).status,200);
 assert.deepEqual((await a('stage2/couple')).messages.map(x=>[x.body,x.mine]),[['hello',true],['hello back',false]]);
 assert.deepEqual((await c('stage2/couple')).messages,[]);assert.equal((await c('stage2/message',{body:'intrusion',coupleId:cid})).status,409);
 assert.equal((await a('stage2/wish',{title:'Go for a walk'})).status,200);
 const wish=(await b('stage2/couple')).wishes[0];assert.equal(wish.title,'Go for a walk');
 assert.equal((await c('stage2/wish/toggle',{id:wish.id,completed:true})).status,409);
 assert.equal((await b('stage2/wish/toggle',{id:wish.id,completed:true})).status,200);assert.equal((await a('stage2/couple')).wishes[0].completed,true);
 assert.equal((await a('stage2/memory',{title:'Our day',body:'Good memory',day})).status,200);
 const mem=(await b('stage2/couple')).memories[0];assert.equal(mem.body,'Good memory');assert.equal((await b('stage2/memory/delete',{id:mem.id})).status,404);
 assert.equal((await a('couple/leave')).status,200);assert.equal((await b('stage2/couple')).partner,null);
 assert.equal((await one(db,'SELECT count(*)::int AS n FROM qalb.couple_messages')).n,0);
 assert.equal((await one(db,'SELECT count(*)::int AS n FROM qalb.couple_wishes')).n,0);
 assert.equal((await one(db,'SELECT count(*)::int AS n FROM qalb.couple_memories')).n,0);
 assert.equal((await a('stage2/health',{month})).logs[0].note,'private note');
 assert.equal((await a('stage2/log/delete',{day})).status,200);
 assert.deepEqual((await a('stage2/health',{month})).logs,[]);
 }finally{await new Promise(r=>server.close(r));await db.close();}
});
