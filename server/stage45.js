import {randomUUID} from 'node:crypto';
import {one} from './db.js';
import {text,dateOnly,dayString,todayFor,idValue,imageValue,integer,dayDifference} from './stage2.js';
import {queueCouple,flushNotifications} from './notifications.js';
const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
const check=(value,values)=>{if(!values.includes(value))fail(400,'Qiymatni tekshiring.');return value;};
const bool=value=>{if(typeof value!=='boolean')fail(400,'Qiymatni tekshiring.');return value;};
export async function stage45Dispatch({db,req,res,path,b,u,rate,cfg,telegram,url}){
 if(!u?.onboarded)fail(403,'Avval profilingizni to‘ldiring.');
 const today=todayFor(u);
 const context=fn=>db.transaction(async tx=>{
  await tx.query("SELECT set_config('qalb.user_id',$1,true)",[u.id]);
  const pair=await one(tx,'SELECT m.couple_id,a.id,a.name FROM qalb.couple_members me JOIN qalb.couple_members m ON m.couple_id=me.couple_id AND m.user_id<>me.user_id JOIN qalb.accounts a ON a.id=m.user_id WHERE me.user_id=$1',[u.id]);
  return fn(tx,pair);
 });
 const requirePair=p=>{if(!p)fail(409,'Avval juftingizni bog‘lang.');return p.couple_id;};
 if(path==='/stage45/photo/image'&&req.method==='GET'){
  const id=idValue(url.searchParams.get('id')),r=await context(async(tx,p)=>one(tx,'SELECT image_data FROM qalb.couple_photos WHERE id=$1 AND couple_id=$2',[id,requirePair(p)]));
  if(!r)fail(404,'Rasm topilmadi.');res.setHeader('Content-Type','image/jpeg');res.setHeader('Cache-Control','private, no-store');res.statusCode=200;res.end(Buffer.from(r.image_data.slice(23),'base64'));return null;
 }
 if(req.method!=='POST')fail(405,'POST talab qilinadi.');
 if(path==='/stage45/state')return context(async(tx,p)=>{
  const result={today,partner:p?{id:p.id,name:p.name}:null,checkin:null,partnerCheckin:null,events:[],photos:[],challenge:null,games:{}};
  if(!p)return result;
  const cid=p.couple_id;
  const rows=(await tx.query('SELECT user_id,mood,need,shared FROM qalb.couple_checkins WHERE couple_id=$1 AND day=$2 AND (user_id=$3 OR shared)',[cid,today,u.id])).rows;
  for(const row of rows){const {user_id,...v}=row;result[user_id===u.id?'checkin':'partnerCheckin']=v;}
  result.events=(await tx.query('SELECT id,title,day,kind,yearly,completed FROM qalb.couple_events WHERE couple_id=$1 ORDER BY day LIMIT 200',[cid])).rows.map(r=>({...r,day:dayString(r.day)}));
  result.photos=(await tx.query('SELECT id,title,day,author_id FROM qalb.couple_photos WHERE couple_id=$1 ORDER BY day DESC,created_at DESC LIMIT 100',[cid])).rows.map(({author_id,...r})=>({...r,day:dayString(r.day),mine:author_id===u.id}));
  const challenge=await one(tx,'SELECT start_day FROM qalb.couple_challenges WHERE couple_id=$1',[cid]);
  if(challenge){const marks=(await tx.query('SELECT user_id,day_index FROM qalb.couple_challenge_marks WHERE couple_id=$1 ORDER BY day_index',[cid])).rows;result.challenge={start:dayString(challenge.start_day),mine:marks.filter(r=>r.user_id===u.id).map(r=>r.day_index),partner:marks.filter(r=>r.user_id===p.id).map(r=>r.day_index)};}
  const answers=(await tx.query('SELECT game,question,user_id,answer,guess FROM qalb.couple_game_answers WHERE couple_id=$1',[cid])).rows;
  for(const game of ['know','match'])result.games[game]=Array.from({length:8},(_,i)=>{
   const mine=answers.find(r=>r.game===game&&r.question===i&&r.user_id===u.id),peer=answers.find(r=>r.game===game&&r.question===i&&r.user_id===p.id);
   return {mine:mine?{answer:mine.answer,guess:mine.guess}:null,partner:mine&&peer?{answer:peer.answer,guess:peer.guess}:null,waiting:!!mine&&!peer};
  });
  return result;
 });
 await rate('stage45:'+u.id,70,600);
 const result=await context(async(tx,p)=>{
  const cid=requirePair(p);
  if(path==='/stage45/checkin'){
   const mood=check(b.mood,['calm','happy','tired','low','stressed']),need=check(b.need,['listen','space','hug','talk','help','none']),shared=bool(b.shared);
   await tx.query('INSERT INTO qalb.couple_checkins VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(couple_id,user_id,day) DO UPDATE SET mood=EXCLUDED.mood,need=EXCLUDED.need,shared=EXCLUDED.shared',[cid,u.id,today,mood,need,shared]);return {ok:true};
  }
  if(path==='/stage45/event'){
   const title=text(b.title,100,true),day=dateOnly(b.day),kind=check(b.kind,['start','milestone','plan']),yearly=kind==='start'||(kind==='milestone'&&bool(b.yearly??false));
   if(kind==='start'&&day>today)fail(400,'Boshlanish sanasi kelajakda bo‘lmasin.');
   if(kind==='start'){await tx.query("INSERT INTO qalb.couple_events(id,couple_id,author_id,day,title,kind,yearly) VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(couple_id) WHERE kind='start' DO UPDATE SET day=EXCLUDED.day,title=EXCLUDED.title",[randomUUID(),cid,u.id,day,title,kind,yearly]);}
   else {if((await one(tx,'SELECT count(*)::int n FROM qalb.couple_events WHERE couple_id=$1',[cid])).n>=200)fail(409,'200 ta sana chegarasiga yetdingiz.');await tx.query('INSERT INTO qalb.couple_events(id,couple_id,author_id,day,title,kind,yearly) VALUES($1,$2,$3,$4,$5,$6,$7)',[randomUUID(),cid,u.id,day,title,kind,yearly]);}
   return {ok:true};
  }
  if(path==='/stage45/event/toggle'||path==='/stage45/event/delete'){
   const id=idValue(b.id),r=path.endsWith('toggle')?await one(tx,"UPDATE qalb.couple_events SET completed=$3 WHERE id=$1 AND couple_id=$2 AND kind='plan' RETURNING id",[id,cid,bool(b.completed)]):await one(tx,'DELETE FROM qalb.couple_events WHERE id=$1 AND couple_id=$2 RETURNING id',[id,cid]);if(!r)fail(404,'Sana topilmadi.');return {ok:true};
  }
  if(path==='/stage45/photo'){
   const title=text(b.title,100,true),day=dateOnly(b.day),image=imageValue(b.image);if(!image||day>today)fail(400,'Rasm va sanani tekshiring.');
   if((await one(tx,'SELECT count(*)::int n FROM qalb.couple_photos WHERE couple_id=$1',[cid])).n>=100)fail(409,'Fotoalbomda 100 ta rasm chegarasi.');
   await tx.query('INSERT INTO qalb.couple_photos(id,couple_id,author_id,day,title,image_data) VALUES($1,$2,$3,$4,$5,$6)',[randomUUID(),cid,u.id,day,title,image]);return {ok:true,notification:await queueCouple(tx,u,cid,'memory')};
  }
  if(path==='/stage45/photo/delete'){if(!await one(tx,'DELETE FROM qalb.couple_photos WHERE id=$1 AND couple_id=$2 AND author_id=$3 RETURNING id',[idValue(b.id),cid,u.id]))fail(404,'Rasm topilmadi.');return {ok:true};}
  if(path==='/stage45/challenge/start'){await tx.query('INSERT INTO qalb.couple_challenges VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[cid,today,u.id]);return {ok:true};}
  if(path==='/stage45/challenge/mark'){
   const day=integer(b.day,1,30),done=bool(b.done),challenge=await one(tx,'SELECT start_day FROM qalb.couple_challenges WHERE couple_id=$1',[cid]);if(!challenge||day>dayDifference(dayString(challenge.start_day),today)+1)fail(400,'Bu kun hali boshlanmagan.');
   if(done)await tx.query('INSERT INTO qalb.couple_challenge_marks VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[cid,u.id,day]);else await tx.query('DELETE FROM qalb.couple_challenge_marks WHERE couple_id=$1 AND user_id=$2 AND day_index=$3',[cid,u.id,day]);return {ok:true};
  }
  if(path==='/stage45/game/answer'){
   const game=check(b.game,['know','match']),question=integer(b.question,0,7),answer=integer(b.answer,0,3),guess=game==='know'?integer(b.guess,0,3):null;
   if(!await one(tx,'INSERT INTO qalb.couple_game_answers VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING RETURNING question',[cid,u.id,game,question,answer,guess]))fail(409,'Bu savolga javob bergansiz.');return {ok:true};
  }
  fail(404,'Sahifa topilmadi.');
 });
 if(result.notification)try{await flushNotifications(db,cfg,telegram,{onlyId:result.notification,limit:1});}catch{}
 return {ok:true};
}
