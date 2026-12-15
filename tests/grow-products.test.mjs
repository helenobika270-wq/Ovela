import test from 'node:test';
import assert from 'node:assert/strict';
import {growProducts} from '../src/grow-products.js';

test('published Ondo yields match their issuer-reported rate dates',()=>{
 const usdy=growProducts.find(product=>product.id==='ondo-us-dollar-yield');
 const ousg=growProducts.find(product=>product.id==='ousg');
 assert.equal(usdy.publishedRate,'3.85');
 assert.equal(usdy.publishedAsOf,'Dec 9, 2026');
 assert.equal(ousg.publishedRate,'3.73');
 assert.equal(ousg.publishedAsOf,'Dec 11, 2026');
});
