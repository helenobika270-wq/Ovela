import {createPortfolioService,DataError} from '../server/portfolio.mjs';
const portfolio=createPortfolioService(),limits=new Map();
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Content-Type','application/json');
 const reply=(status,body)=>{res.statusCode=status;res.end(JSON.stringify(body));};
 if(req.method!=='POST'){res.setHeader('Allow','POST');return reply(405,{error:'method_not_allowed'});}
 if(req.headers.origin){try{if(new URL(req.headers.origin).host!==req.headers.host)return reply(403,{error:'origin_not_allowed'});}catch{return reply(403,{error:'origin_not_allowed'});}}
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return reply(415,{error:'json_required'});
 // Instance-local abuse limit; upstream 429 cooldown also protects API credits.
 const ip=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0],now=Date.now();
 let limit=limits.get(ip);if(!limit||now-limit.start>60000){limit={start:now,count:0};if(limits.size>=1000)limits.delete(limits.keys().next().value);limits.set(ip,limit);}if(++limit.count>20){res.setHeader('Retry-After','60');return reply(429,{error:'rate_limited'});}
 try{let input=req.body;if(input===undefined){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>20000)throw new DataError('request_too_large',413);}input=JSON.parse(raw);}else if(typeof input==='string')input=JSON.parse(input);if(JSON.stringify(input).length>20000)throw new DataError('request_too_large',413);
  const data=await portfolio(input);const retry=Math.max(0,...data.issues.map(i=>i.retryAfter||0));if(retry)res.setHeader('Retry-After',String(retry));return reply(200,data);
 }catch(error){const status=error instanceof SyntaxError?400:error.status||503;if(error.retryAfter)res.setHeader('Retry-After',String(error.retryAfter));return reply(status,{error:error instanceof SyntaxError?'invalid_request':error.code||'service_unavailable'});}
}
