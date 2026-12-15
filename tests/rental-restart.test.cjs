const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('../engine.js');
test('studio rent across midnight, restart, withdraw and sell once',()=>{
 const t=Date.UTC(2026,11,11,23,30),h=3600000;
 let s=E.createState(t);s.cash=12000;s.started=true;
 assert.ok(E.act(s,'buy','studio',t).ok);assert.ok(E.act(s,'rent','studio',t).ok);
 E.advance(s,t+h,{offline:true});s=E.restore(JSON.stringify(s));E.advance(s,t+h,{offline:true});
 assert.equal(E.act(s,'sell','studio',t+h).ok,false);assert.ok(E.act(s,'use','studio',t+h).ok);
 assert.ok(E.act(s,'sell','studio',t+h).ok);s=E.restore(JSON.stringify(s));E.advance(s,t+2*h,{offline:true});
 assert.equal(E.act(s,'sell','studio',t+2*h).ok,false);assert.equal(s.ledger.income.sales,7200);
 assert.ok(Math.abs(s.ledger.income.rent-65)<1e-6);assert.ok(Math.abs(s.cash-7267)<1e-6);
});
