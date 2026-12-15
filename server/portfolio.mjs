import {assetId,validHolding} from '../src/asset-records.js';
import {createCoinGecko,DataError} from './coingecko.mjs';
export {DataError} from './coingecko.mjs';
// Server-only CoinGecko adapter. Never import this module from the browser.
const currencies=new Set(['USD','EUR','GBP','NGN','ZAR','CAD','AUD','JPY','CHF','INR']);
const coins={SOL:'solana',USDC:'usd-coin',USDT:'tether',BTC:'bitcoin',ETH:'ethereum'};
export function validAddress(value){if(typeof value!=='string'||!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value))return false;let n=0n;for(const c of value)n=n*58n+BigInt('123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'.indexOf(c));let bytes=0;while(n){bytes++;n>>=8n;}return bytes+(value.match(/^1*/)[0].length)===32;}
export function validate(input){
 if(!input||!currencies.has(input.currency)||!Array.isArray(input.addresses)||input.addresses.length>2||input.addresses.some(a=>!validAddress(a))||!Array.isArray(input.holdings)||input.holdings.length>100)throw new DataError('invalid_request',400);
 if(input.holdings.some(h=>!validHolding(h)||(h.sourceWalletAddress!=null&&h.sourceWalletAddress!==''&&!validAddress(h.sourceWalletAddress))))throw new DataError('invalid_request',400);
 return {currency:input.currency,addresses:[...new Set(input.addresses)],holdings:input.holdings.filter(h=>!h.sourceWalletAddress||!input.addresses.includes(h.sourceWalletAddress))};
}
const number=value=>value!==null&&value!==undefined&&value!==''&&Number.isFinite(Number(value))&&Number(value)>=0?Number(value):null;
export function quantity(token){if(typeof token.balance==='string'&&/^\d+(\.\d+)?$/.test(token.balance))return token.balance;if(!/^\d+$/.test(token.balance_raw)||!Number.isInteger(token.decimals)||token.decimals<0||token.decimals>255)return null;const s=token.balance_raw.padStart(token.decimals+1,'0');return token.decimals?s.slice(0,-token.decimals)+'.'+s.slice(-token.decimals):s;}
export function safeImage(value){try{const u=new URL(value);return u.protocol==='https:'&&['coin-images.coingecko.com','assets.coingecko.com'].includes(u.hostname)?u.href:null;}catch{return null;}}
export function createPortfolioService({key=process.env.COINGECKO_API_KEY,fetcher=fetch,now=Date.now}={}){
 const request=createCoinGecko({key,fetcher,now});
 async function wallet(address){const rows=[],seen=new Set();let expected=null,asOf=null;
  for(let page=1;page<=10;page++){
   const result=await request('/onchain/wallets/'+address+'/balances?networks=solana&page='+page+'&per_page=100');const a=result?.data?.attributes;
   if(!a||a.wallet_address!==address||!Array.isArray(a.balances)||!Number.isInteger(a.total_holdings)||a.total_holdings<0)throw new DataError('invalid_response');
   if(expected!==null&&expected!==a.total_holdings)throw new DataError('holdings_changed');expected=a.total_holdings;
   const stamp=Date.parse(a.networks?.find(n=>n.network==='solana')?.last_updated_at);if(Number.isFinite(stamp))asOf=asOf===null?stamp:Math.min(stamp,asOf);
   for(const t of a.balances){const id=t.token_type+':'+t.address;if(t.network!=='solana'||seen.has(id))throw new DataError('invalid_response');seen.add(id);rows.push(t);}
   if(rows.length===expected){if(rows.length&&asOf===null)throw new DataError('invalid_response');return {rows,asOf};}if(!a.balances.length||rows.length>expected)throw new DataError('incomplete_holdings');
  }throw new DataError('too_many_holdings');
 }
 return async input=>{
  const {currency,addresses,holdings}=validate(input),assets=[],issues=[];let asOf=now();
  const results=await Promise.allSettled(addresses.map(wallet));
  results.forEach((r,i)=>{if(r.status==='rejected'){issues.push({code:r.reason.code||'upstream_unavailable',retryAfter:r.reason.retryAfter||0});return;}if(r.value.asOf)asOf=Math.min(asOf,r.value.asOf);for(const t of r.value.rows){const amount=quantity(t);if(amount!==null&&Number(amount)===0)continue;assets.push({id:addresses[i]+':'+t.address,coinId:t.coingecko_coin_id||null,name:String(t.name||'Unknown asset').slice(0,100),symbol:String(t.symbol||'').slice(0,24),amount,source:'wallet',image:null,value:null,usdValue:number(t.value_usd)});}});
  holdings.forEach((h,i)=>assets.push({id:'manual:'+i,coinId:assetId(h),name:String(h.name||{SOL:'Solana',USDC:'USD Coin',USDT:'Tether',BTC:'Bitcoin',ETH:'Ethereum'}[h.asset]||h.asset||assetId(h)).slice(0,100),symbol:String(h.symbol||h.asset||'').slice(0,24),amount:h.amount,source:'manual',image:coins[h.asset]?'/public/assets/tokens/'+h.asset.toLowerCase()+'.svg':safeImage(h.image),value:null}));
  const ids=[...new Set(assets.map(a=>a.coinId).filter(Boolean))].sort(),markets=new Map();
  if(ids.length)try{const supported=await request('/simple/supported_vs_currencies',3600000);if(!Array.isArray(supported)||!supported.includes(currency.toLowerCase()))throw new DataError('unsupported_currency');
   for(let offset=0;offset<ids.length;offset+=250){const data=await request('/coins/markets?vs_currency='+currency.toLowerCase()+'&ids='+encodeURIComponent(ids.slice(offset,offset+250).join(','))+'&per_page=250&page=1&sparkline=false');if(!Array.isArray(data))throw new DataError('invalid_response');for(const coin of data)markets.set(coin.id,coin);}
  }catch(error){issues.push({code:error.code||'upstream_unavailable',retryAfter:error.retryAfter||0});}
  for(const a of assets){const m=markets.get(a.coinId),stamp=Date.parse(m?.last_updated);if(m){a.name=String(m.name||a.name).slice(0,100);a.symbol=String(m.symbol||a.symbol).toUpperCase().slice(0,24);a.image=safeImage(m.image)||a.image;if(number(m.current_price)!==null&&a.amount!==null&&Number.isFinite(stamp)&&stamp<=now()+60000&&now()-stamp<900000){a.value=Number(a.amount)*Number(m.current_price);asOf=Math.min(asOf,stamp);}}
   // No peg assumptions or invented FX rates for unlisted tokens.
   if(!a.coinId&&currency==='USD'&&a.source==='wallet')a.value=a.usdValue;
   if(!Number.isFinite(a.value)||a.value<0)a.value=null;delete a.usdValue;
  }
  if(assets.some(a=>a.value===null))issues.push({code:'prices_unavailable'});
  if(asOf>now()+60000||now()-asOf>900000)issues.push({code:'stale_holdings'});
  const sum=assets.reduce((n,a)=>n+(a.value??0),0);if(!Number.isFinite(sum))issues.push({code:'prices_unavailable'});
  const complete=issues.length===0,total=complete?sum:null;
  return {status:complete?'ready':'error',currency,complete,total,empty:complete&&assets.length===0,asOf,assets,issues,history:[],historyStatus:'unavailable',source:'coingecko'};
 };
}
