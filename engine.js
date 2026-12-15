/* Pure simulation shared by the local game and Node tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GameEngine=api;})(globalThis,function(){
 'use strict';
 const H=3600000,DAY=24*H,MAX_HOURS=72;
 const JOBS={store:45,delivery:{bike:65,ebike:90,motorbike:120,car:180},energy:3,food:2,cooldown:10000};
 const REST={street:20,sheltered:50};
 const CATALOG=[
  {id:'clothes',name:'Ropa de segunda mano',price:25,rate:0,kind:'personal',icon:'shirt',desc:'Un comienzo digno. Desbloquea los trabajos del barrio.'},
  {id:'scooter',name:'Patinete',price:90,rate:4,kind:'vehicle',icon:'scooter',desc:'Pequeño, práctico y tuyo. Alquílalo para recibir ingresos.'},
  {id:'bike',name:'Bicicleta urbana',price:200,rate:10,kind:'vehicle',icon:'bike',desc:'Tu primer salto. Úsala para hacer repartos o ponla en alquiler.'},
  {id:'room',name:'Habitación modesta',price:650,rate:18,kind:'home',icon:'home',desc:'Tu primer refugio. Derecho de uso transferible; recuperas 50 de energía/h.'},
  {id:'ebike',name:'Bicicleta eléctrica',price:1400,rate:25,kind:'vehicle',icon:'bike',desc:'Más lejos, con menos esfuerzo. Repartos de 90 €.'},
  {id:'motorbike',name:'Moto de ciudad',price:3200,rate:45,kind:'vehicle',icon:'bike',desc:'Abre nuevas rutas. Repartos de 120 €.'},
  {id:'studio',name:'Estudio luminoso',price:12000,rate:65,kind:'home',icon:'home',desc:'Un espacio propio, con cocina y luz natural.'},
  {id:'car',name:'Coche compacto',price:18000,rate:90,kind:'vehicle',icon:'car',desc:'Transporte y encargos de 180 €, o ingresos por alquiler.'},
  {id:'flat',name:'Piso en el centro',price:95000,rate:420,kind:'home',icon:'home',desc:'La ciudad empieza a sentirse como tu casa.'},
  {id:'house',name:'Casa con jardín',price:350000,rate:1600,kind:'home',icon:'home',desc:'Espacio para respirar. Tu siguiente vida.'},
  {id:'building',name:'Edificio residencial',price:1800000,rate:8500,kind:'business',icon:'city',desc:'De tener una casa a gestionar muchas.'},
  {id:'company',name:'Grupo empresarial',price:25000000,rate:150000,kind:'business',icon:'city',desc:'Empresas y servicios que trabajan a escala global.'},
  {id:'island',name:'Isla privada',price:300000000,rate:2400000,kind:'home',icon:'world',desc:'Un horizonte propio. El mundo está un poco más cerca.'},
  {id:'world',name:'El planeta entero',price:10000000000,rate:50000000,kind:'home',icon:'world',desc:'La meta fantástica de tu historia. De cero a todo.'}
 ];
 const ITEMS=Object.fromEntries(CATALOG.map(x=>[x.id,x]));
 const MEALS={cheap:{name:'Bocadillo',cost:3,food:25,health:0},balanced:{name:'Menú equilibrado',cost:8,food:50,health:2},cooked:{name:'Comida casera',cost:5,food:50,health:3}};
 const MILESTONES=[
  {id:'clothes',name:'Volver a empezar',description:'Consigue tu primera ropa.',reward:15},
  {id:'work',name:'Mi primer sueldo',description:'Completa un encargo de tienda o reparto.',reward:75},
  {id:'room',name:'Una puerta que cerrar',description:'Consigue tu primera vivienda.',reward:125},
  {id:'night',name:'Dormir bajo techo',description:'Acumula 8 horas de descanso con alojamiento.',reward:150},
  {id:'rent',name:'Mi dinero también trabaja',description:'Cobra 25 € de alquileres.',reward:100},
  {id:'savings',name:'Un pequeño colchón',description:'Llega a 1.500 € de efectivo.',reward:200},
  {id:'studio',name:'Mi propia cocina',description:'Compra el estudio luminoso.',reward:500}
 ];
 function extensions(now){return {selection:{home:null,vehicle:null},journey:{jobs:0,shelteredHours:0,rentalMoney:0,completed:[],claimed:[]},ledger:{since:now,income:{base:0,clicks:0,jobs:0,rent:0,rewards:0,sales:0},expenses:{purchases:0,food:0,care:0,hygiene:0,lodging:0}}};}
 const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));
 function createState(now=Date.now()) {return {version:1,created:now,lastTime:now,cash:0,earned:0,food:80,energy:85,health:100,hygiene:75,assets:{},resting:false,started:false,lastClick:0,lastWork:0,lastAid:0,spent:0,budgetDay:Math.floor(now/DAY),profile:{name:'Alex',sex:'boy',hair:'short',hairColor:'#49352c',skin:'#c88b68',face:'soft',body:'medium',height:175},routine:{food:'off',lodging:false,care:false,budget:20,reserve:10},...extensions(now)};}
 function selected(s,kind){const id=s.selection?.[kind];return id&&s.assets[id]==='use'&&ITEMS[id]?.kind===kind?ITEMS[id]:CATALOG.filter(a=>a.kind===kind&&s.assets[a.id]==='use').at(-1)||null;}
 function home(s){return selected(s,'home');}
 function vehicle(s){return selected(s,'vehicle');}
 function kitchen(s){return ['studio','flat','house','island','world'].includes(home(s)?.id);}
 function syncJourney(s){
  const conditions={clothes:!!s.assets.clothes,work:s.journey.jobs>0,room:CATALOG.some(a=>a.kind==='home'&&s.assets[a.id]),night:s.journey.shelteredHours>=8-1e-8,rent:s.journey.rentalMoney>=25-1e-8,savings:s.cash>=1500,studio:!!s.assets.studio};
  for(const m of MILESTONES)if(conditions[m.id]&&!s.journey.completed.includes(m.id))s.journey.completed.push(m.id);
 }
 function milestones(s){syncJourney(s);return MILESTONES.map(m=>({...m,complete:s.journey.completed.includes(m.id),claimed:s.journey.claimed.includes(m.id)}));}
 function finances(s){const income=Object.values(s.ledger.income).reduce((a,b)=>a+b,0),expenses=Object.values(s.ledger.expenses).reduce((a,b)=>a+b,0);return {income,expenses,net:income-expenses};}
 function income(s){return 1+CATALOG.reduce((n,a)=>n+(s.assets[a.id]==='rent'?a.rate:0),0);}
 function worth(s){return s.cash+CATALOG.reduce((n,a)=>n+(s.assets[a.id]?a.price*.6:0),0);}
 function addCash(s,n,category='clicks'){s.cash+=n;s.earned+=n;s.ledger.income[category]+=n;}
 function spend(s,n,category){s.cash-=n;s.ledger.expenses[category]+=n;}
 function autoSpend(s,cost,category){if(s.cash-cost+1e-9<s.routine.reserve||s.spent+cost>s.routine.budget+1e-9)return false;spend(s,cost,category);s.spent+=cost;return true;}
 function advance(s,now=Date.now(),options={}){
  if(!Number.isFinite(now)||now<=s.lastTime)return {hours:0,income:0,expenses:0,energy:0,capped:false};
  const elapsed=now-s.lastTime,total=Math.min(elapsed,MAX_HOURS*H),start=s.lastTime;
  const report={hours:total/H,income:0,expenses:0,energy:-s.energy,capped:elapsed>total};
  let cursor=start,remaining=total;
  while(remaining>0){
   const day=Math.floor(cursor/DAY);if(s.budgetDay!==day){s.budgetDay=day;s.spent=0;}
   const ms=Math.min(remaining,60000,(day+1)*DAY-cursor),dt=ms/H;
   const rental=(income(s)-1)*dt,earnings=dt+rental;addCash(s,dt,'base');addCash(s,rental,'rent');s.journey.rentalMoney+=rental;report.income+=earnings;
   syncJourney(s); // Preserve a savings threshold before automatic expenses reduce cash.
   s.food=clamp(s.food-4*dt);s.hygiene=clamp(s.hygiene-2*dt);
   const isRest=options.offline||s.resting;
   if(isRest){
    const meal=MEALS[s.routine.food];
    if(meal&&s.food<45&&autoSpend(s,meal.cost,'food')){s.food=clamp(s.food+meal.food);s.health=clamp(s.health+meal.health,10);report.expenses+=meal.cost;}
    if(s.routine.care&&s.health<60&&autoSpend(s,12,'care')){s.health=clamp(s.health+25,10);report.expenses+=12;}
    let sheltered=!!home(s);
    if(!sheltered&&s.routine.lodging&&autoSpend(s,2*dt,'lodging')){sheltered=true;report.expenses+=2*dt;}
    if(sheltered)s.journey.shelteredHours+=dt;
    s.energy=clamp(s.energy+(sheltered?REST.sheltered:REST.street)*dt);
   }else s.energy=clamp(s.energy-2*dt);
   const damage=(s.food<15?3:0)+(s.hygiene<15?1:0);
   s.health=clamp(s.health-damage*dt+(s.food>65&&isRest?.4*dt:0),10);
   cursor+=ms;remaining-=ms;
  }
  s.lastTime=now;report.energy+=s.energy;syncJourney(s);return report;
 }
 function act(s,type,id,now=Date.now()){
  advance(s,now);const fail=message=>({ok:false,message}),ok=message=>{syncJourney(s);return {ok:true,message};};
  if(type==='claim'){
   const m=milestones(s).find(m=>m.id===id);if(!m||!m.complete)return fail('Este objetivo todavía está pendiente.');
   if(m.claimed)return fail('Esta recompensa ya está cobrada.');s.journey.claimed.push(id);addCash(s,m.reward,'rewards');return ok(m.name+' · +'+m.reward+' €');
  }
  if(type==='earn'){
   if(s.resting)return fail('Termina de descansar para hacer recados.');
   if(now-s.lastClick<250)return fail('Un recado cada cuarto de segundo.');
   if(s.energy<.15||s.food<.06)return fail('Necesitas comer y descansar. La ayuda del barrio es gratuita.');
   s.lastClick=now;s.energy=clamp(s.energy-.15);s.food=clamp(s.food-.06);addCash(s,1);return ok('+1 € · Un pequeño paso.');
  }
  if(type==='rest'){s.resting=!s.resting;return ok(s.resting?'Descansando. Tu rutina está activa.':'De nuevo en marcha.');}
  if(type==='aid'){
   if(s.food>=35&&s.energy>=25&&s.health>=35)return fail('La ayuda está reservada para cuando la necesites.');
   if(now-s.lastAid<60000)return fail('La ayuda vuelve a estar disponible en un minuto.');
   s.food=Math.max(s.food,45);s.energy=Math.max(s.energy,35);s.health=Math.max(s.health,40);s.lastAid=now;return ok('El barrio te ayuda: comida, descanso y cuidados básicos.');
  }
  if(type==='work'||type==='delivery'){
   if(s.resting)return fail('Termina de descansar antes de trabajar.');
   if(!s.assets.clothes)return fail('Necesitas ropa para este trabajo.');
   if(now-s.lastWork<JOBS.cooldown)return fail('El siguiente encargo estará listo en unos segundos.');
   if(s.energy<JOBS.energy||s.food<JOBS.food||s.health<20)return fail('Necesitas comer, descansar o cuidarte antes de trabajar.');
   let pay=JOBS.store;
   if(type==='delivery'){
    const v=vehicle(s)?.id;
    if(!JOBS.delivery[v])return fail('Elige una bici, moto o coche disponible en Mi patrimonio.');
    pay=JOBS.delivery[v];
   }
   addCash(s,pay,'jobs');s.journey.jobs++;s.energy-=JOBS.energy;s.food-=JOBS.food;s.lastWork=now;return ok('Encargo terminado · +'+pay+' €');
  }
  if(type==='meal'){
   const m=MEALS[id];if(!m)return fail('Comida desconocida.');
   if(id==='cooked'&&!kitchen(s))return fail('Necesitas vivir en un estudio o vivienda con cocina.');
   if(s.food>=100)return fail('Ya has comido suficiente.');if(s.cash<m.cost)return fail('No tienes suficiente dinero.');
   spend(s,m.cost,'food');s.food=clamp(s.food+m.food);s.health=clamp(s.health+m.health,10);return ok(m.name+' · Te sientes mejor.');
  }
  if(type==='care'||type==='shower'){
   const cost=type==='care'?12:4,key=type==='care'?'health':'hygiene';
   if(s[key]>=100)return fail('No lo necesitas ahora.');if(s.cash<cost)return fail('No tienes suficiente dinero.');
   spend(s,cost,type==='care'?'care':'hygiene');s[key]=clamp(s[key]+(type==='care'?25:60));return ok(type==='care'?'Has recibido cuidados básicos.':'Una ducha y un nuevo comienzo.');
  }
  const a=ITEMS[id];if(!a)return fail('Objeto desconocido.');
  if(type==='buy'){
   if(s.assets[id])return fail('Ya tienes esta propiedad.');if(s.cash<a.price)return fail('Todavía te faltan '+Math.ceil(a.price-s.cash)+' €.');
   spend(s,a.price,'purchases');s.assets[id]='use';return ok('Ahora tienes: '+a.name+'. Elige dónde vivir y qué conducir en Mi patrimonio.');
  }
  if(!s.assets[id])return fail('No tienes esta propiedad.');
  if(type==='select'){if(!['home','vehicle'].includes(a.kind)||s.assets[id]!=='use')return fail('Solo puedes elegir viviendas o vehículos disponibles.');s.selection[a.kind]=id;return ok(a.kind==='home'?'Ahora vives en: '+a.name+'.':'Tu vehículo: '+a.name+'.');}
  if(type==='rent'){if(!a.rate)return fail('Este objeto no se alquila.');s.assets[id]='rent';if(s.selection[a.kind]===id)s.selection[a.kind]=null;return ok(a.name+' en alquiler.');}
  if(type==='use'){s.assets[id]='use';return ok(a.name+' disponible para ti.');}
  if(type==='sell'){if(s.assets[id]==='rent')return fail('Retira el alquiler antes de vender.');addCash(s,a.price*.6,'sales');delete s.assets[id];if(s.selection[a.kind]===id)s.selection[a.kind]=null;return ok('Vendido por '+a.price*.6+' €.');}
  return fail('Acción desconocida.');
 }
 function restore(raw,now=Date.now()){
  const s=typeof raw==='string'?JSON.parse(raw):raw;
  const invalid=()=>{throw new Error('La partida no tiene un formato válido. Conserva una copia del archivo.');};
  if(!s||s.version!==1)invalid();
  for(const k of ['created','lastTime','cash','earned','food','energy','health','hygiene','lastClick','lastWork','lastAid','spent','budgetDay'])if(!Number.isFinite(s[k])||s[k]<0||s[k]>Number.MAX_SAFE_INTEGER)invalid();
  for(const k of ['food','energy','health','hygiene'])if(s[k]>100)invalid();
  if(!s.assets||typeof s.assets!=='object'||Array.isArray(s.assets))invalid();
  for(const [id,status]of Object.entries(s.assets))if(!Object.hasOwn(ITEMS,id)||!['use','rent'].includes(status)||(status==='rent'&&!ITEMS[id].rate))invalid();
  const p=s.profile,r=s.routine;if(!p||!r)invalid();
  const schema=createState(now);
  for(const key of Object.keys(p))if(!Object.hasOwn(schema.profile,key))invalid();
  for(const key of Object.keys(r))if(!Object.hasOwn(schema.routine,key))invalid();
  if(typeof p.name!=='string'||p.name.length>24||!['boy','girl'].includes(p.sex)||!['short','long','curly','bald'].includes(p.hair)||!['soft','angular'].includes(p.face)||!['slim','medium','broad'].includes(p.body)||!Number.isFinite(p.height)||p.height<150||p.height>205)invalid();
  for(const k of ['hairColor','skin'])if(!/^#[0-9a-f]{6}$/i.test(p[k]))invalid();
  if(!['off','cheap','balanced'].includes(r.food)||typeof r.lodging!=='boolean'||typeof r.care!=='boolean')invalid();
  for(const k of ['budget','reserve'])if(!Number.isFinite(r[k])||r[k]<0||r[k]>1e12)invalid();
  if(typeof s.started!=='boolean'||typeof s.resting!=='boolean')invalid();
  const extra=['selection','journey','ledger'];const count=extra.filter(k=>Object.hasOwn(s,k)).length;
  if(count===0){Object.assign(s,extensions(now));if(s.lastWork>0)s.journey.jobs=1;}else{
   if(count!==3)invalid();const x=s.selection,j=s.journey,l=s.ledger,template=extensions(now);
   if(!x||!j||!l||typeof x!=='object'||typeof j!=='object'||typeof l!=='object')invalid();
   for(const kind of ['home','vehicle'])if(x[kind]!==null&&(!Object.hasOwn(ITEMS,x[kind])||ITEMS[x[kind]].kind!==kind||s.assets[x[kind]]!=='use'))invalid();
   for(const k of ['jobs','shelteredHours','rentalMoney'])if(!Number.isFinite(j[k])||j[k]<0||j[k]>Number.MAX_SAFE_INTEGER)invalid();
   for(const k of ['completed','claimed'])if(!Array.isArray(j[k])||new Set(j[k]).size!==j[k].length||j[k].some(id=>!MILESTONES.some(m=>m.id===id)))invalid();
   if(j.claimed.some(id=>!j.completed.includes(id)))invalid();
   if(!Number.isFinite(l.since)||l.since<0)invalid();
   for(const group of ['income','expenses']){if(!l[group]||Object.keys(l[group]).length!==Object.keys(template.ledger[group]).length)invalid();for(const key of Object.keys(template.ledger[group]))if(!Number.isFinite(l[group][key])||l[group][key]<0||l[group][key]>Number.MAX_SAFE_INTEGER)invalid();}
  }
  syncJourney(s);
  return JSON.parse(JSON.stringify(s));
 }
 return {CATALOG,ITEMS,MEALS,H,MAX_HOURS,JOBS,REST,MILESTONES,createState,home,vehicle,kitchen,milestones,finances,income,worth,advance,act,restore};
});
