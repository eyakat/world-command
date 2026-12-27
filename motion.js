import {regionAt,regions,roadNetwork} from './map.js'
import {units} from './models.js'

// All distances are in world units. These are fictional travel speeds.
const roadSpeeds={cargo:6.3,scout:8.4,apc:5.8,armor:4.6,shield:4.9,heavy:3.2,crane:5.1,command:6,supply:5.7,patrol:3.4,squad:3.1}
const gap=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const onRoad=o=>o.cargo!=null||roadSpeeds[units[o.type]?.type]!=null
export const cruise=o=>o.cargo!=null?5.5:roadSpeeds[units[o.type].type]??units[o.type].speed*.8
let graph
const paths=new Map()
function road(from,to){
 if(!graph){
  graph=regions.map(()=>[])
  for(const {i,j,way} of roadNetwork()){
   const length=way.slice(1).reduce((n,b,k)=>n+gap(b,way[k]),0)
   graph[i].push({to:j,way,length})
   graph[j].push({to:i,way:[...way].reverse(),length})
  }
 }
 const key=from*100+to
 if(paths.has(key))return paths.get(key)
 const cost=regions.map(()=>Infinity),seen=new Set(),back=[]
 cost[from]=0
 while(true){
  let i=-1
  for(let k=0;k<cost.length;k++)if(!seen.has(k)&&(i===-1||cost[k]<cost[i]))i=k
  if(i===to||i<0)break
  seen.add(i)
  for(const edge of graph[i])if(cost[i]+edge.length<cost[edge.to]){
   cost[edge.to]=cost[i]+edge.length
   back[edge.to]={i,way:edge.way}
  }
 }
 let result=[]
 for(let i=to;back[i];i=back[i].i)result.unshift(...back[i].way.slice(0,-1))
 result.push([regions[to].x,regions[to].y])
 paths.set(key,result)
 return result
}
// Join at the nearest section instead of returning to the city centre.
function closest(pts,p){
 let i=0,best=Infinity
 for(let k=0;k<pts.length;k++){
  let d=gap(p,pts[k]);if(d<best){best=d;i=k}
 }
 return i
}
function corners(a,b){
 // Local access lanes have a fixed orientation per district.
 let r=regionAt(...a),d=gap(a,b)
 if(r<0||d<18)return []
 let theta=((Math.imul(r*871+14,1664525)+1013904223)>>>0)/4294967296*.87-.55
 let x=Math.cos(theta),y=Math.sin(theta)
 let along=(b[0]-a[0])*x+(b[1]-a[1])*y
 let u=[a[0]+x*along,a[1]+y*along],v=[b[0]-x*along,b[1]-y*along]
 if(Math.min(gap(a,u),gap(a,v))<5)return []
 let center=[regions[r].x,regions[r].y]
 let c=gap(center,u)<gap(center,v)?u:v
 return regionAt(...c)===r?[c]:[]
}
function route(o,a,b){
 if(!onRoad(o))return [a,b]
 let from=regionAt(...a),to=regionAt(...b)
 if(from<0||to<0)return [a,b]
 if(from===to)return [a,...corners(a,b),b]
 const line=road(from,to),i=closest(line,a),j=closest(line,b)
 if(i>=j||gap(a,b)<35)return [a,b]
 return [a,...corners(a,line[i]),...line.slice(i,j+1),...corners(line[j],b),b]
}
const plans=new Map()
export function motionPlan(o){
 const d=o.drive,a=[d.x,d.y],b=[o.tx,o.ty],max=cruise(o)
 const key=[...a,...b,max,d.angle].join()
 if(plans.has(key))return plans.get(key)
 const raw=route(o,a,b),path=[a]
 for(let k=1;k<raw.length-1;k++)if(gap(raw[k],path.at(-1))>2&&gap(raw[k],b)>1)path.push(raw[k])
 path.push(b)
 const points=[a]
 function push(v){
  let last=points.at(-1),n=Math.ceil(gap(last,v)/4)
  for(let i=1;i<=n;i++)points.push(mix(last,v,i/n))
 }
 // Round off junctions so wheels follow a curve, then sample by arc length.
 for(let k=1;k<path.length-1;k++){
  let p=path[k],u=path[k-1],v=path[k+1]
  let h=mix(p,u,Math.min(.46,10/gap(p,u))),j=mix(p,v,Math.min(.46,10/gap(p,v)))
  push(h)
  const steps=gap(h,j)>7?6:2
  for(let i=1;i<=steps;i++){let t=i/steps;push(mix(mix(h,p,t),mix(p,j,t),t))}
 }
 push(b)
 if(points.length<3){points[1]=mix(a,b,.5);points[2]=b}
 const end=points.length-1,times=[0],lengths=[0],limits=[0],angles=[]
 const acc=max/(max<5?2.4:1.8),brake=max/1.45
 for(let i=0;i<=end;i++){
  let prev=points[Math.max(i-1,0)],next=points[Math.min(i+1,end)]
  angles.push(Math.atan2(next[1]-prev[1],next[0]-prev[0]))
  if(i)lengths.push(lengths[i-1]+gap(points[i],prev))
 }
 for(let i=1;i<end;i++){
  let curve=Math.abs(wrap(angles[i+1]-angles[i-1]))/Math.max(.1,lengths[i+1]-lengths[i-1])
  limits[i]=Math.min(max,Math.sqrt((max*.78)/Math.max(.0001,curve)),Math.sqrt(limits[i-1]**2+2*acc*(lengths[i]-lengths[i-1])))
 }
 limits[end]=0
 for(let i=end-1;i>0;i--)limits[i]=Math.min(limits[i],Math.sqrt(limits[i+1]**2+2*brake*(lengths[i+1]-lengths[i])))
 let turn=Math.abs(wrap(angles[0]-d.angle))*(onRoad(o)?.36:.12)
 times[0]=turn
 for(let i=1;i<=end;i++)times.push(times[i-1]+2*(lengths[i]-lengths[i-1])/Math.max(.0001,limits[i-1]+limits[i]))
 let plan={points,lengths,angles,times,limits,turn,total:times[end],distance:lengths[end]}
 if(plans.size>=256)plans.delete(plans.keys().next().value)
 plans.set(key,plan)
 return plan
}
export function startMotion(o,x,y,lag=0){
 o.tx=x;o.ty=y;o.deployed=false
 o.drive={x:o.x,y:o.y,angle:o.angle,elapsed:-lag,s:0}
}
export function park(o){
 delete o.tx;delete o.ty;delete o.drive
}
// Identical integration for browser prediction and server updates, independent of frame rate.
export function drive(o,dt){
 if(!o.drive)startMotion(o,o.tx,o.ty)
 let d=o.drive,plan=motionPlan(o),{points,angles,limits,lengths,times,total}=plan
 const previous=d.s
 d.elapsed+=dt*(o.stock>0||o.cargo!=null?1:.35)
 if(d.elapsed>=total){
  o.x=o.tx;o.y=o.ty;o.angle=angles.at(-1);d.s=plan.distance;d.v=0
 }else if(d.elapsed<plan.turn){
  let f=Math.max(0,d.elapsed/plan.turn)
  o.angle=d.angle+wrap(angles[0]-d.angle)*f*f*(3-2*f)
  d.v=0
 }else{
  let i=0,hi=times.length-1
  while(hi-i>1){let mid=(hi+i)>>1;if(times[mid]<=d.elapsed)i=mid;else hi=mid}
  const t=d.elapsed-times[i],u=t/Math.max(.00001,times[i+1]-times[i])
  d.v=limits[i]+(limits[i+1]-limits[i])*u
  const dx=(limits[i]+d.v)*.5*t
  d.s=lengths[i]+dx
  const ratio=Math.min(1,dx/Math.max(.000001,lengths[i+1]-lengths[i]))
  const q=mix(points[i],points[i+1],ratio)
  o.x=q[0];o.y=q[1];o.angle=angles[i]+wrap(angles[i+1]-angles[i])*ratio
 }
 if(o.cargo==null)o.stock=Math.max(0,o.stock-(d.s-previous)/9)
 return d.elapsed>=total
}
export function remaining(o){
 return o.drive?Math.max(0,(motionPlan(o).total-o.drive.elapsed)/(o.stock>0||o.cargo!=null?1:.35)):0
}

