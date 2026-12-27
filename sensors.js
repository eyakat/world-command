import {units} from './models.js'
export const labels=['Все цели','Воздух','Поверхность']
const tau=2*Math.PI
export function station(o){
 const mode=o.scan||0
 return {mode,radius:(270+(o.level-1)*65)*(mode?1.22:1),period:8-o.level-(mode?1:0)}
}
export function sweep(o,t){
 return (t/station(o).period+o.id*.137)%1*tau
}
const dist2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2
const friendly=(s,p,q)=>q===p||s.pacts[[Math.min(p,q),Math.max(p,q)].join('-')]==='Союз'
// Only directly visible models leave the server. A remote echo identifies a class,
// a quadrant point and a time, with no production, stock or destination data.
export function viewFor(s,p){
 const objects=[],echoes=[],stations=[],eyes=[]
 if(p<0)return {objects,echoes}
 for(const o of s.objects)if(friendly(s,p,o.p)&&o.ready<=s.t){
  if(o.type==='radar')stations.push({o,...station(o)})
  const kind=units[o.type]?.type
  let r=kind==='watch'||kind==='quad'||kind==='scout'?(o.deployed?145:105):52
  eyes.push({x:o.x,y:o.y,r2:r*r})
 }
 for(const v of s.objects){
  if(v.p===p){objects.push(v);continue}
  const ally=friendly(s,p,v.p),m=units[v.type]
  if(ally||s.owners[v.region]===p||eyes.some(e=>dist2(e,v)<=e.r2)){
   objects.push({id:v.id,x:v.x,y:v.y,angle:v.angle,type:v.type,p:v.p,stock:100,ready:s.t,q:[],level:1,deployed:v.deployed})
  }
  if(!m||ally)continue
  const air=['drone','aviation','airfield'].includes(m.site)
  for(const {o,radius,period,mode} of stations){
   if(mode===1&&!air||mode===2&&air||dist2(o,v)>radius*radius)continue
   const bearing=Math.atan2(v.y-o.y,v.x-o.x)
   const age=((sweep(o,s.t)-bearing+tau)%tau)*period/tau
   if(s.t-age<o.ready)continue
   echoes.push({station:o.id,id:v.id,x:Math.round(v.x/4)*4,y:Math.round(v.y/4)*4,air,stamp:s.t-age,period})
  }
 }
 return {objects,echoes}
}

