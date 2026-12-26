// Validate and minimize subscription data before storing it.
export function subscriptionRecord(input) {
 if(!input || typeof input!=='object') throw Error('invalid subscription');
 const {subscription,day,time,zone,language}=input;
 if(!subscription || typeof subscription.endpoint!=='string' || subscription.endpoint.length>2048) throw Error('invalid endpoint');
 // Restrict outbound delivery to known Web Push providers; no arbitrary URLs.
 const endpoint=new URL(subscription.endpoint);
 const hosts=['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'];
 if(endpoint.protocol!=='https:' || endpoint.username || endpoint.password || endpoint.port || !hosts.includes(endpoint.hostname)) throw Error('unsupported endpoint');
 const keys=subscription.keys;
 if(!keys || !/^[A-Za-z0-9_-]{87}$/.test(keys.p256dh||'') || !/^[A-Za-z0-9_-]{22}$/.test(keys.auth||'')) throw Error('invalid keys');
 if(!Number.isInteger(day)||day<0||day>6||typeof time!=='string'||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)||typeof zone!=='string'||zone.length>100||!zone) throw Error('invalid schedule');
 new Intl.DateTimeFormat('en',{timeZone:zone});
 return {subscription:{endpoint:endpoint.href,keys:{p256dh:keys.p256dh,auth:keys.auth}},day,time,zone,language:language==='en'?'en':'ja',enabled:true};
}
