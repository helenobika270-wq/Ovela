import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateGrowth} from '../src/grow.js';

test('general calculator has a useful default projection',()=>{
 const result=calculateGrowth({amount:'1000',annualRate:'5',months:'12'});
 assert.equal(result.total,1050);assert.equal(result.earnings,50);assert.equal(result.principal,1000);
});

test('short duration uses annual compounding over the selected fraction of a year',()=>{
 const result=calculateGrowth({amount:1000,annualRate:12,months:3});
 assert.ok(Math.abs(result.total-1028.737344)<0.000001);
});

test('market price scenarios apply the user entered change to principal',()=>{
 const result=calculateGrowth({amount:1000,annualRate:-5,months:12,mode:'price'});
 assert.equal(result.total,950);assert.equal(result.earnings,-50);
});

test('invalid values do not produce a fabricated result',()=>{
 assert.equal(calculateGrowth({amount:0,annualRate:5,months:12}),null);
 assert.equal(calculateGrowth({amount:1000,annualRate:-5,months:12}),null);
 assert.equal(calculateGrowth({amount:1000,annualRate:5,months:0}),null);
 assert.equal(calculateGrowth({amount:1000,annualRate:101,months:12}),null);
});
