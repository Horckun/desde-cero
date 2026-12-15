(function(){
 'use strict';
 const E=GameEngine,A=GameArt,KEY='desde-cero-save-v1',LOCK='desde-cero-lock-v1';
 const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:n>=10000?0:2}).format(n);
 const owner=globalThis.crypto?.randomUUID?.()||String(Math.random()),titles={life:'Mi vida',market:'Mercado',assets:'Mi patrimonio',routine:'Mi rutina'};
 let s,tab='life',filter='all',blocked=false,storageOK=true,damaged=false,leaving=false,toastTimer,sceneKey='',lastFrame=Date.now(),confirmAction=null;
 function warn(text){$('storage-warning').hidden=false;$('storage-warning').textContent=text;}
 function storageGet(key){try{return localStorage.getItem(key);}catch{storageOK=false;warn('El navegador no permite guardar aquí. Puedes jugar, pero exporta tu partida antes de cerrar.');return null;}}
 function claim(){
  // Recheck the lease even after a transient storage failure.
  try{const lock=JSON.parse(storageGet(LOCK)||'null');if(lock&&lock.owner!==owner&&Date.now()-lock.time<15000){blocked=true;$('lock-overlay').hidden=false;return false;}localStorage.setItem(LOCK,JSON.stringify({owner,time:Date.now()}));return true;}
  catch{storageOK=false;warn('No se puede asegurar el guardado. Usa una sola pestaña y exporta una copia antes de salir.');return true;}
 }
 function save(){
  if(blocked||damaged||!s?.started)return;
  if(!claim())return;
  try{localStorage.setItem(KEY,JSON.stringify(s));if(!storageOK){storageOK=true;$('storage-warning').hidden=true;}$('save-status').textContent='Guardado local · Ahora';}
  catch{storageOK=false;$('save-status').textContent='Sin guardar';warn('No se ha podido guardar. Exporta tu partida desde Mi rutina antes de cerrar.');}
 }
 function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2600);}
 function showConfirm(title,message,action){$('confirm-title').textContent=title;$('confirm-message').textContent=message;confirmAction=action;$('confirm-dialog').showModal();}
 function refreshIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=A.icon(el.dataset.icon));}
 function setTab(next){if(!titles[next])return;tab=next;document.body.classList.toggle('portfolio-open',next==='assets');document.querySelector('.balance>span').textContent=next==='assets'?'EFECTIVO PARA GASTAR':'DINERO DISPONIBLE';document.querySelector('.app-shell').scrollTop=0;document.querySelectorAll('.tab-panel').forEach(el=>el.hidden=el.id!==next+'-panel');document.querySelectorAll('.nav-item').forEach(el=>{const active=el.dataset.tab===next;el.classList.toggle('active',active);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});$('page-title').textContent=titles[next];render();}
 function settle(){if(blocked||!s.started||document.hidden)return;E.advance(s,Date.now());}
 function pop(event){const el=document.createElement('span');el.className='cash-pop';el.textContent='+1 €';const r=$('earn-button').getBoundingClientRect();el.style.left=(event?.clientX||r.right-50)+'px';el.style.top=(event?.clientY||r.top+10)+'px';document.body.append(el);setTimeout(()=>el.remove(),750);}
 function doAction(type,id,event){
  if(blocked||leaving||!s.started)return;
  if(!claim())return;
  if(type==='sell'){const a=E.ITEMS[id];showConfirm('Vender '+a.name,'Recibirás '+money(a.price*.6)+'. Perderás sus ventajas hasta que vuelvas a comprarlo.',()=>execute(type,id,event));return;}
  execute(type,id,event);
 }
 function execute(type,id,event){const result=E.act(s,type,id,Date.now());if(result.ok&&type==='earn')pop(event);else toast(result.message);save();render();if(result.ok&&id==='world'&&type==='buy')showConfirm('De cero al mundo entero.','Has alcanzado la meta de esta primera edición. Tu historia queda guardada y puedes seguir gestionando tus propiedades.',()=>{});}
 function goal(){const milestones=['clothes','bike','room','ebike','motorbike','studio','car','flat','house','building','company','island','world'];return E.ITEMS[milestones.find(id=>!s.assets[id])];}
 function renderJourney(){
  replaceCards('journey-grid',E.milestones(s).map(m=>{
   const detail=m.id==='night'?Math.min(8,s.journey.shelteredHours).toFixed(1)+' / 8 horas':m.id==='rent'?money(Math.min(25,s.journey.rentalMoney))+' / 25 €':m.id==='savings'?money(Math.min(1500,s.cash))+' / 1.500 €':m.id==='studio'?money(Math.min(12000,s.cash))+' / 12.000 €':'';
   return `<article class="journey-card ${m.claimed?'claimed':m.complete?'ready':''}"><div class="journey-top">${A.icon(m.claimed?'sun':m.complete?'spark':'home')}<span>${m.claimed?'COMPLETADO':m.complete?'RECOMPENSA DISPONIBLE':'TU PRÓXIMO PASO'}</span></div><h3>${m.name}</h3><p>${m.description}</p><small>${m.complete?'Logro conseguido':detail||'A tu ritmo'}</small><button class="${m.complete&&!m.claimed?'primary-button':'soft-button'}" data-action="claim" data-id="${m.id}" ${!m.complete||m.claimed?'disabled':''}>${m.claimed?'✓ Recompensa cobrada':'Cobrar '+money(m.reward)}</button></article>`;
  }).join(''));
 }
 function renderFinances(){
  const f=E.finances(s);$('finance-income').textContent=money(f.income);$('finance-expenses').textContent=money(f.expenses);$('finance-net').textContent=money(f.net);
  $('finance-since').textContent='Registro desde '+new Date(s.ledger.since).toLocaleDateString('es-ES')+'. Incluye compras y ventas; no reconstruye gastos antiguos ni representa tu saldo total.';
  const labels={base:'Ingreso base',clicks:'Recados',jobs:'Trabajos',rent:'Alquileres',rewards:'Recompensas',sales:'Ventas',purchases:'Compras de propiedades',food:'Comida',care:'Cuidados',hygiene:'Higiene',lodging:'Alojamiento temporal'};
  $('finance-breakdown').innerHTML=['income','expenses'].map(group=>'<div><h3>'+(group==='income'?'Ingresos':'Gastos')+'</h3>'+Object.entries(s.ledger[group]).map(([key,value])=>'<p><span>'+labels[key]+'</span><b>'+money(value)+'</b></p>').join('')+'</div>').join('');
  $('selected-home').textContent='Vivienda: '+(E.home(s)?.name||'En la calle');$('selected-vehicle').textContent='Vehículo: '+(E.vehicle(s)?.name||'A pie');
 }
 function render(){
  $('cash').textContent=money(s.cash);$('income').textContent='+'+money(E.income(s))+' / hora';
  $('edit-character').textContent=s.profile.name.trim().slice(0,1).toUpperCase()||'A';
  const h=E.home(s),chapter=s.assets.world?5:s.assets.building||s.assets.company?4:h?3:s.assets.clothes?2:1;
  $('chapter').textContent=['','CAPÍTULO 01 · UN NUEVO COMIENZO','CAPÍTULO 02 · ENCONTRAR TU CAMINO','CAPÍTULO 03 · UN LUGAR EN EL MUNDO','CAPÍTULO 04 · PENSAR EN GRANDE','CAPÍTULO 05 · EL MUNDO ES TUYO'][chapter];
  $('greeting').textContent=chapter===1?'Tu próxima vida empieza aquí.':chapter===5?'De cero al mundo entero.':'Paso a paso, '+(s.profile.name.trim()||'Alex')+'.';
  $('subtitle').textContent=chapter===1?'No tienes mucho. Pero tienes todo por delante.':'Lo que construyes hoy cambia tu mañana.';
  $('location').textContent=h?h.name:'El barrio · En la calle';$('scene-title').textContent=s.resting?'Un momento para respirar.':h?'Un lugar que puedes llamar tuyo.':'De aquí, hacia arriba.';
  const key=JSON.stringify([s.profile,s.assets,s.resting,s.selection]);if(key!==sceneKey){$('scene').innerHTML=A.scene(s);sceneKey=key;}
  const needs=[['food','Saciedad','food','#b9a36d'],['energy','Energía','energy','#93ac74'],['health','Salud','heart','#8eaf9c'],['hygiene','Higiene','drop','#8caaac']];
  $('needs').innerHTML=needs.map(([key,name,icon,color])=>`<div class="need" style="--meter:${s[key]<25?'#c68167':color}"><div class="need-top">${A.icon(icon)}<span>${name}</span><b>${Math.floor(s[key])}<span class="muted"> / 100</span></b></div><div class="progress-track" role="meter" aria-label="${name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.floor(s[key])}"><div style="width:${s[key]}%"></div></div></div>`).join('');
  $('rest-button').textContent=s.resting?'Despertar':'Descansar';$('earn-button').disabled=s.resting||s.energy<.15||s.food<.06;
  $('work-hint').textContent=s.resting?(!h&&s.routine.lodging?'Descanso: 50/h con alojamiento pagado; 20/h si no alcanza.':'Descansando · '+(h?E.REST.sheltered:E.REST.street)+' energía/h'):'−0,15 energía · −0,06 saciedad';
  const wait=Math.max(0,Math.ceil((E.JOBS.cooldown-(Date.now()-s.lastWork))/1000));
  $('work-status').textContent=!s.assets.clothes?'Necesitas ropa':wait?'Próximo encargo en '+wait+' s':'Disponible · Un encargo breve';
  const chosen=E.vehicle(s);const v=chosen&&E.JOBS.delivery[chosen.id]?chosen.id:null;
  $('delivery-status').textContent=!s.assets.clothes?'Necesitas ropa':!v?'Necesitas un vehículo disponible':wait?'Próximo encargo en '+wait+' s':'Disponible · '+E.ITEMS[v].name;
  $('delivery-pay').textContent='+'+(E.JOBS.delivery[v]||E.JOBS.delivery.bike)+' €';
  $('store-pay').textContent='+'+E.JOBS.store+' €';
  const g=goal();$('goal-title').textContent=g?g.name:'Has llegado al mundo entero';$('goal-description').textContent=g?g.desc:'Tu historia continúa. Disfruta de lo que has construido.';$('goal-icon').innerHTML=A.icon(g?g.icon:'world');const pct=g?Math.min(100,s.cash/g.price*100):100;$('goal-progress').style.width=pct+'%';$('goal-percent').textContent=Math.floor(pct)+' %';$('goal-amount').textContent=g?money(s.cash)+' de '+money(g.price):'Meta alcanzada';
  $('cook-button').hidden=!E.kitchen(s);$('cook-button').disabled=s.cash<5||s.food>=100;
  $('shower-button').disabled=s.cash<4||s.hygiene>=100;
  $('hygiene-hint').textContent=s.hygiene<15?'Higiene baja: pierdes 1 de salud/h. Una ducha recupera hasta 60 de higiene.':'+60 de higiene, hasta 100. La higiene baja 2 puntos/h.';
  if(tab==='life')renderJourney();if(tab==='market')renderMarket();if(tab==='assets')renderAssets();
  $('routine-summary').textContent='Ingresos actuales: '+money(E.income(s))+'/h. Presupuesto automático: '+money(s.routine.budget)+'/día. Reserva protegida: '+money(s.routine.reserve)+'.';
 }
 // Cards refresh as balances change. Restore keyboard focus by semantic action,
 // not by DOM position (buying/selling can remove or disable the old control).
 function replaceCards(id,html){
  const container=$(id),active=document.activeElement;
  const key=container.contains(active)&&active.tagName==='BUTTON'?{action:active.dataset.action,id:active.dataset.id,tab:active.dataset.tab}:null;
  container.innerHTML=html;
  if(key){const buttons=[...container.querySelectorAll('button')];
   const next=buttons.find(b=>!b.disabled&&b.dataset.action===key.action&&b.dataset.id===key.id&&b.dataset.tab===key.tab)
    ||buttons.find(b=>!b.disabled&&b.dataset.id===key.id)||buttons.find(b=>!b.disabled);
   if(next)next.focus({preventScroll:true});
   else{container.tabIndex=-1;container.focus({preventScroll:true});}
  }
 }
 function itemCard(a,owned=false){const status=s.assets[a.id],isSelected=(a.kind==='home'?E.home(s):a.kind==='vehicle'?E.vehicle(s):null)?.id===a.id;if(owned)return ownedCard(a,status,isSelected);return `<article class="item-card"><div class="item-art">${A.icon(a.icon)}${status?'<span class="item-badge">'+(status==='rent'?'EN ALQUILER':isSelected?(a.kind==='home'?'VIVES AQUÍ':'VEHÍCULO ELEGIDO'):'DISPONIBLE')+'</span>':''}</div><h3>${a.name}</h3><p>${a.desc}</p><div class="item-price">${money(owned?a.price*.6:a.price)}</div><div class="item-rate">${owned?'Valor de reventa · ':''}${a.rate?'Alquiler neto +'+money(a.rate)+'/h':'Una inversión en ti'}</div><button class="primary-button" data-action="buy" data-id="${a.id}" ${status||s.cash<a.price?'disabled':''}>${status?'Ya lo tienes':s.cash<a.price?'Faltan '+money(a.price-s.cash):'Comprar'} <span>${status?'✓':'↗'}</span></button></article>`;}
 function renderMarket(){const essentials=[['cheap','Bocadillo',3,'+25 saciedad · Una solución sencilla.','meal','food'],['balanced','Menú equilibrado',8,'+50 saciedad y +2 salud.','meal','food'],['care','Cuidados básicos',12,'+25 salud · Sin simulación médica.','care','heart'],['shower','Ducha pública',4,'+60 higiene · Un nuevo comienzo.','shower','drop']];
  replaceCards('market-grid',(filter==='all'||filter==='personal'?essentials.map(([id,name,cost,desc,type,icon])=>`<article class="item-card"><div class="item-art">${A.icon(icon)}<span class="item-badge">CUIDARTE</span></div><h3>${name}</h3><p>${desc}</p><div class="item-price">${money(cost)}</div><div class="item-rate">Uso inmediato</div><button class="primary-button" data-action="${type}" data-id="${id}" ${s.cash<cost?'disabled':''}>Comprar <span>↗</span></button></article>`).join(''):'')+E.CATALOG.filter(a=>filter==='all'||a.kind===filter).map(a=>itemCard(a)).join(''));}
 function ownedCard(a,status,selected){
  const rented=status==='rent', selectable=['vehicle','home'].includes(a.kind);
  const control=(action,title,disabled=false)=>`<button class="soft-button" data-action="${action}" data-id="${a.id}" ${disabled?'disabled aria-describedby="reason-'+a.id+'"':''}>${title}</button>`;
  return `<article class="property-row"><div class="property-name">${A.icon(a.icon)}<div><h3>${a.name}</h3><p>Reventa ${money(a.price*.6)}${a.rate?' · '+(rented?'Cobras ':'Alquiler ')+money(a.rate)+'/h':''}</p></div></div>
  <div class="property-controls">${selectable&&!selected&&!rented?control('select',a.kind==='home'?'Vivir aquí':'Usar este vehículo'):''}
  ${a.rate?control(rented?'use':'rent',rented?'Retirar alquiler':'Poner en alquiler'):''}${control('sell','Vender',rented)}</div>
  ${rented?'<p class="sale-reason" id="reason-'+a.id+'">Retira el alquiler para vender este bien.</p>':''}</article>`;
 }
 let portfolioKey='';
 function renderAssets(){
  renderFinances();
  $('net-worth').textContent=money(E.worth(s));$('rental-income').textContent=money(E.income(s)-1)+'/h';
  const key=JSON.stringify([s.assets,s.selection]);if(key===portfolioKey)return;portfolioKey=key;
  const groups=[['En uso',[]],['En alquiler',[]],['Disponibles',[]]];
  for(const a of E.CATALOG){
   const status=s.assets[a.id];if(!status)continue;
   const active=a.id===E.home(s)?.id||a.id===E.vehicle(s)?.id||a.kind==='personal';
   groups[status==='rent'?1:active?0:2][1].push(ownedCard(a,status,active));
  }
  const html=groups.filter(([,items])=>items.length).map(([name,items])=>'<section><h2>'+name+' · '+items.length+'</h2>'+items.join('')+'</section>').join('');
  replaceCards('assets-grid',html||'<div class="empty-state"><h2>Tu primera compra aparecerá aquí.</h2><button class="primary-button" data-tab="market">Explorar el mercado ↗</button></div>');
  const row=document.activeElement.closest('.property-row');
  if(row)row.scrollIntoView({block:'nearest'});
 }
 function readProfile(){const f=$('character-form').elements;return {name:f.name.value.trim()||'Alex',sex:f.sex.value,face:f.face.value,hair:f.hair.value,body:f.body.value,hairColor:f.hairColor.value,skin:f.skin.value,height:Number(f.height.value)};}
 function updatePreview(){const p=readProfile();$('height-output').textContent=p.height+' cm';$('avatar-preview').innerHTML=A.preview(p,!!s.assets.clothes);}
 function editCharacter(){const f=$('character-form');for(const [k,v]of Object.entries(s.profile))f.elements[k].value=v;$('close-character').hidden=!s.started;$('start-button').innerHTML=s.started?'Guardar mi personaje <span>✓</span>':'Empezar mi historia <span>↗</span>';$('character-title').textContent=s.started?'Tu forma de ser tú.':'Empieza por ser tú.';updatePreview();$('character-dialog').showModal();}
 function fillRoutine(){const f=$('routine-form').elements;for(const[k,v]of Object.entries(s.routine)){if(typeof v==='boolean')f[k].checked=v;else f[k].value=v;}}
 function offlineSummary(report){if(report.hours<1/60)return;$('offline-duration').textContent='Han pasado '+(report.hours>=1?report.hours.toFixed(1)+' horas':Math.round(report.hours*60)+' minutos')+' de descanso y rutina.';$('offline-summary').innerHTML=`<div><small>Ingresos</small><strong>+${money(report.income)}</strong></div><div><small>Gastos</small><strong>−${money(report.expenses)}</strong></div><div><small>Energía</small><strong>+${Math.round(report.energy)}</strong></div>`;$('offline-limit').textContent=report.capped?'Ausencia larga: se han calculado las primeras 72 horas. El resto del tiempo no genera ingresos ni gastos.':'Tus gastos siguen tu configuración. No se han vendido propiedades ni generado deudas.';$('summary-dialog').showModal();}
 document.addEventListener('click',event=>{const b=event.target.closest('button');if(!b||b.disabled)return;if(b.dataset.tab)setTab(b.dataset.tab);if(b.dataset.action)doAction(b.dataset.action,b.dataset.id,event);if(b.dataset.filter){filter=b.dataset.filter;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));renderMarket();}});
 document.addEventListener('keydown',event=>{if(event.code==='Space'&&!event.repeat&&tab==='life'&&!document.querySelector('dialog[open]')&&!['INPUT','SELECT','TEXTAREA','BUTTON','A'].includes(event.target.tagName)){event.preventDefault();doAction('earn');}});
 $('character-form').addEventListener('input',updatePreview);
 $('character-form').addEventListener('submit',event=>{event.preventDefault();if(!claim())return;const first=!s.started;s.profile=readProfile();s.started=true;if(first){s.created=Date.now();s.lastTime=Date.now();}damaged=false;$('character-dialog').close();save();render();toast(first?'Tu historia empieza ahora. Primer objetivo: ropa por 25 €.':'Personaje actualizado.');});
 $('character-dialog').addEventListener('cancel',event=>{if(!s.started)event.preventDefault();});
 $('close-character').onclick=()=>{if(s.started)$('character-dialog').close();};
 $('edit-character').onclick=editCharacter;$('scene-edit').onclick=editCharacter;
 $('goal-market').onclick=()=>{filter='all';document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b.dataset.filter==='all'));setTab('market');};
 $('help-button').onclick=()=>$('help-dialog').showModal();$('close-help').onclick=()=>$('help-dialog').close();
 $('close-summary').onclick=$('continue-button').onclick=()=>$('summary-dialog').close();
 $('confirm-cancel').onclick=()=>{$('confirm-dialog').close();confirmAction=null;};$('confirm-ok').onclick=()=>{const action=confirmAction;confirmAction=null;$('confirm-dialog').close();action?.();};
 $('routine-form').addEventListener('submit',event=>{event.preventDefault();if(!claim())return;settle();const f=event.target.elements;s.routine={food:f.food.value,lodging:f.lodging.checked,care:f.care.checked,budget:Number(f.budget.value),reserve:Number(f.reserve.value)};save();render();$('routine-saved').textContent='Rutina guardada. Se aplicará al descansar o cerrar el juego.';toast('Tu rutina está preparada.');});
 function download(raw,name){const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 $('export-save').onclick=()=>{settle();save();download(JSON.stringify(s,null,2),'desde-cero-partida.json');toast('Copia de partida preparada.');};
 $('import-save').onclick=()=>$('import-file').click();
 $('import-file').onchange=async event=>{const file=event.target.files[0];event.target.value='';if(!file)return;if(file.size>1000000){toast('El archivo de partida es demasiado grande.');return;}try{const imported=E.restore(await file.text());showConfirm('Restaurar esta partida','Sustituirá la partida de este navegador. Exporta antes la actual si quieres conservarla.',()=>{if(!claim())return;s=imported;damaged=false;const report=E.advance(s,Date.now(),{offline:true});s.resting=false;save();fillRoutine();render();if(s.started)offlineSummary(report);else editCharacter();toast('Partida restaurada.');});}catch{toast('No se ha podido leer la partida. Tu partida actual se conserva.');}};
 window.addEventListener('storage',event=>{if(event.key===LOCK&&event.newValue){try{const lock=JSON.parse(event.newValue);if(lock.owner!==owner){blocked=true;$('lock-overlay').hidden=false;}}catch{}}});
 document.addEventListener('visibilitychange',()=>{
  if(blocked||leaving||!s.started)return;
  if(document.hidden){E.advance(s,Date.now());save();}
  else{if(!claim())return;const report=E.advance(s,Date.now(),{offline:true});lastFrame=Date.now();save();render();if(!document.querySelector('dialog[open]'))offlineSummary(report);}
 });
 window.addEventListener('pagehide',()=>{leaving=true;if(!blocked){if(!document.hidden)settle();save();try{const lock=JSON.parse(localStorage.getItem(LOCK)||'null');if(lock?.owner===owner)localStorage.removeItem(LOCK);}catch{}}});
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
 const raw=storageGet(KEY);try{s=raw?E.restore(raw):E.createState();}catch{s=E.createState();damaged=true;warn('El guardado está dañado. No se sobrescribirá automáticamente. Descarga el original antes de iniciar otra partida.');const b=document.createElement('button');b.className='soft-button';b.textContent='Descargar guardado dañado';b.onclick=()=>download(raw,'desde-cero-original.json');$('storage-warning').append(document.createTextNode(' '),b);}
 refreshIcons();fillRoutine();const report=s.started?E.advance(s,Date.now(),{offline:true}):null;s.resting=false;render();
 if(claim()){if(s.started){save();offlineSummary(report);}else if(!damaged)editCharacter();}
 setInterval(()=>{if(blocked||!s.started||document.hidden)return;if(!claim())return;const now=Date.now();const wasAway=now-lastFrame>30000;const r=E.advance(s,now,{offline:wasAway});lastFrame=now;save();render();if(wasAway&&!document.querySelector('dialog[open]'))offlineSummary(r);},1000);
})();
