const garden=(()=>{
 bedObstacles(obs)
 const {sin,cos,PI,max,min}=Math,tau=PI*2,up=new V(0,1,0)
 let rng=34
 const rnd=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296)
 const tint=new T.Color(),lit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Bake leaves, fruit and stalks into one draw per plot. Keep revisions independent.
 const round=new T.SphereGeometry(1,10,7),pole=new T.CylinderGeometry(.76,1,1,6),block=new T.BoxGeometry()
 const quat=new T.Quaternion(),mx=new T.Matrix4(),scale=new V(),tmp=new V()
 function batch(){
   const vs=[],cs=[],ix=[],uv=[]
   function pt(v,c,g=1){
     vs.push(v.x,v.y,v.z);tint.set(c).multiplyScalar(g);cs.push(tint.r,tint.g,tint.b)
   }
   function add(geom,pos,s,c,q=null){
     const k=vs.length/3,{position:p}=geom.attributes
     mx.compose(pos,q||quat.identity(),scale.set(...s))
     for(let i=0;i<p.count;i++){
       tmp.fromBufferAttribute(p,i)
       const light=.83+.25*tmp.y
       pt(tmp.applyMatrix4(mx),c,light)
     }
     if(geom===block)uv.push(...geom.attributes.uv.array)
     for(const i of geom.index.array)ix.push(k+i)
   }
   function stem(a,b,r,c){add(pole,a.clone().lerp(b,.5),[r,a.distanceTo(b),r],c,quat.setFromUnitVectors(up,b.clone().sub(a).normalize()))}
   function ball(a,r,c,h=1,q=null){add(round,a,[r,r*h,r],c,q)}
   function blade(o,dir,side,bow,w,c,petal=false){
     // A curved lamina with a pale midrib, folded tips and uneven margins.
     let k=vs.length/3
     for(let j=0;j<=6;j++){
       const v=j/6,l=Math.pow(max(0,sin(PI*v)),petal?.45:.75)*w*(petal?.52+v:.86+.16*v)
       for(let b=-1;b<=1;b++){
         const a=o.clone().addScaledVector(dir,v).addScaledVector(side,l*b)
         a.y+=bow*sin(v*PI)+l*(b===0?.21:(j%2?-.09:.08))
         pt(a,c,(petal?.65+.54*v:.42+v*.68)*(b===0?1.38:1))
         if(b<1&&j<6)ix.push(k,k+1,k+3,k+1,k+4,k+3)
         k++
       }
     }
   }
   function leaf(o,a,l,w,dh,c,arch){blade(o,new V(l*cos(a),dh,l*sin(a)),new V(-sin(a),0,cos(a)),arch,w,c)}
   function bake(material=lit){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(vs,3))
     g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
     if(uv.length===2*vs.length/3)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setIndex(ix);g.computeVertexNormals()
     const m=mesh(g,material);m.receiveShadow=m.castShadow=true
     return m
   }
   return {add,stem,ball,blade,leaf,bake}
 }
 const root=batch(),masonry=batch()
 function earth(){
   const c=document.createElement('canvas');c.width=640;c.height=470
   const g=c.getContext('2d'),im=g.createImageData(640,470)
   for(let j=0;j<470;j++)for(let i=0;i<640;i++){
     let v=sin(j*.056+sin(i*.039)*.33+sin(i*.103)*.15)
     let k=(i+640*j)*4,light=(.7+.18*v+.07*sin(i*.034+j*.06)+rnd()*.43)*min(1,.46+min(i,640-i,j,470-j)*.027)
     im.data.set([108*light,73*light,48*light,255],k)
   }
   g.putImageData(im,0,0)
   for(let i=0;i<9500;i++){
     const x=rnd()*640,y=rnd()*470,r=.4+rnd()**4*4.3
     g.fillStyle='#29150c87';g.fillRect(x,y,r*1.6,r)
     g.fillStyle=rnd()<.83?'#c18c5f88':'#fbe2af94';g.fillRect(x,y-1,r,r*.52)
   }
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   return tex
 }
 const soil=earth(),surfaces=[],labels=[]
 function label(text,i){
   const c=document.createElement('canvas');c.width=384;c.height=150
   const ctx=c.getContext('2d')
   ctx.fillStyle='#dfbc85';ctx.fillRect(0,0,384,150)
   for(let n=0;n<250;n++){
     ctx.fillStyle=rnd()<.5?'#7843201e':'#ffe79b30';ctx.fillRect(rnd()*384,rnd()*150,rnd()*176,1+rnd()*3)
   }
   ctx.strokeStyle='#7e4f29';ctx.lineWidth=7;ctx.strokeRect(3,3,378,144)
   ctx.font='bold 84px KaiTi,SimSun,serif';ctx.textAlign='center';ctx.fillStyle='#462716'
   ctx.fillText(text,192,103)
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
   const [u,v]=gardenBeds[i],d=i<3?1:-1
   const sign=mesh(new T.PlaneGeometry(.49,.195),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),u-.79,.445,v+d*.7)
   sign.rotation.set(-.29,d>0?-1.07:-2.10,0,'YXZ')
   return sign
 }
 const names=['空地','番茄','小白菜','格桑花','向日葵']
 for(const [i,[u,v]] of gardenBeds.entries()){
   shadow(u,v,3.94,2.83,.84,.014)
   const bed=box(new T.MeshLambertMaterial({map:soil}),u,.095,v,2.12,.187,1.50)
   bed.receiveShadow=true;surfaces.push(bed)
   for(const s of [-1,1]){
     for(let j=0;j<8;j++)masonry.add(block,new V(u-1.01+j*.289,.097,v+.794*s),[.281,.182+rnd()*.035,.116],[0x994d37,0xab634b,0x824534,0xa6664e][~~(rnd()*4)],quat.setFromAxisAngle(up,.06*rnd()-.03))
     for(let j=0;j<5;j++)masonry.add(block,new V(u+1.108*s,.094,v-.58+j*.29),[.113,.18+rnd()*.04,.282],rnd()<.5?0xa26244:0x864335)
   }
   for(let n=0;n<125;n++){
     const o=new V(u+(rnd()-.5)*2.08,.185,v+(rnd()-.5)*1.44)
     root.add(round,o,[.01+.028*rnd(),.009+rnd()*.019,.022],rnd()<.92?0x674026:0x98856b)
   }
   root.stem(new V(u-.79,.14,v+(i<3?.7:-.7)),new V(u-.79,.36,v+(i<3?.7:-.7)),.024,0x855332)
 }
 for(let j=0;j<18;j++){
   const u=5.73+j*.497
   masonry.add(block,new V(u,.009,4.18+rnd()*.13-.065),[.41+rnd()*.06,.025,.6+rnd()*.12],rnd()<.5?0xb1a28c:0xa19680,quat.setFromAxisAngle(up,.14*rnd()-.07))
   for(let s of [-1,1])for(let n=0;n<4;n++){
     const o=new V(u+rnd()*.4,0,4.18+s*(.36+.12*rnd()))
     for(let j=0;j<7;j++)root.leaf(o,rnd()*tau,.09*rnd(),.009,rnd()*.12,0x57712e,.045)
   }
 }
 root.bake()
 const tile=document.createElement('canvas');tile.width=tile.height=192
 const brush=tile.getContext('2d'),grain=brush.createImageData(192,192)
 for(let row=0;row<192;row++)for(let col=0;col<192;col++){
   const edge=min(row,col,191-row,191-col),l=214+54*rnd()+14*sin(row*.08+sin(col*.14))*sin(.09*col)-max(0,5-edge)*12-rnd()**18*78
   grain.data.set([l,l,l,255],(row*192+col)*4)
 }
 brush.putImageData(grain,0,0)
 const stone=new T.CanvasTexture(tile);stone.colorSpace=T.SRGBColorSpace
 masonry.bake(new T.MeshLambertMaterial({map:stone,vertexColors:true}))

 function grow(i,seed,stage,progress){
   const [u,v]=gardenBeds[i],b=batch()
   rng=i*7715+seed*505+6
   const green=()=>[0x31632a,0x4d862e,0x57872a,0x2e702d][Math.floor(rnd()*4)]
   function bloom(o,r,sunflower){
     const normal=new V(rnd()-.91,sunflower?.36+rnd()*.55:1,(i<3?1:-1)*(.35+rnd()*.71)).normalize()
     const across=normal.clone().cross(up).normalize(),other=normal.clone().cross(across)
     const n=sunflower?21:8,color=sunflower?0xffb604:[0xee477d,0xff96ba,0xfff9ef,0xd23866][~~(rnd()*4)]
     for(let k=0;k<n;k++){
       const a=k*tau/n,dir=across.clone().multiplyScalar(cos(a)).addScaledVector(other,sin(a))
       b.blade(o,dir.clone().multiplyScalar(r*(.86+rnd()*.21)).addScaledVector(normal,r*(rnd()*.28-.1)),dir.cross(normal),-.07*r,r*(sunflower?.135:.34),color,true)
     }
     b.ball(o.clone().addScaledVector(normal,r*.084),r*(sunflower?.42:.208),sunflower?0x623310:0xffad09,.43,quat.setFromUnitVectors(up,normal))
     if(sunflower)for(let j=0;j<24;j++){
       let a=j*tau/24
       b.ball(o.clone().addScaledVector(normal,r*.16).addScaledVector(across,.37*r*cos(a)).addScaledVector(other,.37*r*sin(a)),.007,0xc68422)
     }
   }
   const cols=seed===2?5:seed===3?6:3,rows=seed===2||seed===3?3:2
   for(let col=0;col<cols;col++)for(let row=0;row<rows;row++){
     const base=new V(u+(col+.5-cols/2)*2/cols+rnd()*.065-.03,.188,v+(row+.5-rows/2)*1.36/rows+rnd()*.06-.03)
     const f=.82+rnd()*.32,angle=rnd()*tau,sz=f*(stage===2?1:.15+progress*.85)
     if(stage===0||seed===2){
       const r=.224*(stage?sz:f*(.17+progress*.9))
       for(let j=0;j<(stage?14:5);j++){
         const a=angle+j*2.4,t=j/14
         b.leaf(base,a,r*(1-t*.84),r*(.42-.12*t),r*(.52+t*.95),t>.65?0x99bd42:green(),r*(.31-.23*t))
         b.stem(base,new V(base.x+.44*r*cos(a)*(1-t),base.y+r*(.53+t*.4),base.z+.44*r*sin(a)*(1-t)),r*.045,0xbfdb78)
       }
       continue
     }
     const ht=sz*(seed===1?.92:seed===4?1.18:.57),tip=base.clone().add(new V(rnd()*.16-.08,ht,rnd()*.15-.075))
     b.stem(base,tip,seed===3?.005:.014,0x537327)
     if(seed===1)b.stem(base.clone().add(new V(0,0,.04)),base.clone().add(new V(.02,1.08,.06)),.014,0xa07641)
     for(let j=0;j<10;j++){
       let a=angle+j*2.4,p=base.clone().lerp(tip,.2+j*.077)
       const r=sz*(seed===3?.15:.268)*(1-j*.033),c=green()
       b.leaf(p,a,r,seed===3?.018:seed===1?.046:r*.41,-r*.24,c,r*.42)
       if(seed===1&&j%2===0){
         const end=p.clone().add(new V(.18*sz*cos(a),.02,.18*sz*sin(a)))
         b.stem(p,end,.007,c)
         for(let q of [-1,1])b.leaf(end,a+q*.9,.125*sz,.041*sz,-.025,c,.052)
         if(progress>=.66&&j>0){
           const fruit=stage===2?(j===8?0xff9324:0xe73516):progress>=.9?0xe8a531:0x82aa38
           b.ball(end.clone().add(new V(0,-.054,0)),.069*f*(.52+1.44*(progress-.66)),fruit,.92)
           for(let s=0;s<5;s++)b.leaf(end,tau*s/5,.052,.012,-.008,0x345924,.014)
         }
       }
     }
     if(seed>=3&&progress>=.68&&stage<2)b.ball(tip,(seed===4?.07:.035)*f,0x638d2c,1.3)
     if(stage===2&&seed>=3)bloom(tip,(seed===3?.097:.195)*f,seed===4)
     if(seed===3&&stage===2){
       const end=tip.clone().add(new V(.15*cos(angle),-.14,.15*sin(angle)))
       b.stem(base.clone().lerp(tip,.4),end,.004,green());bloom(end,.078,false)
     }
   }
   return b.bake()
 }
 const offline=location.protocol==='file:'
 let plots=newGarden(),selected=-1,offset=0,online=offline,loaded=offline,awaiting=false,timeout,nextUpdate=0
 if(offline)try{
   const saved=JSON.parse(localStorage.getItem('yard.garden.v1'))
   if(Array.isArray(saved)&&saved.length===6&&saved.every(p=>Array.isArray(p)&&[4,7].includes(p.length)&&p.every(Number.isFinite)&&names[p[0]]&&[0,1,2].includes(p[1]))){
     plots=migrateGarden(saved,Date.now())
     localStorage.setItem('yard.garden.v1',JSON.stringify(plots))
   }
 }catch{}
 const now=()=>Date.now()+offset,models=[],drawn=[]
 const panel=document.createElement('section')
 panel.id='planting';panel.hidden=true;panel.setAttribute('aria-label','打理花园和菜园')
 panel.innerHTML='<div class="plotHead"><button id="prevBed" aria-label="上一块地">‹</button><div><strong id="plotName"></strong><small id="plotState"></small></div><button id="nextBed" aria-label="下一块地">›</button><button id="exitBed" aria-label="收起菜园">×</button></div><div id="seeds"></div>'
 document.body.append(panel)
 const wet=()=>'<svg width="19" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 2Q4.8 11 4.8 15a7.2 7.2 0 0 0 14.4 0Q19.2 11 12 2Z"/><path d="M8 15q0 3 3 3"/></svg>'
 const line=mesh(new T.RingGeometry(.981,1,4,1,PI/4),new T.MeshBasicMaterial({color:0xffde88,side:T.DoubleSide}))
 line.scale.set(1.699,1.26,1);line.rotation.x=-PI/2;line.visible=false
 const splash=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xabeaff,transparent:true,opacity:.85}),110)
 splash.frustumCulled=false;splash.visible=false;scene.add(splash)
 let pour=0
 function water(i){
   const [u,v]=gardenBeds[i]
   splash.position.set(u,.2,v);splash.visible=true;pour=performance.now()
 }
 function frame(t){
   if(t>=nextUpdate){refresh();nextUpdate=t+200}
   if(!splash.visible)return
   const secs=(t-pour)/1000
   splash.visible=secs<1.9
   for(let j=0;j<splash.count;j++){
     const q=(secs*1.83+j*.357)%1
     const u=.68*sin(secs*3.6-q*2.1),v=.51*cos(j*4.29)
     mx.makeScale(.008,.013+q*.026,.008)
     mx.setPosition(u+.24*q*sin(j*75),.04+(1-q*q)*1.34,v*q-.24*(1-q))
     splash.setMatrixAt(j,mx)
   }
   splash.instanceMatrix.needsUpdate=true;dirty=true
 }
 function updateBed(i){
   const [seed]=plots[i],{fraction,wet,ripe}=plantAge(plots[i],now())
   const stage=ripe?2:fraction<.26?0:1
   const progress=Math.floor(fraction*48)/48
   const key=seed+'-'+stage+'-'+progress+'-'+wet
   if(drawn[i]===key)return
   drawn[i]=key
   if(models[i]){scene.remove(models[i]);models[i].geometry.dispose();models[i]=null}
   if(labels[i]){const l=labels[i];scene.remove(l);l.geometry.dispose();l.material.map.dispose();l.material.dispose()}
   if(seed)models[i]=grow(i,seed,stage,progress)
   labels[i]=label(names[seed],i)
   surfaces[i].material.color.set(wet?0x918b86:0xffffff)
   renderer.shadowMap.needsUpdate=true;dirty=true
 }
 let actionKey=''
 function refresh(){
   if(loaded)for(let i=0;i<6;i++)updateBed(i)
   if(selected===-1)return
   if(yardCar.driving||route.length||keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||scroll||Math.hypot(x-gardenBeds[selected][0],z-gardenBeds[selected][1])>12){close();return}
   const [seed,,,rev,,watered]=plots[selected],flower=seed>=3
   const {fraction,wet:moist,ripe,remaining}=plantAge(plots[selected],now())
   const stage=fraction<.26?'幼苗':fraction<.68?'生长中':flower?'含苞':seed===1?'挂果':'长叶'
   const mins=Math.ceil(remaining/60000),duration=mins>=60?Math.floor(mins/60)+'小时'+(mins%60?mins%60+'分':''):mins+'分钟'
   const info=!online?'等待连上院子…':awaiting?'正在打理…':!seed?'离线也会生长 · 选一种种子':ripe?(flower?'花开了 · 可以采花':'成熟了 · 可以收菜'):stage+' '+Math.floor(fraction*100)+'% · 约'+duration+'后'+(flower?'开花':'成熟')
   if($('plotState').textContent!==info)$('plotState').textContent=info
   const key=[selected,rev,seed,moist,ripe,online,awaiting,moist?Math.ceil((watered+wetTime-now())/60000):0].join()
   if(actionKey===key)return
   actionKey=key
   $('plotName').textContent='第'+(selected+1)+'块地 · '+names[seed]
   const actions=$('seeds');actions.replaceChildren()
   const add=(text,action,icon)=>{
     const el=document.createElement('button')
     el.innerHTML=(icon||'')+text
     if(!seed){
       el.setAttribute('aria-label',text)
       el.setAttribute('aria-description','自然生长约 '+growthDays[action]+' 天')
       el.innerHTML+='<small>约 '+growthDays[action]+' 天</small>'
     }
     el.disabled=!online||awaiting||(!ripe&&moist)
     el.onclick=()=>act(action)
     actions.append(el)
   }
   if(seed){
     if(ripe)add(flower?'采花':'收菜','pick')
     else add(moist?'土壤湿润 · 加速生长中':'浇水','water',wet())
   }else for(let s=1;s<=4;s++)add(names[s],s,'<span aria-hidden="true">'+['','🍅','🥬','🌸','🌻'][s]+'</span>')
 }
 function select(i,focus){
   stopWalk();keys={};scroll=0;gathering.release()
   selected=i
   const [u,v]=gardenBeds[i]
   if(focus){
     gathering.preset(9)
     x=u;z=4.18;y=h=1.59;pitch=-.61;a=i<3?0:PI;idx=-1;walkMenu()
   }
   line.position.set(u,.236,v);line.visible=true
   panel.hidden=false;document.body.classList.add('tending');$('hint').hidden=true;dirty=true
   actionKey='';refresh()
 }
 function visit(){select(max(0,plots.findIndex(p=>!p[0])),false)}
 function close(){
   selected=-1;panel.hidden=true;line.visible=false;document.body.classList.remove('tending')
 }
 $('exitBed').onclick=close
 $('prevBed').onclick=()=>select((selected+5)%6,true)
 $('nextBed').onclick=()=>select((selected+1)%6,true)
 function pick(ray){
   let dist=Infinity,idx=-1
   for(let i=0;i<6;i++){
     const [u,v]=gardenBeds[i]
     if(Math.hypot(u-x,v-z)>11)continue
     const hit=ray.intersectObjects([surfaces[i],labels[i],models[i]].filter(Boolean),false)[0]
     if(hit&&hit.distance<dist){dist=hit.distance;idx=i}
   }
   if(idx<0)return false
   if(document.body.classList.contains('hide'))document.body.classList.remove('hide')
   select(idx,true);return true
 }
 function receive(data,time,i,act,id){
   clearTimeout(timeout);awaiting=false;online=true
   offset=time-Date.now();plots=data;loaded=true
   if(i===-1)notice('地块状态已更新，请再试一次')
   if(i>=0){
     if(act==='water')water(i)
     if(offline||id===gathering.guest.id)notice(act==='pick'?'采收完成，可以再种一茬':act==='water'?'已浇水，接下来 6 小时长得更快':'种下了'+names[act])
   }
   refresh()
 }
 function disconnected(){if(!offline){online=false;awaiting=false;clearTimeout(timeout);refresh()}}
 function act(action){
   const i=selected,p=plots[i]
   if(!online||awaiting||i<0)return
   if(idx===9)select(i,true)
   const next=tendPlot(p,action,p[3],now())
   if(!next)return
   if(offline){
     plots[i]=next
     receive(plots,Date.now(),i,action)
     try{localStorage.setItem('yard.garden.v1',JSON.stringify(plots))}catch{notice('仅在本次游玩中保存')}
   }else if(gathering.send(['garden',i,action,p[3]])){
     awaiting=true;refresh()
     timeout=setTimeout(()=>{awaiting=false;refresh();notice('没有收到回复，请稍后再试')},6000)
   }else notice('请等院子重新连上')
 }
 refresh()
 return {frame,visit,close,pick,receive,disconnected}
})()
