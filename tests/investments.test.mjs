import test from 'node:test';
import assert from 'node:assert/strict';
import {createInvestmentService} from '../server/investments.mjs';

const now=Date.now();
const market={id:'apple-xstock',name:'Apple xStock',symbol:'aaplx',image:'https://coin-images.coingecko.com/coins/images/1/large/aapl.png',current_price:203.45,price_change_percentage_24h:1.25,market_cap:1000000,total_volume:250000,last_updated:new Date(now-60000).toISOString()};

test('investment service returns fresh CoinGecko quote and genuine history',async()=>{
 const paths=[];
 const service=createInvestmentService({now:()=>now,request:async path=>{paths.push(path);return path.includes('market_chart')?{prices:[[now-86400000,201],[now,203.45]]}:[market];}});
 const data=await service({id:'apple-xstock',days:'1',currency:'USD'});
 assert.equal(data.price,203.45);assert.equal(data.change,1.25);assert.equal(data.marketCap,1000000);assert.equal(data.history.length,2);assert.equal(data.historyStatus,'ready');
 assert.ok(paths.some(path=>path.includes('/coins/markets?vs_currency=usd')));assert.ok(paths.some(path=>path.includes('/market_chart?vs_currency=usd&days=1')));
});

test('investment service rejects products outside the curated allowlist',async()=>{
 const service=createInvestmentService({request:async()=>{throw new Error('must not request');}});
 await assert.rejects(()=>service({id:'unreviewed-product'}),error=>error.code==='invalid_request'&&error.status===400);
});

test('investment service marks old quotes stale and keeps the last price separate',async()=>{
 const old={...market,last_updated:new Date(now-60*60*1000).toISOString()};
 const service=createInvestmentService({now:()=>now,request:async path=>path.includes('market_chart')?{prices:[]}:[old]});
 const data=await service({id:'apple-xstock'});
 assert.equal(data.status,'stale');assert.equal(data.price,null);assert.equal(data.lastPrice,203.45);
});
