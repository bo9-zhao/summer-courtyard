// Click / tap a visible patch of ground. Use the same swept collision field as the keyboard.
let route=[],origin=null,routeGrid=null
const ring=mesh(new T.RingGeometry(.14,.18,44),new T.MeshBasicMaterial({color:0xfffcea,transparent:true,opacity:.93,depthWrite:false,side:T.DoubleSide}))
ring.rotation.x=-Math.PI/2;ring.visible=false;ring.name="target"
const msg=$('notice');let noticeTimer
function notice(t){msg.textContent=t;msg.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>msg.hidden=true,2300)}
function stopWalk(){route=[];ring.visible=false;$('stop').hidden=true;dirty=true}
function visiblePath(x1,z1,x2,z2){
 const dx=x2-x1,dz=z2-z1,sq=dx*dx+dz*dz
 if(sq<1e-12)return true
 for(const [ox,oz,r] of obs){
   const q=Math.max(0,Math.min(1,((ox-x1)*dx+(oz-z1)*dz)/sq))
   if((ox-x1-q*dx)**2+(oz-z1-q*dz)**2<r*r)return false
 }
 const n=Math.ceil(Math.sqrt(sq)/.032)
 for(let m=1;m<=n;m++)if(!room(x1+(x2-x1)*m/n,z1+(z2-z1)*m/n))return false
 return true
}
function travel(tx,tz){
 gathering.release()
 stopWalk();if(!room(tx,tz)){notice('这里有遮挡，试试旁边的空地');return false}
 if(visiblePath(x,z,tx,tz))route=[[tx,tz]]
 else{
  const width=204,count=width*256,ix=i=>i%width/10-3,iz=i=>Math.floor(i/width)/10
  const grid=routeGrid??=Uint8Array.from({length:count},(_,i)=>+room(ix(i),iz(i)))
  function near(xx,zz){
   let best=-1,d=.45
   for(let r=-3;r<=3;r++)for(let t=-3;t<=3;t++){
    const j=(Math.round(zz*10)+r)*width+Math.round((xx+3)*10)+t
    const delta=Math.hypot(ix(j)-xx,iz(j)-zz)
    if(grid[j]&&delta<d&&visiblePath(xx,zz,ix(j),iz(j))){d=delta;best=j}
   }
   return best
  }
  const start=near(x,z),finish=near(tx,tz),prev=new Int32Array(count).fill(-1),q=[start]
  if(start<0||finish<0)return false
  prev[start]=start
  for(let i=0;i<q.length&&prev[finish]<0;i++){
   const u=q[i]
   for(const v of [u+1,u-1,u-width,u+width,u+width+1,u-width-1,u+width-1,u-width+1]){
    if(grid[v]&&prev[v]===-1&&visiblePath(ix(u),iz(u),ix(v),iz(v))){prev[v]=u;q.push(v)}
   }
  }
  if(prev[finish]===-1){notice('这里走不到，请换一处空地');return false}
  let seq=[[tx,tz]]
  for(let k=finish;k!==start;k=prev[k])seq.push([ix(k),iz(k)])
  seq.push([ix(start),iz(start)])
  let qx=x,qz=z
  for(let k=seq.length-1;k>=0;){
    let j=0;while(j<k&&!visiblePath(qx,qz,...seq[j]))j++
    route.push(seq[j]);[qx,qz]=seq[j];k=j-1
  }
 }
 ring.position.set(tx,elev(tx,tz)+.062,tz);ring.visible=true;$('stop').hidden=false;dirty=true;scroll=0;return true
}
function tapGround(ex,ey){
 const ray=new T.Raycaster()
 cam.updateMatrixWorld();ray.setFromCamera({x:ex/innerWidth*2-1,y:1-ey/innerHeight*2},cam)
 if(yardCar.driving||garden.pick(ray)||yardCar.pick(ray)||yardLife.pick(ray)||gathering.pick(ray))return;garden.close();const d=ray.ray.direction
 if(d.y>=-.026){notice('轻点脚下的路面即可走过去');return}
 let t=-cam.position.y/d.y,tx=cam.position.x+t*d.x,tz=cam.position.z+t*d.z
 const dy=elev(tx,tz)||(tz>=24&&tx>=1.2?.035:0)
 t=(dy-cam.position.y)/d.y;tx=cam.position.x+t*d.x;tz=cam.position.z+t*d.z
 if(!room(tx,tz)){
   if(tx>W+.4||tz>26||tx<-3||tz<0){notice('请点院子里的空地');return}
   for(let i=1;i<10;i++){
    const k=t-i*.085
    if(room(cam.position.x+k*d.x,cam.position.z+k*d.z)){tx=cam.position.x+k*d.x;tz=cam.position.z+k*d.z;break}
   }
 }
 travel(tx,tz)
}
function advance(dt){
 let dist=dt*2.22
 while(dist>0&&route.length){
  const [tx,tz]=route[0],len=Math.hypot(tx-x,tz-z)
  if(len<=dist){x=tx;z=tz;dist-=len;route.shift()}
  else {x+=(tx-x)*dist/len;z+=(tz-z)*dist/len;dist=0}
  if(idx>=0){idx=-1;walkMenu()}
  dirty=true
  if(!route.length)stopWalk()
 }
}
$('stop').onclick=stopWalk
cv.onpointerdown=e=>{if(!e.isPrimary)return;e.preventDefault();cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId];origin=[...drag,performance.now()]}
cv.onpointermove=e=>{
 if(!drag||drag[2]!==e.pointerId)return
 if(origin&&Math.hypot(origin[0]-e.clientX,origin[1]-e.clientY)<7)return
 origin=null;a-=(e.clientX-drag[0])*cam.fov*.015/innerHeight
 pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[1])*cam.fov*.015/innerHeight,-1.27,1.27)
 drag=[e.clientX,e.clientY,e.pointerId];dirty=true
}
cv.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});cv.onpointercancel=()=>{drag=null;origin=null}
cv.onpointerup=e=>{
 if(!drag||drag[2]!==e.pointerId)return
 if(origin&&performance.now()-origin[3]<590&&Math.hypot(origin[0]-e.clientX,origin[1]-e.clientY)<8)tapGround(e.clientX,e.clientY)
 origin=drag=null
}
window.addEventListener('blur',stopWalk)
window.addEventListener('keydown',e=>{if(['escape','w','a','s','d','arrowup','arrowdown'].includes(e.key.toLowerCase()))stopWalk()})
cv.addEventListener('wheel',stopWalk)
for(let e of document.querySelectorAll('[data-k]'))e.addEventListener('pointerdown',stopWalk)
if(!document.documentElement.requestFullscreen)$('full').hidden=true




cv.onwheel=e=>{e.preventDefault();if(yardCar.driving)return;scroll=T.MathUtils.clamp(scroll-e.deltaY*.003,-2.4,2.4)}
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=1}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>delete keys[b.dataset.k]
}
