import {createInvestmentService} from '../server/investments.mjs';
const investment=createInvestmentService(),limits=new Map();
export default async function handler(req,res){
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','private, no-store');
 const send=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data));};
 if(req.method!=='GET'){res.setHeader('Allow','GET');return send(405,{error:'method_not_allowed'});}
 const ip=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0],now=Date.now();let limit=limits.get(ip);
 if(!limit||now-limit.start>60000){limit={start:now,count:0};if(limits.size>=1000)limits.delete(limits.keys().next().value);limits.set(ip,limit);}
 if(++limit.count>30){res.setHeader('Retry-After','60');return send(429,{error:'rate_limited'});}
 try{const url=new URL(req.url,'https://ovela.local');const data=await investment({id:url.searchParams.get('id'),days:url.searchParams.get('days')||'30',currency:url.searchParams.get('currency')||'USD'});send(200,data);}catch(error){if(error.retryAfter)res.setHeader('Retry-After',String(error.retryAfter));send(error.status||503,{error:error.code||'service_unavailable'});}
}
