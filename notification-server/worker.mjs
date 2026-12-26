import {register,unregister,updateSchedule} from './registration.mjs';
export async function handleRequest(request,env){
 const origin=request.headers.get('Origin');
 const allowed=env.ALLOWED_ORIGIN;
 const headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
 if(origin!==allowed||!allowed)return new Response(null,{status:403,headers});
 Object.assign(headers,{'Access-Control-Allow-Origin':allowed,'Access-Control-Allow-Methods':'POST, PATCH, DELETE, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization'});
 const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
 const url=new URL(request.url);
 if(url.pathname!=='/subscriptions')return reply({error:'not_found'},404);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(!['POST','PATCH','DELETE'].includes(request.method))return reply({error:'method_not_allowed'},405);
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return reply({error:'invalid_content_type'},415);
 try{
  const reader=request.body?.getReader();if(!reader)return reply({error:'invalid_body'},400);
  const decoder=new TextDecoder();let raw='',size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return reply({error:'too_large'},413)}raw+=decoder.decode(value,{stream:true})}
  raw+=decoder.decode();const input=JSON.parse(raw);
  if(request.method==='POST')return reply(await register(env.DB,input),201);
  const token=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if(!token)return reply({error:'unauthorized'},401);
  const ok=request.method==='PATCH'?await updateSchedule(env.DB,input.id,token,input):await unregister(env.DB,input.id,token);
  return ok?reply({ok:true}):reply({error:'not_found'},404);
 }catch(e){return reply({error:'request_failed'},400)}
}
export default {fetch:handleRequest};
