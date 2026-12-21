const $=s=>document.querySelector(s), $all=s=>[...document.querySelectorAll(s)];
const main=$('#main'), nav=$('#nav'), editor=$('#editor'), form=$('#form'), fields=$('#fields');
const STORAGE='mi-dia-personal-v1',SPORTS='mi-dia-deportes-v1',SPORT_CACHE='mi-dia-sports-cache-v1';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{alert('No se pudo guardar en este dispositivo.');return false}};
let items=read(STORAGE,[]);if(!Array.isArray(items))items=[];
const DEFAULT_SPORTS=['madrid','spain','f1','dodgers'];
let favorites=read(SPORTS,DEFAULT_SPORTS);if(!Array.isArray(favorites))favorites=DEFAULT_SPORTS.slice();
if(!read('mi-dia-spain-added',false)){favorites=[...new Set([...favorites,'spain'])];if(save(SPORTS,favorites))save('mi-dia-spain-added',true);}
const choreList=[['🛏️','Cambiar sábanas'],['🧺','Poner lavadora'],['👕','Tender la ropa'],['🧦','Doblar la ropa'],['🧹','Barrer'],['🫧','Fregar el suelo'],['🪜','Fregar las escaleras'],['🧽','Limpiar el baño'],['🍽️','Limpiar la cocina'],['🛋️','Limpiar el salón'],['🛌','Limpiar habitación principal'],['🛋️','Limpiar segunda habitación'],['🪟','Limpiar cristales'],['🪶','Quitar el polvo'],['🗑️','Sacar la basura'],['🛒','Hacer la compra'],['🧊','Limpiar el frigorífico'],['🚪','Ordenar armarios'],['🧻','Reponer productos']];
const kinds={task:['✅','Tareas'],appointment:['🩺','Citas'],plan:['🎈','Planes'],note:['📝','Notas'],owe:['💸','Debo'],owed:['💰','Me deben']};
const appointmentIcons=[['🩺','Médico'],['🦷','Dentista'],['👓','Oculista'],['💊','Farmacia'],['🧪','Análisis'],['💉','Vacuna'],['🏥','Hospital'],['🧠','Psicología'],['🦴','Fisioterapia'],['🩻','Radiografía'],['💇','Peluquería'],['💅','Manicura'],['✂️','Estética'],['🐾','Veterinario'],['🏦','Banco'],['📄','Documentos'],['⚖️','Abogado'],['🏛️','Administración'],['🚗','Taller'],['🛠️','Reparación'],['📚','Clase'],['💼','Trabajo'],['☎️','Llamada'],['📅','Otra cita']];
const planIcons=[['🍖','Barbacoa'],['🍿','Cine'],['🍽️','Comer fuera'],['☕','Café'],['🍕','Pizza'],['🍔','Hamburguesa'],['🍦','Helado'],['🎂','Cumpleaños'],['🎁','Regalos'],['🛍️','Compras'],['🎭','Teatro'],['🎵','Concierto'],['🎲','Juegos de mesa'],['🎮','Videojuegos'],['⚽','Fútbol'],['🏎️','Fórmula 1'],['🏖️','Playa'],['⛰️','Excursión'],['🚶','Paseo'],['✈️','Viaje'],['🚆','Tren'],['🧳','Vacaciones'],['👨‍👩‍👧‍👦','Familia'],['🎉','Fiesta']];
const iconsFor=k=>k==='appointment'?appointmentIcons:k==='plan'?planIcons:null;
const iconMarkup=i=>i==='🍖'?'<svg class="bbq-art" viewBox="0 0 42 42" aria-hidden="true"><path d="M8 16h26l-3 9q-10 10-20 0z" fill="#e96b52" stroke="#483747" stroke-width="2"/><path d="M7 16h28m-21 14-4 8m18-8 4 8m-19-3h16" stroke="#483747" stroke-width="2.4" stroke-linecap="round"/><path d="M13 11c-2-3 3-4 0-7m8 7c-2-3 3-4 0-7m8 7c-2-3 3-4 0-7" fill="none" stroke="#9984a6" stroke-width="2" stroke-linecap="round"/></svg>':esc(i);
const sportMeta={madrid:['RM','Real Madrid','https://a.espncdn.com/i/teamlogos/soccer/500/86.png'],spain:['🇪🇸','Selección Española',''],f1:['F1','Fórmula 1',''],dodgers:['LA','Dodgers','https://www.mlbstatic.com/team-logos/119.svg']};
const tz='Europe/Madrid', dayFmt=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'});
const isoDay=(date=new Date())=>{const parts=dayFmt.formatToParts(date);return ['year','month','day'].map(t=>parts.find(p=>p.type===t)?.value).join('-')};
const today=()=>isoDay(new Date()),dayDate=d=>new Date(d+'T12:00:00Z'),dayShift=(d,n)=>{let v=dayDate(d);v.setUTCDate(v.getUTCDate()+n);return v.toISOString().slice(0,10)};
const fmtDate=d=>new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(dayDate(d)).replace(/^./u,c=>c.toLocaleUpperCase('es-ES'));
const monday=d=>dayShift(d,-((dayDate(d).getUTCDay()+6)%7));
const fmtMonth=d=>new Intl.DateTimeFormat('es-ES',{month:'long',year:'numeric',timeZone:'UTC'}).format(dayDate(d+'-01'));
const eventDay=e=>e.at?isoDay(new Date(e.at)):e.day;
const eventTime=e=>e.at?new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:tz}).format(new Date(e.at)):'Hora por confirmar';
const eur=n=>Number(n||0).toLocaleString('es-ES',{style:'currency',currency:'EUR'});
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let view='today',selected=today(),month=selected.slice(0,7),week=monday(today()),catalogExpanded=false,calendarFilter='all',sportFilter='all',taskFilter='all',showPaid=false,editing=null,kind='task',editorAllowed=Object.keys(kinds);
let sportsDB=read(SPORT_CACHE,{}),fallback=[],pending=new Map(),toastTimer;
const currentSports=()=>sportsDB[month+'|'+favorites.slice().sort().join(',')];
const sportsFor=(mo)=>{const entry=sportsDB[mo+'|'+favorites.slice().sort().join(',')];return (entry?.events||fallback.filter(e=>eventDay(e)?.slice(0,7)===mo)).filter(e=>favorites.includes(e.sport));};
const sportsOn=d=>sportsFor(d.slice(0,7)).filter(e=>eventDay(e)===d);
const eventsForDay=d=>items.filter(x=>x.date===d&&!['owe','owed'].includes(x.kind));
const debts=()=>items.filter(x=>['owe','owed'].includes(x.kind));
const moneyTotals=()=>({owe:debts().filter(x=>x.kind==='owe'&&!x.done).reduce((a,b)=>a+Number(b.amount),0),owed:debts().filter(x=>x.kind==='owed'&&!x.done).reduce((a,b)=>a+Number(b.amount),0)});
function notify(t){const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2300)}
function sportLogo(s){const [short,label,img]=sportMeta[s];return '<span class="sports-logo '+s+'" aria-label="'+esc(label)+'">'+short+(img?'<img src="'+img+'" alt="" loading="lazy" onerror="this.remove()">':'')+'</span>'}
function button(label,act,val,cls=''){return '<button type="button" class="'+cls+'" data-act="'+act+'" data-val="'+esc(val??'')+'">'+label+'</button>'}
function section(title,icon,cls,body,more=''){return '<section class="section '+cls+'"><div class="section-head"><span class="emoji" aria-hidden="true">'+icon+'</span><h2>'+esc(title)+'</h2>'+more+'</div>'+body+'</section>'}
function itemRow(x){
 const isTask=x.kind==='task',money=['owe','owed'].includes(x.kind),title=x.title||'Sin título';
 const note=[money?'':x.time,x.details].filter(Boolean).join(' · ');
 return '<article class="row '+(x.done?'done':'')+'">'+(isTask||money?'<button class="check" data-act="toggle" data-val="'+esc(x.id)+'" aria-label="'+(x.done?'Marcar pendiente':'Marcar '+(money?'liquidado':'hecho'))+'">'+(x.done?'✓':'')+'</button>':'<span class="type-icon">'+iconMarkup(x.icon||kinds[x.kind][0])+'</span>')+(isTask&&x.icon?'<span class="type-icon chore-row-icon">'+esc(x.icon)+'</span>':'')+'<div class="copy"><strong>'+esc(title)+'</strong>'+(note?'<small>'+esc(note)+'</small>':'')+'</div>'+(money?'<span class="money-amount '+(x.kind==='owed'?'pos':'neg')+'">'+eur(x.amount)+'</span>':'')+'<button class="edit" aria-label="Editar '+esc(title)+'" data-act="edit" data-val="'+esc(x.id)+'">✎</button></article>';
}
function sportRow(e){
 let st=e.status==='live'?'En directo':e.status==='final'?'Final':e.status==='postponed'?'Aplazado':e.at?eventTime(e):'Por confirmar';
 const score=e.score!=null?'<span class="score">'+esc(e.score)+'</span>':'';
 let label=e.sport==='f1'?(e.kind||'Carrera')+' · '+e.name:e.name;
 const state=sportsDB[eventDay(e)?.slice(0,7)+'|'+favorites.slice().sort().join(',')];
 const stale=state&&Date.now()-Date.parse(state.checked)>120000;
 if(stale&&e.status==='live')st='Último dato';
 if(e.status==='final'&&!score)st='Sin resultado';
 if(!e.status&&eventDay(e)<today())st=eventTime(e);
 return '<article class="row sport-row">'+sportLogo(e.sport)+'<div class="copy"><strong>'+esc(label)+'</strong><small>'+esc(e.league||sportMeta[e.sport][1])+'</small></div><div class="status '+(e.status||(!e.at?'pending':''))+'">'+(score?score+'<br>':'')+esc(st)+'</div></article>';
}
const empty=s=>'<p class="empty">'+esc(s)+'</p>';
function viewToday(){
 const list=eventsForDay(selected),isToday=selected===today();
 const appointments=list.filter(x=>['appointment','plan'].includes(x.kind)).sort((a,b)=>(a.time||'').localeCompare(b.time||'')),notes=list.filter(x=>x.kind==='note');
 const sp=sportsOn(selected);
 let h='<section class="hero"><div class="hero-copy"><h1>'+ (isToday?'Hoy':fmtDate(selected).split(',')[0])+'</h1><div class="date">'+esc(fmtDate(selected))+'</div></div><span class="hero-art" aria-hidden="true">🗓️</span><div class="controls">'+button('‹','shift',-1)+button('Hoy','today','')+button('›','shift',1)+'</div></section>';
 h+=section('Citas y planes','📅','appointment',appointments.length?appointments.map(itemRow).join(''):empty('No hay citas ni planes.'),button('+','new','appointment','tiny-add'));
 h+=section('Notas importantes','📝','note',notes.length?notes.map(itemRow).join(''):empty('No hay notas.'),button('+','new','note','tiny-add'));
 h+=section('Mis deportes','🏆','sport-section',sp.length?sp.map(sportRow).join(''):empty('No hay eventos confirmados para este día.'),button('Ver','nav','sports','refresh'))+sportsNotice(selected.slice(0,7));
 h+=weeklyHome();
 return h;
}
function weeklyHome(){
 const start=monday(today()),end=dayShift(start,6);
 const taskItems=items.filter(x=>x.kind==='task'&&x.date>=start&&x.date<=end).sort((a,b)=>a.date.localeCompare(b.date)||Number(a.done)-Number(b.done)||(a.time||'').localeCompare(b.time||''));
 let body='<p class="week-home-range">'+esc(fmtDate(start))+' · '+esc(fmtDate(end))+'</p>';
 let prev='';
 for(const x of taskItems){if(x.date!==prev){body+='<h3 class="week-home-day">'+esc(fmtDate(x.date))+'</h3>';prev=x.date;}body+=itemRow(x);}
 if(!taskItems.length)body+=empty('No tienes tareas para esta semana.');
 return section('Mi semana','✅','task week-home',body,button('Ver','nav','tasks','refresh'));
}
function monthControl(){return '<div class="month-head">'+button('‹','month',-1)+'<h2>'+esc(fmtMonth(month))+'</h2>'+button('›','month',1)+'</div>'}
function calendar(){
 let first=dayDate(month+'-01'),n=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate(),start=(first.getUTCDay()+6)%7;
 let h='<div class="cal">'+monthControl()+'<div class="grid">'+['L','M','X','J','V','S','D'].map(x=>'<span class="weekday">'+x+'</span>').join('');
 h+='<span class="day blank"></span>'.repeat(start);
 for(let i=1;i<=n;i++){let d=month+'-'+String(i).padStart(2,'0'),arr=eventsForDay(d),dots=[];
  if((calendarFilter==='all'||calendarFilter==='task')&&arr.some(x=>x.kind==='task'))dots.push('task');
  if((calendarFilter==='all'||calendarFilter==='appointment')&&arr.some(x=>['plan','appointment'].includes(x.kind)))dots.push('appointment');
  if((calendarFilter==='all'||calendarFilter==='note')&&arr.some(x=>x.kind==='note'))dots.push('note');
  if((calendarFilter==='all'||calendarFilter==='sport')&&sportsOn(d).length)dots.push('sport');
  h+='<button class="day'+(d===today()?' current':'')+(d===selected?' selected':'')+'" data-act="day" data-val="'+d+'" aria-label="'+esc(fmtDate(d))+'">'+i+'<span class="dots">'+dots.map(x=>'<i class="dot '+x+'"></i>').join('')+'</span></button>';
 }h+='</div></div>';
 const cats=[['all','Todo'],['task','Tareas'],['appointment','Citas y planes'],['note','Notas'],['sport','Deportes']];
 h+='<div class="filters">'+cats.map(([v,t])=>button(t,'calFilter',v,'chip '+(calendarFilter===v?'active':''))).join('')+'</div>';
 const list=eventsForDay(selected).filter(x=>calendarFilter==='all'||x.kind===calendarFilter||(calendarFilter==='appointment'&&x.kind==='plan'));
 let sp=['all','sport'].includes(calendarFilter)?sportsOn(selected):[];
 h+='<div class="subhead"><h2>'+esc(fmtDate(selected))+'</h2>'+button('+ Añadir','new','all','refresh')+'</div><div class="section">'+[...list.map(itemRow),...sp.map(sportRow)].join('')+(!list.length&&!sp.length?empty('No hay nada anotado para este día.'):'')+'</div>';
 return '<h1 class="page-title">Calendario</h1>'+h;
}
function tasksView(){
 const last=dayShift(week,6),weekTasks=items.filter(x=>x.kind==='task'&&x.date>=week&&x.date<=last),pending=weekTasks.filter(x=>!x.done);
 const labels=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
 let h='<h1 class="page-title">Tareas</h1><section class="week-banner task"><div class="month-head">'+button('‹','week',-1)+'<h2>Semana del '+week.slice(8)+' al '+last.slice(8)+'</h2>'+button('›','week',1)+'</div><small>'+esc(fmtDate(week))+' · '+esc(fmtDate(last))+'</small><div class="week-summary"><strong>'+pending.length+' pendientes</strong>'+button('Esta semana','weekToday','','chip')+'</div></section>';
 h+='<section class="section task"><div class="section-head"><span class="emoji">🏠</span><h2>Tareas de casa</h2>'+button(catalogExpanded?'Ver menos':'Ver todas','choreCatalog','','refresh')+'</div><div class="chore-grid">'+choreList.slice(0,catalogExpanded?choreList.length:5).map(([i,name],n)=>button('<span class="chore-icon" aria-hidden="true">'+i+'</span><span>'+esc(name)+'</span>','quickTask',n,'chore-tile')).join('')+button('<span class="chore-icon">＋</span><span>Otra tarea</span>','new','task','chore-tile custom')+'</div></section>';
 h+='<div class="subhead"><h2>Mi semana</h2>'+button(taskFilter==='pending'?'Ver hechas':'Solo pendientes','taskFilter',taskFilter==='pending'?'all':'pending','refresh')+'</div>';
 for(let i=0;i<7;i++){
  const d=dayShift(week,i),ls=weekTasks.filter(x=>x.date===d&&(taskFilter!=='pending'||!x.done)).sort((a,b)=>Number(a.done)-Number(b.done)||(a.time||'').localeCompare(b.time||''));
  h+='<section class="section day-tasks '+(d===today()?'is-today':'')+'"><div class="section-head"><span class="weekday-number">'+d.slice(8)+'</span><h2>'+labels[i]+(d===today()?' · Hoy':'')+'</h2>'+button('+','dayTask',d,'tiny-add')+'</div>'+ (ls.length?ls.map(itemRow).join(''):empty('Sin tareas'))+'</section>';
 }
 return h;
}
let quickIndex=null,quickSelected=new Set();
function quickRender(){
 const labels=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
 $('#quickTitle').textContent='Añadir tarea';
 $('#quickDays').innerHTML='<div class="quick-heading"><span class="chore-icon">'+choreList[quickIndex][0]+'</span><strong>'+esc(choreList[quickIndex][1])+'</strong></div><p class="page-sub">Elige uno o varios días</p><div class="quick-days">'+labels.map((label,i)=>{const d=dayShift(week,i);return '<button type="button" class="quick-day'+(quickSelected.has(d)?' active':'')+'" data-act="quickDay" data-val="'+d+'" aria-pressed="'+quickSelected.has(d)+'"><b>'+label+'</b><span>'+d.slice(8)+'</span></button>';}).join('')+'</div>';
 $('#quickSave').disabled=!quickSelected.size;$('#quickSave').textContent=quickSelected.size?'Añadir ('+quickSelected.size+')':'Añadir';
}
function quickOpen(n){quickIndex=Number(n);if(!choreList[quickIndex])return;quickSelected=new Set();quickRender();$('#taskPicker').showModal();$('#quickCancel').focus({preventScroll:true});}
$('#quickCancel').onclick=()=>$('#taskPicker').close();
$('#quickForm').onsubmit=e=>{e.preventDefault();if(quickIndex===null||!quickSelected.size)return;const [icon,title]=choreList[quickIndex],newTasks=[...quickSelected].filter(date=>!items.some(x=>x.kind==='task'&&x.title===title&&x.date===date)).map(date=>({id:crypto.randomUUID(),kind:'task',icon,title,date,time:'',details:'',amount:0,done:false}));const next=[...items,...newTasks];if(save(STORAGE,next)){items=next;$('#taskPicker').close();render();notify(newTasks.length?'Tareas añadidas.':'Ya estaban añadidas.')}};
function moneyView(){const t=moneyTotals(),ls=debts().filter(x=>showPaid||!x.done);return '<h1 class="page-title">Mi dinero</h1><div class="money-total"><div class="total neg"><small>Debo</small><strong>'+eur(t.owe)+'</strong></div><div class="total"><small>Me deben</small><strong>'+eur(t.owed)+'</strong></div></div><div class="controls">'+button('+ Debo','new','owe','refresh')+button('+ Me deben','new','owed','refresh')+'</div><div class="filters">'+button(showPaid?'Ocultar liquidados':'Ver liquidados','paid','','chip '+(showPaid?'active':''))+'</div>'+section('Dinero que debo','💸','money',ls.filter(x=>x.kind==='owe').map(itemRow).join('')||empty('No debes dinero anotado.'))+section('Dinero que me deben','💰','task',ls.filter(x=>x.kind==='owed').map(itemRow).join('')||empty('No tienes cobros anotados.'));}
function sportsNotice(mo){if(typeof globalThis.miDiaSports!=='function'||!favorites.length)return '';const entry=sportsDB[mo+'|'+favorites.slice().sort().join(',')];if(!entry||favorites.some(k=>!entry.states?.[k]||entry.states[k].mode==='fallback'))return '<p class="static-sport-note">Si la fuente no permite consultar desde el navegador, se muestran los eventos guardados que estén disponibles. No se garantiza el marcador en directo.</p>';return '';}
function sportsView(){
 const ls=sportsFor(month).filter(e=>sportFilter==='all'||e.sport===sportFilter).sort((a,b)=>(a.at||a.day).localeCompare(b.at||b.day));
 const info=currentSports(),checked=info?new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit',timeZone:tz}).format(new Date(info.checked)):'';
 let h='<h1 class="page-title">Deportes</h1><p class="page-sub">Horarios de España peninsular</p><div class="sport-filters">'+Object.keys(sportMeta).map(s=>button(sportLogo(s)+esc(sportMeta[s][1]),'favorite',s,favorites.includes(s)?'active':'')).join('')+'</div><div class="filters">'+[['all','Todos'],...Object.keys(sportMeta).filter(s=>favorites.includes(s)).map(s=>[s,sportMeta[s][1]])].map(([v,t])=>button(t,'sportFilter',v,'chip '+(sportFilter===v?'active':''))).join('')+'</div><div class="cal">'+monthControl()+'</div><div class="section-foot"><span>'+(checked?'Consultado a las '+checked:'Buscando eventos…')+'</span>'+button('Actualizar','refresh','','refresh')+'</div>'+sportsNotice(month);
 let prev='';for(const e of ls){const d=eventDay(e);if(d!==prev){h+='<h3 class="date-group">'+esc(fmtDate(d))+'</h3>';prev=d;}h+=sportRow(e)}
 if(!ls.length)h+='<div class="section">'+empty('No hay eventos confirmados este mes.')+'</div>';
 h+='<p class="sources">Fuentes: <a href="https://www.realmadrid.com/es-ES/football/first-team/schedule" target="_blank" rel="noopener">Real Madrid</a>, <a href="https://rfef.es/es/selecciones/seleccion-absoluta" target="_blank" rel="noopener">RFEF</a>, <a href="https://www.espn.com/soccer/team/_/id/86/real-madrid" target="_blank" rel="noopener">ESPN</a>, <a href="https://www.formula1.com/es-ES/racing/2027" target="_blank" rel="noopener">F1</a> y <a href="https://www.mlb.com/dodgers/schedule" target="_blank" rel="noopener">MLB</a>.</p>';
 return h;
}
function render(){
 nav.className='nav';nav.innerHTML=[['today','🏡','Hoy'],['cal','🗓️','Calendario'],['tasks','✅','Tareas'],['money','💶','Dinero'],['sports','🏆','Deportes']].map(([v,i,t])=>button('<strong aria-hidden="true">'+i+'</strong>'+t,'nav',v,v===view?'active':'')).join('');
 main.innerHTML=view==='today'?viewToday():view==='cal'?calendar():view==='tasks'?tasksView():view==='money'?moneyView():sportsView();
}
async function loadSports(mo,force=false){
 const key=mo+'|'+favorites.slice().sort().join(',');if(pending.has(key)||!favorites.length)return;
 const existing=sportsDB[key];if(!force&&existing&&Date.now()-Date.parse(existing.checked)<45000)return;
 pending.set(key,true);
 try{let v;if(typeof globalThis.miDiaSports==='function')v=await globalThis.miDiaSports(mo,favorites.slice().sort());else{const r=await fetch('./api/sports?month='+encodeURIComponent(mo)+'&sports='+favorites.join(','));if(!r.ok)throw Error();v=await r.json();}if(!Array.isArray(v.events))throw Error();
  sportsDB[key]=v;const keys=Object.keys(sportsDB);if(keys.length>36)delete sportsDB[keys[0]];try{localStorage.setItem(SPORT_CACHE,JSON.stringify(sportsDB))}catch{}
 }catch{if(!existing)sportsDB[key]={events:fallback.filter(e=>eventDay(e)?.slice(0,7)===mo&&favorites.includes(e.sport)),states:Object.fromEntries(favorites.map(k=>[k,{mode:'fallback'}])),checked:new Date().toISOString()};}
 finally{pending.delete(key);if(!['money','tasks'].includes(view))render()}
}
function changeMonth(n){let d=dayDate(month+'-01');d.setUTCMonth(d.getUTCMonth()+n);month=d.toISOString().slice(0,7);selected=month+'-01';render();loadSports(month);}
function go(v){view=v;if(v==='tasks'){week=monday(today());selected=today();}if(v==='today'){selected=today();month=selected.slice(0,7)}else if(v==='cal'||v==='sports')month=selected.slice(0,7);render();window.scrollTo(0,0);if(!['money','tasks'].includes(v))loadSports(month);}
function field(label,name,type,value,extra=''){return '<label class="field">'+label+'<input type="'+type+'" name="'+name+'" value="'+esc(value??'')+'" '+extra+'></label>'}
function fitEditor(){const v=window.visualViewport,h=v?.height||innerHeight;editor.style.setProperty('--dialog-top',Math.round((v?.offsetTop||0)+12)+'px');editor.style.setProperty('--dialog-h',Math.max(150,h-26)+'px')}
window.visualViewport?.addEventListener('resize',fitEditor);window.visualViewport?.addEventListener('scroll',fitEditor);window.addEventListener('resize',fitEditor);
function showEditor(k,id=null,day=null){
 editing=id?items.find(x=>x.id===id):null;kind=editing?.kind||(k==='all'?'appointment':k)||'task';
 editorAllowed=k==='all'?Object.keys(kinds):['appointment','plan'].includes(kind)?['appointment','plan']:[kind];$('#editorTitle').textContent=['owe','owed'].includes(kind)?(kind==='owe'?'Debo':'Me deben'):(editing?'Editar':'Añadir');$('#delete').hidden=!editing;$('#deleteConfirm').hidden=true;
 renderFields(editing||{date:day||(view==='tasks'?(today()>=week&&today()<=dayShift(week,6)?today():week):selected),time:''});fitEditor();if(!editor.open)editor.showModal();$('#cancel').focus({preventScroll:true});
}
function renderFields(x){
 const money=['owe','owed'].includes(kind),catalog=iconsFor(kind),picked=catalog?.some(([i])=>i===x.icon)?x.icon:catalog?.[0][0],two=editorAllowed.length===2&&editorAllowed.includes('appointment')&&editorAllowed.includes('plan'),opts=Object.entries(kinds).filter(([v])=>editorAllowed.includes(v)).map(([v,[i,t]])=>'<option value="'+v+'"'+(kind===v?' selected':'')+'>'+i+' '+t+'</option>').join('');
 $('#editorTitle').textContent=money?(kind==='owe'?'Debo':'Me deben'):(editing?'Editar':'Añadir');
 const choices=two?'<div class="editor-kinds"><input type="hidden" name="kind" value="'+kind+'">'+[['appointment','Citas'],['plan','Planes']].map(([v,label])=>'<button type="button" class="kind-tab '+(kind===v?'active':'')+'" data-act="editorKind" data-val="'+v+'" aria-pressed="'+(kind===v)+'">'+label+'</button>').join('')+'</div>':money||editorAllowed.length===1?'<input type="hidden" name="kind" value="'+kind+'">':'<label class="field">Tipo<select name="kind">'+opts+'</select></label>';
 const gallery=catalog?'<input type="hidden" name="icon" value="'+esc(picked)+'"><div class="editor-icons" aria-label="Elige un dibujo">'+catalog.map(([i,label])=>'<button type="button" class="editor-icon '+(i===picked?'active':'')+'" data-act="editorIcon" data-val="'+esc(i)+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" aria-pressed="'+(i===picked)+'">'+iconMarkup(i)+'</button>').join('')+'</div>':'';
 fields.innerHTML=choices+gallery+field(money?'Persona':'Nombre','title','text',x.title,'required maxlength="100" placeholder="'+(money?'A quién':'Qué tienes que hacer')+'"')+
 (money?field('Importe (€)','amount','number',x.amount,'required min="0.01" step="0.01" inputmode="decimal"'):'<div class="field-row">'+field('Día','date','date',x.date||selected,'required')+field('Hora (opcional)','time','time',x.time)+'</div>')+
 '<label class="field">'+(money?'Concepto':'Nota (opcional)')+'<textarea name="details" maxlength="600">'+esc(x.details??'')+'</textarea></label>';
 fields.querySelector('[name="kind"]').onchange=e=>{const d=Object.fromEntries(new FormData(form));kind=e.target.value;renderFields({...d,icon:''})};
}
$('#cancel').onclick=()=>editor.close();
$('#delete').onclick=()=>{if(!editing)return;$('#deleteQuestion').textContent='¿Eliminar «'+editing.title+'»?';$('#delete').hidden=true;$('#deleteConfirm').hidden=false;$('#deleteAccept').focus({preventScroll:true});$('#deleteConfirm').scrollIntoView?.({block:'nearest'});};
$('#deleteCancel').onclick=()=>{$('#deleteConfirm').hidden=true;$('#delete').hidden=!editing;$('#delete').focus({preventScroll:true});};
$('#deleteAccept').onclick=()=>{if(!editing||$('#deleteConfirm').hidden)return;const id=editing.id,next=items.filter(x=>x.id!==id);if(save(STORAGE,next)){items=next;editing=null;$('#deleteConfirm').hidden=true;editor.close();render();notify('Eliminado.')}};
form.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(form)),money=['owe','owed'].includes(d.kind);if(!d.title.trim()||money&&!(Number(d.amount)>0))return;const x={id:editing?.id||crypto.randomUUID(),icon:iconsFor(d.kind)?.some(([i])=>i===d.icon)?d.icon:editing?.kind===d.kind?editing?.icon:undefined,kind:d.kind,title:d.title.trim(),date:money?'':d.date||'',time:money?'':d.time||'',details:d.details.trim(),amount:money?Math.round(Number(d.amount)*100)/100:0,done:editing?.kind===d.kind?!!editing.done:false};const next=editing?items.map(a=>a.id===x.id?x:a):[...items,x];if(save(STORAGE,next)){items=next;editor.close();render();notify('Guardado.')}};
$('#add').onclick=()=>showEditor(view==='money'?'owe':view==='tasks'?'task':'all');
document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b)return;const {act,val}=b.dataset;
 if(act==='nav')go(val);
 else if(act==='new')showEditor(val);
 else if(act==='editorKind'&&editorAllowed.includes(val)){if(kind!==val){const d=Object.fromEntries(new FormData(form));kind=val;renderFields({...d,icon:''});}}
 else if(act==='editorIcon'&&iconsFor(kind)?.some(([i])=>i===val)){fields.querySelector('[name="icon"]').value=val;fields.querySelectorAll('.editor-icon').forEach(x=>{const yes=x.dataset.val===val;x.classList.toggle('active',yes);x.setAttribute('aria-pressed',String(yes));});}
 else if(act==='edit')showEditor(null,val);
 else if(act==='toggle'){const next=items.map(x=>x.id===val?{...x,done:!x.done}:x);if(save(STORAGE,next)){items=next;render()}}
 else if(act==='day'){selected=val;render()}
 else if(act==='shift'){selected=dayShift(selected,Number(val));month=selected.slice(0,7);render();loadSports(month)}
 else if(act==='today')go('today');
 else if(act==='month')changeMonth(Number(val));
 else if(act==='calFilter'){calendarFilter=val;render()}
 else if(act==='sportFilter'){sportFilter=val;render()}
 else if(act==='favorite'){favorites=favorites.includes(val)?favorites.filter(x=>x!==val):[...favorites,val];if(!favorites.includes(sportFilter))sportFilter='all';save(SPORTS,favorites);render();loadSports(month,true)}
 else if(act==='taskFilter'){taskFilter=val;render()}
 else if(act==='week'){week=dayShift(week,Number(val)*7);render()}
 else if(act==='weekToday'){week=monday(today());render()}
 else if(act==='dayTask'){showEditor('task',null,val)}
 else if(act==='choreCatalog'){catalogExpanded=!catalogExpanded;render()}
 else if(act==='quickTask'){quickOpen(val)}
 else if(act==='quickDay'){if(quickSelected.has(val))quickSelected.delete(val);else quickSelected.add(val);quickRender()}
 else if(act==='paid'){showPaid=!showPaid;render()}
 else if(act==='refresh'){loadSports(month,true);notify('Actualizando resultados…')}
});
function backupPayload(){return {format:'mi-dia-backup',version:1,items:items.map(x=>({id:x.id,kind:x.kind,icon:x.icon,title:x.title,date:x.date,time:x.time,details:x.details,amount:x.amount,done:!!x.done})),favorites:favorites.slice()};}
function parseBackup(text){
 const raw=JSON.parse(text);
 if(!raw||raw.format!=='mi-dia-backup'||raw.version!==1||!Array.isArray(raw.items)||raw.items.length>20000||!Array.isArray(raw.favorites)||raw.favorites.some(x=>!Object.hasOwn(sportMeta,x)))throw Error('Archivo de copia no válido.');
 const seen=new Set(),rows=[];
 for(const a of raw.items){
  if(!a||typeof a!=='object'||!Object.hasOwn(kinds,a.kind)||typeof a.id!=='string'||!a.id||a.id.length>120||seen.has(a.id)||typeof a.title!=='string'||!a.title.trim()||a.title.length>100)throw Error('Hay elementos no válidos en la copia.');
  const money=['owe','owed'].includes(a.kind),date=money?'':a.date,time=money?'':a.time||'',details=typeof a.details==='string'?a.details:'',amount=money?Number(a.amount):0;
  if((!money&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T12:00:00Z'))||new Date(date+'T12:00:00Z').toISOString().slice(0,10)!==date))||(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))||details.length>600||(money&&(!Number.isFinite(amount)||amount<=0)))throw Error('Hay datos no válidos en la copia.');
  rows.push({id:a.id,kind:a.kind,icon:typeof a.icon==='string'?a.icon.slice(0,32):undefined,title:a.title,date,time,details,amount,done:!!a.done});seen.add(a.id);
 }
 return {items:rows,favorites:[...new Set(raw.favorites)]};
}
function backupMerge(parsed){const ids=new Set(items.map(x=>x.id));return [...items,...parsed.items.filter(x=>!ids.has(x.id))];}
$('#backupToggle').onclick=()=>{$('#backupStatus').textContent='La copia se guarda en tu dispositivo. No subas el archivo de tus datos a GitHub.';$('#backupDialog').showModal();};
$('#backupClose').onclick=()=>$('#backupDialog').close();
$('#backupExport').onclick=()=>{const blob=new Blob([JSON.stringify(backupPayload(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mi-dia-copia-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);$('#backupStatus').textContent='Copia descargada en este dispositivo.';};
$('#backupImport').onclick=()=>$('#backupFile').click();
$('#backupFile').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{if(f.size>5*1024*1024)throw Error('La copia es demasiado grande.');const parsed=parseBackup(await f.text()),next=backupMerge(parsed),n=next.length-items.length;if(!confirm('Se añadirán '+n+' elementos nuevos sin borrar los actuales y se restaurarán tus preferencias de deportes. ¿Continuar?'))return;if(!save(STORAGE,next))return;items=next;favorites=parsed.favorites;if(!save(SPORTS,favorites))return;save('mi-dia-spain-added',true);if(!favorites.includes(sportFilter))sportFilter='all';$('#backupStatus').textContent=n+' elementos recuperados. No se han eliminado los anteriores.';render();loadSports(month,true);}catch(err){$('#backupStatus').textContent=err.message||'No se pudo importar la copia.';}finally{e.target.value='';}};
render();
fetch('./fallback.json').then(r=>r.json()).then(data=>{fallback=data;render()}).catch(()=>{});
loadSports(month);setInterval(()=>{if(!document.hidden&&!['money','tasks'].includes(view))loadSports(month,true)},45000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!['money','tasks'].includes(view))loadSports(month,true)});
