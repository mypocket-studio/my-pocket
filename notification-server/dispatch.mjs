import { dueReminder } from './schedule.mjs';

// Storage adapter must atomically claim a date and reject concurrent claims.
// Sender adapter must deliver Web Push and expose HTTP status on failure.
export async function dispatchReminder(record, now, store, sender) {
 const due=dueReminder(record,now);
 if(!due) return 'not-due';
 const claim=await store.claim(record.id,due.date);
 if(!claim) return 'already-claimed';
 try {
   await sender(record.subscription,JSON.stringify({language:due.language}));
 } catch(error) {
   if(error?.statusCode===404 || error?.statusCode===410) {
     await store.removeExpired(record.id,claim);
     return 'expired';
   }
   await store.release(record.id,claim);
   return 'retry';
 }
 // Keep claim if recording success fails; do not blindly resend.
 await store.markSent(record.id,claim,due.date);
 return 'sent';
}
