let last=performance.now()
function tick(t){
 garden.frame(t)
 if(!dirty&&!route.length&&!scroll&&!Object.values(keys).some(Boolean)&&t-last<32){requestAnimationFrame(tick);return}
 let dt=Math.min(.16,(t-last)/1000);last=t
 yardSound.update()
 if(album<0&&yardCar.driving){
   yardCar.update(dt);yardLife.update(dt)
   gathering.frame(dt,t);sky.position.copy(cam.position);renderer.render(scene,cam);dirty=false
 }else if(album<0){
 let fw=!!(keys.w||keys.arrowup)-!!(keys.s||keys.arrowdown),side=!!keys.d-!!keys.a,turn=!!keys.arrowright-!!keys.arrowleft
 if(turn){a+=turn*dt*1.32;dirty=true}
 if(route.length)advance(dt);if(fw||side||scroll){
 gathering.release()
 const step=dt*(keys.shift?3.62:2.22)/Math.max(1,Math.hypot(fw,side)),ds=scroll*(1-Math.exp(-dt*10))
 scroll-=ds;if(Math.abs(scroll)<.005)scroll=0
 const nx=x+Math.sin(a)*(fw*step+ds)+Math.cos(a)*side*step,nz=z-Math.cos(a)*(fw*step+ds)+Math.sin(a)*side*step
 let steps=Math.max(1,Math.ceil(Math.hypot(nx-x,nz-z)/.07)),dx=(nx-x)/steps,dz=(nz-z)/steps
 for(let b=0;b<steps;b++){if(room(x+dx,z))x+=dx;if(room(x,z+dz))z+=dz}
 if(idx>=0){idx=-1;walkMenu()}dirty=true
 }
 const yy=h+elev(x,z);if(Math.abs(yy-y)>.001){y+=(yy-y)*(1-Math.exp(-dt*13));dirty=true}
 if(dt>0){yardLife.update(dt);dirty=true}if(dirty){cam.position.set(x,y,z);cam.rotation.set(pitch,-a,0,'YXZ');gathering.frame(dt,t);sky.position.copy(cam.position);renderer.render(scene,cam);dirty=false}
 }
 requestAnimationFrame(tick)
}
function openView(){let target={"#garden":9,"#curtain":8,"#porch":3,"#pump":2,"#door":5,"#gate":6,"#home":7}[location.hash];if(target===undefined)reset();else go(target)}
window.addEventListener('hashchange',()=>{openView()})
openView();Promise.all(ready).then(()=>{$('load').remove();yardCar.capture();gathering.start();setTimeout(()=>$('hint').hidden=true,6800);dirty=true;tick(performance.now())}).catch(()=>{$('load').textContent='贴图加载失败，请重新打开文件。'})

