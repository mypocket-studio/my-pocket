// D1 adapter. Claims are deliberately retained after ambiguous failures
// to avoid duplicate delivery. Operational recovery is a separate concern.
export function createStore(db) {
 return {
 async claim(id,date) {
  const token=crypto.randomUUID();
  const result=await db.prepare("UPDATE subscriptions SET claim_date=?,claim_token=? WHERE id=? AND enabled=1 AND (last_sent_date IS NULL OR last_sent_date<?) AND (claim_date IS NULL OR claim_date<?)").bind(date,token,id,date,date).run();
  return result.meta.changes===1?token:null;
 },
 async markSent(id,token,date) {
  const result=await db.prepare("UPDATE subscriptions SET last_sent_date=?,claim_date=NULL,claim_token=NULL WHERE id=? AND claim_token=? AND claim_date=?").bind(date,id,token,date).run();
  if(result.meta.changes!==1) throw Error('claim lost');
 },
 async release(id,token) {
  await db.prepare("UPDATE subscriptions SET claim_date=NULL,claim_token=NULL WHERE id=? AND claim_token=?").bind(id,token).run();
 },
 async removeExpired(id,token) {
  await db.prepare("DELETE FROM subscriptions WHERE id=? AND claim_token=?").bind(id,token).run();
 }
 };
}
