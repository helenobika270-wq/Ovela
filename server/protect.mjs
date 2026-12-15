import {coinGecko,DataError} from './coingecko.mjs';
import {safeImage} from './portfolio.mjs';
import {stablecoins} from '../src/stablecoins.js';
const numeric=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0?n:null;
export function createProtectService({request=coinGecko,now=Date.now}={}){
 return async ({id,days='7'}={})=>{
  if(id){if(!stablecoins.some(c=>c.id===id)||!['1','7','30','90','365'].includes(String(days)))throw new DataError('invalid_request',400);
   const result=await request('/coins/'+id+'/market_chart?vs_currency=usd&days='+days,300000);
   if(!Array.isArray(result?.prices))throw new DataError('invalid_response');
   const prices=result.prices.filter(p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&p[0]>0&&p[0]<=now()+60000&&numeric(p[1])!==null).map(([time,value])=>({time,value})).sort((a,b)=>a.time-b.time).filter((p,i,a)=>!i||p.time!==a[i-1].time);
   return {id,days:String(days),currency:'USD',prices,asOf:now(),source:'CoinGecko'};
  }
  const data=await request('/coins/markets?vs_currency=usd&ids='+stablecoins.map(c=>c.id).join(',')+'&per_page=100&page=1&sparkline=false');
  if(!Array.isArray(data))throw new DataError('invalid_response');
  return {coins:stablecoins.map(c=>{const m=data.find(m=>m.id===c.id),updated=Date.parse(m?.last_updated),fresh=Number.isFinite(updated)&&updated<=now()+60000&&now()-updated<900000;
   return {...c,image:safeImage(m?.image),price:fresh?numeric(m?.current_price):null,lastPrice:numeric(m?.current_price),marketCap:fresh?numeric(m?.market_cap):null,volume:fresh?numeric(m?.total_volume):null,updated:Number.isFinite(updated)?updated:null,status:!m?'unavailable':fresh&&numeric(m?.current_price)!==null?'ready':'stale'};
  }),asOf:now(),source:'CoinGecko'};
 };
}
