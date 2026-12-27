import {motionPlan,remaining} from './motion.js'
import {station,sweep} from './sensors.js'
const tau=Math.PI*2
const mint='#77dec7'
export function radarDisc(c,pt,o,t,z,light,quality){
 const r=station(o).radius*z,theta=sweep(o,t)
 if(r<15)return
 c.save();c.translate(pt.x,pt.y)
 let ink=light?'#166f69':mint
 c.lineWidth=1
 c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=light?'#14565b24':'#0a4e4c21';c.fill()
 c.strokeStyle=ink+'b5';c.stroke()
 c.strokeStyle=ink+'48';c.setLineDash([3,5])
 for(let i=1;i<4;i++){c.beginPath();c.arc(0,0,r*i/4,0,tau);c.stroke()}
 c.setLineDash([])
 c.strokeStyle=ink+'80'
 for(let i=0;i<48;i++){
  c.beginPath();c.moveTo(0,-r);c.lineTo(0,-r+(i%4===0?8:3));c.stroke()
  c.rotate(tau/48)
 }
 if(r>88){
  c.textAlign='center';c.font='bold 10px monospace';c.fillStyle=ink
  for(let i=0;i<4;i++){
   let a=i*tau/4
   c.fillText(['С','В','Ю','З'][i],Math.sin(a)*(r-18),3-Math.cos(a)*(r-18))
  }
 }
 c.rotate(theta);c.fillStyle=ink
 let count=quality===0?6:24
 for(let i=0;i<count;i++){
  c.globalAlpha=.14*(1-i/count)
  c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-.8*(i+1)/count,-.8*i/count+.001);c.closePath();c.fill()
 }
 c.globalAlpha=.82;c.strokeStyle=ink;c.lineWidth=1.4
 c.beginPath();c.moveTo(0,0);c.lineTo(r,0);c.stroke();c.restore()
}
export function antenna(c,size,o,t){
 c.save();c.scale(size/200,size/200);c.translate(-8,-30)
 c.rotate(sweep(o,t));c.fillStyle='#20333c';c.strokeStyle='#c3cdce';c.lineWidth=2
 c.beginPath();c.roundRect(-7,-39,14,78,4);c.fill();c.stroke()
 c.fillStyle='#78d4bf';c.fillRect(4,-36,2,72)
 for(let i=-31;i<=31;i+=9){c.fillStyle='#82949b';c.fillRect(-5,i,9,2)}
 c.fillStyle='#fcdf95';c.beginPath();c.arc(0,0,4,0,tau);c.fill();c.restore()
}
export function echo(c,pt,e,t){
 const age=Math.max(0,(t-e.stamp)/e.period)
 if(age>1.24)return
 c.save();c.translate(pt.x,pt.y);c.globalAlpha=Math.max(.28,1-age*.69)
 c.lineWidth=1.7;c.strokeStyle='#ffb481';c.fillStyle='#301e19'
 c.beginPath()
 if(e.air){c.moveTo(0,-7);c.lineTo(7,0);c.lineTo(0,7);c.lineTo(-7,0);c.closePath()}
 else c.rect(-5,-5,10,10)
 c.fill();c.stroke();c.fillStyle='#ffb487';c.fillRect(-1.5,-1.5,3,3)
 if(age<.26){c.globalAlpha=1-age/.26;c.beginPath();c.arc(0,0,10+age*50,0,tau);c.stroke()}
 c.restore()
}
export function itinerary(c,o,start,point,z,light){
 const plan=o.drive?motionPlan(o):null
 let a=point({x:o.tx,y:o.ty})
 c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(start.x,start.y)
 if(plan){
  let last=start
  for(let i=1;i<plan.points.length-1;i++){
   if(plan.lengths[i]<=o.drive.s)continue
   const [x,y]=plan.points[i],p=point({x,y})
   if(Math.hypot(p.x-last.x,p.y-last.y)<1.6)continue
   c.lineTo(p.x,p.y);last=p
  }
 }
 c.lineTo(a.x,a.y)
 c.strokeStyle=light?'#fcffffb0':'#08151eba';c.lineWidth=4;c.stroke()
 c.strokeStyle=light?'#156058':o.cargo!=null?'#f2d698':'#9fd9fb'
 c.lineWidth=1.7;c.setLineDash([6,5]);c.stroke();c.setLineDash([])
 c.beginPath();c.arc(a.x,a.y,6,0,tau);c.stroke()
 c.beginPath();c.arc(a.x,a.y,2.5,0,tau);c.fillStyle=c.strokeStyle;c.fill()
 c.restore()
}
export function eta(o,speed){
 const seconds=Math.ceil(remaining(o)/speed)
 return seconds>59?Math.floor(seconds/60)+' мин '+seconds%60+' с':seconds+' с'
}

