import test from 'node:test';import assert from 'node:assert/strict';
import {pegState,stableExposure,simulate} from '../src/stablecoins.js';
import {createProtectService} from '../server/protect.mjs';
test('peg thresholds include both upward and downward boundary deviations',()=>{
 for(const price of [.995,1.005])assert.equal(pegState(price).label,'Slight deviation');
 for(const price of [.99,1.01,0])assert.equal(pegState(price).label,'Significant deviation');
 for(const price of [.99501,1.00499,1])assert.equal(pegState(price).label,'Near peg');
 assert.equal(pegState(null).deviation,null);assert.equal(pegState(NaN).tone,'unknown');
});
test('exposure combines manual/wallet entries by ID, never by spoofable symbol',()=>{
 const assets=[{coinId:'usd-coin',symbol:'USDC',amount:'10',value:10},{coinId:'usd-coin',amount:'20',value:20},{coinId:'tether',amount:'5',value:5},{coinId:'imposter',symbol:'USDC',amount:'100',value:65}];
 const result=stableExposure({status:'ready',complete:true,total:100,assets});assert.equal(result.total,35);assert.equal(result.percent,35);assert.equal(result.groups[0].quantity,30);
 assert.equal(stableExposure({status:'error',complete:false,assets}).total,null);
 assert.equal(stableExposure({status:'ready',complete:true,total:0,assets:[]}).percent,0);
});
test('simulator is peg-relative and compares against actual current value',()=>{
 const r=simulate({currentValue:98,price:.98,drop:5,portfolioTotal:200});assert.ok(Math.abs(r.value-95)<1e-10);assert.ok(Math.abs(r.difference+3)<1e-10);assert.ok(Math.abs(r.portfolioImpact+1.5)<1e-10);
 assert.ok(simulate({currentValue:90,price:.9,drop:5,portfolioTotal:200}).difference>0);
 assert.equal(simulate({currentValue:100,price:1,drop:100,portfolioTotal:100}).value,0);
 assert.equal(simulate({currentValue:0,price:1,drop:5,portfolioTotal:0}).portfolioImpact,null);
 for(const drop of [-1,101,NaN])assert.equal(simulate({currentValue:100,price:1,drop,portfolioTotal:100}),null);
 assert.equal(simulate({currentValue:100,price:null,drop:5,portfolioTotal:100}),null);
});
test('server marks stale prices, validates history requests and retains real points only',async()=>{
 const now=Date.now();let path;
 const service=createProtectService({now:()=>now,request:async p=>{path=p;return p.includes('market_chart')?{prices:[[now-1000,.99],[now,1],[now,1],[now+900000,5],[0,null]]}:[{id:'usd-coin',current_price:.9999,last_updated:new Date(now).toISOString(),market_cap:100,total_volume:10,image:'https://coin-images.coingecko.com/logo.png'},{id:'tether',current_price:1,last_updated:'2000-01-01'}];}});
 const markets=await service();assert.equal(markets.coins[0].price,.9999);assert.equal(markets.coins[1].price,null);assert.equal(markets.coins[1].status,'stale');assert.equal(markets.coins[2].status,'unavailable');
 const history=await service({id:'usd-coin',days:'7'});assert.equal(history.prices.length,2);assert.ok(path.includes('vs_currency=usd&days=7'));await assert.rejects(service({id:'../../evil',days:'7'}));await assert.rejects(service({id:'usd-coin',days:'900'}));
});

test('hypothetical quantity works without holdings or market price and stays peg-relative',async()=>{const {simulateHypothetical}=await import('../src/stablecoins.js');assert.deepEqual(simulateHypothetical({quantity:1000,drop:5}),{quantity:1000,pegValue:1000,targetPrice:.95,value:950,loss:50});const x=simulateHypothetical({quantity:2500,drop:12});assert.equal(x.value,2200);assert.equal(x.loss,300);assert.equal(simulateHypothetical({quantity:0,drop:5}),null);assert.equal(simulateHypothetical({quantity:10,drop:101}),null);});
