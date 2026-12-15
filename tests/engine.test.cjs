const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const enginePath=path.join(__dirname,'../engine.js');
const E=fs.existsSync(enginePath)?require(enginePath):{};
const H=3600000,T=1800000000000;
test('new character starts penniless and one action earns one euro',()=>{
 assert.equal(typeof E.createState,'function'); const s=E.createState(T);
 assert.equal(s.cash,0); assert.equal(E.act(s,'earn',null,T).ok,true); assert.equal(s.cash,1);
 assert.equal(E.act(s,'earn',null,T+10).ok,false);
});
test('cannot buy without money; owned objects cannot be bought twice',()=>{
 const s=E.createState(T); assert.equal(E.act(s,'buy','bike',T).ok,false);
 s.cash=200; assert.equal(E.act(s,'buy','bike',T).ok,true); assert.equal(s.cash,0);
 s.cash=200; assert.equal(E.act(s,'buy','bike',T).ok,false);
});
test('rented bike pays proportionally and cannot be sold or used for delivery',()=>{
 const s=E.createState(T); s.cash=500; E.act(s,'buy','clothes',T); E.act(s,'buy','bike',T);
 E.act(s,'rent','bike',T); const before=s.cash;
 E.advance(s,T+H,{offline:true}); assert.ok(Math.abs(s.cash-before-11)<1e-6);
 assert.equal(E.act(s,'sell','bike',T+H).ok,false);
 assert.equal(E.act(s,'delivery',null,T+H).ok,false);
 E.act(s,'use','bike',T+H); assert.equal(E.act(s,'delivery',null,T+H).ok,true);
});
test('buy and sell cannot create money',()=>{
 const s=E.createState(T); s.cash=200; E.act(s,'buy','bike',T); E.act(s,'sell','bike',T);
 assert.equal(s.cash,120); assert.equal(s.assets.bike,undefined);
});
test('offline time accrues once, backwards clock never pays twice',()=>{
 const s=E.createState(T); E.advance(s,T+H,{offline:true}); assert.equal(Math.round(s.cash),1);
 E.advance(s,T+H,{offline:true}); E.advance(s,T,{offline:true}); E.advance(s,T+H,{offline:true});
 assert.equal(Math.round(s.cash),1);
});
test('long absence is capped and needs stay within survivable bounds',()=>{
 const s=E.createState(T); const r=E.advance(s,T+1000*H,{offline:true});
 assert.equal(r.hours,72); assert.equal(r.capped,true); assert.ok(s.health>=10);
 assert.ok(s.energy<=100); assert.ok(s.cash>=0); assert.equal(s.lastTime,T+1000*H);
});
test('automatic routine respects protected cash and daily budget',()=>{
 const s=E.createState(T); s.cash=51; s.food=10;
 s.routine={food:'balanced',lodging:true,care:true,budget:5,reserve:50};
 E.advance(s,T+H,{offline:true}); assert.ok(s.cash>=50-1e-8); assert.ok(Math.abs(s.spent-2)<1e-8);
 const a=E.createState(T); a.cash=1000; a.food=10; a.health=20;
 a.routine={food:'balanced',lodging:true,care:true,budget:5,reserve:0};
 E.advance(a,T+H,{offline:true}); assert.ok(a.spent<=5); assert.ok(a.spent>0);
});
test('free aid rescues a depleted player without creating saleable assets',()=>{
 const s=E.createState(T); s.food=0; s.energy=0; s.health=10;
 assert.equal(E.act(s,'aid',null,T).ok,true); assert.ok(s.food>0); assert.ok(s.energy>0);
 assert.equal(s.cash,0); assert.equal(E.act(s,'earn',null,T+1000).ok,true);
});
test('housing rental removes its sleep benefit; selling chooses remaining home',()=>{
 const s=E.createState(T); s.cash=100000; E.act(s,'buy','room',T);
 assert.equal(E.home(s).id,'room'); E.act(s,'rent','room',T); assert.equal(E.home(s),null);
 E.act(s,'use','room',T); E.act(s,'sell','room',T); assert.equal(E.home(s),null);
});
test('restore roundtrip preserves progress and rejects damaged data',()=>{
 const s=E.createState(T); s.cash=125; s.profile.name='Luna';
 const r=E.restore(JSON.stringify(s),T); assert.equal(r.cash,125); assert.equal(r.profile.name,'Luna');
 assert.throws(()=>E.restore('{',T)); assert.throws(()=>E.restore(JSON.stringify({...s,cash:-1}),T));
 assert.throws(()=>E.restore(JSON.stringify({...s,assets:{unknown:'rent'}}),T));
});
test('restore rejects unknown profile and routine fields before they can break forms',()=>{
 const a=E.createState(T);a.routine.extra=true;
 assert.throws(()=>E.restore(JSON.stringify(a)));
 const b=E.createState(T);b.profile.extra='oops';
 assert.throws(()=>E.restore(JSON.stringify(b)));
});
