import {createAssetService} from '../server/assets.mjs';
const service=createAssetService(),limits=new Map();
export default async function handler(req,res){
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','private, no-store');
 const send=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data));};
 if(req.method!=='GET'){res.setHeader('Allow','GET');return send(405,{error:'method_not_allowed'});}
 const ip=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0],now=Date.now();let entry=limits.get(ip);if(!entry||now-entry.start>60000){entry={start:now,count:0};if(limits.size>=1000)limits.delete(limits.keys().next().value);limits.set(ip,entry);}if(++entry.count>60){res.setHeader('Retry-After','60');return send(429,{error:'rate_limited'});}
 try{const params=new URL(req.url,'https://ovela.local').searchParams;send(200,await service({q:params.get('q')||'',id:params.get('id'),ids:params.get('ids'),scope:params.get('scope')||'all',currency:params.get('currency')||'USD'}));}catch(error){if(error.retryAfter)res.setHeader('Retry-After',String(error.retryAfter));send(error.status||503,{error:error.code||'service_unavailable'});}
}
