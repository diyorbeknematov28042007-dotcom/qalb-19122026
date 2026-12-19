import {randomUUID} from 'node:crypto';
import {one} from './db.js';
const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
const moods=['calm','energy','happy','low','tired'];
const flows=['none','start','light','medium','heavy','end'];
const symptoms=['cramps','headache','bloating','fatigue','acne','backache','breastTenderness','nausea'];
const text=(value,max,required=false)=>{
 if(value==null||value===''){if(required)fail(400,'Maydonni to‘ldiring.');return '';}
 if(typeof value!=='string')fail(400,'Noto‘g‘ri ma’lumot.');
 const v=value.trim();if(v.length>max||required&&!v)fail(400,'Matn uzunligini tekshiring.');return v;
};
const dateOnly=v=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))fail(400,'Sanani tekshiring.');const d=new Date(v+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==v||d.getUTCFullYear()<1900||d.getUTCFullYear()>2200)fail(400,'Sanani tekshiring.');return v;};
const dayString=v=>v instanceof Date?v.toISOString().slice(0,10):String(v).slice(0,10);
const todayFor=u=>{try{return new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:u.timezone||'Asia/Tashkent'}).format(new Date());}catch{return new Date().toISOString().slice(0,10);}};
const integer=(value,min,max)=>{if(typeof value!=='number'||!Number.isInteger(value)||value<min||value>max)fail(400,'Qiymatni tekshiring.');return value;};
const idValue=v=>{if(typeof v!=='string'||!/^[-0-9a-f]{36}$/i.test(v)||!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v))fail(400,'Noto‘g‘ri identifikator.');return v;};
const shapeCycle=r=>r?{lastStart:dayString(r.last_start),cycleLength:r.cycle_length,periodLength:r.period_length}:null;
const shapeLog=r=>({day:dayString(r.day),mood:r.mood,flow:r.flow,symptoms:r.symptoms,sleepHours:r.sleep_hours===null?null:Number(r.sleep_hours),note:r.note||''});
const member=async(tx,user)=>one(tx,'SELECT couple_id FROM qalb.couple_members WHERE user_id=$1',[user.id]);
const requireMember=async(tx,user)=>{const m=await member(tx,user);if(!m)fail(409,'Avval juftingizni bog‘lang.');return m.couple_id;};
const inContext=(db,u,fn)=>db.transaction(async tx=>{await tx.query("SELECT set_config('qalb.user_id',$1,true)",[u.id]);return fn(tx);});
export async function stage2Dispatch({db,req,path,b,u,rate}){
 if(!u||!u.onboarded)fail(403,'Avval profilingizni to‘ldiring.');
 if(req.method!=='POST')fail(405,'POST talab qilinadi.');
 if(path==='/stage2/health'){
  const month=typeof b.month==='string'?b.month:'';
  if(!/^\d{4}-\d{2}$/.test(month))fail(400,'Oyni tekshiring.');
  const from=dateOnly(month+'-01'),d=new Date(from+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);const until=dayString(d);
  return inContext(db,u,async tx=>({cycle:shapeCycle(await one(tx,'SELECT * FROM qalb.cycle_settings WHERE user_id=$1',[u.id])),logs:(await tx.query('SELECT * FROM qalb.daily_logs WHERE user_id=$1 AND day >= $2 AND day < $3 ORDER BY day',[u.id,from,until])).rows.map(shapeLog)}));
 }
 if(path==='/stage2/cycle'){
  await rate('cycle:'+u.id,30,600);const last=dateOnly(b.lastStart),cycle=integer(b.cycleLength,15,90),period=integer(b.periodLength,1,20);if(period>=cycle||last>todayFor(u))fail(400,'Sikl sanasi va davomiyligini tekshiring.');
  return inContext(db,u,async tx=>({cycle:shapeCycle(await one(tx,'INSERT INTO qalb.cycle_settings(user_id,last_start,cycle_length,period_length) VALUES($1,$2,$3,$4) ON CONFLICT(user_id) DO UPDATE SET last_start=EXCLUDED.last_start,cycle_length=EXCLUDED.cycle_length,period_length=EXCLUDED.period_length,updated_at=now() RETURNING *',[u.id,last,cycle,period]))}));
 }
 if(path==='/stage2/cycle/delete'){return inContext(db,u,async tx=>{await tx.query('DELETE FROM qalb.cycle_settings WHERE user_id=$1',[u.id]);return {ok:true};});}
 if(path==='/stage2/log'){
  await rate('daily-log:'+u.id,60,600);const day=dateOnly(b.day);if(day>todayFor(u))fail(400,'Kelajak kuniga qayd kiritib bo‘lmaydi.');
  const mood=b.mood||null,flow=b.flow||null;
  if(mood&&!moods.includes(mood)||flow&&!flows.includes(flow))fail(400,'Holatni tekshiring.');
  if(!Array.isArray(b.symptoms)||b.symptoms.length>symptoms.length||b.symptoms.some(v=>!symptoms.includes(v)))fail(400,'Alomatlarni tekshiring.');
  const sleep=b.sleepHours===null||b.sleepHours===undefined?null:b.sleepHours;if(sleep!==null&&(typeof sleep!=='number'||!Number.isFinite(sleep)||sleep<0||sleep>24||Math.round(sleep*2)!==sleep*2))fail(400,'Uyqu vaqtini tekshiring.');
  const note=text(b.note,500);
  return inContext(db,u,async tx=>{
   const row=await one(tx,'INSERT INTO qalb.daily_logs(user_id,day,mood,flow,symptoms,sleep_hours,note) VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(user_id,day) DO UPDATE SET mood=EXCLUDED.mood,flow=EXCLUDED.flow,symptoms=EXCLUDED.symptoms,sleep_hours=EXCLUDED.sleep_hours,note=EXCLUDED.note,updated_at=now() RETURNING *',[u.id,day,mood,flow,[...new Set(b.symptoms)],sleep,note]);
   // An explicit new period-start entry advances the anchor only if a setting already exists.
   if(flow==='start')await tx.query('UPDATE qalb.cycle_settings SET last_start=$2,updated_at=now() WHERE user_id=$1 AND last_start<$2',[u.id,day]);
   return {log:shapeLog(row),cycle:shapeCycle(await one(tx,'SELECT * FROM qalb.cycle_settings WHERE user_id=$1',[u.id]))};
  });
 }
 if(path==='/stage2/log/delete'){await rate('daily-log:'+u.id,60,600);const day=dateOnly(b.day);return inContext(db,u,async tx=>{await tx.query('DELETE FROM qalb.daily_logs WHERE user_id=$1 AND day=$2',[u.id,day]);return {ok:true};});}
 if(path==='/stage2/couple'){
  // Couple reads use current membership, never a caller-supplied couple ID.
  return inContext(db,u,async tx=>{
   const m=await member(tx,u);if(!m)return {partner:null,messages:[],wishes:[],memories:[]};
   const cid=m.couple_id,partner=await one(tx,'SELECT a.id,a.name,a.avatar FROM qalb.couple_members m JOIN qalb.accounts a ON a.id=m.user_id WHERE m.couple_id=$1 AND m.user_id<>$2',[cid,u.id]);
   const [messages,wishes,memories]=await Promise.all([
    tx.query('SELECT id,author_id,body,created_at FROM qalb.couple_messages WHERE couple_id=$1 ORDER BY created_at DESC,id DESC LIMIT 100',[cid]),
    tx.query('SELECT id,author_id,title,completed,created_at FROM qalb.couple_wishes WHERE couple_id=$1 ORDER BY completed ASC,created_at DESC LIMIT 100',[cid]),
    tx.query('SELECT id,author_id,title,body,day,created_at FROM qalb.couple_memories WHERE couple_id=$1 ORDER BY day DESC,created_at DESC LIMIT 100',[cid])]);
   return {partner,messages:messages.rows.reverse().map(r=>({id:r.id,mine:r.author_id===u.id,body:r.body,createdAt:r.created_at})),wishes:wishes.rows.map(r=>({id:r.id,title:r.title,completed:r.completed,mine:r.author_id===u.id})),memories:memories.rows.map(r=>({id:r.id,title:r.title,body:r.body,day:dayString(r.day),mine:r.author_id===u.id}))};
  });
 }
 if(path==='/stage2/message'){
  await rate('couple-msg:'+u.id,60,60);const body=text(b.body,1000,true);
  return inContext(db,u,async tx=>{const cid=await requireMember(tx,u);await tx.query('INSERT INTO qalb.couple_messages(id,couple_id,author_id,body) VALUES($1,$2,$3,$4)',[randomUUID(),cid,u.id,body]);return {ok:true};});
 }
 if(path==='/stage2/wish'){
  await rate('couple-wish:'+u.id,45,600);const title=text(b.title,150,true);
  return inContext(db,u,async tx=>{const cid=await requireMember(tx,u);await tx.query('INSERT INTO qalb.couple_wishes(id,couple_id,author_id,title) VALUES($1,$2,$3,$4)',[randomUUID(),cid,u.id,title]);return {ok:true};});
 }
 if(path==='/stage2/wish/toggle'||path==='/stage2/wish/delete'){
  await rate('couple-wish:'+u.id,45,600);const id=idValue(b.id);
  if(path.endsWith('/toggle')&&typeof b.completed!=='boolean')fail(400,'Holat noto‘g‘ri.');
  return inContext(db,u,async tx=>{const cid=await requireMember(tx,u);const changed=path.endsWith('/toggle')?await one(tx,'UPDATE qalb.couple_wishes SET completed=$3 WHERE id=$1 AND couple_id=$2 RETURNING id',[id,cid,b.completed]):await one(tx,'DELETE FROM qalb.couple_wishes WHERE id=$1 AND couple_id=$2 RETURNING id',[id,cid]);if(!changed)fail(404,'Istak topilmadi.');return {ok:true};});
 }
 if(path==='/stage2/memory'){
  await rate('couple-memory:'+u.id,30,600);const title=text(b.title,100,true),body=text(b.body,500),day=dateOnly(b.day);if(day>todayFor(u))fail(400,'Sanani tekshiring.');
  return inContext(db,u,async tx=>{const cid=await requireMember(tx,u);await tx.query('INSERT INTO qalb.couple_memories(id,couple_id,author_id,title,body,day) VALUES($1,$2,$3,$4,$5,$6)',[randomUUID(),cid,u.id,title,body,day]);return {ok:true};});
 }
 if(path==='/stage2/memory/delete'){await rate('couple-memory:'+u.id,30,600);const id=idValue(b.id);return inContext(db,u,async tx=>{const cid=await requireMember(tx,u);if(!await one(tx,'DELETE FROM qalb.couple_memories WHERE id=$1 AND couple_id=$2 AND author_id=$3 RETURNING id',[id,cid,u.id]))fail(404,'Xotira topilmadi.');return {ok:true};});}
 fail(404,'Sahifa topilmadi.');
}
