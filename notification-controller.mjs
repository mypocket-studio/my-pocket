import {notificationClient} from './notification-client.mjs';
import {acquirePush} from './push-subscription.mjs';
// Credentials are separate from the ledger and its exported backups.
export function createNotificationController({base,publicKey,storage,registration,permission,fetcher}){
 const key='mypocket-notification-credential:'+base;
 const client=notificationClient(base,fetcher);
 function credential(){const raw=storage.getItem(key);return raw?JSON.parse(raw):null}
 return {
 async enable(settings){
  const old=credential();
  if(old){await client.update(old,{...settings,enabled:true});return 'updated'}
  const push=await acquirePush(registration,publicKey,permission());
  let created;
  try{
   created=await client.register(push.subscription,settings);
   storage.setItem(key,JSON.stringify(created));
   return 'registered';
  }catch(error){
   if(created){try{await client.remove(created)}catch{}}
   if(push.created){try{await push.subscription.unsubscribe()}catch{}}
   throw error;
  }
 },
 async update(settings){const old=credential();if(!old)throw Error('not registered');await client.update(old,settings)},
 async disable(){
  const old=credential();
  if(old){await client.remove(old);storage.removeItem(key)}
  const subscription=await registration.pushManager.getSubscription();
  if(subscription)await subscription.unsubscribe();
 }
 };
}
