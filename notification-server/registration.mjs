import {subscriptionRecord} from './subscription.mjs';
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const hash=async token=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)));
export async function register(db,input){
 const r=subscriptionRecord(input),id=crypto.randomUUID(),token=hex(crypto.getRandomValues(new Uint8Array(32)));
 const s=r.subscription;
 // Never overwrite an existing endpoint without its management credential.
 await db.prepare("INSERT INTO subscriptions(id,endpoint,p256dh,auth,token_hash,day,time,zone,language) VALUES(?,?,?,?,?,?,?,?,?)").bind(id,s.endpoint,s.keys.p256dh,s.keys.auth,await hash(token),r.day,r.time,r.zone,r.language).run();
 return {id,token};
}
export async function unregister(db,id,token){
 if(typeof id!=='string'||id.length>64||typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return false;
 const result=await db.prepare("DELETE FROM subscriptions WHERE id=? AND token_hash=?").bind(id,await hash(token)).run();
 return result.meta.changes===1;
}
