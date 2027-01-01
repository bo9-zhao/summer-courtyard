const gathering=(()=>{
 const local=['127.0.0.1','localhost'].includes(location.hostname)
 const host='summer-courtyard.pages.dev'
 const endpoint=local?'ws://127.0.0.1:8792/yard':location.protocol==='https:'&&host.includes('.')?'wss://'+host+'/yard':''
 const others=new Map(),chairs=[[9.66,19.72,Math.PI],[9.44,21.49,0]]
 let guest=makeGuest(1,true),ws=null,online=false,retry=0,timer,pulse,lastSeen=0,phase='连接中'
 let myTalk=0,shot=0,lastSend='',lastRefresh=0,first=true,third=!location.hash,seat=0,before=null
 let prevX=x,prevZ=z,facing=a,lastWalk=0,seatHeading=0
 // Only one client normally supplies the clock pulse. No client simulates the shared animals.
 let shared=false,driver=0,clock=0,received=0,clockTimer,claim=false
 function send(event){
   if(!shared||!link())return false
   ws.send(JSON.stringify(event));return true
 }
 function pulseWorld(){
   if(shared&&(clock===guest.id||performance.now()-received>860)&&link()?.bufferedAmount<6000)send(['tick'])
 }
 function ride(){
   if(!shared)return false
   if(driver&&driver!==guest.id)notice(visitors[driver-1]+' 正在开车')
   else if(!claim){claim=true;send(['ride'])}
   return true
 }
 function parkCar(){
   claim=false
   const {cx,cz,yaw}=yardCar.state
   send(['park',cx,cz,Math.atan2(Math.sin(yaw),Math.cos(yaw))])
 }
 function world(id,[time,animals,owner,car]){
   const initial=!shared
   shared=true;if(initial)yardChat.connect(true);clock=id;driver=owner;received=performance.now()
   if(initial){
     yardSound.resetShared()
     clearInterval(clockTimer);clockTimer=setInterval(pulseWorld,138)
     if(yardCar.driving)yardCar.exit(true,true)
   }
   yardLife.snapshot(animals,time,guest.id,initial)
   if(driver!==guest.id){
     if(yardCar.driving)yardCar.exit(true,true)
     yardCar.remote(car,initial||!driver)
   }
   $('ride').textContent=driver&&driver!==guest.id?'有人驾车':'上车'
 }
 function link(){return online&&ws?.readyState===1?ws:null}
 const voice=yardVoice(link,(v,talking)=>{
   if(talking){myTalk=performance.now()+360;return}
   if(link())ws.send(JSON.stringify([v]))
   if(v!==2)myTalk=0
   refresh()
 })
 function toggle(open){
   $('lounge').hidden=!open;$('people').setAttribute('aria-expanded',String(open))
   if(open){stopWalk();refresh()}
 }
 function refresh(){
   $('count').textContent=online?(others.size+1)+'人在院':phase
   $('presence').textContent=online?'院里的人 · '+(others.size+1):phase
   $('guestList').replaceChildren()
   const list=[{id:guest.id,voice:voice.mode,talk:myTalk},...others.values()]
   for(const p of list){
     const row=document.createElement('div'),dot=document.createElement('i'),name=document.createElement('span'),tag=document.createElement('span')
     dot.style.background='#'+jackets[p.id-1].toString(16).padStart(6,'0')
     name.textContent=visitors[p.id-1]+(p.id===guest.id?'（我）':'')
     row.className='guestRow'
     const speaking=p.voice===2&&p.talk>performance.now()
     if(speaking)row.classList.add('active')
     tag.textContent=speaking?'正在说话':p.voice===2?'已开麦':p.voice===1?'收听中':'未加入语音'
     row.append(dot,name,tag);$('guestList').append(row)
   }
   const m=voice.mode
   document.body.classList.toggle('voiceOn',!!m)
   $('micQuick').hidden=!m&&!voice.loading
   $('micQuick').classList.toggle('live',m===2)
   $('micQuick').textContent=voice.loading?'取消开麦':m===2?'● 关麦':'退出收听'
   $('speak').disabled=$('hear').disabled=!online||voice.loading
   $('speak').textContent=voice.loading?'正在连接…':m===2?'关麦':m===1?'开麦':'开麦加入'
   $('hear').hidden=!!m||voice.loading
   $('hangup').hidden=!m&&!voice.loading
   $('hangup').textContent=voice.loading?'取消':'退出语音'
   $('voiceInfo').textContent=!online?'当前可独自走动、坐下。'+(endpoint?'连上后即可加入语音。':'请从线上分享链接进入多人院子。'):
   '进院后可以加入收听。开麦后，加入语音的人都能听见你。切到后台会退出语音。'+(others.size?'':' 等朋友打开同一链接，一起聊聊。')
 }
 function view(v){third=v;$('followCam').textContent=third?'第一视角':'看自己';dirty=true}
 $('followCam').onclick=()=>view(!third)
 $('people').onclick=()=>{document.body.classList.remove('hide');toggle($('lounge').hidden)}
 $('dismiss').onclick=()=>toggle(false)
 $('hangup').onclick=()=>voice.end()
 $('micQuick').onclick=()=>voice.end(!voice.loading&&voice.mode===2)
 $('speak').onclick=()=>{if(voice.mode===2)voice.end(true);else{voice.join(true);refresh()}}
 $('hear').onclick=()=>{voice.join(false);refresh()}
 $('clean').addEventListener('click',()=>{if(voice.loading)voice.end()})
 document.addEventListener('pointerdown',e=>{
   if(!$('lounge').hidden&&!e.target.closest('#lounge,#callBar'))toggle(false)
 },true)
 function release(){
   if(!seat)return
   if(before)[x,z]=before
   seat=0;before=null;$('sitDown').textContent='坐下';y=h+elev(x,z)
   prevX=x;prevZ=z;lastWalk=0;dirty=true
 }
 function sit(n=1){
   if(yardCar.driving||album>=0)return
   if(n>=2&&[...others.values()].some(p=>p.pos?.[3]===n)){notice('这张凳子有人坐了');return}
   stopWalk();keys={};scroll=0;release()
   if(n>=2){
     const [i,j,b]=chairs[n-2]
     if(Math.hypot(i-x,j-z)>3.6){notice('先走近这张凳子');return}
     before=[x,z];x=i;z=j;a=b
   }
   seat=n;seatHeading=a;pitch=-.09;lastWalk=0
   $('sitDown').textContent='起身';view(true);dirty=true
 }
 $('sitDown').onclick=()=>seat?release():sit()
 function pick(ray){
   const o=ray.ray.origin,d=ray.ray.direction
   if(d.y>=0)return false
   const t=(.329-o.y)/d.y
   if(t<=0||t>7)return false
   const k=chairs.findIndex(([i,j])=>Math.abs(o.x+t*d.x-i)<.26&&Math.abs(o.z+t*d.z-j)<.216)
   if(k===-1)return false
   if(seat===k+2)release();else sit(k+2)
   return true
 }
 function remove(id){
   others.get(id)?.actor.dispose();others.delete(id);voice.clear(id)
 }
 function add(id,pos=null,v=0){
   if(others.has(id))remove(id)
   const actor=makeGuest(id,false);actor.group.visible=false
   others.set(id,{id,actor,pos,voice:v,talk:0,px:pos?.[0],pz:pos?.[1]})
 }
 function state(){
   if(yardCar.driving){const c=yardCar.state;return [c.cx,c.cz,c.yaw,0,1]}
   return [x,z,seat?seatHeading:facing,seat,0]
 }
 function publish(){
   if(!link()||ws.bufferedAmount>8000)return
   const s=state()
   s[2]=Math.atan2(Math.sin(s[2]),Math.cos(s[2]))
   const msg=JSON.stringify(s.map(n=>Math.round(n*100)/100))
   if(lastSend!==msg){ws.send(msg);lastSend=msg}
 }
 function receive(data){
   lastSeen=Date.now()
   if(data==='!')return
   if(typeof data!=='string'){
     const b=new Uint8Array(data),p=others.get(b[0])
     if(p?.voice===2&&voice.mode){p.talk=performance.now()+390;voice.play(b)}
     return
   }
   const [kind,id,val,...meta]=JSON.parse(data)
   if(kind==='arrival'){window.yardArrival?.(id);return}
   if(kind==='chat'){yardChat.message(id,val,id===guest.id);return}
   if(kind==='chatError'){yardChat.fail(id);return}
   if(kind==='garden'){garden.receive(id,val,...meta);return}
   if(kind==='world'){world(id,val);return}
   if(kind==='sound'){yardSound.shared(id,val);return}
   if(kind==='busy'){claim=false;notice(visitors[id-1]+' 正在开车');return}
   if(kind==='petBusy'){notice('它正和别人互动，请稍等');return}
   if(kind==='keys'){
     claim=false;driver=id
     yardCar.remote(val,true)
     if(album>=0)parkCar()
     else yardCar.enter(true)
     return
   }
   if(kind==='full'){phase='院内已满';refresh();return}
   if(kind==='hello'){
     online=true;retry=0;lastSend=''
     if(id!==guest.id){guest.dispose();guest=makeGuest(id,true)}
     for(const u of val)add(u.id,u.pos,u.voice)
     if(first&&Math.hypot(x-8.04,z-17.63)<.05&&id>1&&idx===0&&!location.hash&&!seat&&!yardCar.driving&&!route.length){
       const starts=[[8.04,17.63],[10.52,17.95],[9.65,16.2],[8.3,16.5],[10.45,16.57],[9.58,18.34],[8.63,18.28],[9,15.94]]
       const [i,j]=starts[id-1]
       if(room(i,j)){x=prevX=i;z=prevZ=j;idx=-1;walkMenu();a=facing=Math.atan2(9.2-x,z-17.58)}
     }
     first=false;publish();ws.send('["sync"]')
   }else if(kind==='join'){add(id);if(!window.yardArrival)notice(visitors[id-1]+' 进院了')}
   else if(kind==='leave')remove(id)
   else if(kind==='taken'){release();sit();notice('凳子有人了，已换小板凳')}
   else if(kind==='voice'){
     const p=others.get(id);if(!p)return
     if(!p.voice&&val&&voice.mode)notice(visitors[id-1]+' 加入语音')
     p.voice=val;if(val!==2){p.talk=0;voice.clear(id)}
   }else if(kind==='move'){const p=others.get(id);if(p)p.pos=val;return}
   refresh()
 }
 function close(reconnect){
   yardChat.connect(false)
   garden.disconnected()
   clearTimeout(timer);clearInterval(pulse);clearInterval(clockTimer)
   if(shared){
     shared=false;driver=clock=0;claim=false
     if(yardCar.driving)yardCar.exit(true,true)
     yardLife.solo();yardSound.resetShared();$('ride').textContent='上车'
   }
   const old=ws;ws=null;online=false;old?.close()
   for(const id of others.keys())remove(id)
   if(voice.mode||voice.loading)voice.end()
   if(phase!=='院内已满')phase=endpoint?'重连中':'单人'
   refresh()
   if(reconnect&&!document.hidden&&endpoint)timer=setTimeout(async()=>{
     if(!local){
       try{
         const r=await fetch('/yard/access',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"op":"status"}'})
         if(r.ok&&!(await r.json()).valid){location.reload();return}
       }catch{}
     }
     connect()
   },Math.min(30000,1800*2**retry++)+Math.random()*600)
 }
 function connect(){
   clearTimeout(timer)
   if(!endpoint||document.hidden||ws)return
   let s
   try{s=ws=new WebSocket(endpoint);s.binaryType='arraybuffer'}catch{close(true);return}
   lastSeen=Date.now()
   s.onmessage=e=>{if(s===ws)receive(e.data)}
   s.onclose=s.onerror=()=>{if(s===ws)close(true)}
   pulse=setInterval(()=>{
     if(Date.now()-lastSeen>33000)close(true)
     else if(link())ws.send('?')
   },14000)
 }
 document.addEventListener('visibilitychange',()=>document.hidden?close(false):connect())
 window.addEventListener('pagehide',()=>close(false))
 window.addEventListener('pageshow',connect)
 window.addEventListener('online',connect)
 function frame(dt,t){
   const driving=yardCar.driving;if(shared&&!driving)yardCar.interpolate(dt)
   if(!Number.isFinite(prevX)){prevX=x;prevZ=z;facing=a}
   const dx=x-prevX,dz=z-prevZ,r=Math.hypot(dx,dz)
   prevX=x;prevZ=z
   if(!seat&&!driving&&r>.0001&&r<.85){
     facing=Math.atan2(dx,-dz);lastWalk=t+150
   }else if(!seat&&t>lastWalk)facing=a
   if(t-shot>86){publish();shot=t}
   if(!$('lounge').hidden&&t-lastRefresh>290){refresh();lastRefresh=t}
   for(const p of others.values()){
     if(!p.pos)continue
     const [u,v,b,s,d]=p.pos,dist=Math.hypot(u-p.px,v-p.pz)
     const walk=dist<3&&dist>.028
     if(!Number.isFinite(dist)||dist>3||s){p.px=u;p.pz=v}
     else {const k=1-Math.exp(-dt*14);p.px+=(u-p.px)*k;p.pz+=(v-p.pz)*k}
     p.actor.update(p.px,p.pz,b,s,d,walk,p.voice,p.talk>t,dt,true)
   }
   let show=third&&!driving
   if(!driving){
     const floor=elev(x,z)
     if(show){
       const dirX=-Math.sin(a),dirZ=Math.cos(a)
       const tilt=T.MathUtils.clamp(.31-pitch,-.21,1.13),horizontal=Math.cos(tilt)
       let range=(innerWidth>innerHeight?3.16:2.44)*horizontal
       // Shorten the boom near walls, trees and the parked car.
       for(let d=.34;d<range;d+=.09){
         const u=x+d*dirX,v=z+d*dirZ
         if(u<1.27-v*.061&&!passage(u,v)||u>W-.28||v<.35||v>25.07||yardCar.occupied(u,v)||
           obs.some(([ox,oz,r])=>Math.hypot(u-ox,v-oz)<r*.63&&Math.hypot(x-ox,z-oz)>r+.1&&Math.hypot(ox-9.63,oz-20.57)>1.21)){
           range=d-.06;break
         }
       }
       if(range<.84)show=false
       else{
         const aim=floor+(seat?.82:1.09)
         cam.position.set(x+dirX*range,Math.max(.49,aim+Math.tan(tilt)*range),z+dirZ*range)
         cam.lookAt(x,aim,z)
       }
     }
     if(!show){cam.position.set(x,seat?floor+1.075:y,z);cam.rotation.set(pitch,-a,0,'YXZ')}
   }
   guest.update(x,z,seat?seatHeading:facing,seat,0,lastWalk>t,voice.mode,myTalk>t,dt,show)
   for(const p of others.values())if(p.actor.group.visible&&Math.hypot(p.px-cam.position.x,p.pz-cam.position.z)<.42)p.actor.group.visible=false
 }
 function preset(i){
   release();view(i===0||i===1);lastWalk=0;first=false
 }
 function start(){
   if(!Number.isFinite(facing))facing=a
   view(third);phase=endpoint?'连接中':'单人';refresh();connect()
 }
 return {start,frame,send,ride,parkCar,get shared(){return shared},get driver(){return driver},release,pick,preset,get seated(){return seat},get count(){return others.size+1},get others(){return others},get connected(){return online},get voice(){return voice},get guest(){return guest}}
})()
