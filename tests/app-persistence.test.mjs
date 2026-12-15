import test from 'node:test';
import assert from 'node:assert/strict';
import {persistentStorage,resolveEntryRoute,restoredRoute,rememberRoute,LAST_ROUTE_KEY,isSupportedRoute} from '../src/app-persistence.js';

function memoryStorage(seed={}){const values=new Map(Object.entries(seed));return {get length(){return values.size;},key:i=>[...values.keys()][i]??null,getItem:k=>values.has(k)?values.get(k):null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k),values};}

test('local storage becomes primary and migrates prior tab data without overwriting newer values',()=>{
 const local=memoryStorage({'ovela.asset-setup.v1':'new'}),session=memoryStorage({'ovela.asset-setup.v1':'old','ovela.watchlist.v1':'[1]','other':'x'});
 const store=persistentStorage({localStorage:local,sessionStorage:session});
 assert.equal(store,local);assert.equal(local.getItem('ovela.asset-setup.v1'),'new');assert.equal(local.getItem('ovela.watchlist.v1'),'[1]');assert.equal(local.getItem('other'),null);
});

test('session storage remains a fallback when durable storage is unavailable',()=>{
 const session=memoryStorage();const store=persistentStorage({sessionStorage:session,get localStorage(){throw Error('blocked');}});assert.equal(store,session);
});

test('completed users return to their last app section, new users enter welcome, and completed users do not revisit onboarding',()=>{
 const store=memoryStorage({[LAST_ROUTE_KEY]:'grow'});
 assert.equal(resolveEntryRoute('',true,store),'grow');assert.equal(resolveEntryRoute('',false,store),null);assert.equal(resolveEntryRoute('#onboarding/display-currency',true,store),'grow');assert.equal(resolveEntryRoute('#onboarding/assets',false,store),'onboarding/assets');
});

test('last route records only supported top-level destinations and normalizes asset-management origins',()=>{
 const store=memoryStorage();assert.equal(rememberRoute(store,'assets/connect/protect'),true);assert.equal(restoredRoute(store),'protect');assert.equal(rememberRoute(store,'profile'),false);
});

test('Goals and nested goal pages restore to the Goals section without allowing arbitrary routes',()=>{
 const store=memoryStorage();assert.equal(isSupportedRoute('goals'),true);assert.equal(isSupportedRoute('goals/new'),true);assert.equal(isSupportedRoute('goals/goal-123'),true);assert.equal(isSupportedRoute('goals/edit/goal-123'),true);assert.equal(isSupportedRoute('goals/../../home'),false);assert.equal(rememberRoute(store,'goals/goal-123'),true);assert.equal(restoredRoute(store),'goals');assert.equal(resolveEntryRoute('',true,store),'goals');
});
