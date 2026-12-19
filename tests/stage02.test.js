import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {randomUUID} from 'node:crypto';
import {createDb,one} from '../server/db.js';
import {makeHandler} from '../server/app.js';
import {cycleEstimate} from '../server/stage2.js';
import {sha,randomToken} from '../server/security.js';
test('Stage 02: private logs, explicit cycle estimates, couple membership and cascades',async()=>{
 const cfg={production:false,secret:'stage2-test-secret-only-123456789',botToken:'fake-token',botUsername:'TestBot'};
 const db=await createDb(cfg,{memory:true}),ids=[randomUUID(),randomUUID(),randomUUID()],tokens=ids.map(()=>randomToken()),cid=randomUUID();
 for(let i=0;i<ids.length;i++){await db.query("INSERT INTO qalb.accounts(id,username,password_hash,telegram_id,name,gender,birth_date,goal,onboarded) VALUES($1,$2,'test',$3,$4,$5,'2000-01-01','cycle',true)",[ids[i],'stage2_test_'+i,String(i+200),'Name '+i,i===1?'male':'female']);await db.query("INSERT INTO qalb.sessions VALUES($1,$2,now()+interval '1 day')",[sha(tokens[i]),ids[i]]);}
 await db.query('INSERT INTO qalb.couples(id) VALUES($1)',[cid]);await db.query('INSERT INTO qalb.couple_members(user_id,couple_id) VALUES($1,$2),($3,$2)',[ids[0],cid,ids[1]]);
 const sent=[];const server=http.createServer(makeHandler(db,cfg,{fetcher:async(url,opts)=>{sent.push(JSON.parse(opts.body));return new Response(JSON.stringify({ok:true,result:{}}));}}));await new Promise(r=>server.listen(0,'127.0.0.1',r));cfg.appUrl='http://127.0.0.1:'+server.address().port;
 const client=i=>async(path,body={})=>{const r=await fetch(cfg.appUrl+'/api/'+path,{method:'POST',headers:{origin:cfg.appUrl,'content-type':'application/json',cookie:'qalb_session='+tokens[i]},body:JSON.stringify(body)});return {status:r.status,...await r.json()};};
 const a=client(0),b=client(1),c=client(2),day='2026-01-08',month=day.slice(0,7);
 try{
 assert.equal((await a('stage2/health',{month})).cycle,null);
 assert.equal((await a('stage2/cycle',{lastStart:day,cycleLength:28,periodLength:5})).cycle.cycleLength,28);
 assert.equal((await a('stage2/log',{day,mood:'calm',flow:'start',symptoms:['cramps'],sleepHours:7.5,note:'private note'})).status,200);
 const health=await a('stage2/health',{month});assert.equal(health.logs[0].note,'private note');assert.equal(health.logs[0].sleepHours,7.5);assert.deepEqual(health.logs[0].symptoms,['cramps']);
 assert.deepEqual((await b('stage2/health',{month})).logs,[]);
 assert.equal((await b('stage2/health',{month})).partner.cycle,null);
 assert.equal((await b('stage2/cycle',{lastStart:day,cycleLength:28,periodLength:5})).status,403);
 assert.equal((await b('stage2/cycle/mark',{day,flow:'start'})).status,403);
 assert.equal((await b('stage2/log',{day,flow:'start',symptoms:[]})).status,403);
 assert.equal((await a('stage2/sharing',{logs:false,cycle:true})).status,200);
 const onlyCycle=(await b('stage2/health',{month})).partner;assert.equal(onlyCycle.cycle.cycleLength,28);assert.equal(onlyCycle.logs[0].note,'');assert.equal(onlyCycle.logs[0].flow,'start');
 assert.equal((await a('stage2/sharing',{logs:true,cycle:false})).status,200);
 const onlyLogs=(await b('stage2/health',{month})).partner;assert.equal(onlyLogs.logs[0].note,'private note');assert.equal(onlyLogs.logs[0].flow,null);assert.equal(onlyLogs.cycle,null);
 assert.equal((await a('stage2/sharing',{logs:false,cycle:false})).status,200);
 assert.equal((await b('stage2/health',{month})).partner.logs.length,0);assert.deepEqual((await c('stage2/health',{month})).logs,[]);
 assert.equal((await a('stage2/log',{day:'2026-02-31',mood:'calm',symptoms:[]})).status,400);
 assert.equal((await a('stage2/cycle',{lastStart:day,cycleLength:5,periodLength:7})).status,400);
 assert.equal((await a('stage2/message',{body:'hello'})).status,200);assert.equal((await b('stage2/message',{body:'hello back'})).status,200);
 assert.deepEqual((await a('stage2/couple')).messages.map(x=>[x.body,x.mine]),[['hello',true],['hello back',false]]);
 assert.deepEqual((await c('stage2/couple')).messages,[]);assert.equal((await c('stage2/message',{body:'intrusion',coupleId:cid})).status,409);
 assert.equal((await a('stage2/wish',{title:'Bad',link:'javascript:alert(1)'})).status,400);assert.equal((await a('stage2/wish',{title:'Go for a walk',link:'https://example.com/wish',image:'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAGAAYDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDDooorM/TD/9k='})).status,200);
 const wish=(await b('stage2/couple')).wishes[0];assert.equal(wish.title,'Go for a walk');assert.equal(wish.link,'https://example.com/wish');assert.equal(wish.hasImage,true);
 const getImage=i=>fetch(cfg.appUrl+'/api/stage2/wish/image?id='+wish.id,{headers:{cookie:'qalb_session='+tokens[i]}});
 const photo=await getImage(1);assert.equal(photo.status,200);assert.equal(photo.headers.get('content-type'),'image/jpeg');assert.ok((await photo.arrayBuffer()).byteLength>100);assert.equal((await getImage(2)).status,409);assert.equal((await b('stage2/wish/update',{id:wish.id,title:'Go for a walk',link:'https://example.com/new'})).status,200);
 assert.equal((await c('stage2/wish/toggle',{id:wish.id,completed:true})).status,409);
 assert.equal((await b('stage2/wish/toggle',{id:wish.id,completed:true})).status,200);assert.equal((await a('stage2/couple')).wishes[0].completed,true);
 assert.equal((await a('stage2/memory',{title:'Our day',body:'Good memory',day,link:'https://example.com/memory'})).status,200);
 const mem=(await b('stage2/couple')).memories[0];assert.equal(mem.body,'Good memory');assert.equal(mem.link,'https://example.com/memory');assert.ok(sent.some(x=>x.chat_id==='201'&&x.text.includes('yangi xabar')));assert.ok(sent.some(x=>x.text.includes('wishlist')));assert.equal((await b('stage2/memory/delete',{id:mem.id})).status,404);
 assert.equal((await a('couple/leave')).status,200);assert.equal((await b('stage2/couple')).partner,null);
 assert.equal((await one(db,'SELECT count(*)::int AS n FROM qalb.couple_messages')).n,0);
 assert.equal((await one(db,'SELECT count(*)::int AS n FROM qalb.couple_wishes')).n,0);
 assert.equal((await one(db,'SELECT count(*)::int AS n FROM qalb.couple_memories')).n,0);
 assert.equal((await a('stage2/health',{month})).logs[0].note,'private note');
 assert.equal((await a('stage2/log/delete',{day})).status,200);
 assert.deepEqual((await a('stage2/health',{month})).logs,[]);
 }finally{await new Promise(r=>server.close(r));await db.close();}
});

test('cycle median learns only from recorded intervals',()=>{const cfg={last_start:'2026-01-01',cycle_length:28,period_length:5,auto_length:true};assert.equal(cycleEstimate(cfg,['2026-01-31','2026-03-02'],'2026-03-10').cycleLength,30);assert.equal(cycleEstimate(cfg,['2026-01-31'],'2026-02-02').learned,false);assert.equal(cycleEstimate({...cfg,auto_length:false},['2026-01-31','2026-03-02'],'2026-03-10').cycleLength,28);});
