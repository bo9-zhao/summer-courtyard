import {bedObstacles,newGarden,tendPlot,migrateGarden} from './garden-rules.mjs'
import {Door} from './door.mjs'
// Dedicated to the one shared courtyard. No voice or position history is stored.
const ALLOWED=['https://summer-courtyard.pages.dev']
const LIMIT=8, FRAME=480
export default {
 async fetch(req,env){
   const url=new URL(req.url),origin=req.headers.get('Origin')
   if(!['/yard','/yard/access'].includes(url.pathname))return new Response('Not found',{status:404})
   const local=['localhost','127.0.0.1'].includes(url.hostname)
   if(!ALLOWED.includes(origin)&&!(local&&/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin)))return new Response('Forbidden',{status:403})
   if(url.pathname==='/yard'&&(req.method!=='GET'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket'))return new Response('WebSocket only',{status:426})
   return env.ROOM.get(env.ROOM.idFromName('summer-door-v2')).fetch(req)
 }
}
// Authoritative simulation. Clients only request elapsed-time updates and actions.
// Collision field sampled from the courtyard after tree, bench and pump placement.
const {W,Tp,F,R,gate,obs}={"W":16.18732,"Tp":14.15273,"R":9.24047,"F":22.13556,"gate":{"z":23.385,"w":1.735,"d":3.32},"obs":[[14.15273,12.46424,0.28],[14.15273,15.68802,0.28],[14.15273,18.91179,0.28],[14.15273,22.13556,0.28],[13.81273,22.62,0.5],[5.92877,11.15,0.425],[11.65539,18.88889,0.345],[11.54,15.68,0.339],[9.1,19.17779,0.385],[4.63,17.25,0.31],[2.02,14.45,0.336],[8.81,12.36,0.303],[10.5,6.79,0.379],[5.23,4.56,0.41],[1.71,19.51,0.54],[14.61,16.56,0.44],[14.65,17.12,0.46],[14.65,17.68,0.46],[14.65,18.15,0.41],[14.26,16.42,0.43],[15.49732,13.15,0.84],[5.40282,19.17779,0.58],[9.63,20.57,0.75],[9.66,19.72,0.38],[9.44,21.49,0.46],[6.1,24.5,0.84],[0.74,17.9,0.56],[1.74,5.49,0.56],[15.72732,10.81047,0.56],[15.78732,13.02424,0.56],[15.78732,16.13934,0.56],[0.58645,13.07,0.349]]}
bedObstacles(obs)
const {sin,cos,hypot,atan2,abs,min,max,random,PI}=Math
const shrubs=[[5.93,11.15],[9.1,11.5],[11.48,9.76],[3.9,9.32],[7.89,8.5],[12,8.23],[3,4.57]]
const park=[-.19,22.77,PI/2],initial=[[10.86,17.09,2.68],[11.21,18.27,-2.37],[12.41,16.01,2.54],[12.97,18.97,-2.3]]
const angle=b=>atan2(sin(b),cos(b)),round=b=>Math.round(1000*b)/1000
function clearance(x,z,[i,j,b]){
 const u=x-i,v=z-j
 return hypot(max(0,abs(u*cos(b)+v*sin(b))-.89),max(0,abs(u*sin(b)-v*cos(b))-2.255))
}
function open(x,z){
 const u=abs(gate.z-z),gateway=u<gate.w-.29&&1-(z-3)*.061-x<gate.d-1.19+.58*max(0,u-.22)
 if((x<=1.55-z*.061&&!gateway)||x>=W-.44||z<=.48||z>=25.1||(z>F-.2&&x>=Tp-.4)||(z<=R&&x>=Tp-.36&&z>=R-.38))return false
 for(const [i,j,r] of obs)if((i-x)**2+(j-z)**2<r*r)return false
 return !shrubs.some(([i,j])=>(i-x)**2+(j-z)**2<1.05)
}
const width=64,total=width*86,px=k=>(k%width)*.3-3,pz=k=>Math.floor(k/width)*.3
let grid
class World {
 constructor(saved){
   this.s=saved||{car:park,driver:0,t:0,seq:0,soundAt:1,next:0,quiet:0,
    pets:initial.map(([x,z,b],i)=>({x,z,b,owner:0,action:0,wait:[6,4,1.6,3][i],pet:0,phase:2*i,speed:0,look:0}))}
   this.routes=[[],[],[],[]];this.replan=[0,0,0,0]
   this.last=Date.now()
 }
 clear(x,z){return open(x,z)&&clearance(x,z,this.s.car)>.26}
 direct(x,z,u,v){
   const n=Math.ceil(hypot(x-u,z-v)/.105)
   for(let i=1;i<=n;i++)if(!this.clear(x+(u-x)*i/n,z+(v-z)*i/n))return false
   return true
 }
 path(p,u,v){
   if(this.direct(p.x,p.z,u,v))return [[u,v]]
   grid??=Uint8Array.from({length:total},(_,i)=>+open(px(i),pz(i)))
   const near=(x,z)=>{
     let k=Math.round(z/.3)*width+Math.round((x+3)/.3),best=-1,d=.72
     for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
       const j=k+a+b*width,r=hypot(px(j)-x,pz(j)-z)
       if(grid[j]&&r<d&&this.direct(x,z,px(j),pz(j))){best=j;d=r}
     }
     return best
   }
   const start=near(p.x,p.z),end=near(u,v)
   if(start<0||end<0)return []
   const prev=new Int16Array(total).fill(-1),q=[start];prev[start]=start
   for(let i=0;i<q.length&&prev[end]===-1;i++){
     const a=q[i]
     for(const b of [a-1,a+1,a+width,a-width]){
       if(grid[b]&&prev[b]===-1&&clearance(px(b),pz(b),this.s.car)>.31){prev[b]=a;q.push(b)}
     }
   }
   if(prev[end]<0)return []
   const points=[[u,v]]
   for(let i=end;i!==start;i=prev[i])points.push([px(i),pz(i)])
   points.push([px(start),pz(start)])
   const out=[];let x=p.x,z=p.z
   for(let k=points.length-1;k>=0;){
     let n=k
     while(n>0&&this.direct(x,z,...points[n-1]))n--
     out.push(points[n]);[x,z]=points[n];k=n-1
   }
   return out
 }
 order(i,id,cmd){
   const p=this.s.pets[i]
   p.owner=cmd?id:0;p.action=cmd;p.pet=0;p.wait=1
   this.routes[i]=[];this.replan[i]=0
 }
 leave(id){
   this.s.pets.forEach((p,i)=>{if(p.owner===id)this.order(i,0,0)})
   if(this.s.driver===id)this.s.driver=0
 }
 step(dt,people){
   const {pets,car}=this.s
   this.s.t+=dt
   for(const [i,p] of pets.entries()){
     const dog=i<2
     let target=people.get(p.owner),closest=Infinity
     if(!target)for(const pos of people.values()){
       const d=hypot(pos[0]-p.x,pos[1]-p.z)
       if(d<closest){closest=d;target=pos}
     }
     const [x,z,a]=target||[50,50,0],d=hypot(x-p.x,z-p.z),toward=atan2(z-p.z,x-p.x)
     p.pet=max(0,p.pet-dt);p.wait-=dt;this.replan[i]-=dt
     if(p.action===4&&p.wait<=0)this.order(i,0,0)
     const seek=people.has(p.owner)&&[1,2,3].includes(p.action)
     if(seek&&this.replan[i]<=0){
       this.replan[i]=.5
       const side=i?-1:1,base=a+side*(p.action===3?.78:.34)
       let goal
       search:for(const off of [0,.55,-.55,1.24,-1.24,2,-2,PI])for(const radius of [1.35,1.06,1.68]){
         const u=x+radius*sin(base+off),v=z-radius*cos(base+off)
         if(this.clear(u,v)&&this.direct(x,z,u,v)&&!pets.some((q,j)=>j!==i&&hypot(q.x-u,q.z-v)<.79)){goal=[u,v];break search}
       }
       if(goal){
         const r=hypot(p.x-goal[0],p.z-goal[1])
         if(r<.23||d<1.72&&d>.76&&this.direct(p.x,p.z,x,z)&&p.action!==3){
           this.routes[i]=[]
           if(p.action!==3){p.pet=p.action===2?2.7:0;p.action=4;p.wait=8}
         }else if(!this.routes[i].length||hypot(this.routes[i].at(-1)[0]-goal[0],this.routes[i].at(-1)[1]-goal[1])>.42)this.routes[i]=this.path(p,...goal)
       }
     }
     if(!seek&&!this.routes[i].length&&p.wait<=0&&!p.pet){
       p.wait=1+random()*4
       for(let k=0;k<12;k++){
         const b=random()*2*PI,r=.8+random()*(dog?4.7:2.6),u=p.x+r*cos(b),v=p.z+r*sin(b)
         if(u>1.35&&u<13.55&&v>2&&v<23.5&&this.direct(p.x,p.z,u,v)){this.routes[i]=[[u,v]];break}
       }
     }
     const g=this.routes[i][0];let b=p.b,speed=0
     if(g){
       b=atan2(g[1]-p.z,g[0]-p.x)
       const dist=hypot(p.x-g[0],p.z-g[1])
       speed=min(dist/dt,seek?min(4.15,max(1.05,dist*1.7)):dog?.73:.34)*min(1,max(0,1.3-abs(angle(b-p.b))*.75))
       const u=p.x+speed*dt*cos(b),v=p.z+speed*dt*sin(b)
       if(!this.clear(u,v)||pets.some((q,j)=>i!==j&&hypot(q.x-u,q.z-v)<(dog&&j<2?.79:.47)&&hypot(q.x-u,q.z-v)<hypot(q.x-p.x,q.z-p.z))){
         speed=0;this.routes[i]=[];p.wait=.38
         if(seek){const h=b+(random()>.5?1:-1)*1.63,l=p.x+.65*cos(h),m=p.z+.65*sin(h);if(this.direct(p.x,p.z,l,m))this.routes[i]=[[l,m]]}
       }else{p.x=u;p.z=v;if(dist-speed*dt<.006)this.routes[i].shift()}
     }else if(dog&&d<3)b=toward
     p.b=angle(p.b+max(-dt*4.7,min(dt*4.7,angle(b-p.b))))
     p.speed=speed;p.look=dog&&!speed?min(1,max(0,(3.6-d)*.74)):0
     p.phase=(p.phase+min(22,speed*2*PI/[.655,.399,.325,.325][i])*dt)%(2*PI)
   }
 }
 packet(clock){
   const {t,pets,car,driver}=this.s
   return ['world',clock,[round(t),pets.map(p=>[p.x,p.z,p.b,p.phase,p.speed,p.pet,p.look,p.owner,p.action].map(round)),driver,car,++this.s.seq]]
 }
}

export class Yard {
 constructor(ctx,env){
   this.door=new Door(ctx,env)
   this.ctx=ctx
   const sql=ctx.storage.sql
   sql.exec('CREATE TABLE IF NOT EXISTS garden (id INTEGER PRIMARY KEY, plots TEXT NOT NULL)')
   const saved=sql.exec('SELECT plots FROM garden WHERE id=1').toArray()[0]
   this.plots=saved?migrateGarden(JSON.parse(saved.plots),Date.now()):newGarden()
   if(!saved||JSON.stringify(this.plots)!==saved.plots){
     sql.exec('INSERT OR REPLACE INTO garden VALUES(1,?)',JSON.stringify(this.plots))
   }
   this.people=new Map();this.saved=0
   for(const ws of ctx.getWebSockets()){
     const state=ws.deserializeAttachment()
     if(state&&ws.readyState===1){
       if(state.shared)this.world=new World(state.shared)
       delete state.shared;this.add(ws,state)
     }
   }
 }
 clock(){
   return this.users().find(u=>u.live)?.id||0
 }
 users(){return Array.from(this.people.values(),m=>m.state)}
 save(force=false){
   if(!this.world)return
   if(!force&&Date.now()-this.saved<1000)return
   this.saved=Date.now()
   for(const [ws,u] of this.people)if(u.state.live){this.persist(ws,u.state);break}
 }
 persist(ws,p){
   const state={...p}
   if(p.live&&this.clock()===p.id)state.shared=this.world.s
   ws.serializeAttachment(state)
 }
 emit(message){
   const payload=JSON.stringify(message)
   for(const [ws,u] of this.people)if(u.state.live)this.send(ws,payload)
 }
 snapshot(){this.emit(this.world.packet(this.clock()))}
 sound(i){
   const s=this.world.s
   if(s.t<s.quiet)return
   this.emit(['sound',i,round(.94+Math.random()*.1)])
   s.quiet=s.t+(i<2?2.3:4)
   s.soundAt=max(s.soundAt,s.quiet+2)
 }
 advance(){
   const w=this.world,now=Date.now()
   if(now-w.last<85)return
   let dt=min(.55,(now-w.last)/1000);w.last=now
   const players=new Map(this.users().filter(u=>u.pos&&!u.pos[4]).map(u=>[u.id,u.pos]))
   while(dt>0){const part=min(dt,.06);w.step(part,players);dt-=part}
   const s=w.s
   if(s.t>=s.soundAt){
     this.sound([0,2,4,1,5,3,6,0,7,2,4,1,6,3,5,7][s.next++%16])
     s.soundAt=s.t+6+random()*3
   }
   this.snapshot();this.save()
 }
 arrival(p){
   const users=this.users().filter(u=>u.live)
   if(users.some(u=>u!==p&&u.visit===p.visit)||this.door.get('recent:'+p.visit))return
   const row={at:Date.now(),id:p.id,total:users.length}
   const rows=JSON.parse(this.door.get('visits')||'[]')
   this.door.put('visits',JSON.stringify([row,...rows].filter(r=>row.at-r.at<604800000).slice(0,50)),604800)
   for(const [ws,u] of this.people)if(u.state.owner&&this.door.get(u.state.owner)==='owner')this.send(ws,JSON.stringify(['arrival',row]))
 }
 action(ws,user,msg){
   const p=user.state,[cmd,i,n]=msg
   if(cmd==='sync'){
     if(p.live)return
     this.world??=new World()
     p.live=true;this.persist(ws,p)
     if(p.visit)this.arrival(p)
     this.send(ws,JSON.stringify(["garden",this.plots,Date.now()]))
     this.send(ws,JSON.stringify(this.world.packet(this.clock())))
     return
   }
   if(!p.live)return
   const w=this.world,s=w.s
   if(cmd==='chat'){
     // Live text only. Never serialize messages with the player or room.
     const body=typeof i==='string'?i.replace(/[\u0000-\u001f\u007f]+/g,' ').trim():''
     const time=Date.now()
     if(!body||body.length>140||msg.length!==2){
       this.send(ws,'["chatError","请输入 1 至 140 个字符"]');return
     }
     if(time-(user.lastText||0)<700){
       this.send(ws,'["chatError","发得太快了，请稍后再试"]');return
     }
     user.lastText=time
     this.emit(['chat',p.id,body])
     return
   }
   if(cmd==='garden'){
     const now=Date.now(),slot=Number.isInteger(i)&&i>=0&&i<6?i:-1
     const next=tendPlot(this.plots[slot],n,msg[3],now)
     if(!next||now-(user.lastGarden||0)<320||p.pos?.[4]){
       this.send(ws,JSON.stringify(['garden',this.plots,now,-1]));return
     }
     const plots=this.plots.slice();plots[slot]=next
     this.ctx.storage.sql.exec('INSERT OR REPLACE INTO garden VALUES(1,?)',JSON.stringify(plots))
     user.lastGarden=now;this.plots=plots
     this.emit(['garden',plots,now,slot,n,p.id])
     return
   }
   if(cmd==='tick'){this.advance();return}
   if(cmd==='pet'&&Number.isInteger(i)&&i>=0&&i<=3&&p.pos&&!p.pos[4]){
     if(n===5){this.sound(i);return}
     if(i>1||![0,1,2,3].includes(n))return
     const dog=s.pets[i]
     if(dog.owner&&dog.owner!==p.id&&(n===0||dog.pet>0)){
       this.send(ws,'["petBusy"]');return
     }
     w.order(i,p.id,n)
     if(n===1)this.sound(i)
   }else if(cmd==='ride'){
     if(s.driver&&s.driver!==p.id){this.send(ws,JSON.stringify(['busy',s.driver]));return}
     s.driver=p.id
     this.send(ws,JSON.stringify(['keys',p.id,s.car]))
   }else if(cmd==='park'&&s.driver===p.id){
     if(this.validCar(msg.slice(1)))s.car=msg.slice(1)
     s.driver=0
   }else if(cmd==='yield'&&s.driver===p.id&&Number.isInteger(i)&&i>=0&&i<4){
     const q=s.pets[i],b=atan2(q.z-s.car[1],q.x-s.car[0])
     for(const d of [0,.8,-.8,1.5,-1.5]){
       const u=q.x+1.4*cos(b+d),v=q.z+1.4*sin(b+d)
       if(w.direct(q.x,q.z,u,v)){w.routes[i]=[[u,v]];w.replan[i]=2;break}
     }
   }else return
   this.snapshot();this.save(true)
 }
 validCar(v){
   return v.length===3&&v.every(Number.isFinite)&&v[0]>=-1&&v[0]<14&&v[1]>.48&&v[1]<25&&abs(v[2])<=7
 }
 add(ws,state){this.people.set(ws,{state,start:Date.now(),bytes:0,frames:0})}
 send(ws,data){try{ws.send(data)}catch{this.drop(ws)}}
 broadcast(skip,msg){
   const s=JSON.stringify(msg)
   for(const ws of this.people.keys())if(ws!==skip)this.send(ws,s)
 }
 async fetch(req){
   const url=new URL(req.url)
   const local=['localhost','127.0.0.1'].includes(url.hostname)
   const identity={}
   if(!local||this.door.env?.PREVIEW!=='loopback'||url.pathname!=='/yard'){
     const denied=await this.door.access(req,identity)
     if(denied)return denied
   }
   const [client,ws]=Object.values(new WebSocketPair())
   const roster=Array.from(this.people.values(),({state:{id,pos,voice}})=>({id,pos,voice}))
   if(roster.length>=LIMIT){
     ws.accept();ws.send('["full"]');ws.close(4001,'Full')
   }else{
     let id=1
     while(roster.some(p=>p.id===id))id++
     const state={id,pos:null,voice:0,...identity}
     this.ctx.acceptWebSocket(ws)
     ws.serializeAttachment(state)
     this.add(ws,state)
     this.send(ws,JSON.stringify(['hello',id,roster]))
     this.broadcast(ws,['join',id])
   }
   return new Response(null,{status:101,webSocket:client})
 }
 webSocketMessage(ws,raw){
   const user=this.people.get(ws)
   if(!user)return
   if(Date.now()-user.start>=1000){user.start=Date.now();user.bytes=user.frames=0}
   user.bytes+=typeof raw==='string'?2*raw.length:raw.byteLength
   if(++user.frames>65||user.bytes>32000){this.drop(ws);ws.close(1008,'Rate limit');return}
   const p=user.state
   if(typeof raw!=='string'){
     if(raw.byteLength!==FRAME+1||p.voice!==2)return
     const packet=new Uint8Array(raw);packet[0]=p.id
     for(const [peer,member] of this.people)if(ws!==peer&&member.state.voice)this.send(peer,packet.buffer)
     return
   }
   if(raw.length>1024)return
   if(raw==='?'){this.send(ws,'!');return}
   let msg
   try{msg=JSON.parse(raw)}catch{return}
   if(!Array.isArray(msg))return
   if(typeof msg[0]==='string'){this.action(ws,user,msg);return}
   if(!msg.every(Number.isFinite))return
   if(msg.length===1&&[0,1,2].includes(msg[0])){
     if(p.voice===msg[0])return
     p.voice=msg[0];this.broadcast(ws,['voice',p.id,p.voice])
   }else if(msg.length===5){
     const [x,z,rot,sit,drive]=msg
     if(x< -3||x>17||z<0||z>26||Math.abs(rot)>7||![0,1,2,3].includes(sit)||![0,1].includes(drive))return
     if(p.live&&drive){
       if(this.world.s.driver!==p.id||!this.validCar([x,z,rot]))return
       this.world.s.car=[x,z,rot]
     }
     if(sit>=2&&[...this.people.values()].some(u=>u!==user&&u.state.pos?.[3]===sit)){
       this.send(ws,'["taken"]');return
     }
     p.pos=msg;this.broadcast(ws,['move',p.id,msg])
   }else return
   this.persist(ws,p)
 }
 drop(ws){
   const user=this.people.get(ws)
   if(!user)return
   if(user.state.live&&user.state.visit)this.door.put('recent:'+user.state.visit,'1',90)
   this.people.delete(ws);this.broadcast(ws,['leave',user.state.id])
   if(user.state.live){
     this.world.leave(user.state.id)
     if(this.clock()){this.snapshot();this.save(true)}else this.world=null
   }
 }
 webSocketClose(ws,code){this.drop(ws);try{ws.close(code===1000?1000:1001)}catch{}}
 webSocketError(ws){this.drop(ws);try{ws.close(1011)}catch{}}
}
