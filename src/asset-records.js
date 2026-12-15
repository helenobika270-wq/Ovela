export const legacyIds={SOL:'solana',USDC:'usd-coin',USDT:'tether',BTC:'bitcoin',ETH:'ethereum'};
export const assetId=h=>h?.coinId||legacyIds[h?.asset]||null;
export const validCoinId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,99}$/.test(id);
export function validHolding(h){return h&&validCoinId(assetId(h))&&typeof h.amount==='string'&&/^\d{1,15}(\.\d{1,9})?$/.test(h.amount)&&Number(h.amount)>0;}
export const hasHolding=(holdings,id)=>holdings.some(h=>assetId(h)===id);
export const WATCHLIST_KEY='ovela.watchlist.v1';
let watchMemory;
function durableStorage(fallback){try{return typeof window!=='undefined'?window.localStorage:fallback;}catch{return null;}}
export function saveWatchlist(rows,storage){watchMemory=rows;const durable=durableStorage(storage);let saved=false;try{if(durable){durable.setItem(WATCHLIST_KEY,JSON.stringify(rows));saved=true;}}catch{}try{if(storage&&storage!==durable)storage.setItem(WATCHLIST_KEY,JSON.stringify(rows));}catch{}return saved;}
export function readWatchlist(storage){const durable=durableStorage(storage);try{let value=durable?.getItem(WATCHLIST_KEY);if(value===null||value===undefined){value=storage?.getItem(WATCHLIST_KEY);if(value&&durable)durable.setItem(WATCHLIST_KEY,value);}if(value){const rows=JSON.parse(value);return Array.isArray(rows)?rows.filter(c=>validCoinId(c.id)).slice(0,100):[];}}catch{}return watchMemory||[];}
