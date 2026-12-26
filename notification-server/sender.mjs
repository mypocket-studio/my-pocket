// Web Push adapter. The library is injected so runtime compatibility can be tested.
export function createSender(webpush,env){
 const subject=env.VAPID_SUBJECT,publicKey=env.VAPID_PUBLIC_KEY,privateKey=env.VAPID_PRIVATE_KEY;
 if(typeof subject!=='string'||! /^(mailto:|https:\/\/)/.test(subject)||! /^[A-Za-z0-9_-]{87}$/.test(publicKey||'')||! /^[A-Za-z0-9_-]{43}$/.test(privateKey||''))throw Error('missing or invalid VAPID configuration');
 return async(subscription,payload)=>{
  // Per-request options avoid global mutable VAPID configuration.
  await webpush.sendNotification(subscription,payload,{TTL:3600,urgency:'normal',vapidDetails:{subject,publicKey,privateKey}});
 };
}
