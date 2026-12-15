import test from 'node:test';import assert from 'node:assert/strict';
import {createAssetService} from '../server/assets.mjs';
import {assetId,hasHolding,readWatchlist,saveWatchlist} from '../src/asset-records.js';
import {createPortfolioService} from '../server/portfolio.mjs';
const mint='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
test('real search route contract, stable allowlist and unique IDs',async()=>{
 const calls=[],service=createAssetService({request:async path=>{calls.push(path);if(path.includes('/contract/'))return {id:'usd-coin',name:'USDC',symbol:'usdc',platforms:{solana:mint},image:{small:'https://coin-images.coingecko.com/usdc.png'}};return {coins:[{id:'usd-coin',name:'USDC',symbol:'usdc',large:'https://coin-images.coingecko.com/usdc.png'},{id:'fake-usdc',name:'Other USDC',symbol:'usdc',large:'https://evil.example/logo'}]};}});
 const all=await service({q:'USDC'});assert.equal(all.results.length,2);assert.notEqual(all.results[0].id,all.results[1].id);assert.equal(all.results[1].image,null);const stable=await service({q:'USDC',scope:'stable'});assert.equal(stable.results.length,1);const contract=await service({q:mint});assert.equal(contract.results[0].contract,mint);assert.ok(calls.some(p=>p==='/search?query=USDC'));assert.ok(calls.some(p=>p.includes('/coins/solana/contract/')));assert.deepEqual((await service({q:'0x'+'a'.repeat(40)})).results,[]);await assert.rejects(service({id:'../../secret'}));
});
test('market quote uses the verified CoinGecko search logo when market data omits its image',async()=>{
 const calls=[],service=createAssetService({request:async path=>{calls.push(path);if(path.includes('/coins/markets'))return [{id:'apple-xstock',name:'Apple xStock',symbol:'aaplx',image:null,current_price:200,last_updated:new Date().toISOString()}];return {coins:[{id:'apple-xstock',large:'https://coin-images.coingecko.com/coins/images/55586/large/apple.png'}]};}});
 const data=await service({id:'apple-xstock',currency:'USD'});assert.equal(data.image,'https://coin-images.coingecko.com/coins/images/55586/large/apple.png');assert.ok(calls.some(path=>path==='/search?query=aaplx'));
});
test('discovered assets receive live portfolio valuations, legacy holdings stay compatible',async()=>{
 const now=Date.now(),run=createPortfolioService({key:'isolated',now:()=>now,fetcher:async url=>new Response(JSON.stringify(url.includes('supported_vs')?['usd']:[{id:'chainlink',name:'Chainlink',symbol:'link',current_price:12,last_updated:new Date(now).toISOString()}]))});
 const data=await run({currency:'USD',addresses:[],holdings:[{coinId:'chainlink',asset:'LINK',name:'Chainlink',amount:'2'}]});assert.equal(data.total,24);assert.equal(data.assets[0].symbol,'LINK');assert.equal(assetId({asset:'USDC'}),'usd-coin');assert.equal(hasHolding([{asset:'USDC',amount:'1'}],'usd-coin'),true);
});
test('watchlist persistence remains completely separate from holdings',()=>{const entries=new Map(),storage={setItem:(k,v)=>entries.set(k,v),getItem:k=>entries.get(k)};saveWatchlist([{id:'bitcoin',name:'Bitcoin'}],storage);assert.equal(readWatchlist(storage).length,1);assert.equal(entries.has('ovela.asset-setup.v1'),false);});
