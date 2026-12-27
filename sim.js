import {regions,regionAt,links} from './map.js'
import {units,buildings} from './models.js'
import {startMotion,drive,park} from './motion.js'
export const day=86400, season=259200
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const fresh=(start=0,number=1)=>({start,number,t:start,next:1,players:[],objects:[],owners:regions.map(()=>-1),claims:{},offers:[],pacts:{},events:[],aiTime:start+36})
const check=(b,reason='Действие недоступно')=>{if(!b)throw Error(reason)}
const message=(s,msg)=>{s.events.unshift(msg);s.events.length=Math.min(12,s.events.length)}
const color=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)
const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<max
const key=(a,b)=>a<b?a+'-'+b:b+'-'+a
export function pact(s,a,b){return a===b?'Свои':s.pacts[key(a,b)]||'Нейтралитет'}
export const own=(s,p)=>s.objects.filter(o=>o.p===p)
export const structure=o=>typeof o.type==='string'
const add=(s,p,type,x,y,wait=0)=>{let o={id:s.next++,p,type,x,y,ready:s.t+wait,stock:100,angle:0,level:1,q:[],region:regionAt(x,y)};s.objects.push(o);return o}
export function join(s,d,bot=false){
 let p=s.players.length,r=d.home
 check(p<20,'В этом сезоне все места заняты')
 check(integer(r,regions.length)&&s.owners[r]===-1&&!s.claims[r],'Область уже занята')
 check(typeof d.name==='string'&&/^[\p{L}0-9 .-]{2,20}$/u.test(d.name.trim()),'Название от 2 до 20 букв или цифр')
 check(!s.players.some(a=>a.name.toLowerCase()===d.name.trim().toLowerCase()),'Это название уже занято')
 check(color(d.color)&&color(d.accent)&&integer(d.school,2)&&integer(d.pattern,6)&&integer(d.symbol,6))
 let layers=d.layers??[]
 check(Array.isArray(layers)&&layers.length<=4&&layers.every(l=>l&&color(l.color)&&integer(l.shape,8)),'Проверьте слои флага')
 s.players.push({layers:layers.map(l=>({color:l.color,shape:l.shape})),name:d.name.trim(),home:r,color:d.color,school:d.school,pattern:d.pattern,accent:d.accent,symbol:d.symbol,money:12500,points:50000,score:0,last:s.t,bot,ach:[],delivered:0})
 s.owners[r]=p
 let {x,y}=regions[r],i=d.school*24
 add(s,p,'hq',x-34,y-24);add(s,p,'factory',x+38,y-21);add(s,p,'warehouse',x-40,y+24)
 add(s,p,2+i,x+32,y+22);add(s,p,1+i,x+1,y+38);add(s,p,7+i,x+54,y+4)
 add(s,p,'radar',x+3,y-53)
 message(s,d.name.trim()+' • основано государство в области '+regions[r].name)
 return p
}
export function economy(s,p){
 let cities=s.owners.filter(i=>i===p).length,joy=70,base=50*cities
 for(let o of s.objects)if(o.p===p&&structure(o)&&o.ready<=s.t){
  if(o.type==='housing')joy+=o.level*8
  base+=({trade:44,oil:65,industry:50,factory:15,housing:10,hq:20}[o.type]||0)*o.level
 }
 for(let i=0;i<s.players.length;i++)if(pact(s,p,i)==='Торговля')base+=55
 joy=Math.min(100,joy)
 return {joy,cities,income:Math.floor(base*joy/70)}
}
export const score=(s,p)=>s.players[p].score+100*economy(s,p).cities
export function validSite(s,p,x,y){
 return Number.isFinite(x)&&Number.isFinite(y)&&s.owners[regionAt(x,y)]===p&&!s.objects.some(o=>structure(o)&&dist(o,{x,y})<26)
}

export function act(s,p,a){
 let u=s.players[p],list=own(s,p),o=list.find(v=>v.id===a.id),b=typeof a.type==='string'?buildings[a.type]:null
 check(u&&typeof a.op==='string')
 if(a.op==='scan'){
  check(o&&o.type==='radar'&&o.ready<=s.t&&integer(a.mode,3),'РЛС недоступна')
  o.scan=a.mode;return
 }
 if(a.op==='build'){
  check(typeof a.type==='string'&&Object.hasOwn(buildings,a.type))
  check(validSite(s,p,a.x,a.y),'Выберите свободное место в своих границах')
  check(u.points>=b.price,'Недостаточно очков')
  check(list.filter(structure).length<36,'Лимит строений — 36')
  u.points-=b.price;return add(s,p,a.type,a.x,a.y,b.time).id
 }
 if(a.op==='order'){
  check(o&&structure(o)&&o.ready<=s.t&&integer(a.type,units.length))
  let m=units[a.type],n=a.n
  check(m.site===o.type&&m.school===u.school&&integer(n,11)&&n>0)
  check(o.q.length+n<=10,'В очереди до 10 мест')
  check(list.reduce((sum,v)=>sum+Number(!structure(v))+v.q.length,0)+n<=84,'Лимит группы государства — 84')
  check(u.money>=m.price*n,'Недостаточно денег')
  let dest=list.find(v=>v.id===a.dest&&['hq','warehouse','airfield'].includes(v.type)&&v.ready<=s.t)
  u.money-=m.price*n
  for(let i=0;i<n;i++)o.q.push({type:a.type,end:(o.q.at(-1)?.end||s.t)+m.time/o.level,dest:dest?.id})
  return
 }
 if(a.op==='upgrade'){
  check(o&&structure(o)&&o.ready<=s.t&&o.level<3&&!o.q.length&&u.money>=900,'Улучшение недоступно')
  u.money-=900;o.level++;o.ready=s.t+24;return
 }
 if(a.op==='offer'){
  check(integer(a.to,s.players.length)&&p!==a.to&&['Союз','Торговля','Мир','Нейтралитет'].includes(a.kind))
  s.offers=s.offers.filter(f=>f.from!==p||f.to!==a.to)
  if(s.players[a.to].bot){
   if(a.kind==='Союз'&&u.score<100)throw Error('Для союза с ИИ наберите 100 очков развития')
   s.pacts[key(p,a.to)]=a.kind
  }else s.offers.push({from:p,to:a.to,kind:a.kind,id:s.next++})
  return
 }
 if(a.op==='reply'){
  let f=s.offers.find(f=>f.to===p&&f.id===a.id);check(f)
  if(a.ok===true)s.pacts[key(p,f.from)]=f.kind
  s.offers.splice(s.offers.indexOf(f),1);return
 }
 check(Array.isArray(a.ids)&&a.ids.length&&a.ids.length<=84)
 let us=list.filter(v=>a.ids.includes(v.id)&&!structure(v)&&v.cargo==null)
 check(us.length===a.ids.length,'Группа изменилась')
 if(a.op==='move'){
  check(Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=0&&a.x<=2400&&a.y>=0&&a.y<=1600)
  let r=regionAt(a.x,a.y),owner=s.owners[r]
  check(r>=0||us.every(v=>['port','aviation','drone','airfield'].includes(units[v.type].site)),'Наземной группе нужна суша')
  if(owner>=0&&owner!==p&&pact(s,p,owner)==='Нейтралитет')s.pacts[key(p,owner)]='Конфликт'
  us.forEach((v,i)=>{let rad=13*Math.sqrt(i),x=a.x+rad*Math.cos(2.4*i),y=a.y+rad*Math.sin(2.4*i)
   if(regionAt(x,y)!==r){x=a.x;y=a.y}
   startMotion(v,x,y,Math.min(3,i*.36))})
 }else if(a.op==='return'){
  let base=list.find(v=>v.type==='hq')||list.find(structure);check(base,'Нет базы')
  us.forEach((v,i)=>startMotion(v,base.x+16,base.y+Math.sin(i)*14))
 }else if(a.op==='stop'||a.op==='deploy'){
  for(let v of us){park(v);v.deployed=a.op==='deploy'&&!v.deployed}
 }else check(false)
}
function reward(u,title,cash){
 if(!u.ach.includes(title)){u.ach.push(title);u.money+=cash;u.score+=50}
}
function step(s,dt){
 let old=s.t;s.t+=dt
 if(Math.floor((s.t-s.start)/day)>Math.floor((old-s.start)/day))for(let u of s.players)u.points=50000
 const active=s.players.map(u=>!!u.bot||s.local&&!u.bot||s.t-u.last<16)
 const power=regions.map(()=>({})),depots=s.objects.filter(o=>['warehouse','hq','airfield'].includes(o.type)&&o.ready<=s.t)
 s.players.forEach((u,p)=>{u.money+=economy(s,p).income*dt/60})
 for(let o of s.objects){
  let p=o.p,u=s.players[p]
  if(structure(o)){
   if(o.ready>s.t)continue
   if(o.ready>old){reward(u,'Строитель',500);message(s,buildings[o.type].name+' • строительство завершено')}
   while(o.q[0]?.end<=s.t){
    let j=o.q.shift(),a=units[j.type],arr=depots.filter(v=>v.p===p)
    let d=arr.find(v=>v.id===j.dest)||arr.find(v=>v.type===(['aviation','drone'].includes(a.site)?'airfield':a.type==='supply'?'warehouse':'hq'))||arr[0]||o
    let v=add(s,p,u.school*24,o.x,o.y);v.cargo=j.type;v.dest=d.id;v.depart=j.end
    startMotion(v,d.x+Math.cos(v.id*2.4)*17,d.y+Math.sin(v.id*2.4)*17)
   }
   continue
  }
  const model=units[o.type],delivery=o.cargo!=null
  if(!active[p]&&!delivery){
   park(o)
   if(s.owners[o.region]===p){
    o.deployed=true
    if(o.stock<50){
     const depot=depots.find(v=>v.p===p&&v.region===o.region&&v.stock>0&&dist(o,v)<110)
     if(depot){
      let recovered=Math.min(50-o.stock,dt*2,depot.stock)
      o.stock+=recovered;depot.stock-=recovered
     }
    }
   }
  }
  if(o.tx!=null){
   const arrived=drive(o,Math.min(dt,s.t-(o.depart??old)))
   delete o.depart
   o.region=regionAt(o.x,o.y)
   if(arrived){
    park(o)
    if(delivery){
     o.type=o.cargo;delete o.cargo;u.delivered++;u.score+=10;reward(u,'Первая доставка',300)
     if(units[o.type].type==='supply'){let dest=depots.find(d=>d.id===o.dest);if(dest)dest.stock=Math.min(500,dest.stock+160);o.used=true}
    }
   }
  }
  if(o.stock<100&&!delivery){
   let source=depots.find(v=>v.p===p&&dist(o,v)<(v.type==='warehouse'?130:48)*v.level&&v.stock>0)
   if(source){let amt=Math.min(source.stock,dt*6,100-o.stock);source.stock-=amt;o.stock+=amt}
  }
  let r=o.region,owner=s.owners[r]
  if(r<0||delivery||o.tx!=null||o.stock<=0)continue
  if(owner!==p&&(!active[p]||owner>=0&&pact(s,p,owner)!=='Конфликт'))continue
  power[r][p]=(power[r][p]||0)+model.power*(o.deployed?1.5:1)
 }
 s.objects=s.objects.filter(v=>!v.used)
 for(let r=0;r<regions.length;r++){
  let def=s.owners[r],f=power[r],lead=Object.keys(f).map(Number).sort((a,b)=>f[b]-f[a])[0]
  if(lead==null||lead===def){delete s.claims[r];continue}
  let margin=f[lead]-(f[def]||0)-(def<0?0:active[def]?2:5)
  if(margin<=0){delete s.claims[r];continue}
  let c=s.claims[r]??={p:lead,n:0}
  if(c.p!==lead){c.p=lead;c.n=0}
  c.n+=dt*Math.min(6,margin*.8)
  if(c.n>=100){
   s.owners[r]=lead;delete s.claims[r]
   let u=s.players[lead];u.score+=100;reward(u,'Расширение',800)
   for(let o of s.objects)if(o.region===r&&structure(o)&&o.p===def){o.p=lead;o.q=[]}
   message(s,u.name+' • под контролем '+regions[r].name)
  }
 }
 if(s.t>=s.aiTime){
  s.aiTime=s.t+75/(s.difficulty||1)
  s.players.forEach((u,p)=>{
   if(!u.bot)return
   let ns=links.flatMap(([a,b])=>s.owners[a]===p?[b]:s.owners[b]===p?[a]:[]).filter(r=>s.owners[r]<0||s.owners[r]!==p&&['Конфликт','Нейтралитет'].includes(pact(s,p,s.owners[r])))
   let r=ns.find(r=>s.owners[r]<0)??ns[0],l=own(s,p),fac=l.find(v=>v.type==='factory')
   let ids=l.filter(v=>!structure(v)&&v.cargo==null&&v.stock>0&&v.tx==null).map(v=>v.id).slice(-6)
   if(fac&&fac.ready<=s.t&&l.length<24&&u.money>850&&!fac.q.length)act(s,p,{op:'order',id:fac.id,type:u.school*24+3,n:1})
   if(r!=null&&ids.length)act(s,p,{op:'move',ids,x:regions[r].x,y:regions[r].y})
  })
 }
}
export function advance(s,now){
 if(now<=s.t)return
 const online=!s.players.some(v=>v.bot)&&!s.local
 if(online&&now>=s.start+season){
  let n=Math.floor((now-s.start)/season)
  return fresh(s.start+n*season,s.number+n)
 }
 // Once all players disconnect, only pre-paid queues, supply and income need time.
 for(let i=0;s.t<now&&i<48;i++)step(s,Math.min(now-s.t,online?2:.5))
 if(now>s.t)step(s,now-s.t)
}
