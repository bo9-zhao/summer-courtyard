// The audio clock stops in the background. Keep only one call in flight.
const yardSound=(()=>{
 const button=$('sound'),Context=window.AudioContext||window.webkitAudioContext
 const key='summer-courtyard-muted',random=(lo,hi)=>lo+Math.random()*(hi-lo)
 let ctx,active,muted=false,loaded=false,request=null,lastVoice=null,lastAt=-Infinity,quiet=0
 let birdAt=0,dogAt=0,crowAt=0,lastBird=-1,nextRooster=2,nextDog=Math.floor(Math.random()*2)
 const clips={},birds=['twig','leaf','tree','bough']
 const perches=[[5.93,11.15],[11.48,9.76],[9.1,19.18],[12,8.23]]
 const levels={dog:.61,pup:.42,crow:.32,twig:.15,leaf:.12,tree:.17,bough:.14}
 try{muted=localStorage.getItem(key)==='1'}catch{}
 // Independent, slightly irregular deadlines. Play only the most overdue
 // call, with a quiet gap after the previous sound. Never replay a backlog.
 function planEntry(t){
   dogAt=t+random(.8,1.3)
   crowAt=t+random(6,7.5)
   birdAt=t+random(12,14)
 }
 function paint(){
   const on=!muted&&ctx?.state==='running'
   button.setAttribute('aria-pressed',String(on))
   button.title=on?'静音':'开启院子声音'
 }
 function leave(){
   request=null
   if(active){active.src.stop();active=null}
   if(ctx){quiet=ctx.currentTime+1;ctx.suspend().catch(()=>{})}
 }
 function wake(){
   if(!Context||muted||document.hidden||album>=0)return
   try{
     if(!ctx){
       ctx=new Context()
       ctx.onstatechange=paint
       paint()
       planEntry(ctx.currentTime)
       Promise.all(Object.entries(yardClips).map(([name,b64])=>new Promise(resolve=>{
         const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
         ctx.decodeAudioData(bytes.buffer,b=>{clips[name]=b;resolve()},()=>resolve())
       }))).then(()=>{loaded=true})
     }
     if(ctx.state!=='running')ctx.resume().catch(()=>{})
   }catch{button.hidden=true}
 }
 button.hidden=!Context
 paint()
 button.onclick=()=>{
   muted=!muted && ctx?.state==='running'
   paint()
   try{localStorage.setItem(key,muted?'1':'0')}catch{}
   if(muted)leave()
   else{
     if(ctx)planEntry(ctx.currentTime)
     wake();paint()
   }
 }
 function unlock(e){if(!button.contains(e.target)&&(!ctx||ctx.state!=='running'))wake()}
 for(const event of ['pointerdown','pointerup','touchend','click','keydown'])window.addEventListener(event,unlock,{capture:true,passive:true})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else if(ctx)wake()})
 window.addEventListener('pagehide',leave)
 window.addEventListener('pageshow',()=>{if(ctx)wake()})
 function position(t){
   const {who,gain,pan,level}=active
   const dx=who.i-x,dz=who.j-z,d=Math.hypot(dx,dz)
   gain.gain.setTargetAtTime((document.body.classList.contains("voiceOn")?.24:1)*level/(1+(who.isDog===undefined ? .084 : .045)*Math.max(0,d-2)),t,.035)
   if(pan)pan.pan.setTargetAtTime(.47*(dx*Math.cos(a)+dz*Math.sin(a))/Math.max(1,d),t,.09)
 }
 function play(name,who,t,rate){
   if(!clips[name])return
   const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.()
   src.buffer=clips[name];src.playbackRate.value=rate
   gain.gain.value=0;src.connect(gain)
   if(pan)gain.connect(pan).connect(ctx.destination)
   else gain.connect(ctx.destination)
   active={src,who,gain,pan,level:levels[name],name}
   position(t)
   src.onended=()=>{if(active?.src===src)active=null;src.disconnect();gain.disconnect();pan?.disconnect()}
   src.start(t)
   quiet=t+src.buffer.duration/rate+(t<4?3.1:random(3.5,5.5))
 }
 function answer(p){
   wake()
   if(!ctx||muted||document.hidden)return
   const t=ctx.currentTime
   // A new tap replaces a pending response. Don't stack or cut off animal calls.
   if(lastVoice===p&&t-lastAt<(p.isDog?2:4))return
   request={p,at:t+.14}
   if(active&&birds.includes(active.name)&&!active.fading){
     active.fading=true
     active.gain.gain.setTargetAtTime(0,t,.025)
     active.src.stop(t+.13)
   }
 }
 function voice(p,t){
   lastVoice=p;lastAt=t
   if(p.isDog){
     play(p.id===0?'dog':'pup',p,t,random(.92,1.04))
     nextDog=1-p.id;dogAt=t+random(16,23)
   }else{
     play('crow',p,t,p.id===2?.96:1.04)
     nextRooster=5-p.id;crowAt=t+random(24,35)
   }
 }
 function resetShared(){
   request=null
   if(active){active.src.stop();active=null}
   if(ctx)planEntry(ctx.currentTime)
 }
 function shared(id,rate){
   if(!loaded||muted||ctx.state!=='running'||document.hidden||album>=0)return
   const p=yardLife.pets[id],perch=perches[id-4]
   const who=p||{i:perch[0],j:perch[1]},name=p?['dog','pup','crow','crow'][id]:birds[id-4]
   if(active){
     active.gain.gain.setTargetAtTime(0,ctx.currentTime,.022)
     active.src.stop(ctx.currentTime+.1)
   }
   play(name,who,ctx.currentTime+.1,rate)
 }
 let entered=false
 function update(){
   // Try once when the scene is ready. Touch/keyboard listeners resume
   // automatically if the browser requires an explicit user gesture.
   if(!entered&&album<0&&!document.hidden){entered=true;if(!ctx)wake()}
   if(!loaded||muted||ctx.state!=='running'||document.hidden)return
   const t=ctx.currentTime
   if(album>=0){leave();return}
   if(active){if(!active.fading)position(t);return}
   if(gathering.shared)return
   if(request){
     if(t>=request.at){voice(request.p,t);request=null}
     return
   }
   if(t<quiet)return
   const due=Math.min(dogAt,crowAt,birdAt)
   if(t<due)return
   const pets=yardLife.pets
   if(due===dogAt){
     const candidates=pets.filter(p=>p.isDog&&!p.pet&&!p.wantPet)
     if(candidates.length)voice(candidates.find(p=>p.id===nextDog)||candidates[0],t)
     else dogAt=t+3
   }else if(due===crowAt){
     voice(pets[nextRooster],t)
   }else{
     lastBird=(lastBird+1+Math.floor(Math.random()*3))%birds.length
     const [i,j]=perches[lastBird]
     play(birds[lastBird],{i,j},t,random(.92,1.05))
     birdAt=t+random(10,15)
   }
 }
 return {answer,update,shared,resetShared}
})()
