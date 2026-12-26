// Browser-side client; deployment URL and public VAPID key supplied by configuration.
// Management credentials must be stored separately from ledger backups.
export function notificationClient(base, fetcher=fetch){
 const url=new URL('/subscriptions',base);
 if(url.protocol!=='https:'||url.username||url.password)throw Error('invalid server');
 async function request(method,body,token){
  const headers={'Content-Type':'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  const response=await fetcher(url.href,{method,headers,body:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error'});
  if(!response.ok)throw Error('notification request failed: '+response.status);
  return response.json();
 }
 return {
 async register(subscription,settings){
  const result=await request('POST',{subscription:subscription.toJSON(),day:settings.day,time:settings.time,zone:settings.zone,language:settings.language});
  if(typeof result.id!=='string'||!/^[a-f0-9]{64}$/.test(result.token||''))throw Error('invalid registration response');
  return {id:result.id,token:result.token};
 },
 async update(credential,settings){
  return request('PATCH',{id:credential.id,day:settings.day,time:settings.time,zone:settings.zone,language:settings.language,enabled:settings.enabled},credential.token);
 },
 async remove(credential){
  return request('DELETE',{id:credential.id},credential.token);
 }
 };
}
