export class DataError extends Error {constructor(code,status=503,retryAfter=0){super(code);this.code=code;this.status=status;this.retryAfter=retryAfter;}}
export function createCoinGecko({key=process.env.COINGECKO_API_KEY,fetcher=fetch,now=Date.now}={}){
 const cache=new Map(),pending=new Map();let cooldown=0;
 async function request(path,ttl=60000){
  if(!key)throw new DataError('not_configured');
  const hit=cache.get(path);if(hit&&hit.until>now())return hit.value;
  if(cooldown>now())throw new DataError('rate_limited',429,Math.ceil((cooldown-now())/1000));
  if(pending.has(path))return pending.get(path);
  const promise=(async()=>{let response;try{response=await fetcher('https://pro-api.coingecko.com/api/v3'+path,{headers:{'x-cg-pro-api-key':key,Accept:'application/json'},signal:AbortSignal.timeout(12000)});}catch{throw new DataError('upstream_unavailable');}
   if(!response.ok){if(response.status===429){const raw=response.headers.get('retry-after');const seconds=Number(raw)||Math.ceil((Date.parse(raw)-now())/1000)||60;const wait=Math.min(3600,Math.max(1,seconds));cooldown=now()+wait*1000;throw new DataError('rate_limited',429,wait);}throw new DataError(response.status===404?'not_found':[401,403].includes(response.status)?'access_denied':'upstream_unavailable',response.status===404?404:503);}
   let value;try{value=await response.json();}catch{throw new DataError('invalid_response');}
   if(cache.size>=200)cache.delete(cache.keys().next().value);cache.set(path,{value,until:now()+ttl});return value;
  })();pending.set(path,promise);try{return await promise;}finally{pending.delete(path);}
 }
 return request;
}
export const coinGecko=createCoinGecko();
