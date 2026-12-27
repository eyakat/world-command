// Meridian atlas • coordinates in arbitrary game space, 2400 x 1600.
const cities=[
[400,242,'Тарлен'],[648,174,'Астервик'],[860,262,'Нордхольм'],[1120,205,'Снегорье'],[1350,310,'Истен'],[1590,223,'Гальмар'],[1830,164,'Верланд'],[2020,253,'Келвин'],
[292,500,'Лисгора'],[558,437,'Вельтон'],[760,502,'Риваль'],[1020,406,'Вальмор'],[1230,551,'Северин'],[1460,494,'Рощино'],[1740,435,'Арнхейм'],[1964,536,'Лигард'],[2200,466,'Тория'],
[220,739,'Остгард'],[430,687,'Вежин'],[668,787,'Брист'],[940,693,'Гольм'],[1164,766,'Илмар'],[1352,821,'Эдель'],[1594,687,'Ренхольм'],[1829,750,'Лейра'],[2092,793,'Меридан'],
[413,965,'Ведра'],[591,1050,'Левар'],[831,939,'Картелис'],[1070,1015,'Крайна'],[1282,1061,'Брег'],[1520,962,'Тайрон'],[1764,1031,'Дорвин'],[2005,1004,'Кавен'],[2204,1086,'Тальвор'],
[749,1283,'Селвия'],[989,1342,'Ларис'],[1210,1270,'Эйрон'],[1473,1263,'Заречье'],[1669,1392,'Арцей'],[1935,1246,'Соррен']
]
const ocean=[
[153,120],[294,31],[489,-60],[817,-30],[990,40],[1304,32],[1499,-18],[1645,-88],[1919,-65],[2238,47],[2268,207],[2442,430],
[2283,776],[2450,930],[2425,1269],[2190,1363],[2027,1538],[1820,1501],[1502,1677],[1411,1464],[1177,1498],[856,1604],[671,1515],[498,1371],
[427,1212],[149,1097],[-58,887],[36,585],[130,351],[85,245],[1128,-71],[2601,718],[1401,1683],[24,1241],[614,1628],[2269,1685]]
const sites=cities.concat(ocean)
function hash(x,y) {
 let s=Math.imul(x,76267)^Math.imul(y,781364899)
 s=Math.imul(s^(s>>>16),2246822519);s=Math.imul(s^(s>>>13),3266489917)
 return ((s^(s>>>16))>>>0)/2147483648-1
}
function noise(x,y) {
 const a=Math.floor(x), b=Math.floor(y)
 let u=x-a,v=y-b; u=u*u*(3-2*u);v=v*v*(3-2*v)
 return ((1-u)*hash(a,b)+u*hash(a+1,b))*(1-v)+((1-u)*hash(a,b+1)+u*hash(a+1,b+1))*v
}
const warp=(x,y)=>noise(x*.012,y*.012)*31+noise(x*.029,y*.029)*15+noise(x*.066,y*.066)*7+noise(x*.146,y*.146)*4+noise(x*.35,y*.35)*1.8
function cell(i){
 let [x,y]=sites[i]
 let p=[[-600,-600],[3000,-600],[3000,2200],[-600,2200]]
 for(let [a,b] of sites){
   const dist=([u,v])=>(u-(a+x)*.5)*(a-x)+(v-(y+b)*.5)*(b-y)
   let q=[],prev=p.at(-1),d=dist(prev)
   for(let v of p){
     let f=dist(v)
     if((f>0)!=(d>0)){
       const t=d/(d-f)
       q.push([prev[0]+t*(v[0]-prev[0]),prev[1]+t*(v[1]-prev[1])])
     }
     if(f<=0) q.push(v)
     prev=v;d=f
   }
   p=q
 }
 return p
}
export const links=[]
const roads=[],ridges=[],coasts=[]
export const regions=cities.map(([x,y,name],i)=>{
 const p=cell(i),poly=[]
 for(let j=0;j<p.length;j++){
   const [a,b]=p[j], [c,d]=p[(j+1)%p.length],mx=(a+c)/2,my=(b+d)/2
   const neighbor=sites.findIndex(([u,v],k)=>k!==i&&Math.abs(Math.hypot(u-mx,v-my)-Math.hypot(mx-x,my-y))<.001)
   const shore=neighbor>=cities.length
   const n=Math.ceil(Math.hypot(a-c,b-d)/(shore?1.3:3.8)),line=[]
   for(let k=0;k<=n;k++){
     let u=a+(c-a)*k/n,v=b+(d-b)*k/n
     const t=shore?Math.min(1,Math.min(k,n-k)/35):0
     const X=u+warp(u,v)*(1+t*.36)+t*(noise(u*.25,v*.25)*6+noise(u*.5,v*.5)*2)
     const Y=v+warp(u+1691,v+28)*(1+t*.36)+t*(noise(u*.25,v*.25+71)*6+noise(u*.5,v*.5+31)*2)
     const pt=[Math.round(X*10)/10,Math.round(Y*10)/10]
     line.push(pt)
     if(k<n)poly.push(pt)
   }
   if(shore)coasts.push(line)
   else if(neighbor>i){
     ridges.push({i,neighbor,line})
     if(n>7){
       links.push([i,neighbor])
       roads.push([i,neighbor,...line[Math.floor(n/2)]])
     }
   }
 }
 const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1])
 return {x,y,name,poly,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)}
})
export function regionAt(x,y){
 for(let i=0;i<regions.length;i++){
   const r=regions[i]
   if(x<r.l||x>r.r||y<r.t||y>r.b)continue
   let prev=r.poly.at(-1),yes=false
   for(const v of r.poly){
     if((v[1]>y)!=(prev[1]>y)&&x<(prev[0]-v[0])*(y-v[1])/(prev[1]-v[1])+v[0])yes=!yes
     prev=v
   }
   if(yes)return i
 }
 return -1
}
// Everything below this point is lazily initialised by the renderer, never by the host.
const relief={}, cache={}, blocks=new Map()
let shapes
function randomStream(seed){
 let v=seed
 return ()=>((v=Math.imul(1664525,v)+1013904223>>>0)/4294967296)
}
function trace(p,pts,close=false){
 p.moveTo(...pts[0])
 for(let k=1;k<pts.length;k++)p.lineTo(...pts[k])
 if(close)p.closePath()
 return p
}
function smooth(p,pts){
 p.moveTo(...pts[0])
 for(let i=1;i<pts.length-1;i++){
  let [a,b]=pts[i],[c,d]=pts[i+1]
  p.quadraticCurveTo(a,b,(a+c)*.5,(b+d)*.5)
 }
 p.lineTo(...pts.at(-1))
}
function wind(a,b,amp,step,seed){
 const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/step),out=[]
 for(let i=0;i<=count;i++){
   const f=i/count,t=Math.min(1,i*.25,(count-i)*.25)*amp
   const g=(s)=>noise(i*.065,s)*.76+noise(i*.21,s)*.31+noise(i*.62,s)*.115
   const u=(a[1]-b[1])/count/step,v=(b[0]-a[0])/count/step,off=t*g(seed)
   out.push([a[0]*(1-f)+b[0]*f+u*off,a[1]*(1-f)+b[1]*f+v*off])
 }
 return out
}
// The map renderer and traffic simulation share exactly the same road coordinates.
let highways
export function roadNetwork(){
 if(!highways)highways=roads.map(([i,j,x,y])=>{
   const way=wind(cities[i],[x,y],18,5,i*7+j).concat(wind([x,y],cities[j],18,5,j*7+i).slice(1))
   return {i,j,way}
 })
 return highways
}
function infrastructure(){
 const land=new Path2D(),lines=new Path2D(),coast=new Path2D(),major=new Path2D(),minor=new Path2D(),local=new Path2D(),rivers=new Path2D(),streams=new Path2D(),towns=[]
 const borders=regions.map(r=>{
   const p=trace(new Path2D(),r.poly,true)
   land.addPath(p)
   return p
 })
 for(const {line} of ridges)trace(lines,line)
 for(const line of coasts)trace(coast,line)
 const rand=randomStream(15)
 for(const {i,j,way} of roadNetwork()){
  smooth(rand()>.56?major:minor,way)
  const m=way[Math.floor(way.length*(.26+rand()*.48))]
  const n=[m[0]+rand()*100-50,m[1]+rand()*100-50]
  if(regionAt(...n)<0)continue
  smooth(local,wind(m,n,9,2,j*5+i))
  towns.push([n[0],n[1],rand()*Math.PI,rand()*9+3])
 }
 const courses=[
  [[520,211],[549,436],[452,521],[413,699],[287,720],[89,686],[57,781]],
  [[921,209],[757,311],[734,444],[674,550],[653,787],[749,928],[724,1156],[609,1269],[553,1321]],
  [[1213,1260],[1290,1078],[1173,980],[1136,770],[1236,540],[1154,432],[1100,227],[935,118],[963,31]],
  [[1510,521],[1372,615],[1306,609],[1236,540]],
  [[1662,346],[1590,660],[1707,847],[1516,941],[1551,1124],[1715,1320],[1732,1560]],
  [[2136,1027],[1885,967],[1830,731],[1982,531],[2051,237],[2293,120]],
  [[823,534],[932,668],[1055,607],[1236,540]],
  [[850,947],[1010,1040],[1077,1365],[1033,1506]],
  [[1784,471],[1843,553],[1810,675],[1830,731]],
  [[355,293],[430,444],[452,521]],
  [[344,846],[402,950],[637,978],[749,928]],
  [[1720,232],[1580,267],[1410,383],[1236,540]],
  [[1763,1096],[1677,1030],[1516,941]]
 ]
 for(let i=0;i<courses.length;i++){
   let c=courses[i],pts=[c[0]]
   for(let j=1;j<c.length;j++)pts.push(...wind(c[j-1],c[j],19,3,i*67+j).slice(1))
   let segment=[]
   for(const pt of pts){
     if(regionAt(...pt)!==-1)segment.push(pt)
     else {
       if(segment.length>1)smooth(i<6?rivers:streams,segment)
       segment=[]
     }
   }
   if(segment.length>1)smooth(i<6?rivers:streams,segment)
 }
 return {land,lines,coast,borders,major,minor,local,rivers,streams,towns}
}
function city(i){
 if(blocks.has(i))return blocks.get(i)
 const random=randomStream(i*871+14), angle=random()*.87-.55
 const district=new Path2D(),yards=new Path2D(),trees=new Path2D(),flats=new Path2D(),factories=new Path2D(),terraces=new Path2D(),local=new Path2D(),avenue=new Path2D(),ring=new Path2D()
 const radius=53+random()*18
 function point(x,y) {
   const d=angle+.13*Math.sin(y*.045+i)+.09*Math.sin(x*.067-i)
   return [x*Math.cos(d)-y*Math.sin(d),x*Math.sin(d)+y*Math.cos(d)]
 }
 function rect(p,x,y,w,h){
   trace(p,[point(x,y),point(x+w,y),point(x+w,y+h),point(x,y+h)],true)
 }
 function axis(n) {
  const a=[0]
  for(let k=0;k<n;k++)a.push(a.at(-1)+5+random()*6)
  for(let k=0;k<n;k++)a.unshift(a[0]-5-random()*6)
  return a
 }
 const X=axis(11),Y=axis(11)
 for(let j=0;j<22;j++)for(let k=0;k<22;k++){
   const x=X[j],y=Y[k],w=X[j+1]-x,h=Y[k+1]-y,m=x+w*.5,n=y+h*.5
   const d=Math.hypot(m,n)/radius
   if(d>.85+noise(m*.022+i,n*.025)*.33+random()*.24) continue
   rect(district,x,y,w,h)
   rect(local,x,y,w,h)
   const park=random()<.122, industrial=d>.52&&noise(i+m*.021,n*.021)>.35
   if(park){
     rect(yards,x+.3,y+.3,w-.6,h-.6)
     for(let t=0;t<17;t++){
       const [tx,ty]=point(x+1+random()*(w-2),y+1+random()*(h-2))
       trees.moveTo(tx+.7,ty); trees.arc(tx,ty,.34+random()*.53,0,Math.PI*2)
     }
   }else if(industrial){
     rect(factories,x+1,y+1,w-2,h*.51)
     rect(terraces,x+1,y+h*.76,w*.5,h*.13)
   }else{
     const cols=w>=8?3:2, rows=h>=8?3:2
     for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){
       if(random()<d*.26 || (a===1&&b===1&&rows===3&&cols===3))continue
       const sx=(w-1.2)/cols,sy=(h-1.2)/rows
       rect(random()<.54?flats:terraces,x+.8+sx*a,y+.8+sy*b,sx*(.46+random()*.40),sy*(.48+random()*.39))
     }
   }
   if(j%4===3)trace(avenue,[point(x,y),point(x,y+h)])
   if(k%4===3)trace(avenue,[point(x,y),point(x+w,y)])
 }
 let belt=[]
 for(let t=0;t<Math.PI*2;t+=.077){
   const r=radius*(.87+.1*Math.sin(t*4+i)+.07*Math.cos(t*6-i))
   belt.push([Math.cos(t)*r,Math.sin(t)*r])
 }
 smooth(ring,belt.concat([belt[0]]))
 const result={district,yards,trees,flats,factories,terraces,local,avenue,ring}
 blocks.set(i,result)
 if(blocks.size>24)blocks.delete(blocks.keys().next().value)
 return result
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
function paint(c,cam,owners,theme,quality,img){
 const {z,w,h}=cam,D=theme==='dark',screen=1/z
 const col=(d,l)=>D?d:l
 const visible=(x,y,r=0)=>Math.abs(x-cam.x)<=w/z*.5+r&&Math.abs(y-cam.y)<=h/z*.5+r
 function fill(p,color){c.fillStyle=color;c.fill(p)}
 function stroke(p,color,size){c.strokeStyle=color;c.lineWidth=size;c.stroke(p)}
 const g=shapes??(shapes=infrastructure())
 const baked=img?.naturalWidth>0 && img.complete!==false
 c.save()
 c.lineJoin='round';c.lineCap='round'
 c.fillStyle=col('#0b2030','#80b3cd')
 c.fillRect(cam.x-w/z*.5-2,cam.y-h/z*.5-2,w/z+4,h/z+4)
 if(baked)c.drawImage(img,0,0,2400,1600)
 else fill(g.land,col('#344540','#e6e6dc'))
 if(baked&&(cam.x-w/z*.5<40||cam.x+w/z*.5>2360||cam.y-h/z*.5<15||cam.y+h/z*.5>1585)){
   // Blend open-water margins into the viewport when the entire world fits.
   const water=col('#0b2030','#80b3cd')
   for(let [x,y,u,v,r,t] of [[0,0,34,0,34,1600],[2400,0,2384,0,-16,1600],[0,0,0,6,2400,6],[0,1600,0,1590,2400,-10]]){
     const shade=c.createLinearGradient(x,y,u,v)
     shade.addColorStop(0,water);shade.addColorStop(1,water+'00')
     c.fillStyle=shade;c.fillRect(x,y,r,t)
   }
 }
 if(!baked||z<.72){
 if(quality>0)stroke(g.coast,col('#66c9df55','#b7effe99'),screen+3.2)
 stroke(g.coast,col('#528999','#548aa4'),.55*screen+.4)
 }
 if((!baked && z<1.05) || (baked && quality>0&&z>2.75)){
 c.save()
 const lod=clamp((z-.64)*.78,0,1)
 for(let i=0;i<regions.length;i++){
   const {x,y}=regions[i]
   if(!visible(x,y,89))continue
   c.save();c.translate(x,y)
   if(lod>.18&&quality>0){
     let b=city(i)
     c.globalAlpha=lod
     fill(b.district,col('#2a3438','#d4d1c7'))
     fill(b.yards,col('#263d34','#abc99c'))
     if(z>2&&quality>0){
       fill(b.trees,col('#264b38','#8ab586'))
       c.save();c.translate(.26,.34)
       for(let p of [b.flats,b.terraces,b.factories])fill(p,col('#162126','#aba59e'))
       c.restore()
     }
     fill(b.flats,col('#3e484d','#bab5ad'))
     fill(b.terraces,col('#4a5257','#c1b9b0'))
     fill(b.factories,col('#515a5f','#a5a39e'))
     stroke(b.local,col('#626b6e','#f2f1eb'),.24+screen*.16)
     stroke(b.avenue,col('#868d8b','#fffef9'),.57+screen*.11)
     stroke(b.ring,col('#859090','#fffdf4'),.72+screen*.16)
   }else{
      c.fillStyle=col('#3e474d88','#b8b4b055');c.beginPath();c.arc(0,0,18,0,Math.PI*2);c.fill()
   }
   c.restore()
 }
 for(const [x,y,t,s] of g.towns)if(visible(x,y,20)){
   c.save();c.translate(x,y);c.rotate(t)
   if(z>1.3){
     c.fillStyle=col('#586163','#bbb8b2')
     for(let u=-s;u<s;u+=3)for(let v=-s;v<s;v+=3)if(Math.hypot(u,v)<s)c.fillRect(u,v,1.9,1.42)
   }
   c.restore()
 }
 stroke(g.rivers,col('#537987','#76aeca'),3.5+screen*.54)
 stroke(g.rivers,col('#112938','#88bcd8'),3.12+screen*.24)
 stroke(g.streams,col('#1b3541','#80b0cf'),1.25+screen*.29)
 if(z>.5)stroke(g.local,col('#a0a7a099','#8c8b8099'),screen*.42+.32)
 stroke(g.minor,col('#303834aa','#87847188'),screen*.64+1.05)
 stroke(g.minor,col('#8c9086','#fffbeb'),screen*.46+.68)
 stroke(g.major,col('#403b33cc','#fff7c7'),screen*.88+1.66)
 stroke(g.major,col('#baa97e','#c4a14b'),screen*.66+1.07)
 if(z>3&&quality>0){
  c.setLineDash([1.2,1.5]);stroke(g.major,col('#574f39','#f9edc5'),.14);c.setLineDash([])
 }
 c.restore()
 }
 if(baked&&z<.85)stroke(g.major,col('#baa97ecc','#c4a14bbb'),screen*.72+.38)
 if(!baked||z<.92)stroke(g.lines,col('#b3cbcf78','#55656599'),.61*screen+.28)
 for(let i=0;i<regions.length;i++){
   const color=owners[i]
   if(!color||!visible(regions[i].x,regions[i].y,270))continue
   c.globalAlpha=D?.203:.143
   fill(g.borders[i],color)
   c.globalAlpha=.28
   stroke(g.borders[i],color,4.6*screen)
   c.globalAlpha=.96
   stroke(g.borders[i],color,1.46*screen+.18)
 }
 c.globalAlpha=1
 if(z>.55&&(!baked||z<1.28))for(const [x,y] of g.towns)if(visible(x,y,10)){
   const s=2.25*screen
   c.fillStyle=col('#17272e','#f4f3eb');c.strokeStyle=col('#c8d0cb','#70716b');c.lineWidth=.76*screen
   c.fillRect(x-s,y-s,s*2,s*2);c.strokeRect(x-s,y-s,s*2,s*2)
 }
 c.restore()
}
function labels(ctx,cam,owners,D){
 const {z,w,h}=cam
 const s=1/z
 ctx.save()
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.lineJoin='round'
 const light=D?'#f1f5f4':'#19232b',dark=D?'#111d25':'#fcfcf4'
 const small=z<.42
 const px=clamp(11+z*1.5,11,16)
 const used=[]
 function label(name,x,y,size,bold=false){
   const a=name.length*size*.33+4,b=size*.62
   let cx=(x-cam.x)*z,cy=(y-cam.y)*z
   if(Math.abs(cx)>w/2-a||Math.abs(cy)>h/2-b)return
   if(used.some(([X,Y,A,B])=>Math.abs(cx-X)<a+A&&Math.abs(cy-Y)<b+B))return
   used.push([cx,cy,a,b])
   ctx.font=(bold?'700 ':'500 ')+size*s+'px Arial, "DejaVu Sans", sans-serif'
   ctx.lineWidth=3.2*s;ctx.strokeStyle=dark;ctx.fillStyle=light
   ctx.strokeText(name,x,y);ctx.fillText(name,x,y)
 }
 let order=regions.map((r,i)=>i).sort((a,b)=>Number(!!owners[b])-Number(!!owners[a])||a%3-b%3)
 for(const i of order){
   const {x,y,name}=regions[i]
   if(Math.abs(x-cam.x)*z>w*.5+120||Math.abs(y-cam.y)*z>h*.5+30)continue
   const owned=!!owners[i],main=owned||i%3===0
   const a=(main?4.1:2.8)*s
   ctx.fillStyle=owned?owners[i]:dark;ctx.strokeStyle=light;ctx.lineWidth=1.2*s
   ctx.fillRect(x-a,y-a,2*a,2*a);ctx.strokeRect(x-a,y-a,2*a,2*a)
   if(!small||main)label(main&&z>.61?name.toUpperCase():name,x,y-s*(px*.5+(owned?17:9)),px,main||z>1.2)
 }
 if(z>3.4){
   const suburbs=['Портовый','Верхний','Южный','Озерки','Рощинский','Речной','Каменка','Заречный','Новый парк','Луговой','Заводской','Ключи']
   for(const [i,{x,y}] of regions.entries())for(let k=0;k<4;k++){
     const angle=i*.76+k*Math.PI*.5
     label(suburbs[(i*7+k*5)%suburbs.length],x+Math.cos(angle)*39,y+Math.sin(angle)*34,11)
   }
 }
 ctx.restore()
}
export function drawMap(ctx,cam,owners=[],theme='dark',quality=1){
 const {x,y,z,w,h}=cam
 if(!(z>0&&w>0&&h>0))return
 const img=relief[theme]??(relief[theme]=new Image())
 if(!img.src)img.src='./map-'+theme+'.webp'
 const ratio=clamp(Math.abs(ctx.getTransform().a/z),1,[1,1.35,1.65][quality]??1.35)
 const key=theme+'|'+quality+'|'+w+'|'+h+'|'+img.naturalWidth+'|'+img.complete+'|'+owners.join(',')+'|'+ratio.toFixed(2)
 const zoom=Math.pow(2,Math.round(Math.log2(z)*4)/4)
 const width=Math.ceil(w*1.32),height=Math.ceil(h*1.32)
 if(cache.key!==key||cache.zoom!==zoom||Math.abs(x-cache.x)>(width/zoom-w/z)*.5||Math.abs(y-cache.y)>(height/zoom-h/z)*.5){
   const canvas=cache.canvas??(cache.canvas=document.createElement('canvas'))
   const dpr=Math.min(ratio,3900/width,3900/height,Math.sqrt(5300000/(width*height)))
   const pw=Math.ceil(width*dpr),ph=Math.ceil(height*dpr)
   if(pw!==canvas.width||ph!==canvas.height){canvas.width=pw;canvas.height=ph}
   const c=canvas.getContext('2d',{alpha:false})
   c.setTransform(zoom*pw/width,0,0,zoom*ph/height,pw*(.5-x*zoom/width),ph*(.5-y*zoom/height))
   paint(c,{x,y,z:zoom,w:width,h:height},owners,theme,quality,img)
   Object.assign(cache,{x,y,key,zoom})
 }
 ctx.drawImage(cache.canvas,cache.x-width*.5/zoom,cache.y-height*.5/zoom,width/zoom,height/zoom)
 labels(ctx,cam,owners,theme==='dark')
}
