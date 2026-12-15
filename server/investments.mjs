import {coinGecko,DataError} from './coingecko.mjs';
import {safeImage} from './portfolio.mjs';
import {validCoinId} from '../src/asset-records.js';
import {growProducts} from '../src/grow-products.js';

const allowed=new Set(growProducts.map(p=>p.priceId||p.id));
const currencies=new Set(['USD','EUR','GBP','NGN','ZAR','CAD','AUD','JPY','CHF','INR']);
const periods=new Set(['1','7','30','90','365']);
const num=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0?n:null;

export function createInvestmentService({request=coinGecko,now=Date.now}={}){
 return async({id,days='30',currency='USD'}={})=>{
  if(!validCoinId(id)||!allowed.has(id)||!periods.has(String(days))||!currencies.has(currency))throw new DataError('invalid_request',400);
  const markets=await request('/coins/markets?vs_currency='+currency.toLowerCase()+'&ids='+encodeURIComponent(id)+'&per_page=1&page=1&sparkline=false&price_change_percentage=24h',60000);
  if(!Array.isArray(markets))throw new DataError('invalid_response');
  const m=markets.find(row=>row.id===id);if(!m)throw new DataError('asset_unavailable',404);
  const updated=Date.parse(m.last_updated),fresh=Number.isFinite(updated)&&updated<=now()+60000&&now()-updated<900000;
  let history=[],historyStatus='unavailable';
  try{
   const chart=await request('/coins/'+encodeURIComponent(id)+'/market_chart?vs_currency='+currency.toLowerCase()+'&days='+days,300000);
   if(!Array.isArray(chart?.prices))throw new DataError('invalid_response');
   history=chart.prices.filter(p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&p[0]>0&&p[0]<=now()+60000&&num(p[1])!==null).map(([time,value])=>({time,value})).sort((a,b)=>a.time-b.time).filter((p,i,a)=>!i||p.time!==a[i-1].time);
   historyStatus=history.length>1?'ready':'unavailable';
  }catch(error){if(error.code==='rate_limited')historyStatus='rate_limited';else historyStatus='unavailable';}
  return {id,name:String(m.name||id).slice(0,100),symbol:String(m.symbol||'').toUpperCase().slice(0,24),image:safeImage(m.image),currency,price:fresh?num(m.current_price):null,lastPrice:num(m.current_price),change:fresh&&Number.isFinite(m.price_change_percentage_24h)?m.price_change_percentage_24h:null,marketCap:fresh?num(m.market_cap):null,volume:fresh?num(m.total_volume):null,updated:Number.isFinite(updated)?updated:null,status:fresh&&num(m.current_price)!==null?'ready':'stale',history,historyStatus,asOf:now(),source:'CoinGecko'};
 };
}
