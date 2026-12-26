export function cursorStore(db){
 return {
 async loadCursor(){const row=await db.prepare('SELECT cursor FROM scheduler_state WHERE id=1').first();if(!row||typeof row.cursor!=='string')throw Error('scheduler state missing');return row.cursor},
 async saveCursor(cursor){if(typeof cursor!=='string'||cursor.length>64)throw Error('invalid cursor');const result=await db.prepare('UPDATE scheduler_state SET cursor=?,updated_at=unixepoch() WHERE id=1').bind(cursor).run();if(result.meta?.changes!==1)throw Error('scheduler state missing')}
 };
}
