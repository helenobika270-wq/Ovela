import {coinGecko,DataError} from './coingecko.mjs';
import {safeImage,validAddress} from './portfolio.mjs';
import {stablecoins} from '../src/stablecoins.js';
import {validCoinId} from '../src/asset-records.js';
const currencies=new Set(['USD','EUR','GBP','NGN','ZAR','CAD','AUD','JPY','CHF','INR']);
export function createAssetService({request=coinGecko,now=Date.now}={}){
 const normalize=c=>({id:c.id,name:String(c.name||c.id).slice(0,100),symbol:String(c.symbol||'').toUpperCase().slice(0,24),image:safeImage(c.large||c.image?.small||c.image?.large||c.image||c.thumb),contract:c.platforms?.solana||null,network:c.platforms?.solana?'Solana':null});
 const marketQuote=async(c,currency)=>{const id=c.id,updated=Date.parse(c.last_updated),fresh=Number.isFinite(updated)&&updated<=now()+60000&&now()-updated<900000;let image=normalize(c).image;if(!image){try{const found=await request('/search?query='+encodeURIComponent(c.symbol||id),300000);image=safeImage(found?.coins?.find(coin=>coin.id===id)?.large||found?.coins?.find(coin=>coin.id===id)?.thumb);}catch{}}const sparkline=Array.isArray(c.sparkline_in_7d?.price)?c.sparkline_in_7d.price.filter(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0).slice(-168):[];return {...normalize(c),image,price:fresh&&Number.isFinite(c.current_price)&&c.current_price>=0?c.current_price:null,change:fresh&&Number.isFinite(c.price_change_percentage_24h)?c.price_change_percentage_24h:null,marketCap:fresh&&Number.isFinite(c.market_cap)?c.market_cap:null,volume:fresh&&Number.isFinite(c.total_volume)?c.total_volume:null,sparkline:fresh?sparkline:[],currency,updated:Number.isFinite(updated)?updated:null,status:fresh?'ready':'stale'};};
 return async({q='',id,ids,scope='all',currency='USD'}={})=>{
  if(!['all','stable'].includes(scope)||typeof q!=='string'||q.length>100||!currencies.has(currency))throw new DataError('invalid_request',400);
  if(ids){const list=[...new Set((Array.isArray(ids)?ids:String(ids).split(',')).map(String))];if(!list.length||list.length>50||list.some(x=>!validCoinId(x)))throw new DataError('invalid_request',400);const rows=await request('/coins/markets?vs_currency='+currency.toLowerCase()+'&ids='+encodeURIComponent(list.join(','))+'&per_page=50&page=1&sparkline=true&price_change_percentage=24h');if(!Array.isArray(rows))throw new DataError('invalid_response');return {results:await Promise.all(rows.filter(c=>list.includes(c.id)).map(c=>marketQuote(c,currency)))};}
  if(id){if(!validCoinId(id))throw new DataError('invalid_request',400);const rows=await request('/coins/markets?vs_currency='+currency.toLowerCase()+'&ids='+encodeURIComponent(id)+'&per_page=1&page=1&sparkline=true&price_change_percentage=24h');const c=Array.isArray(rows)?rows.find(c=>c.id===id):null;if(!c)throw new DataError('asset_unavailable',404);return marketQuote(c,currency);}
  q=q.trim();let results;
  if(validAddress(q)){try{const c=await request('/coins/solana/contract/'+encodeURIComponent(q),300000);results=c.platforms?.solana===q?[normalize(c)]:[];}catch(error){if(error.code==='not_found')results=[];else throw error;}}
  else if(/^0x[a-fA-F0-9]{40}$/.test(q))return {results:[],message:'Contract lookup currently supports Solana token addresses.'};
  else if(q){if(q.length<2)return {results:[],message:'Enter at least 2 characters.'};const data=await request('/search?query='+encodeURIComponent(q),300000);if(!Array.isArray(data?.coins))throw new DataError('invalid_response');results=data.coins.filter(c=>validCoinId(c.id)).map(normalize);}
  else {const ids=scope==='stable'?stablecoins.map(c=>c.id):['solana','usd-coin','tether','bitcoin','ethereum'];const data=await request('/coins/markets?vs_currency=usd&ids='+ids.join(',')+'&per_page=20&page=1&sparkline=false');if(!Array.isArray(data))throw new DataError('invalid_response');results=data.map(normalize);}
  if(scope==='stable')results=results.filter(c=>stablecoins.some(s=>s.id===c.id));
  return {results:results.slice(0,30),message:results.length?'':scope==='stable'?'No supported stablecoins found. Try USDC, USDT, DAI, PYUSD or USDS.':'No assets found. Try a name, ticker or supported Solana token address.'};
 };
}
