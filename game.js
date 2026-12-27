import {drive,onRoad} from './motion.js'
import {labels,station,viewFor} from './sensors.js'
import {radarDisc,echo,antenna,itinerary,eta} from './instruments.js'
import {drawMap,regions,regionAt} from './map.js'
import {drawModel,buildings,units} from './models.js'
import {fresh,join,act,advance,season,economy,own,pact,score,validSite,structure,dist} from './sim.js'
const $=q=>document.querySelector(q),ui=$('#ui'),modal=$('#modal'),screenCanvas=$('#map')
const paths={
 radar:'M20 6A10 10 0 1 1 16 3 M17 9A6 6 0 1 1 13 6 M12 12L20 3 M13.5 12A1.5 1.5 0 1 1 10.5 12 1.5 1.5 0 1 1 13.5 12',
 gear:'M9 3h6l.7 2.4 2 .9 2.3-.9 2.3 4-1.9 1.8v2l1.9 1.7-2.3 4-2.3-.8-2 .9-.7 2.4H9L8.3 19l-2-.9-2.3.8-2.3-4 1.9-1.7v-2L1.7 9.4l2.3-4 2.3.9 2-.9Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 play:'M6 3L20 12 6 21Z', globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12H22M12 2C5 7 5 17 12 22 19 17 19 7 12 2',
 flag:'M4 22V3Q8 0 12 3T21 3V14Q17 17 12 14T4 14',layers:'M2 8 12 2 22 8 12 14Z M2 12 12 18 22 12M2 16 12 22 22 16',book:'M2 4Q7 2 12 6 17 2 22 4V20Q17 18 12 21 7 18 2 20ZM12 6V21',
 mobile:'M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2ZM11 18H13',
 people:'M14 8A4 4 0 1 1 6 8 4 4 0 0 1 14 8M2 21Q2 14 10 14T18 21M17 5Q23 8 17 12M19 15Q22 16 22 21',
 clock:'M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12 M12 6V12L16 15',
 close:'M5 5L19 19M19 5L5 19',plus:'M5 12H19M12 5V19',minus:'M5 12H19',home:'M2 11L12 2 22 11M5 9V21H19V9M10 21V14H14V21',
 center:'M20 12A8 8 0 1 1 4 12 8 8 0 1 1 20 12M1 12H7M12 1V7M17 12H23M12 17V23',
 coins:'M3 6a9 3 0 1 1 18 0 9 3 0 1 1-18 0V18a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
 chart:'M3 21H21M5 17V12H8V17ZM11 17V7H14V17ZM17 17V2H20V17Z',build:'M2 21V10L9 6V11L15 7V11H17L18 2H21L22 21ZM6 15V17M11 15V17M16 15V17',
 medal:'M5 3H19V10Q19 15 12 17 5 15 5 10ZM5 6H2Q2 11 5 11M19 6H22Q22 11 19 11M12 17V21M7 21H17',
 expand:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',mail:'M2 5H22V19H2ZM2 6L12 14 22 6',pause:'M7 4V20M17 4V20',arrow:'M5 12H19M12 5L19 12 12 19'}
const icon=(n,c='')=>`<svg class="${c}" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65" fill="${n==='play'?'currentColor':'none'}"><path d="${paths[n]}"/></svg>`
const btn=(id,txt,cls='',extra='')=>`<button data-a="${id}" class="${cls}" ${extra}>${txt}</button>`
const tool=(id,i,label)=>btn(id,icon(i),'square',`title="${label}" aria-label="${label}"`)
const fmt=n=>Math.floor(n).toLocaleString('ru-RU'), pad=n=>String(Math.floor(n)).padStart(2,'0'),time=n=>[pad(n/3600),pad(n/60%60),pad(n%60)].join(':')
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('wc3-'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('wc3-'+k,JSON.stringify(v))}catch{toast('Браузер не разрешает сохранение')}}
let timer,mode='',page='home',s,p=0,me,style={},history=[],permanent=[],selected=[],build='',ghost,choice=-1,qty=1,dest=0,step=0,speed=1,paused=false,epoch=0,serverBusy=false,lastSync=0,failed=false,cf=read('settings',{theme:'dark',quality:1,scale:1,alpha:.95,sensitivity:1}),cam={x:1200,y:800,z:1,w:innerWidth,h:innerHeight}
let key=read('key',null)
const randomId=()=>crypto.randomUUID?.()||[...crypto.getRandomValues(new Uint8Array(18))].map(b=>b.toString(16).padStart(2,'0')).join('')
if(!key){key=randomId();save('key',key)}
const online=()=>mode==='world'
const sharedWorldURL='https://world-command-archipelago.fancywolf131073.chatgpt.site/'
const staticDistribution=true
const opt=(v,n,a)=>`<option value="${v}" ${v==a?'selected':''}>${n}</option>`
function toast(text){let el=$('#toast');clearTimeout(timer);el.textContent=text;el.hidden=false;timer=setTimeout(()=>el.hidden=true,2600)}
const close=()=>{modal.hidden=true;modal.innerHTML=''}
function dialog(title,body){modal.hidden=false;modal.innerHTML=`<section class="box"><div class="head"><h2>${title}</h2>${tool('close','close','Закрыть')}</div>${body}</section>`}
const modes={world:'Общий мир',solo:'Одиночная игра',sand:'Песочница',learn:'Обучение'}
function menu(home=false){
 close();epoch++;saveGame();page=home?'home':'menu';mode='';s=null;me=null;paused=false;serverBusy=false;selected=[];build='';failed=false
 let list=[['world','globe','Действующий онлайн-сервер · до 20 игроков'],['solo','flag',read('solo')?'Продолжить кампанию':'Соперники под управлением ИИ'],['sand','layers','Свободный бюджет'],['learn','book','Первые приказы']]
 ui.className=''
 ui.innerHTML=`<main class="hero"><div class="head"><div class="brand"><img src="mark.svg">WORLD<br>COMMAND</div><div class="row">${home?'':btn('profile',icon('people')+' Профиль')}${btn('settings',icon('gear')+' Настройки','','aria-label="Настройки"')}</div></div>
 ${home?`<div><div class="kicker">Стратегия в реальном времени</div><h1>WORLD<br>COMMAND</h1><p>Создайте государство, развивайте промышленность и боритесь за контроль над архипелагом.</p>${btn('play',icon('play')+' ИГРАТЬ','primary play')}</div>`:
 `<div class="stack modes"><div class="kicker">Выбор режима</div>${list.map(([k,i,t])=>btn(k,icon(i)+`<div>${modes[k]}<small>${t}</small></div>`,k==='world'?'primary':'')).join('')}</div>`}
 <footer class="spread"><div class="row"><span>${icon('globe')}Общий мир</span><span>${icon('clock')}72 часа</span><span class="minhide">${icon('people')}До 20 игроков</span></div>${btn('install',icon('mobile')+' На телефон')}</footer></main>`
}
function apply(){let st=document.documentElement.style;st.setProperty('--s',cf.scale);st.setProperty('--alpha',cf.alpha);save('settings',cf)}
function settings(){
 dialog('Настройки',`<div class="grid"><label>Карта<select data-c="theme">${opt('dark','Тёмная',cf.theme)+opt('light','Светлая',cf.theme)}</select></label><label>Графика<select data-c="quality">${['Экономная','Обычная','Высокая'].map((n,i)=>opt(i,n,cf.quality)).join('')}</select></label></div>
 ${[['scale','Масштаб панелей',.85,1.12],['alpha','Плотность фона',.6,1],['sensitivity','Скорость зума',.5,2]].map(([k,n,min,max])=>`<label>${n}<input type="range" min="${min}" max="${max}" value="${cf[k]}" data-c="${k}" step=".01"></label>`).join('')}
 <div class="row">${btn('full',icon('expand')+' Во весь экран','fill')}${btn('help','Управление','fill')}</div>${page==='game'?btn('exit','В главное меню'):''}${btn('close','Готово','primary')}`)
}
function saveGame(){if(page==='game'&&!online()&&s&&me&&mode!=='learn')save(mode,{s,speed,cam})}
function profile(){
 let entries=['solo','sand'].map(k=>[k,read(k)]).filter(v=>v[1])
 dialog('Профиль',`<small>Сохранения этого браузера</small>${entries.map(([k,a])=>`<div class="spread">${flag(a.s.players[0])}<div class="fill">${a.s.players[0].name}<br><small>${modes[k]}</small></div>${btn(k,'Продолжить')}</div>`).join('')||'<p>Начните свою первую кампанию.</p>'}${btn('world','Профиль общего мира')}`)
}
const flagSymbols=['','◆','✦','✚','▲','●']
const shapes=['M0 14H60V22H0Z','M26 0H34V36H26Z','M0 0L24 18 0 36Z','M60 0L36 18 60 36Z','M0 0H11L60 29V36H49L0 7Z','M0 29L49 0H60V7L11 36H0Z','M30 1L47 18 30 35 13 18Z','M0 0H60V6H0ZM0 30H60V36H0Z']
const shapeNames=['Полоса','Столб','Клин слева','Клин справа','Диагональ','Перевязь','Ромб','Кант']
function layerEditor(){
 return '<details><summary>Дополнительные слои флага · '+draft.layers.length+'/4</summary><div>'+draft.layers.map((l,i)=>'<div class="row"><select aria-label="Фигура" id="shape'+i+'">'+shapeNames.map((n,j)=>opt(j,n,l.shape)).join('')+'</select><input aria-label="Цвет слоя" id="paint'+i+'" type="color" value="'+l.color+'">'+tool('delLayer:'+i,'close','Удалить слой')+'</div>').join('')+(draft.layers.length<4?btn('addLayer','Добавить слой'):'')+'</div></details>'
}
function refreshFlag(){
 $('#flag').innerHTML=flag(draft,1)
 let details=$('.setup details')
 details.outerHTML=layerEditor()
 $('.setup details').open=true
}
function flag(u,sz=0){
 let a=u.accent,c=u.color
 return `<svg viewBox="0 0 60 36" class="flag" ${sz?'style="width:64px;height:38px"':''}><rect width="60" height="36" fill="${c}"/><path d="${['M0 12H60V24H0Z','M20 0H40V36H20Z','M0 0L30 18 0 36Z','M0 28L48 0H60V8L12 36H0Z','M0 5H60V9H0ZM0 27H60V31H0Z','M0 0H60V18H0Z'][u.pattern]}" fill="${a}"/>${(u.layers||[]).map(l=>'<path fill="'+l.color+'" d="'+shapes[l.shape]+'"/>').join('')}${u.symbol?`<circle cx="30" cy="18" r="10" fill="${c}" stroke="${a}"/><text x="30" y="23" text-anchor="middle" fill="${a}" font-size="15">${flagSymbols[u.symbol]}</text>`:''}</svg>`
}
let draft
const fields=(id,name,arr,val)=>`<label>${name}<select id="${id}">${arr.map((a,i)=>opt(i,a,val)).join('')}</select></label>`
function setup(){
 page='setup';close()
 let home=[21,12,20,...regions.keys()].find(r=>s.owners[r]<0&&!s.claims[r])
 if(home==null||s.players.length>=20){menu();return toast('Сезон заполнен')}
 draft={name:s.players.length?'Вальтера '+(s.players.length+1):'Вальтера',color:'#419eea',accent:'#eaf7fa',pattern:0,symbol:1,school:0,layers:[],...style,home}
 ui.innerHTML=`<section class="panel setup"><div class="head"><h2>Государство</h2>${tool('exit','close','Назад')}</div>
 <div class="row"><div id="flag">${flag(draft,1)}</div><input aria-label="Название" class="fill" id="name" value="${draft.name}" maxlength="20"></div>
 <label>Стартовая область<select id="region">${regions.map((r,i)=>s.owners[i]<0&&!s.claims[i]?opt(i,r.name,home):'').join('')}</select></label>
 <div class="grid"><label>Цвет<input type="color" id="color" value="${draft.color}"></label><label>Акцент<input type="color" id="accent" value="${draft.accent}"></label>
 ${fields('pattern','Флаг',['Полоса','Вертикаль','Клин','Диагональ','Две полосы','Биколор'],draft.pattern)}
 ${fields('symbol','Герб',['Без герба','Ромб','Звезда','Крест','Пик','Круг'],draft.symbol)}</div>
 ${layerEditor()}
 ${fields('school','Технологическая школа',['Восточная','Западная'],draft.school)}
 ${mode==='solo'?fields('difficulty','Сложность ИИ',['Лёгкая','Средняя','Высокая'],1):mode==='sand'?'<label>Бюджет<input id="budget" type="number" min="0" max="999999999" value="1000000"></label>':''}
 ${btn('create','Создать государство','primary')}</section><div class="tool right">${tool('in','plus','Приблизить')+tool('out','minus','Отдалить')}</div>`
 focusHome(home,true)
}
function focusHome(r,offset=false){
 let {x,y}=regions[r];cam.z=offset?Math.min(innerWidth/870,innerHeight/420):Math.min(4.2,Math.max(1.55,innerHeight/181))
 cam.x=x-(offset&&innerWidth>innerHeight?$('.setup').offsetWidth*.5/cam.z:0)
 cam.y=y+(offset&&innerWidth<=innerHeight?innerHeight*.23/cam.z:0)
}
async function sync(cmd){
 const e=epoch,id=randomId()
 while(serverBusy&&epoch===e)await new Promise(f=>setTimeout(f,30))
 if(e!==epoch)return
 serverBusy=true
 let body=JSON.stringify({key,cmd,id,season:s?.number})
 try{
  for(let i=0;i<2;i++){
   let data
   try{
    const controller=new AbortController(),tid=setTimeout(()=>controller.abort(),9000)
    const res=await fetch('/api/world',{method:'POST',headers:{'Content-Type':'application/json'},body,signal:controller.signal})
    clearTimeout(tid);if(!res.ok)throw Error();data=await res.json()
   }catch{if(!i)continue;failed=true;throw Error('Нет связи с общим миром')}
   if(e!==epoch)return
   failed=false;lastSync=performance.now();s=data.s;lastWorld=performance.now();p=data.p;me=s.players[p];style=data.style||{};history=data.history;permanent=data.ach
   if(page==='game'&&!me){selected=[];build='';ghost=null;smooth.clear();resetRadar();setup();toast('Начался новый сезон');return}
   if(data.error)throw Error(data.error)
   return data.result
  }
 }finally{if(e===epoch)serverBusy=false}
}
async function begin(k,restart=false){
 if(k==='world'&&staticDistribution){location.assign(sharedWorldURL);return}
 close();mode=k;style={};history=[];permanent=[];step=0;speed=1
 if(online()){
  const e=epoch;dialog('Общий мир','<p>Получаем состояние архипелага…</p>'+btn('exit','Отмена'))
  try{await sync();if(e!==epoch)return;close();if(me)return enter()}catch(err){if(e===epoch){menu();toast(err.message)}return}
 }else{
  let v=read(k)
  if(v&&!restart){dialog(modes[k],`<div class="row">${flag(v.s.players[0])}${v.s.players[0].name} · ${time(v.s.t)}</div>${btn('resume','Продолжить','primary')}${btn('new','Начать заново')}`);return}
  s=fresh();s.local=true;p=0
 }
 setup();if(k==='learn')await create()
}
async function create(){
 if(online()){
  try{await sync({op:'join',...draft})}
  catch(error){
   if(s.owners[draft.home]!==-1){style=draft;setup()}
   throw error
  }
  if(!me)return
 }
 else{
  p=join(s,draft);me=s.players[p]
  if(mode==='sand')me.money=me.points=Math.max(0,Math.min(999999999,+$('#budget').value||0))
  if(mode==='solo'){
   s.difficulty=[.5,1,2][+$('#difficulty').value]
   let bots=['Острен','Ренхольм','Картелис','Севергард','Эйрон']
   bots.forEach((name,i)=>join(s,{...draft,home:[12,23,28,5,38,31].filter(r=>r!==me.home)[i],color:['#f26b61','#e3a644','#ba82ed','#6dc87a','#d981ae'][i],name:name.toLowerCase()===me.name.toLowerCase()?'Союз '+name:name,pattern:i,symbol:i+1,school:i%2},true))
  }
 }
 enter()
}
function enter(resume){
 close();page='game';selected=[];build='';choice=-1;paused=false;ghost=null;smooth.clear();resetRadar()
 if(!resume)focusHome(me.home)
 ui.className='hud'
 ui.innerHTML=`<div class="bar">${btn('account',flag(me)+'<b class="optional">'+me.name+'</b>')}<span class="stat" id="money"></span><span class="stat" id="points"></span>${btn('rank',icon('medal')+'<b id="rank"></b>')}${btn('speed','', '', 'id="speed"')}${tool('events','mail','Сводка')}${tool('settings','gear','Настройки')}</div>
 <div class="tool">${tool('eco','chart','Экономика')+tool('dip','people','Дипломатия')+tool('radar','radar','Радар')+tool('theme','layers','Сменить тему')+tool('center','center','Столица')+tool('help','book','Управление')}</div>
 <div class="tool right">${tool('in','plus','Приблизить')+tool('out','minus','Отдалить')}</div>
 ${btn('build',icon('build')+' Строительство','buildbtn')}<div class="catalog panel" hidden></div><div class="dock" hidden></div><div class="hint" hidden></div><div class="readout"></div>`
 hud();dock();saveGame()
}
function rank(){return s.players.map((u,i)=>({u,i,n:score(s,i)})).sort((a,b)=>b.n-a.n)}
const chosen=()=>s.objects.filter(v=>selected.includes(v.id)&&v.p===p)
const objName=o=>structure(o)?buildings[o.type].name:units[o.cargo??o.type].name
function hud(){
 if(page!=='game')return
 let e=economy(s,p)
 if(mode==='solo'&&!s.end){
  let winner=s.players.findIndex((_,i)=>economy(s,i).cities>=21)
  if(winner!==-1||!e.cities&&!own(s,p).some(o=>!structure(o))){
   s.end=true;paused=true;saveGame()
   dialog(winner===p?'Победа':'Кампания завершена','<p>'+(winner>=0?s.players[winner].name+' контролирует большинство областей.':'Вы потеряли все области и подразделения.')+'</p>'+btn('rate:1','Продолжить игру')+btn('exit','В меню'))
  }
 }
 $('#money').innerHTML=icon('coins','gold')+fmt(me.money)+`<small>+${e.income}/мин</small>`
 $('#points').innerHTML=icon('layers')+fmt(me.points)
 $('#rank').textContent='#'+(rank().findIndex(v=>v.i===p)+1)
 $('#speed').innerHTML=icon('clock')+(failed?'Повтор связи':online()?time(Math.max(0,season-s.t+s.start)):time(s.t)+' · '+(paused?'Ⅱ':speed+'×'))
 let hint=$('.hint'),tip=mode==='learn'?['Нажмите на завод справа от столицы','Выберите модель и нажмите «Заказать»','Дождитесь доставки груза на базу','Выберите любую машину на карте','Нажмите на соседнюю область для перемещения','Удерживайте область, пока шкала не заполнится','Область ваша! Откройте строительство и разместите здание','Обучение завершено. Продолжайте осваивать карту.'][step]:''
 if(mode==='learn'&&step===2&&me.delivered)step=3
 if(mode==='learn'&&step===5&&e.cities>1)step=6
 if(build)tip='Укажите место на своей территории'
 hint.hidden=!tip;hint.textContent=tip
 let info=$('.readout');info.hidden=!!selected.length||!!build||!$('.catalog').hidden
 let r=regionAt(cam.x,cam.y)
 info.textContent=(regions[r]?.name||'Архипелаг')+'   ·   '+(s.players[s.owners[r]]?.name||'Свободные земли')
 if($('#status'))status()
}

const mini=id=>`<canvas width="216" height="144" data-model="${id}"></canvas>`
function models(){for(let el of document.querySelectorAll('[data-model]')){
 let id=el.dataset.model;drawModel(el.getContext('2d'),isNaN(+id)?id:+id,108,72,198,me.color,0,!isNaN(+id))
}}
const card=(id,model,title,desc,active=false)=>btn(id,mini(model)+'<b>'+title+'</b><small>'+desc+'</small>','card '+(active?'on':''))
function catalogue(){
 clearSel();let el=$('.catalog');el.hidden=false;$('.buildbtn').hidden=true
 el.innerHTML=`<div class="head"><b>Строительство</b>${tool('cancel','close','Отмена')}</div>`+Object.entries(buildings).map(([k,b])=>btn('site:'+k,mini(k)+`<div>${b.name}<br><small>${b.price} оч. · ${b.time} с</small></div>`,'item')).join('');models();hud()
}
function clearSel(){follow=0;if(radarCamera){Object.assign(cam,radarCamera);radarCamera=null}
 selected=[];choice=-1;build='';ghost=null;qty=1;dest=0;$('.catalog').hidden=true;$('.buildbtn').hidden=false;dock();hud()}
function selectIds(a){clearSel();selected=a;let [o]=chosen()
 if(o?.type==='radar'&&o.ready<=s.t)frameRadar(o)
 if(o&&mode==='learn'){if(step===0&&o.type==='factory')step=1;else if(step===3&&!structure(o)&&o.cargo==null)step=4}
 dock();hud()
}
let previous=''
function dock(){
 let d=$('.dock'),scroll=d.querySelector('.strip')?.scrollLeft||0,list=chosen(),o=list[0],b=buildings[build]
 d.hidden=!o&&!b;ui.classList.toggle('withdock',!d.hidden);$('.readout').hidden=!d.hidden
 if(d.hidden){d.innerHTML='';return}
 let title,body,actions,desc=''
 if(b){
  title=b.name;desc=b.price+' оч. · '+b.time+' с'
  body=card('noop',build,b.name,'Уровень 1',true)
  actions=btn('place','Построить','primary','id="confirm"')+btn('cancel','Отмена')
 }else if(structure(o)){
  title=buildings[o.type].name
  let items=units.map((m,i)=>({...m,i})).filter(m=>m.site===o.type&&m.school===me.school)
  if(!items.some(m=>m.i===choice))choice=items[0]?.i??-1
  let dests=own(s,p).filter(v=>['hq','warehouse','airfield'].includes(v.type)&&v.ready<=s.t)
  if(o.type==='radar'&&o.ready<=s.t){
   if(!radarCamera)frameRadar(o)
   let scan=station(o)
   desc='<small>Ур. '+o.level+' · оборот '+scan.period+' с</small>'
   body=labels.map((n,i)=>btn('scan:'+i,icon(i===1?'arrow':i===2?'layers':'radar')+'<b>'+n+'</b><small>Радиус '+Math.round(station({...o,scan:i}).radius)+'</small>','card rcard '+(i===scan.mode?'on':''))).join('')
   actions=btn('tracks','Контакты','primary','id="trackCount"')+btn('cancel','Закрыть')
  }else if(items.length){
   desc=`<select id="dest" aria-label="Доставка">${opt(0,'Автодоставка',dest)+dests.map(v=>opt(v.id,objName(v)+' №'+v.id,dest)).join('')}</select>`
   body=items.map(m=>card('model:'+m.i,m.i,m.name,fmt(m.price)+' · '+m.time+' с',m.i===choice)).join('')
   actions=`<div class="row">${btn('minus','−')}<b id="qty">${qty}</b>${btn('plus','+')}</div>${btn('order','Заказать','primary','id="order"')}`
  }else{
   let effect={trade:'+44 к доходу',oil:'+65 к доходу',housing:'+8 к довольству',industry:'+50 к доходу'}
   body=card('noop',o.type,'Уровень '+o.level,effect[o.type]||'Сервис',true)
   actions='<small>Эффект за уровень</small>'
  }
  if(o.level<3)body+=card('upgrade',o.type,'Улучшить','900 · 24 с')
  if(['airfield','hq','warehouse'].includes(o.type)){
   let nearby=own(s,p).filter(v=>!structure(v)&&(v.dest===o.id&&v.cargo!=null||dist(v,o)<45))
   body+=nearby.map(v=>card('unit:'+v.id,v.cargo??v.type,objName(v),v.cargo!=null?'В пути':'На базе')).join('')
  }
 }else{
  title=list.length>1?'Группа · '+list.length:objName(o)
  desc=`<small>${o.cargo!=null?'Доставка':list.length===1?units[o.type].kind:'Выбрано несколько единиц'}</small>`
  body=list.map(v=>card('unit:'+v.id,v.cargo??v.type,objName(v),Math.floor(v.stock)+'% · '+units[v.type].power+' ед.',true)).join('')
  body+=btn('follow',icon('center')+'<b>'+(follow?'Отпустить':'Следить')+'</b><small>Камера</small>','card rcard '+(follow?'on':''))
  actions=o.cargo!=null?btn('cancel','Закрыть'):btn('deploy',o.deployed?'Свернуть':'Развернуть','primary')+'<div class="row">'+btn('stop','Стоп')+btn('return','На базу')+'</div>'+btn('group','Собрать рядом')
 }
 d.innerHTML=`<div class="summary"><b>${title}</b><small id="status"></small>${desc}</div><div class="strip">${body}</div><div class="actions">${actions}</div>`
 d.querySelector('.strip').scrollLeft=scroll
 models();previous=signature();status()
}
function signature(){return chosen().map(o=>[o.id,o.type,o.cargo,o.deployed,o.level,o.scan,o.ready>s.t].join()).join('|')}
function status(){
 let el=$('#status'),o=chosen()[0]
 if(!el)return
 if(build){let ok=validSite(s,p,ghost.x,ghost.y);el.textContent=ok?'Место доступно':'Недоступно';$('#confirm').disabled=!ok||me.points<buildings[build].price;return}
 if(!o||signature()!==previous)return dock()
 if(!structure(o)){
  const cards=document.querySelectorAll('.dock .card:not(.rcard) small')
  chosen().forEach((v,i)=>{if(cards[i])cards[i].textContent=Math.floor(v.stock)+'% · '+units[v.type].power+' ед.'})
 }
 if(o.type==='radar'&&o.ready<=s.t){
  el.textContent=labels[o.scan||0]+' · '+Math.round(station(o).radius)
  if($('#trackCount'))$('#trackCount').textContent='Контакты · '+contacts(o).length
  return
 }
 let j=o.q[0],left=o.ready>s.t?o.ready-s.t:j?j.end-s.t:0
 if(left>0){
  let t=o.ready>s.t?o.level>1?24:buildings[o.type].time:units[j.type].time/o.level
  el.innerHTML=(j?units[j.type].name+' ×'+o.q.length:'Стройка')+' · '+Math.ceil(left)+' с<progress value="'+(1-left/t)+'"></progress>'
 }else el.textContent=structure(o)?'Ур. '+o.level+' · запас '+Math.floor(o.stock):o.tx!=null?(paused?'Пауза':('В пути · '+eta(o,speed))):o.deployed?'Развёрнут':o.stock<50?'Нужны припасы':'На месте'
 if($('#order')){$('#order').textContent='Заказать · '+fmt(units[choice].price*qty);$('#order').disabled=left>0&&!j||units[choice].price*qty>me.money||o.q.length+qty>10}
}
function diplomacy(){
 let offers=s.offers.filter(f=>f.to===p).map(f=>`<div class="stack"><b>${s.players[f.from].name} · ${f.kind}</b><div class="row">${btn('yes:'+f.id,'Принять','primary')+btn('no:'+f.id,'Отклонить')}</div></div>`).join('')
 dialog('Дипломатия',offers+(s.players.length<2?'<p>Пока в мире только ваше государство.</p>':'')+s.players.map((u,i)=>i===p?'':`<div class="spread">${flag(u)}<div class="fill">${u.name}<br><small>${pact(s,p,i)}${s.offers.some(f=>f.to===i&&f.from===p)?' · отправлено':''}</small></div>${btn('deal:'+i,'Предложить')}</div>`).join(''))
}
async function command(a){let result=online()?await sync(a):act(s,p,a);saveGame();hud();return result}
let pending=false,orderAt=0
async function run(id){
 let [k,x,y]=id.split(':'),n=+x,o=page==='game'?chosen()[0]:null
 if(Object.hasOwn(modes,k))return begin(k)
 switch(k){
 case 'play':case 'exit':return menu()
 case 'settings':return settings()
 case 'profile':return profile()
 case 'close':if(serverBusy&&page==='menu')return menu();return close()
 case 'full':if(document.fullscreenElement)return document.exitFullscreen();if(document.documentElement.requestFullscreen)return document.documentElement.requestFullscreen();return toast('На iPhone добавьте игру на экран «Домой»')
 case 'help':return dialog('Управление','<p>Тап по заводу открывает очередь. Выберите модель, количество и пункт доставки. Заказ появится на карте.</p><p>Тап по машине, затем по карте задаёт маршрут. Удерживайте палец 0,4 с и протяните рамку для группы. «Следить» удерживает выбранную машину в центре экрана. На ПК используйте Shift и мышь, правую кнопку для приказа.</p><p>Удерживайте область до заполнения шкалы. Кнопка радара слева открывает ближайшую РЛС. Обзор показывает удалённые контакты, а разведгруппы уточняют их вблизи.</p><p>Вход в нейтральное государство начинает конфликт. Развёртывание повышает влияние в 1,5 раза. Для восстановления вернитесь на базу.</p><p>Два пальца или колесо меняют масштаб. Для ускорения нажмите на часы в одиночной игре.</p>'+btn('close','Понятно','primary'))
 case 'install':return dialog('Игра на телефоне','<p><b>iPhone</b><br>Откройте ссылку в Safari. Нажмите «Поделиться» и выберите «На экран Домой».</p><p><b>Android</b><br>Откройте игру в Chrome. В меню выберите «Добавить на главный экран».</p><p>Для игры поверните телефон горизонтально. Используйте один браузер и сохраняйте его данные для доступа к своему государству.</p>'+btn('play','Играть','primary'))
 case 'resume':{let v=read(mode);s=v.s;speed=1;p=0;me=s.players[p];Object.assign(cam,{x:v.cam.x,y:v.cam.y,z:v.cam.z});return enter(true)}
 case 'new':return dialog('Новая кампания','<p>При создании нового государства предыдущее сохранение этого режима будет заменено.</p>'+btn('restart','Настроить игру','primary')+btn('close','Отмена'))
 case 'restart':return begin(mode,true)
 case 'addLayer':if(draft.layers.length<4)draft.layers.push({shape:(draft.layers.length+2)%8,color:'#dfaf62'});return refreshFlag()
 case 'delLayer':draft.layers.splice(n,1);return refreshFlag()
 case 'create':return create()
 case 'in':case 'out':return zoom(k==='in'?1.4:1/1.4)
 case 'follow':follow=follow?0:o.id;return dock()
 case 'center':clearSel();return focusHome(me.home)
 case 'radar':{
  if(o?.type==='radar')return clearSel()
  let nearest=own(s,p).filter(v=>v.type==='radar'&&v.ready<=s.t).sort((a,b)=>dist(a,cam)-dist(b,cam))[0]
  if(!nearest){clearSel();build='radar';ghost={x:cam.x,y:cam.y};dock();hud();return toast('Разместите РЛС на своей территории')}
  return selectIds([nearest.id])
 }
 case 'scan':await command({op:'scan',id:o.id,mode:n});tracks.clear();updateSight();frameRadar(chosen()[0]);return dock()
 case 'tracks':{
  let e=contacts(o)
  return dialog('Контакты РЛС', '<p>'+labels[o.scan||0]+' · оборот за '+station(o).period+' с</p><small>Ромб обозначает воздушную цель, квадрат — наземную или морскую. Отметки обновляются при проходе луча.</small>'+(e.length?e.map(v=>'<div class="spread"><span>'+(v.air?'Воздух':'Поверхность')+' · '+(regions[regionAt(v.x,v.y)]?.name||'Море')+'</span>'+btn('locate:'+v.id,'На карте')+'</div>').join(''):'<p>В зоне обзора нет отметок.</p>')+btn('close','К радару','primary'))
 }
 case 'locate':{let v=contacts(o).find(v=>v.id===n);close();if(!v)return toast('Сигнал потерян');cam.x=v.x;cam.y=v.y+25;cam.z=2;return}
 case 'theme':cf.theme=cf.theme==='dark'?'light':'dark';return apply()
 case 'account':return dialog(me.name,`<div class="row">${flag(me,1)}${me.school?'Западная':'Восточная'} школа</div><p>${modes[mode]} · Сезон ${s.number}<br>Доставлено единиц — ${me.delivered}</p><small>Достижения</small>${[...new Set([...me.ach,...permanent])].join(' · ')||'Ожидается первая доставка'}${history.map(h=>`<p>Сезон ${h.number} · ${h.name} · ${h.points}</p>`).join('')}${btn('exit','В главное меню')}`)
 case 'eco':{let e=economy(s,p);return dialog('Экономика',`<h2 class="green">${fmt(me.money)} · +${e.income} / мин</h2><p>Областей под контролем — ${e.cities}<br>Довольство жителей — ${e.joy}%<br>Очки развёртывания — ${fmt(me.points)}</p><p>Через ${time(86400-(s.t-s.start)%86400)} запас обновится до 50 000 очков.</p><hr><b>Задачи сезона</b>${[['Строитель',500],['Первая доставка',300],['Расширение',800]].map(([a,r])=>`<div class="spread">${a}<span class="green">${me.ach.includes(a)?'Выполнено':'+'+r}</span></div>`).join('')}`)}
 case 'events':return dialog('Сводка',s.events.map(v=>'<p>'+v+'</p>').join('')+btn('dip','Дипломатия · '+s.offers.filter(f=>f.to===p).length))
 case 'rank':return dialog('Рейтинг',rank().map(({u,n},i)=>`<div class="row">${i+1} ${flag(u)}<span class="fill">${u.name}</span>${fmt(n)}</div>`).join(''))
 case 'speed':if(online())return dialog('Общий мир',`<p>Сезон ${s.number} · ${s.players.length} из 20<br>До сброса — ${time(season-s.t+s.start)}</p><p>Каждые 24 часа очки обновляются. По итогам 72 часов история и достижения сохранятся, а государство нужно будет создать заново.</p>`+btn('dip','Дипломатия'))
 return dialog('Скорость игры','<div class="row">'+[0,.5,1,2,3,6].map(i=>btn('rate:'+i,i?String(i).replace('.',',')+'×':'Пауза',(paused?0:speed)===i?'on':'')).join('')+'</div>')
 case 'rate':paused=!n;if(n)speed=n;close();return hud()
 case 'dip':return diplomacy()
 case 'deal':return dialog(s.players[n].name,['Союз','Торговля','Нейтралитет','Мир'].map(t=>btn('offer:'+n+':'+t,t)).join('')+'<small>Торговля даёт обеим сторонам 55 за минуту до учёта довольства. Союз и мир останавливают захват.</small>')
 case 'offer':await command({op:'offer',to:n,kind:y});return diplomacy()
 case 'yes':case 'no':await command({op:'reply',id:n,ok:k==='yes'});return diplomacy()
 case 'build':return catalogue()
 case 'cancel':return clearSel()
 case 'site':clearSel();build=x;ghost={x:cam.x,y:cam.y};dock();return hud()
 case 'place':{let id=await command({op:'build',type:build,...ghost});if(step===6)step=7;selectIds([id]);return toast('Строительство началось')}
 case 'model':choice=n;qty=1;dock();return toast(units[n].kind+' · влияние '+units[n].power)
 case 'unit':return selectIds([n])
 case 'plus':case 'minus':qty=Math.max(1,Math.min(10,qty+(k==='plus'?1:-1)));$('#qty').textContent=qty;return status()
 case 'order':if(performance.now()-orderAt<550)return;orderAt=performance.now();await command({op:'order',type:choice,id:o.id,n:qty,dest});if(step===1)step=2;toast('В очереди · '+units[choice].name+' ×'+qty);qty=1;return dock()
 case 'upgrade':await command({op:'upgrade',id:o.id});return dock()
 case 'group':return selectIds(own(s,p).filter(v=>!structure(v)&&v.cargo==null&&dist(v,o)<125).map(v=>v.id))
 case 'return':case 'deploy':case 'stop':await command({op:k,ids:selected});return dock()
 }
}
document.addEventListener('click',async e=>{
 if(e.target===modal){if(serverBusy&&page==='menu')return;return close()}
 let b=e.target.closest('[data-a]');if(!b||pending&&b.dataset.a!=='exit')return
 pending=true;try{await run(b.dataset.a)}catch(err){toast(err.message)}finally{pending=false}
})
document.addEventListener('input',e=>{
 let el=e.target,k=el.dataset.c
 if(k){cf[k]=k==='theme'?el.value:+el.value;apply();return}
 if(el.id==='dest'){dest=+el.value;return}
 if(page==='setup'){
  if(el.id.startsWith('shape'))draft.layers[+el.id.slice(5)].shape=+el.value
  if(el.id.startsWith('paint'))draft.layers[+el.id.slice(5)].color=el.value
  if(el.id==='region'){draft.home=+el.value;focusHome(draft.home,true)}
  if(Object.hasOwn(draft,el.id))draft[el.id]=['symbol','school','pattern'].includes(el.id)?+el.value:el.value
  $('#flag').innerHTML=flag(draft,1)
 }
})
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!modal.hidden){if(serverBusy&&page==='menu')menu();else close()}else if(page==='game')clearSel();else menu()}})
window.addEventListener('pagehide',saveGame)
document.addEventListener('visibilitychange',saveGame)
setInterval(saveGame,4000)

// Pointer state stays on the map. The scrollable HUD never captures map gestures.
const points=new Map()
let rect=null,drag=null
const world=(x,y)=>({x:cam.x+(x-cam.w/2)/cam.z,y:cam.y+(y-cam.h/2)/cam.z})
const screenPt=o=>({x:(o.x-cam.x)*cam.z+cam.w/2,y:(o.y-cam.y)*cam.z+cam.h/2})
function zoom(k,x=cam.w/2,y=cam.h/2){
 let a=world(x,y);cam.z=Math.min(7,Math.max(Math.min(cam.w/2400,cam.h/1600),cam.z*k));let b=world(x,y);cam.x+=a.x-b.x;cam.y+=a.y-b.y
}
async function tap(x,y,right=false,append=false){
 let a=world(x,y),r=regionAt(a.x,a.y)
 if(page==='setup'){
  if(r<0||s.owners[r]>=0||s.claims[r])return toast('Выберите свободную область')
  draft.home=r;$('#region').value=r;return
 }
 if(page!=='game'||pending)return
 if(!$('.catalog').hidden)return clearSel()
 if(build){ghost=a;return status()}
 let near=own(s,p).map(v=>[v,dist(screenPt(v),{x,y})]).filter(([v,d])=>d<Math.max(17,size(v)*.5)).sort((a,b)=>a[1]-b[1])[0]?.[0]
 let list=chosen(),mobile=list.length&&list.every(o=>!structure(o)&&o.cargo==null)
 if(near&&!right){
  if(append&&mobile&&!structure(near)&&near.cargo==null)return selectIds([...new Set([...selected,near.id])])
  if(selected.length===1&&selected.includes(near.id))return clearSel()
  return selectIds([near.id])
 }
 if(mobile){
  try{pending=true;await command({op:'move',ids:selected,...a});if(step===4)step=5;hud()}catch(err){toast(err.message)}finally{pending=false}
 }else clearSel()
}
screenCanvas.oncontextmenu=e=>e.preventDefault()
screenCanvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015*cf.sensitivity),e.clientX,e.clientY)}
screenCanvas.onpointerdown=e=>{
 screenCanvas.setPointerCapture(e.pointerId)
 let a={x:e.clientX,y:e.clientY};points.set(e.pointerId,a)
 if(points.size===1)drag={...a,start:performance.now(),moved:false,box:e.shiftKey,button:e.button}
 else {rect=null;drag=null}
}
const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2})
screenCanvas.onpointermove=e=>{
 if(!points.has(e.pointerId))return
 let a={x:e.clientX,y:e.clientY},b=points.get(e.pointerId),old=[...points.values()]
 points.set(e.pointerId,a)
 if(follow&&drag&&dist(a,drag)>5){follow=0;dock()}
 if(points.size===2){
  let [i,j]=points.values(),u=mid(...old),v=mid(i,j)
  zoom(Math.pow(dist(i,j)/Math.max(1,dist(...old)),cf.sensitivity),u.x,u.y)
  cam.x-=(v.x-u.x)/cam.z;cam.y-=(v.y-u.y)/cam.z
 }else if(drag){
  if(!drag.moved&&dist(a,drag)<5)return
  if(!drag.moved&&performance.now()-drag.start>380)drag.box=true
  drag.moved=true
  if(drag.box&&page==='game'&&!build)rect={a:drag,b:a}
  else if(build){ghost=world(a.x,a.y);status()}
  else {cam.x-=(a.x-b.x)/cam.z;cam.y-=(a.y-b.y)/cam.z}
 }
}
screenCanvas.onpointerup=e=>{
 points.delete(e.pointerId)
 if(rect){
  let {a,b}=rect
  selectIds(own(s,p).filter(o=>{let v=screenPt(o);return !structure(o)&&o.cargo==null&&(v.x-a.x)*(v.x-b.x)<=0&&(v.y-a.y)*(v.y-b.y)<=0}).map(v=>v.id))
 }else if(drag&&!drag.moved)tap(e.clientX,e.clientY,drag.button===2,e.shiftKey)
 rect=drag=null
}
screenCanvas.onpointercancel=e=>{points.delete(e.pointerId);rect=drag=null}
// The WebGL compositor handles the final tone and edge falloff, with a Canvas fallback.
const gl=screenCanvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true})
const layer=gl?document.createElement('canvas'):screenCanvas,c=layer.getContext('2d',{alpha:false})
function prepareGL(){
 const prog=gl.createProgram()
 function shader(type,src){let obj=gl.createShader(type);gl.shaderSource(obj,'#version 300 es\n'+src);gl.compileShader(obj);gl.attachShader(prog,obj)}
 shader(gl.VERTEX_SHADER,'out vec2 uv;void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);uv=vec2(v.x,1.-v.y);}')
 shader(gl.FRAGMENT_SHADER,'precision mediump float;in vec2 uv;uniform sampler2D tex;out vec4 frag;void main(){vec2 d=uv-.5;vec3 a=texture(tex,uv).rgb;frag=vec4(a*(1.015-.24*dot(d,d)),1.);}')
 gl.linkProgram(prog);gl.useProgram(prog);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 for(let f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.LINEAR)
}
if(gl){prepareGL();screenCanvas.onwebglcontextlost=e=>e.preventDefault();screenCanvas.onwebglcontextrestored=prepareGL}
function size(o){return structure(o)?Math.min(114,Math.max(24,21*cam.z)):Math.min(76,Math.max(20,14*cam.z))}
function meter(x,y,w,v,col){c.fillStyle='#071522dc';c.fillRect(x-w/2-1,y-1,w+2,5);c.fillStyle=col;c.fillRect(x-w/2,y,w*v,3)}
let follow=0,smooth=new Map(),radarCamera=null,tracks=new Map(),visible=new Set(),sightAt=-1,lastWorld=0
function resetRadar(){follow=0;radarCamera=null;tracks.clear();visible.clear();sightAt=-1;lastWorld=0}
function frameRadar(o){
 if(!radarCamera)radarCamera={x:cam.x,y:cam.y,z:cam.z}
 const reserved=innerWidth<innerHeight?205:innerHeight<540?118:142
 cam.z=Math.max(.19,Math.min((innerHeight-68-reserved)/(2.16*station(o).radius),innerWidth/(2.5*station(o).radius)))
 cam.x=o.x;cam.y=o.y+(reserved-52)*.5/cam.z
}
function contacts(o){return [...tracks.values()].filter(e=>e.station===o.id)}
function updateSight(){
 const report=online()?s:viewFor(s,p)
 visible=new Set(report.objects.map(o=>o.id))
 for(let e of report.echoes||[]){
  let k=e.station+'/'+e.id,prev=tracks.get(k)
  if(!prev||e.stamp-prev.stamp>e.period*.45)tracks.set(k,e)
 }
 for(let [k,e] of tracks)if(s.t-e.stamp>e.period*1.22)tracks.delete(k)
 sightAt=s.t
}
function mapTime(){return s.t+(online()&&!failed?Math.min(1.8,(performance.now()-lastWorld)/1000):0)}

function render(t,dt){
 let dpr=Math.min([1,1.5,2][cf.quality],devicePixelRatio,3600/innerWidth)
 cam.w=innerWidth;cam.h=innerHeight
 if(follow&&page==='game'){
  const v=s.objects.find(o=>o.id===follow&&o.p===p)
  if(!v)follow=0
  else{
   let f=1-Math.exp(-dt*6)
   cam.x+=(v.x-cam.x)*f;cam.y+=(v.y+38/cam.z-cam.y)*f
  }
 }
 cam.x=Math.min(2400,Math.max(0,cam.x));cam.y=Math.min(1600,Math.max(0,cam.y))
 let w=Math.round(cam.w*dpr),h=Math.round(cam.h*dpr)
 if(layer.width!==w||layer.height!==h){layer.width=screenCanvas.width=w;layer.height=screenCanvas.height=h}
 c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=cf.theme==='dark'?'#09202e':'#86b3c9';c.fillRect(0,0,cam.w,cam.h)
 c.save();c.translate(cam.w/2,cam.h/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y)
 let colors=s.owners.map(i=>s.players[i]?.color||null)
 if(page==='setup')colors[draft.home]=draft.color
 drawMap(c,cam,colors,cf.theme,cf.quality)
 c.restore()
 for(let [r,v] of Object.entries(s.claims)){let a=screenPt(regions[r]);meter(a.x,a.y+14,78,v.n/100,s.players[v.p].color)}
 if(page==='setup'){
  let a=screenPt(regions[draft.home]),el=$('#flag')
  if(!$('#preview'))ui.insertAdjacentHTML('beforeend','<div id="preview" style="position:absolute;pointer-events:none;transform:translate(-50%,-100%)"></div>')
  let f=$('#preview');if(f.innerHTML!==el.innerHTML)f.innerHTML=el.innerHTML
  f.style.left=a.x+'px';f.style.top=(a.y-38)+'px'
 }
 for(let i=0;i<colors.length;i++)if(s.owners[i]>=0&&cam.z>.6&&cam.z<2.1){
  const pt=screenPt(regions[i]),u=s.players[s.owners[i]]
  if(pt.x<-80||pt.x>cam.w+80||pt.y<0||pt.y>cam.h)continue
  c.save();c.font='bold 12px Arial';c.textAlign='center';c.fillStyle='#071727cd'
  const w=c.measureText(u.name).width+14;c.fillRect(pt.x-w*.5,pt.y+20,w,20);c.fillStyle=u.color;c.fillRect(pt.x-w*.5,pt.y+20,w,2);c.fillStyle='white';c.fillText(u.name,pt.x,pt.y+35);c.restore()
 }
 const timeNow=mapTime()
 const sensor=page==='game'&&selected.length===1?s.objects.find(o=>o.id===selected[0]&&o.type==='radar'&&o.p===p&&o.ready<=s.t):null
 if(sensor)radarDisc(c,screenPt(sensor),sensor,timeNow,cam.z,cf.theme==='light',cf.quality)
 for(let o of s.objects){
  if(o.p!==p&&!visible.has(o.id))continue
  let state=smooth.get(o.id)??{x:o.x,y:o.y,a:o.angle}
  let dx=o.x-state.x,dy=o.y-state.y,k=online()?1-Math.exp(-dt*7):1
  state.x+=dx*k;state.y+=dy*k;state.a+=Math.atan2(Math.sin(o.angle-state.a),Math.cos(o.angle-state.a))*Math.min(1,dt*9)
  smooth.set(o.id,state)
  let {x,y}=screenPt(state),color=s.players[o.p].color,sel=selected.includes(o.id),sz=size(o),b=structure(o)
  if(o.tx!=null&&(sel||o.cargo!=null&&o.p===p)){
   itinerary(c,o,{x,y},screenPt,cam.z,cf.theme==='light')
  }
  if(x<-120||x>cam.w+120||y<-120||y>cam.h+120)continue
  if(cam.z<.57&&!sel){if(sensor)continue;c.fillStyle=color;c.strokeStyle='#0b1a27';c.fillRect(x-3,y-3,7,7);c.strokeRect(x-3,y-3,7,7);continue}
  c.save();c.translate(x,y)
  if(!b&&o.drive?.v>.9&&onRoad(o)&&cam.z>1.6&&cf.quality>0){
   c.save();c.rotate(state.a)
   c.fillStyle=cf.theme==='dark'?'#e0d6af':'#876e58'
   for(let i=0;i<6;i++){
    let f=(timeNow*1.35+o.id+i*.165)%1
    c.globalAlpha=.115*(1-f)
    c.beginPath();c.arc(-sz*(.31+.56*f),sz*(.09*Math.sin(i*3+o.id)+.06*f),sz*(.036+.072*f),0,Math.PI*2);c.fill()
   }
   c.globalAlpha=.7;c.fillStyle='#ffe2aa'
   for(let sign of [-1,1])c.fillRect(.31*sz,sign*.09*sz-1,2,2)
   c.restore()
  }
  if(sel||o.deployed){
   c.strokeStyle=sel?'#9cfdc1':color;c.lineWidth=2
   let r=sz*.54
   for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(r*.43,r);c.lineTo(r,r);c.lineTo(r,r*.43);c.stroke()}
  }
  if(mode==='learn'&&step===0&&o.type==='factory'){
   c.strokeStyle='#aaf4d8';c.lineWidth=2;c.beginPath();c.arc(0,0,sz*(.62+.05*Math.sin(t*3)),0,7);c.stroke()
  }
  if(o.ready>s.t)c.globalAlpha=.55
  drawModel(c,o.type,0,0,sz,color,b?0:state.a,false,t)
  c.globalAlpha=1
  if(o.type==='radar'&&o.ready<=s.t)antenna(c,sz,o,timeNow)
  if(o.ready>s.t)meter(0,sz*.45,sz,1-(o.ready-s.t)/(o.level>1?24:buildings[o.type].time),'#efca7a')
  else if(o.q.length)meter(0,sz*.45,sz,1-(o.q[0].end-s.t)*o.level/units[o.q[0].type].time,'#a4f7b4')
  else if(sel||o.stock<45||o.deployed)meter(0,sz*.45,sz*.55,b?1:o.stock/100,o.stock<30?'#ffba73':color)
  else {c.beginPath();c.arc(0,sz*.42,2.6,0,Math.PI*2);c.strokeStyle='#12222a';c.lineWidth=1.2;c.fillStyle=color;c.fill();c.stroke()}
  if(!b&&['watch','scout','quad'].includes(units[o.type].type)&&cf.quality>0){
   c.strokeStyle=color+'99';c.beginPath();c.arc(0,0,sz*.8,t*1.2,t*1.2+1.5);c.stroke()
  }
  c.restore()
 }
 if(sensor){
  for(let e of contacts(sensor))echo(c,screenPt(e),e,timeNow)
 }else if(cam.z>.56){
  const used=new Set()
  for(let e of tracks.values())if(!used.has(e.id)&&!visible.has(e.id)){echo(c,screenPt(e),e,timeNow);used.add(e.id)}
 }
 if(build){
  let a=screenPt(ghost)
  if(build==='radar')radarDisc(c,a,{level:1,id:1},timeNow,cam.z,cf.theme==='light',0)
  let ok=validSite(s,p,ghost.x,ghost.y),w=size({type:build})
  c.save();c.globalAlpha=.72;drawModel(c,build,a.x,a.y,w,me.color);c.globalAlpha=1;c.strokeStyle=ok?'#91ffc1':'#ff6565';c.lineWidth=2;c.strokeRect(a.x-w/2,a.y-w*.4,w,w*.8);c.restore()
 }
 if(rect){let {a,b}=rect;c.fillStyle='#84e5ce22';c.strokeStyle='#84e5ce';c.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);c.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y)}
 if(gl){gl.viewport(0,0,w,h);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,layer);gl.drawArrays(gl.TRIANGLES,0,3)}
}
let last=0,uiAt=0
function frame(now){
 requestAnimationFrame(frame)
 if(now-last<1000/[24,40,60][cf.quality]-1)return
 let dt=Math.min(1,(now-last)/1000);last=now
 if(!s||!['game','setup'].includes(page)||document.hidden)return
 if(page==='game'){
  if(online()){
   if(!serverBusy&&!document.hidden&&now-lastSync>(failed?4000:1400)){lastSync=now;sync().catch(()=>{})}
   if(!failed&&now-lastWorld<2200)for(let o of s.objects)if(o.tx!=null)drive(o,Math.min(dt,Math.max(0,(now-lastWorld)/1000)))
  }else if(!paused){me.last=s.t;advance(s,s.t+dt*speed)}
  if(sightAt<0||s.t-sightAt>.22)updateSight()
  if(now-uiAt>250){uiAt=now;hud()}
 }
 render(now/1000,dt)
}
apply();menu(true);requestAnimationFrame(frame)

