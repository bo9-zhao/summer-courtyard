// The audio clock stops in the background. Keep only one call in flight.
const yardSound=(()=>{
 const button=$('sound'),Context=window.AudioContext||window.webkitAudioContext
 const key='summer-courtyard-muted',random=(lo,hi)=>lo+Math.random()*(hi-lo)
 let ctx,active,muted=false,loaded=false,request=null,lastDog=-Infinity,quiet=0
 let birdAt=0,dogAt=0,crowAt=0,lastBird=-1,nextRooster=2
 const clips={},birds=['twig','leaf','tree','bough']
 const perches=[[5.93,11.15],[11.48,9.76],[9.1,19.18],[12,8.23]]
 const levels={dog:.34,pup:.22,crow:.14,twig:.15,leaf:.12,tree:.17,bough:.14}
 try{muted=localStorage.getItem(key)==='1'}catch{}
 function paint(){
   button.setAttribute('aria-pressed',String(!muted))
   button.title=muted?'开启院子声音':'静音'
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
       birdAt=random(.7,1.6);dogAt=random(10,15);crowAt=random(25,36)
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
   muted=!muted;paint()
   try{localStorage.setItem(key,muted?'1':'0')}catch{}
   if(muted)leave()
   else{wake();if(ctx)birdAt=ctx.currentTime+.55}
 }
 function unlock(e){if(!button.contains(e.target)&&(!ctx||ctx.state!=='running'))wake()}
 for(const event of ['pointerdown','touchend','click','keydown'])window.addEventListener(event,unlock,{capture:true,passive:true})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else if(ctx)wake()})
 window.addEventListener('pagehide',leave)
 window.addEventListener('pageshow',()=>{if(ctx)wake()})
 function position(t){
   const {who,gain,pan,level}=active
   const dx=who.i-x,dz=who.j-z,d=Math.hypot(dx,dz)
   gain.gain.setTargetAtTime(level/(1+.084*Math.max(0,d-2)),t,.09)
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
   quiet=t+src.buffer.duration/rate+random(5,8)
 }
 function answer(p){
   wake()
   if(!ctx||muted||document.hidden||ctx.currentTime-lastDog<5)return
   const t=ctx.currentTime
   request={p,at:t+random(.18,.36)}
   if(active&&!active.fading){
     active.fading=true
     active.gain.gain.setTargetAtTime(0,t,.028)
     active.src.stop(t+.15)
   }
 }
 function bark(p,t){
   play(p.id===0?'dog':'pup',p,t,random(.92,1.04))
   lastDog=t;dogAt=t+random(36,63)
 }
 function update(){
   if(!loaded||muted||ctx.state!=='running'||document.hidden)return
   const t=ctx.currentTime
   if(album>=0){leave();return}
   if(active){if(!active.fading)position(t);return}
   if(request){
     if(t>=request.at){bark(request.p,t);request=null}
     return
   }
   if(t<quiet)return
   const due=Math.min(dogAt,crowAt,birdAt)
   if(t<due)return
   const pets=yardLife.pets
   if(due===dogAt){
     const candidates=pets.filter(p=>p.isDog&&!p.pet&&!p.wantPet)
     if(candidates.length)bark(candidates[Math.floor(Math.random()*candidates.length)],t)
     else dogAt=t+10
   }else if(due===crowAt){
     play('crow',pets[nextRooster],t,nextRooster===2?.96:1.04)
     nextRooster=5-nextRooster;crowAt=t+random(78,125)
   }else{
     lastBird=(lastBird+1+Math.floor(Math.random()*3))%birds.length
     const [i,j]=perches[lastBird]
     play(birds[lastBird],{i,j},t,random(.92,1.05))
     birdAt=t+random(12,22)
   }
 }
 return {answer,update}
})()

