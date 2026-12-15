import test from 'node:test';
import assert from 'node:assert/strict';
import { initialState, normalizeState, validateName, loadState, saveState, escapeHTML, modules } from '../src/model.js';
test('empty and whitespace-only names cannot advance',()=>{
 assert.ok(validateName(''));assert.ok(validateName('   '));assert.equal(validateName('  Alex  '),'');
 assert.ok(validateName('x'.repeat(41)));assert.ok(validateName('A\nB'));
});
test('untrusted stored state is normalized and restricted',()=>{
 const value=normalizeState({version:1,name:' Alex ',step:999,currency:'INVALID',priority:'bad',tone:'red',completed:true});
 assert.equal(value.step,3);assert.equal(value.currency,'USD');assert.equal(value.name,'Alex');assert.equal(value.tone,'indigo');
 assert.equal(normalizeState({version:1,name:'',step:3,completed:true}).completed,true);
 assert.deepEqual(normalizeState({version:2}),initialState());
});
test('malformed and denied storage safely fall back',()=>{
 assert.deepEqual(loadState({getItem(){return '{bad';}}).state,initialState());
 assert.equal(saveState({setItem(){throw Error('denied');}},initialState()),false);
 assert.equal(loadState(null).available,false);
});
test('completed preferences survive storage round trip',()=>{
 let data;const storage={setItem(k,v){data=v},getItem(){return data}};
 const state={...initialState(),name:'Ada',step:3,priority:'purpose',currency:'NGN',tone:'lavender',completed:true};
 assert.equal(saveState(storage,state),true);assert.deepEqual(loadState(storage).state,state);
});
test('display names escape HTML injection',()=>assert.equal(escapeHTML('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;'));
test('primary destinations match the product brief',()=>assert.deepEqual(modules.map(m=>m.label),['Home','Protect','Grow','Goals']));
