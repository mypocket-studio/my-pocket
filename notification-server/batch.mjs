import {dispatchReminder} from './dispatch.mjs';
import {createStore} from './store.mjs';
// Bounded batch; caller persists cursor and schedules continuation if necessary.
export async function runBatch(db,sender,now,cursor='',limit=20){
 if(!Number.isInteger(limit)||limit<1||limit>50)throw Error('invalid batch size');
 const result=await db.prepare("SELECT id,endpoint,p256dh,auth,day,time,zone,language,enabled,last_sent_date FROM subscriptions WHERE enabled=1 AND id>? ORDER BY id LIMIT ?").bind(cursor,limit).all();
 const rows=result.results||[],counts={sent:0,skipped:0,retry:0,expired:0,uncertain:0,error:0};
 for(const row of rows){
  const record={id:row.id,enabled:row.enabled===1,day:row.day,time:row.time,zone:row.zone,language:row.language,lastSentDate:row.last_sent_date,subscription:{endpoint:row.endpoint,keys:{p256dh:row.p256dh,auth:row.auth}}};
  try{
   const outcome=await dispatchReminder(record,now,createStore(db),sender);
   if(['sent','retry','expired','uncertain'].includes(outcome))counts[outcome]++;
   else counts.skipped++;
  }catch{counts.error++}
 }
 return {counts,nextCursor:rows.length===limit?rows[rows.length-1].id:null};
}
