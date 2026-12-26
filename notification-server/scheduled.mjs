import {runBatch} from './batch.mjs';
// One bounded batch per invocation. Cursor persistence is provided by caller.
// Do not enable cron until real runtime and sender integration are verified.
export async function runScheduled({db,sender,loadCursor,saveCursor,now=new Date(),limit=20}){
 const cursor=await loadCursor()||'';
 const result=await runBatch(db,sender,now,cursor,limit);
 await saveCursor(result.nextCursor||'');
 return result.counts;
}
