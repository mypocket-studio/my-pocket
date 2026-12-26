// Push subscription helper. Invoke from an explicit user gesture after consent.
export async function acquirePush(registration,publicKey,permission){
 if(permission!=='granted')throw Error('notification permission required');
 if(typeof publicKey!=='string'||!/^[A-Za-z0-9_-]{87}$/.test(publicKey))throw Error('invalid VAPID public key');
 const key=Uint8Array.from(atob(publicKey.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0));
 if(key.length!==65||key[0]!==4)throw Error('invalid VAPID public key');
 if(!registration?.active||!registration.pushManager)throw Error('service worker not ready');
 const existing=await registration.pushManager.getSubscription();
 if(existing){
  const old=existing.options?.applicationServerKey;
  if(!old||new Uint8Array(old).length!==key.length||!new Uint8Array(old).every((v,i)=>v===key[i]))throw Error('existing subscription uses another key');
  return {subscription:existing,created:false};
 }
 return {subscription:await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key}),created:true};
}
