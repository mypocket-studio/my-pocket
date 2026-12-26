import {runScheduled} from './scheduled.mjs';
import {cursorStore} from './cursor-store.mjs';
import {createSender} from './sender.mjs';
export function createScheduledHandler(webpush){
 return async function scheduled(event,env){
  if(!env.DB)throw Error('missing database');
  const sender=createSender(webpush,env);
  const cursor=cursorStore(env.DB);
  const now=new Date(event.scheduledTime);
  if(!Number.isFinite(now.getTime()))throw Error('invalid scheduled time');
  return runScheduled({db:env.DB,sender,...cursor,now,limit:20});
 };
}
