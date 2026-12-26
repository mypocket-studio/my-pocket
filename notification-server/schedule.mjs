// Pure weekly reminder scheduling helpers. No network or financial data.
export function localSlot(now, zone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit',
    weekday:'short', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  }).formatToParts(now).map(p=>[p.type,p.value]));
  return {date:parts.year+'-'+parts.month+'-'+parts.day, day:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.weekday), time:parts.hour+':'+parts.minute};
}
export function dueReminder(record, now) {
  if (!record || record.enabled!==true || !Number.isInteger(record.day) || record.day<0 || record.day>6 || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(record.time) || typeof record.zone!=='string' || !record.zone) return null;
  try {
    const slot=localSlot(now,record.zone);
    if(slot.day!==record.day || slot.time<record.time || record.lastSentDate===slot.date) return null;
    return {date:slot.date, language:record.language==='en'?'en':'ja'};
  } catch {return null;}
}
