import {randomUUID} from 'node:crypto';
import {one} from './db.js';
// No private message text, health content or link is sent through Telegram notifications.
export async function queueCouple(tx,user,coupleId,kind){
 const recipient=await one(tx,'SELECT a.id FROM qalb.couple_members m JOIN qalb.accounts a ON a.id=m.user_id WHERE m.couple_id=$1 AND m.user_id<>$2 AND a.couple_notifications AND a.telegram_id IS NOT NULL',[coupleId,user.id]);
 if(!recipient)return null;
 // At most one notification of this type per recipient/couple per minute.
 const key=coupleId+':'+Math.floor(Date.now()/60000);
 return (await one(tx,'INSERT INTO qalb.notification_outbox(id,recipient_id,couple_id,kind,event_key) VALUES($1,$2,$3,$4,$5) ON CONFLICT(recipient_id,kind,event_key) DO NOTHING RETURNING id',[randomUUID(),recipient.id,coupleId,kind,key]))?.id||null;
}
const copy={uz:{message:'💌 Sizda yangi xabar bor.',wishlist:'💝 Juftingiz wishlistni yangiladi.',memory:'🌷 Juftingiz yangi xotira qo‘shdi.',reminder:'🌷 Bugungi holatingizni belgilash vaqti.'},ru:{message:'💌 У вас новое сообщение.',wishlist:'💝 Партнёр обновил список желаний.',memory:'🌷 Партнёр добавил воспоминание.',reminder:'🌷 Время отметить сегодняшнее состояние.'}};
export async function flushNotifications(db,cfg,telegram,{onlyId=null,limit=10}={}){
 if(!cfg.botToken)return {sent:0,claimed:0};
 const rows=await db.transaction(async tx=>(await tx.query(`WITH picked AS (SELECT id FROM qalb.notification_outbox WHERE status IN ('pending','sending') AND next_attempt<=now() AND attempts<3 AND created_at>now()-interval '1 day' AND ($1::uuid IS NULL OR id=$1) ORDER BY next_attempt LIMIT $2 FOR UPDATE SKIP LOCKED) UPDATE qalb.notification_outbox n SET status='sending',attempts=n.attempts+1,next_attempt=now()+interval '2 minutes' FROM picked WHERE n.id=picked.id RETURNING n.*`,[onlyId,limit])).rows);
 let sent=0;
 await Promise.all(rows.map(async r=>{
  let status='skipped';
  const a=await one(db,`SELECT a.telegram_id,a.language FROM qalb.accounts a WHERE a.id=$1 AND a.telegram_id IS NOT NULL AND a.onboarded AND (($2='reminder' AND a.reminders) OR ($2<>'reminder' AND a.couple_notifications AND EXISTS(SELECT 1 FROM qalb.couple_members m WHERE m.user_id=a.id AND m.couple_id=$3)))`,[r.recipient_id,r.kind,r.couple_id]);
  if(a){try{const view=r.kind==='reminder'?'home':r.kind==='message'?'chat':r.kind==='wishlist'?'wishlist':'memories';await telegram('sendMessage',{chat_id:a.telegram_id,text:(copy[a.language]||copy.uz)[r.kind],reply_markup:{inline_keyboard:[[{text:a.language==='ru'?'Открыть Qalb':'Qalb’ni ochish',web_app:{url:cfg.appUrl+'/?view='+view}}]]}});sent++;status='sent';}catch(e){status=r.attempts>=3?'failed':'pending';}}
  await db.query("UPDATE qalb.notification_outbox SET status=$2,next_attempt=now()+interval '2 minutes' WHERE id=$1 AND attempts=$3",[r.id,status,r.attempts]);
  if(r.kind==='reminder')await db.query('UPDATE qalb.reminder_deliveries SET status=$3 WHERE user_id=$1 AND day=$2',[r.recipient_id,r.event_key,status]);
 }));
 return {sent,claimed:rows.length};
}
export async function queueReminders(db){return db.transaction(async tx=>{
 const rows=(await tx.query(`INSERT INTO qalb.reminder_deliveries(user_id,day) SELECT id,(now() AT TIME ZONE timezone)::date FROM qalb.accounts a WHERE reminders AND onboarded AND telegram_id IS NOT NULL AND ((now() AT TIME ZONE timezone)::time - reminder_time)>=interval '0 minutes' AND ((now() AT TIME ZONE timezone)::time - reminder_time)<interval '30 minutes' AND NOT EXISTS(SELECT 1 FROM qalb.reminder_deliveries d WHERE d.user_id=a.id AND d.day=(now() AT TIME ZONE a.timezone)::date) LIMIT 50 ON CONFLICT DO NOTHING RETURNING user_id,day`)).rows;
 for(const r of rows){const day=r.day instanceof Date?r.day.toISOString().slice(0,10):String(r.day).slice(0,10);await tx.query("INSERT INTO qalb.notification_outbox(id,recipient_id,kind,event_key) VALUES($1,$2,'reminder',$3) ON CONFLICT(recipient_id,kind,event_key) DO NOTHING",[randomUUID(),r.user_id,day]);}
 return rows.length;
});}
