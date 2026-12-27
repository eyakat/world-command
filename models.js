// WORLD COMMAND | fictional vehicles. All stats are game-balance values.
export const buildings=Object.fromEntries([
 ['hq','База',190,100],['barracks','Казармы',110,65],['airfield','Аэродром',320,180],['factory','Завод техники',150,85],
 ['aviation','Авиазавод',185,105],['drone','Центр БПЛА',135,75],['warehouse','Склад',100,60],['trade','Торговый хаб',260,120],
 ['oil','Нефтевышка',290,130],['port','Порт',240,150],['housing','Жилой район',120,70],['industry','Промзона',230,100],['radar','РЛС «Горизонт»',210,90]
].map(([id,name,price,time])=>[id,{name,price,time}]))
const specs=[
 ['factory','Ладога','Ровер','Транспорт',160,8,1,22,'cargo'],
 ['factory','Кедр','Скаут','Машина наблюдения',270,11,2,27,'scout'],
 ['factory','Барс','Линкс','Бронетранспортёр',410,13,4,18,'apc'],
 ['factory','Гранит','Бастион','Тяжёлая машина',820,17,7,14,'armor'],
 ['factory','Витязь','Орион','Мобильная оборона',660,14,6,15,'shield'],
 ['factory','Атлант','Голиаф','Стратегическая машина',1760,25,9,8,'heavy'],
 ['factory','Бобр','Мост','Инженерная машина',380,11,3,16,'crane'],
 ['aviation','Беркут','Фалькон','Истребитель',1040,18,7,40,'fighter'],
 ['aviation','Стриж','Вега','Штурмовик',840,15,6,35,'wing'],
 ['aviation','Руслан','Титан','Транспортный самолёт',740,16,4,30,'freight'],
 ['aviation','Тайга','Вайпер','Ударный вертолёт',790,14,6,31,'heli'],
 ['aviation','Вьюга','Альта','Транспортный вертолёт',570,13,4,29,'lift'],
 ['drone','Луч','Пульс','БПЛА наблюдения',140,8,1,28,'quad'],
 ['drone','Сокол','Зефир','Крылатый БПЛА',290,11,3,32,'mini'],
 ['drone','Иней','Нова','Беспилотное крыло',540,13,5,34,'dart'],
 ['drone','Ветер','Аквила','Высотный БПЛА',440,12,4,38,'glider'],
 ['drone','Шмель','Хорнет','Грузовой БПЛА',330,12,3,26,'octo'],
 ['barracks','Рысь','Дозор','Разведгруппа',100,8,2,14,'patrol'],
 ['barracks','Форпост','Легион','Гарнизон',240,10,4,10,'squad'],
 ['port','Касатка','Марлин','Катер',420,13,4,24,'boat'],
 ['port','Буревестник','Трайдент','Корвет',1120,19,8,16,'ship'],
 ['hq','Север','Аргус','Командная машина',390,12,3,22,'command'],
 ['airfield','Облако','Гелиос','Авиадозор',520,14,3,34,'watch'],
 ['warehouse','Караван','Экспресс','Снабжение',130,8,1,24,'supply']
]
export const units=[0,1].flatMap(school=>specs.map(([site,e,w,kind,price,time,power,speed,type])=>({name:school?w:e,kind,site,price,time,power,speed,school,type})))

// Every part is authored at 200 × 150. Bake shapes only on first use.
const cache=new Map()
const dark='#111b22',glass='#233840',edge='#293037',line='#222b335f',white='#ffffff84',shine='#ffffff45',gold='#ffd679'
function sheet(){
 const canvas=document.createElement('canvas')
 canvas.width=400; canvas.height=300
 return canvas
}
function paint(id,color,side) {
 const u=units[id], west=u?.school===1, type=u?.type
 const src=sheet(),c=src.getContext('2d')
 c.scale(2,2);c.translate(100,75);c.lineJoin='round';c.lineCap='round'
 const steel=west?['#b2c2ca','#798c97','#455865']:['#c4c4ad','#919782','#545c51']
 const air=west?['#cbdae5','#8b9eae','#506273']:['#b7c6d1','#778b9c','#465b6d']
 const gray=['#d4d7d5','#929fa4','#4b5b62']
 const [hi,mid,lo]=steel, [a,b,d]=air
 function finish(fill,s,w=1){if(fill){c.fillStyle=fill;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
 function poly(p,f,s=edge,w=1){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();finish(f,s,w)}
 function path(p,s,w=1){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);finish(null,s,w)}
 function block(x,y,w,h,f,s=null,r=0){c.beginPath();c.roundRect(x,y,w,h,r);finish(f,s)}
 function oval(x,y,w,h,f,s){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);finish(f,s)}
 function flip(fn){for(let i of [1,-1]){c.save();c.scale(1,i);fn(i);c.restore()}}
 function grad(y,h,s){let g=c.createLinearGradient(0,y,0,y+h);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g}
 function body(x,y,w,h,p=steel,r=2){
   block(x,y,w,h,grad(y,h,[p[0],p[1],p[1],p[2]]),edge,r)
   block(x+2,y+1,w-4,1,white)
   block(x+2,y+h-2,w-4,1,line)
 }
 function vents(x,y,w,h,n=6){
   block(x-1,y-1,w+2,h+2,shine)
   block(x,y,w,h,lo,edge)
   for(let i=1;i<n;i++)block(x+w*i/n,y,1,h,shine)
 }
 function wheel(x,y,r=12){
    oval(x,y,r,r,'#161b20','#0a0e12')
    oval(x,y,r*.79,r*.79,grad(y-r,r*2,['#47515a','#11171d']),'#292f33')
    oval(x,y,r*.53,r*.53,grad(y-r,r*2,steel),dark)
    oval(x,y,r*.26,r*.26,lo,edge)
    for(let i=0;i<6;i++)oval(x+Math.cos(i*1.047)*r*.4,y+Math.sin(i*1.047)*r*.4,.6,.6,white)
 }
 function emblem(x,y,r=6){
   oval(x,y,r,r,'#e6eaec',edge); oval(x,y,r*.77,r*.77,color);oval(x,y,r*.28,r*.28,'#f3f7fe')
 }
 function jet(){
   const cut=west?8:0
   if(side){
      // Profile, raised stabilisers, swept wing and cockpit.
      if(west)poly([-58,1,-69,-23,-52,-23,-19,0],d)
     poly([-70,1,-79,-36,-65,-36,west?-9:-27,1],grad(-36,37,air))
      poly([-77,-31,-61,-31,-53,-24,-75,-24],color,null)
      path([-74,-25,-58,-5,-36,-1],line,1.4)
      body(-84,3,30,15,[b,d,dark])
      poly([-75,1,-6,-7,32,-10,62,-3,93,8,73,14,33,17,-61,17,-74,10],grad(-7,25,air))
      poly([-68,7,-3,7,75,10,34,16,-62,16],line,null)
      poly([2,-6,17,-17,31,-19,43,-14,55,-6],grad(-19,13,['#abc2d2','#405866',dark]))
      path([25,-17,23,-8,36,-8,38,-15],a,1.3)
      path([12,-12,28,-16,34,-15],white,1.6)
      poly([-70,1,27,2,20,15,-61,18],grad(1,17,air))
      poly([-69,3,-87,-3,-68,-5,-47,3],b)
      poly(west?[-76,9,-12,-4,32,2,-49,10]:[-65,9,-5,1,30,4,-28,10],a)
     if(west)block(-59,-1,15,3,color)
      path([-53,13,18,10],d,1)
      for(let i=-41;i<1;i+=8)block(i,11,1,5,line)
      emblem(37,6,4)
      poly([69,0,93,8,70,11],d,line)
      return
   }
   flip(()=>{
     const wing=west?[-54,10,-39,60,-24,64,50,9]:[-49,9,-38,62,-20,62,42,9]
     poly(wing,grad(8,55,[b,a,b]))
     path([wing[2]+3,wing[3]-2,wing[4],wing[5]-2,33,10],white,1.5)
     path([-38,11,-32,47,-24,47,1,21,0,12],line)
     path([-40,24,4,24,-7,33,-36,33],line)
     poly([wing[2],wing[3],wing[4],wing[5],wing[4]+6,56,wing[2]-1,55],color,null)
     emblem(-21-cut,40,4)
     poly(west?[-48,4,-80,27,-57,31,-37,14]:[-54,8,-84,35,-67,39,-35,12],grad(8,30,air))
     path([-77,34,-52,19,-57,29],line)
     body(-79,6,25,12,[b,d,dark])
     for(let i=-77;i<-67;i+=3)block(i,7,1,10,line)
     poly([-68,3,-65,19,-14,20,37,9,35,3],grad(2,18,air))
     path([-55,12,-37,15,4,14],line,1.4)
     poly([-73,14,-60,19,-34,14,-35,12,-58,13],a)
     block(-62,12,9,5,color)
     vents(-27,10,10,5,4)
   })
   poly([-64,-4,-8,-10,37,-10,64,-6,92,0,64,6,37,10,-8,10,-64,4],grad(-10,20,air))
   oval(30,0,19,6,grad(-6,12,['#cfe5ee','#415764',dark]),edge)
   path([20,-2,33,-4,41,-2],shine,2)
   path([32,-6,34,0,32,6],a,1.4)
   block(-6,-8,5,16,color)
   poly([68,-5,92,0,68,5],d,line)
 }
 function truck(){
   const start=west?22:32
   if(side){
     block(-80,5,157,13,edge,dark,3)
     body(-15,12,43,14,[mid,lo,edge])
     block(-84,7,169,6,lo,edge,2)
     for(const x of (west?[-62,-31,50]:[-61,-31,29,61]))wheel(x,21,13)
     body(-82,-26,start+77,32)
     body(-83,-34,start+79,35,[hi,mid,lo],5)
     for(let x=-80;x<start-12;x+=22){
        path([x,-33,x+10,-16,x+20,-32,x+19,-2],line,1.3)
        path([x,-32,x,-1],white,1.4)
        block(x-1,4,3,4,hi)
     }
     poly([start,6,start,-29,west?49:67,-29,west?58:77,-9,81,-7,81,8],grad(-29,37,steel))
     if(west)body(58,-9,24,17)
     const w=west?48:65
     poly([start+4,-25,w,-25,w+7,-11,start+4,-11],grad(-25,14,['#73929e',glass,dark]))
     path([w-6,-24,w-3,-11,w-3,5,start+3,5,start+3,-26,w,-26],edge)
     path([start+7,-23,w-9,-23],white)
     block(start+5,-9,6,2,dark)
     block(78,0,4,4,gold)
     emblem(w-11,-2,5)
     block(-82,-3,7,4,'#cb6550')
   }else{
     flip(()=>{
       for(const x of (west?[-61,-30,53]:[-61,-30,28,58]))block(x-10,23,21,9,dark,edge,2)
       body(-81,21,159,8)
       block(-64,21,22,5,color)
     })
     body(-81,-25,start+76,50,steel,5)
     for(let x=-78;x<start-20;x+=20){
       path([x,-23,x+17,22,x+17,-22,x,21],line)
       block(x,-24,2,48,shine)
     }
     body(start,-25,81-start,50)
     const x=west?50:67
     if(west)body(58,-20,25,40)
     poly([x-2,-21,x+6,-19,x+6,19,x-2,21],grad(-21,42,['#57737d',glass,dark]))
     path([x-1,0,x+5,0],mid,2)
     emblem(start+13,0)
     flip(()=>{block(78,16,3,5,gold);block(start+4,20,17,3,dark);block(start+4,17,17,3,color)})
   }
 }

 function vehicle(){
   const recon=type==='scout', cmd=type==='command', armored=type==='armor',heavy=type==='heavy',siege=type==='shield',dig=type==='crane',track=armored||dig
   const len=(recon?52:cmd?63:heavy?87:siege?78:type==='supply'?70:73)-(west?6:0)
   const wheels=heavy?(west?6:7):track?(west?5:6):recon?2:cmd||west?3:4
   const h=armored?36:29
   if(side){
     body(-len,4,len*2,19,[mid,lo,dark],8)
     if(track)block(-len,8,len*2,27,dark,edge,14)
     for(let i=0;i<wheels;i++)wheel(-len+15+i*(len*2-30)/(wheels-1),22,track?10:heavy?11:13)
     poly([-len,9,-len,-14,-len+12,-22,len-29,-22,len,-2,len-6,11],grad(-22,35,steel))
     block(-len+2,2,len*2-5,6,lo,line,2)
     for(let i=-len+6;i<len-33;i+=18)body(i,-14,16,16)
     poly([len-33,-20,len-25,-18,len-11,-8,len-32,-8],glass)
     block(len-6,-1,5,4,gold)
     if(west){
       body(-len-4,-10,14,17)
       vents(-len,-8,10,12,3)
       poly([len-25,-20,len-5,-14,len+2,7,len-4,7],mid)
       block(len-18,1,17,4,color)
       if(recon||cmd)path([-len+4,-15,-len-5,-54],hi,1.5)
     }
     if(!track){
        for(let i=0;i<wheels;i++){
          let x=-len+15+i*(len*2-30)/(wheels-1)
          path([x-13,13,x-10,8,x+10,8,x+14,13],lo,3)
        }
     }
     emblem(len-42,-7)
   }else{
     flip(()=>{
       if(track){
         block(-len,h-9,len*2,15,dark,edge,2)
         for(let x=-len+3;x<len;x+=6)block(x,h-8,2,13,lo)
       }else for(let i=0;i<wheels;i++)block(-len+4+i*(len*2-27)/(wheels-1),h-6,20,11,dark,edge,3)
     })
     poly([-len,-h,len-13,-h,len,-h+10,len,h-10,len-13,h,-len,h],grad(-h,h*2,steel))
     flip(()=>{
       for(let x=-len+3;x<len-29;x+=18)body(x,h-8,16,8)
       block(len-23,2,9,h-14,glass,edge,2)
       block(len-9,14,5,7,gold)
       block(len-29,8,4,14,color)
     })
     vents(-len+6,-17,23,34)
     body(len-18,-10,15,20)
     if(west){
       flip(()=>{
         body(-len-4,10,16,17);block(-len-1,13,10,3,color)
         poly([len-10,23,len-7,9,len+3,6,len+1,19],hi)
       })
       block(-len,-23,4,46,color)
     }
   }
   c.save();c.translate(heavy?-17:west?-9:0,side?-23:0)
   if(armored||type==='apc'){
     const sc=armored?1:.6
     c.scale(sc,sc)
     body(14,-7,west?65:73,9)
     body(66,-8,12,11)
     poly([-32,-17,10,-18,27,-10,27,5,10,side?5:17,-29,side?4:17,-38,-2],grad(-17,34,steel))
     oval(-9,-5,14,side?5:12,mid,edge)
     block(-27,-13,5,side?16:25,color)
     vents(-5,-9,10,7)
   }else if(dig){
     path([-41,3,5,-15,57,side?-32:-6],edge,12)
     path([-41,2,5,-16,57,side?-33:-7],'#d2a453',9)
     path([57,side?-32:-7,60,6,64,11,68,7],dark,3)
     body(-45,-15,27,23)
   }else if(heavy||siege){
     c.rotate(side?(siege?-.47:-.08):0)
     const width=heavy?105:69,n=west?3:2
     for(let i=0;i<(side?1:n);i++){
       let y=side?-20:i*42/n-21
       body(-width/2,y,width,side?22:42/n,steel,6)
       for(let x=-width/2+5;x<width/2;x+=width/4)block(x,y,4,side?21:42/n,x>width/4?color:line)
     }
   }else if(type==='supply'){
     for(let x=-58;x<15;x+=23){
       body(x,-16,22,side?20:32,[gold,'#bb9e73','#735b46'])
       block(x+6,-16,4,side?20:32,line)
     }
   }else{
     if(cmd)body(-46,-11,55,side?14:33)
     path([10,0,10,side?-23:-15],lo,6)
     path([10,0,10,side?-23:-15],hi,2)
     c.translate(10,side?-24:0);c.rotate(west?.28:-.28)
     if(cmd){body(-22,-10,44,16,gray);vents(-17,-7,34,10,10)}
     else {oval(0,0,18,side?8:17,grad(-12,28,gray),edge);oval(0,-2,5,4,lo,edge)}
   }
   c.restore()
 }
 function plane(){
   const watch=type==='watch', freight=type==='freight', small=type==='mini', delta=type==='dart', glider=type==='glider'
   const span=west?60:66, broad=freight?16:glider?6:small?8:12, tail=small?-55:-77
   if(side){
     poly([tail,-2,tail-6,-30,tail+9,-30,tail+34,-1],grad(-30,32,air))
     block(tail-4,-25,16,5,color)
     if(west&&freight){
       poly([-80,-27,-92,-37,-58,-37,-40,-29],a)
       body(-46,-9,48,7,air)
     }
     if(delta){
       if(west)poly([-37,-1,-55,-19,-47,-19,-14,-6],a)
       poly([-80,1,-20,-10,24,-13,84,4,25,10,-28,11],grad(-13,25,air))
       poly([-84,6,-68,-1,30,0,-23,10],b);emblem(23,-2,4);return
     }
   }else flip(()=>{
     if(!delta)poly([tail,3,tail-7,29,tail+9,27,tail+30,4],grad(3,26,air))
     const p=delta?(west?[-78,8,-38,29,-49,span,-39,span,78,0,-16,0]:[-78,11,-53,38,-76,span,-49,span,78,0,-16,0]):
        [-25,5,west?-41:-21,span,glider?-12:1,span,freight?29:17,3]
     poly(p,grad(0,span,[b,a,b]))
     if(!delta)path([p[2]+3,span-4,p[4],span-4,p[6]-3,6],white,1.3)
     else{
       path([p[4],span-2,58,7],shine,2)
       path([-47,19,-21,36,22,14],line)
       poly([-35,11,-44,28,-29,26,6,11],d,line)
       block(-22,16,14,3,color)
     }
     if(!delta)path([p[2]+4,span-9,p[4]+1,span-9,p[6]-10,9],line)
     emblem(delta?-32:-10,span-20,4.5)
     if(west&&(small||glider)){
       body(-64,15,68,6,air,3);body(-67,0,13,23,air)
       block(-65,3,4,15,color)
     }
     if(west&&watch)body(-64,25,68,6,air,3)
     if(!small&&!glider&&!delta)for(let dy of (freight?[24,45]:[29])){
        body(-19,dy-6,37,12,air,6);block(12,dy-4,4,8,glass)
        if(freight)block(20,dy-12,2,24,dark)
     }
   })
   poly([tail-4,-3,-27,-broad,44,-broad,61,-broad*.8,78,-4,83,0,76,6,49,broad,-32,broad,tail-4,4],grad(-broad,broad*2,air))
   if(side){
     if(freight||watch){
       for(let x=-26;x<44;x+=6)block(x,-4,3,3,glass)
       if(west)path([-59,0,-19,3,46,3],color,2)
       if(freight)body(-23,-10,45,8,air,4)
     }else if(west){
       if(glider||small){body(-73,-9,73,6,air,2);block(-64,-9,9,6,color)}
       else poly([-34,5,-65,-17,-53,-19,18,1],a)
     }
     poly([-53,4,-8,0,23,2,11,7,-52,8],a)
     if(!small&&!glider){body(-15,5,33,12,air,6);block(12,7,4,8,glass)}
     if(freight){block(18,-8,2,36,a);body(-44,8,26,11,air,4);block(-16,-5,2,34,d)}
     if(small||glider){block(-71,-14,2,28,a);body(-77,-4,14,8,air,4)}
     emblem(-42,-1,4)
   }else {
     block(-34,-broad+1,7,broad*2-2,color)
     if(glider||small)block(-73,-15,2,30,a)
   }
   oval(57,side?-5:0,11,broad*.46,grad(-6,12,[a,glass,dark]),edge)
   if(watch){
     if(side)path([-20,-12,-10,-24,7,-24,18,-12],d,6)
     if(west)body(-30,side?-32:-9,61,side?12:18,air,6)
     else oval(0,side?-26:0,31,side?6:30,grad(-20,40,[a,b,d]),edge)
     block(-27,side?-28:-3,54,5,dark)
   }
 }
 function helicopter(){
   let lift=type==='lift',r=lift?23:16
   poly([-85,-4,10,-14,10,13,-85,5],grad(-10,24,air))
   poly([-83,3,-91,-22,-81,-22,-66,3],b)
   block(-83,-5,6,9,color)
   if(side){
     path([-17,10,-24,28,58,28,65,23],lo,4)
     if(west){wheel(-21,28,7);wheel(52,28,7)}
     path([40,9,43,28],dark,4)
     body(-24,-r-6,50,15,air,7)
     block(1,-r-15,5,14,edge)
     block(-83,-r-16,168,3,d);block(-83,-r-16,168,1,white)
     oval(-81,-5,3,13,lo,edge)
   }else flip(()=>{
     poly([-81,0,-83,19,-74,19,-61,0],b)
     poly([-21,4,-32,38,west?-12:1,38,17,4],a)
     block(-29,33,18,5,color)
     body(-31,9,36,14,air,5)
   })
   if(west){
     oval(-80,side?-8:0,12,12,a,edge)
     oval(-80,side?-8:0,9,9,glass,edge)
     path([-86,side?-14:-6,-74,side?-2:6],b,2)
     path([-86,side?-2:6,-74,side?-14:-6],b,2)
     if(!side)flip(()=>body(-17,29,37,10,air,4))
     if(lift)body(-51,-15,36,26,air,6)
   }
   body(-37,-r,lift?104:112,r*2,air,r)
   body(-24,-r+3,41,r*2-6,air,4)
   vents(-18,-r+7,15,r-5)
   if(side)block(4,-r+5,13,r-3,glass)
   poly([35,side?-r:0,42,-r+2,53,-r+3,66,-7,67,0,side?43:65,side?0:9,43,side?0:r-3],grad(-r,2*r,[b,glass,dark]))
   path([51,-r+3,55,side?0:r-5],a,2)
   emblem(26,side?4:0)
 }
 function drone(){
   const big=type==='octo'
   for(const [x,y] of rotors(type,west)){
      let v=side?0:y
      path([0,0,x,v],edge,9);path([0,-2,x,v-2],b,5)
      if(side)block(x-23,-10,46,2,gray[0])
      oval(x,v,10,side?5:10,grad(v-10,20,air),edge)
   }
   body(-34,-14,65,28,air,13)
   block(-17,-13,9,26,color)
   oval(26,side?10:0,9,8,glass,edge)
   oval(30,side?9:-1,3,3,gray[0])
   if(side){path([-15,11,-29,28,34,28,18,11],edge,3);if(big)body(-15,10,32,15,steel)}
 }
 function ship(){
   const large=type==='ship'
   if(!large)c.scale(.8,.82)
   if(side){
     poly([-85,3,89,-4,70,21,-79,21],grad(-3,24,air))
     block(-77,17,148,4,'#984c42')
     body(-38,-13,69,15,air)
     body(-5,-28,38,16,air)
     block(-2,-25,32,6,glass)
     path([-28,-11,-23,-48,-13,-11],edge,4)
     if(large){body(-36,-42,30,6,gray);body(-66,-18,23,20,air)}
     if(west){
       poly([-61,2,-49,-26,-39,-26,-28,0],b)
       body(-44,-31,38,10,air)
       block(-54,-22,2,18,color)
     }
     for(let x=-30;x<=20;x+=8)block(x,-9,4,3,dark)
     block(-67,4,17,6,color)
     emblem(53,6,5)
   }else{
     poly([-85,-22,31,-22,68,-12,92,0,65,13,30,22,-85,22],grad(-23,46,air))
     if(west)flip(()=>{
       body(-90,18,143,9,air,4);block(-56,19,11,7,color)
     })
     body(-75,-17,104,34,gray)
     body(-22,-14,45,28,air)
     block(17,-12,5,24,glass)
     oval(-13,0,9,9,a,d)
     if(large)vents(-63,-12,29,24)
     else emblem(-51,0,12)
     emblem(46,0,8)
   }
 }
 function squad(){
   let count=type==='squad'?4:3
   for(let i=0;i<count;i++){
     let x=(i-(count-1)/2)*37,y=i%2?9:-9
     if(west)y*=-1
     if(side){
       path([x-9,y+31,x,y,x+10,y+30],edge,10)
       path([x-9,y+28,x,y,x+10,y+28],lo,7)
       body(x-13,y-12,29,30)
       body(x-15,y-7,8,20)
       block(x-10,y+4,25,5,d)
       y-=16
     }
     else body(x-16,y-20,28,40,steel,8)
     body(x+8,y-9,6,30,[mid,lo,dark])
     oval(x,y,13,13,grad(y-13,26,steel),edge)
     if(west)body(x-15,y-7,32,9,steel,4)
     block(x-11,y-2,22,5,color)
     block(x+6,y-2,7,9,glass)
   }
 }
 if(type==='cargo')truck()
 else if(type==='fighter')jet()
 else if(type==='heli'||type==='lift')helicopter()
 else if(type==='quad'||type==='octo')drone()
 else if(type==='ship'||type==='boat')ship()
 else if(type==='patrol'||type==='squad')squad()
 else if(u&&['aviation','drone','airfield'].includes(u.site))plane()
 else if(u)vehicle()
 else building()


 function building(){
   // Oblique roof views, with the same projected scale across all facilities.
   function base(x,y,w,h,z,p=gray,style='office'){
     const slope=side?.18:0, dx=h*.41
     const a=x+dx,k=y-h-w*slope
     poly([x,y,x+w,y-w*slope,x+w,y-z-w*slope,x,y-z],grad(y-z-w*slope,z+w*slope,[p[1],p[2]]))
     poly([x+w,y-w*slope,a+w,k,a+w,k-z,x+w,y-z-w*slope],p[2])
     poly([x,y-z,a,y-z-h,a+w,k-z,x+w,y-z-w*slope],grad(k-z,h+w*slope,[p[0],p[1]]))
     path([x+1,y-z,x+w,y-z-w*slope,a+w,k-z],white,1.3)
     if(style==='road')return
     for(let i=6;i<h;i+=9)path([x+w+i*.41,y-w*slope-i-2,x+w+i*.41,y-w*slope-i-z+2],line,1.3)
     if(style==='hangar'){
       const x0=x+w*.2,x1=x+w*.8
       poly([x0,y-w*.2*slope,x1,y-w*.8*slope,x1,y-w*.8*slope-z*.72,x0,y-w*.2*slope-z*.72],glass)
       for(let j=4;j<z*.7;j+=4)path([x0,y-w*.2*slope-j,x1,y-w*.8*slope-j],shine)
       for(let j=9;j<w;j+=8)path([x+j,y-z-slope*j,a+j,y-z-h-slope*j],line)
       for(let j=8;j<h-3;j+=14)path([x+7+j*.41,y-z-j,x+w-7+j*.41,y-z-j-(w-7)*slope],glass,4)
       block(x+5,y-z*.65,4,3,gold)
     }else{
       for(let row=0;row<z-8;row+=9)for(let i=4;i<w-6;i+=10){
         let lit=(Math.floor(i+row)%4===0)
         block(x+i,y-row-8-i*slope,6,5,lit?gold:glass)
         block(x+i,y-row-8-i*slope,6,1,white)
       }
       const top=x+6+dx*.45
       if(w>32&&h>=15)vents(top,y-z-h*.6-2-8*slope,17,7,5)
     }
     if(w>30)path([x+2,y-z+3,x+w-2,y-z+3-w*slope],color,3)
   }
   function tank(x,y,r=13){
     block(x-r,y-19,r*2,20,grad(y-19,20,gray),edge,3)
     oval(x,y-19,r,6,gray[0],edge)
     oval(x-3,y-19,3,2,mid,edge)
     block(x-r,y-10,r*2,3,color)
   }
   function stack(x,y,z){
     block(x-5,y-z,10,z,grad(y-z,z,gray),edge,2)
     for(let i=1;i<z*.8;i+=13)block(x-5,y-z+i,10,6,'#aa5041')
     oval(x,y-z,5,2,glass,edge)
   }
   function flag(x,y){
     path([x,y,x,y-32],dark,3);path([x,y,x,y-32],a,1)
     poly([x,y-31,x+19,y-29,x+18,y-17,x,y-19],color)
     poly([x+6,y-24,x+10,y-28,x+14,y-24,x+10,y-20],'white',null)
   }
   function crates(x,y){for(let i=0;i<3;i++)base(x+14*i,y-2*i,12,10,9,[gray,steel,[gold,'#c89a69','#70594c']][i],'road')}
   c.scale(.94,.94)
   base(-91,57,146,87,4,['#949a96','#656e72','#3d494d'],'road')
   path([-79,49,50,side?24:49,78,side?-46:-21],shine,1)
   for(let x=-74;x<=45;x+=14)block(x,45-(side?(x+74)*.18:0),6,1,gold)
   switch(id){
     case 'radar':{
       base(16,27,37,42,21,steel,'hangar')
       base(-74,41,47,21,16,gray)
       oval(-8,6,35,17,'#283439',edge)
       oval(-8,3,31,15,'#87908d',edge)
       oval(-8,1,23,11,'#424f52',edge)
       for(let k=-1;k<=1;k+=2){
         path([-8+18*k,0,-8+5*k,-31],dark,8)
         path([-8+18*k,0,-8+5*k,-31],gray[0],4)
       }
       path([-8,2,-8,-32],gray[1],11)
       c.save();c.translate(-8,-32);c.rotate(-.25)
       oval(0,0,49,21,grad(-21,42,['#ebefeb','#9faeb2','#475960']),edge)
       oval(0,-4,47,17,grad(-21,34,['#435660','#a3b3b4','#e8efec']),gray[0])
       for(let i=-36;i<=36;i+=9){
        let v=16*Math.sqrt(1-i*i/(47*47))
        path([i,-4-v,i,-4+v],'#47565a99',1.2)
       }
       for(let i=-1;i<=1;i++)path([-40,i*8-4,40,i*8-4],white,1.2)
       path([-36,2,1,-25,34,2],edge,3)
       path([-36,1,1,-26,34,1],gray[0],1.2)
       oval(1,-25,5,3,gold,edge)
       c.restore()
       flag(52,35)
       break
     }
     case 'factory':
     case 'aviation':
     case 'warehouse':
     case 'industry':{
       const plant=id==='industry', depot=id==='warehouse',air=id==='aviation'
       if(plant||!depot&&!air){stack(-35,1,65);stack(-17,0,54)}
       if(depot){base(-50,-3,104,26,17,steel,'hangar');crates(9,33)}
       else if(air){base(-48,-6,71,22,18);base(37,0,23,16,34)}
       else base(0,1,53,24,22)
       base(-65,36,depot?63:air?104:75,depot?33:47,air?32:26,depot?steel:gray,'hangar')
       if(plant){stack(42,5,71);tank(21,11);tank(40,25);tank(14,31)}
       else if(!depot&&!air){base(11,26,31,18,15);crates(-1,41)}
       else if(depot)crates(-38,40)
       else {path([-41,-15,-26,-15,-19,-26,-17,-15,2,-15,-17,-10,-23,-3,-24,-10,-41,-11],'#ffffffe0',2);flag(49,5)}
       break
     }
     case 'housing':
     case 'barracks':
     case 'hq':
     case 'trade':{
       const home=id==='housing',hq=id==='hq',m=id==='trade'
       for(let j=0;j<3;j++)base(-48+j*39,-1,32,21,home&&j===1?52:m?39:24,j%2?steel:gray)
       if(hq){
         base(-59,32,101,35,30);base(-33,12,48,18,25);flag(-18,-15)
         path([-41,36,12,27],white,4)
       }else if(m){
         base(-58,34,53,38,21,steel,'hangar')
         base(1,16,27,20,64)
         crates(3,39)
       }else{
         base(-65,34,49,27,home?42:21)
         base(-6,28,44,26,home?33:21,steel)
         if(!home){flag(-21,32);crates(2,40)}
       }
       break
     }
     case 'airfield':
     case 'drone':{
       let runway=id==='airfield'
       base(-45,0,66,26,21,gray,'hangar')
       base(33,-4,21,15,28)
       base(28,-30,31,16,11)
       path([44,-45,44,-68],edge,3);oval(44,-67,2,2,gold)
       if(runway){
         block(-68,14,126,19,'#3a444b',edge,1)
         for(let x=-62;x<56;x+=12)block(x,22,7,2,'#e7eadd')
         for(let i=0;i<5;i++)for(let x of [-65,47])block(x,16+i*3,7,1.5,white)
       }else for(let x of [-41,16]){
         if(x===16)flag(69,-14)
         oval(x,19,21,13,lo,gold)
         path([x-9,13,x-9,25,x-9,19,x+8,19,x+8,13,x+8,25],white,3)
       }
       flag(-64,24);break
     }
     case 'oil':
     case 'port':{
       const oil=id==='oil'
       if(oil) {tank(10,-3);tank(39,-6);tank(25,18);stack(55,0,57)}
       else {base(1,4,45,27,16,steel,'hangar');for(let i=0;i<3;i++)crates(i*3,38-10*i)}
       const paint=oil?'#cab474':'#edb861'
       for(let x of [-54,-17]){
         path([x,30,-31,-57],dark,8)
         path([x,30,-31,-57],paint,4)
       }
       for(let i=0;i<4;i++){
         let x=-54+i*5,y=27-i*18
         path([x,y,-18-i*3,y-16,x+4,y-16],dark,4)
         path([x,y,-18-i*3,y-16,x+4,y-16],mid,2)
       }
       if(oil){body(-42,-53,23,12);body(-63,22,61,11);flag(-31,8)}
       else{path([-70,-36,56,-52,-31,-62,-70,-36],edge,7);path([-70,-36,56,-52,-31,-62,-70,-36],paint,3);path([42,-49,42,-23,48,-18],dark,2);body(-64,-41,24,13)}
       break
     }
   }
 }

 const final=sheet(),g=final.getContext('2d')
 g.shadowColor='#02060cad';g.shadowBlur=9;g.shadowOffsetY=7;g.drawImage(src,0,0)
 return final
}
export function drawModel(ctx,id,x,y,size,color='#4fa6f4',angle=0,side=false,t=0){
 const key=id+':'+color+':'+Number(side)
 if(!cache.has(key)){
   if(cache.size>=145)cache.delete(cache.keys().next().value)
   cache.set(key,paint(id,color,side))
 }
 ctx.save();ctx.translate(x,y);ctx.rotate(angle)
 ctx.drawImage(cache.get(key),-size*.5,-size*.375,size,size*.75)
 const u=units[id]
 if(u&&!side){
   const heli=u.type==='heli'||u.type==='lift'
   if(heli||u.type==='octo'||u.type==='quad'){
     const r=heli?63:18
     ctx.scale(size/200,size/200)
     for(const [dx,dy] of heli?[[3,0]]:rotors(u.type,u.school)){
        ctx.save();ctx.translate(dx,dy);ctx.rotate(t*13+dx*.06+.45)
        ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.fillStyle='#e8f6ff14';ctx.fill()
        ctx.strokeStyle='#e8f6ff2b';ctx.lineWidth=1;ctx.stroke()
        const n=heli?(u.school?4:5):3
        for(let j=0;j<n;j++){
           ctx.rotate(2*Math.PI/n)
           ctx.fillStyle='#131e25a5';ctx.fillRect(0,-2.8,r,5)
           ctx.fillStyle='#ccdfee91';ctx.fillRect(0,-2,r,2)
           ctx.fillStyle=gold;ctx.fillRect(r-4,-2,2,3)
        }
        ctx.beginPath();ctx.arc(0,0,heli?6:3,0,2*Math.PI)
        ctx.fillStyle='#657888';ctx.fill();ctx.strokeStyle=dark;ctx.stroke()
        ctx.restore()
     }
   }
 }
 ctx.restore()
}
function rotors(type,west){
  const w=west?41:53,h=west?45:35
  const points=[[-w,-h],[-w,h],[w,-h],[w,h]]
  if(type==='octo')points.push([0,49],[0,-49],[-69,0],[69,0])
  return points
}
