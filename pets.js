// Four articulated animals. +X is forward, with the feet on the local ground plane.
const yardLife=(()=>{
const PI=Math.PI,TAU=2*PI,{sin,cos,hypot,atan2,abs,min,max}=Math,clamp=T.MathUtils.clamp
let seed=12756
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const animalMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function group(parent,x=0,y=0,z=0){let g=new T.Group;parent.add(g);g.position.set(x,y,z);return g}
function batch(parent){
 const p=[],c=[],idx=[],n=[]
 function vertex(v,normal,color,light=1){
   p.push(v.x,v.y,v.z);n.push(normal.x,normal.y,normal.z);c.push(color.r*light,color.g*light,color.b*light)
 }
 function grid(u,v,fn,tone,hair){
  const start=p.length/3
  for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){
   let [vec,norm]=fn(i/u,j/v),col=new T.Color(typeof tone==='function'?tone(vec,norm,i/u,j/v):tone)
   vertex(vec,norm,col,(.61+.34*norm.y+.095*norm.x)*(.84+.26*random()))
   let k=start+i*(v+1)+j
   if(i*j)idx.push(k-v-2,k-1,k,k-v-2,k,k-v-1)
  }
  if(hair)for(let h=0;h<hair[0];h++){
    let s=.04+.92*random(),t=random(),[v0,N]=fn(s,t)
    let M=new V(...hair[2]).normalize().addScaledVector(N,.35).normalize(),w=new V().crossVectors(N,M).normalize()
    let length=hair[1]*(.35+.75*random()),width=length*(.035+.09*random())
    let tip=v0.clone().addScaledVector(M,length).addScaledVector(w,width*(random()*3-1.5))
    let col=new T.Color(typeof tone==='function'?tone(v0,N,s,t):tone)
    const k=p.length/3,l=(.43+.50*random())*(.84+.32*N.y)
    vertex(v0.clone().addScaledVector(w,-width),N,col,l);vertex(v0.clone().addScaledVector(w,width),N,col,l);vertex(tip,N,col,l*1.35)
    idx.push(k+1,k,k+2)
  }
 }
 function oval(tone,x,y,z,rx,ry,rz,tilt=0,hair=null,turn=0){
  let rot=new T.Quaternion().setFromEuler(new T.Euler(0,turn,tilt,'YXZ')),center=new V(x,y,z)
  let res=rx+ry+rz>.19?13:8
  grid(res,res*2,(u,v)=>{
    let a=PI*(u-.5),b=TAU*v,l=cos(a)*cos(b),m=sin(a),q=cos(a)*sin(b)
    return [new V(rx*l,ry*m,rz*q).applyQuaternion(rot).add(center),new V(l/rx,m/ry,q/rz).normalize().applyQuaternion(rot)]
  },tone,hair)
 }
 // Catmull-Rom sections [x,y,depth,radius in profile,half-width].
 function sweep(tone,sections,hair=null,res=12){
  let curve=new T.CatmullRomCurve3(sections.map(d=>new V(...d.slice(0,3))),false,'catmullrom',.48)
  let widths=new T.CatmullRomCurve3(sections.map(d=>new V(d[3],d[4]||d[3],0)),false,'catmullrom',.48)
  grid((sections.length-1)*3,res,(u,v)=>{
   const d=curve.getTangent(u),y=new V(-d.y,d.x,0).normalize(),z=new V().crossVectors(d,y),r=widths.getPoint(u),a=-v*TAU
   let center=curve.getPoint(u),vec=center.addScaledVector(y,cos(a)*r.x).addScaledVector(z,sin(a)*r.y)
   let norm=y.multiplyScalar(cos(a)/max(.001,r.x)).addScaledVector(z,sin(a)/max(.001,r.y)).addScaledVector(d,(u<.08?-1:u>.92?1:0)*17).normalize()
   return [vec,norm]
  },tone,hair)
 }
 function done(){
   const g=new T.BufferGeometry()
   for(let [k,a] of [['position',p],['normal',n],['color',c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3))
   g.setIndex(idx);const obj=new T.Mesh(g,animalMat);obj.receiveShadow=true;parent.add(obj);return obj
 }
 return {oval,sweep,done}
}
function shade(g,x,z,l,w,opacity){
 let m=new T.Mesh(new T.PlaneGeometry(l,w),new T.MeshBasicMaterial({map:sh,transparent:true,opacity,depthWrite:false,color:0x544338}))
 m.position.set(x,.015,z);m.rotation.x=-PI/2;g.add(m);return m
}
// Pool the contact shadows and project the torso and head along the yard sunlight.
function shadowRig(g,isDog){
 const rig=group(scene)
 const body=shade(rig,0,0,isDog?1.4:.65,isDog?.69:.41,.74)
 const face=shade(rig,0,0,isDog?.67:.31,isDog?.52:.23,.69)
 return (i,j,yaw,size,look,dip)=>{
  rig.position.set(i,g.position.y,j)
  const place=(m,h,offset)=>{
   m.position.set(size*(.5*h+offset*cos(yaw)),.012,size*(.286*h+offset*sin(yaw)))
   m.rotation.set(-PI/2,-yaw,0,'YXZ');m.scale.setScalar(size)
  }
  place(body,isDog?.47:.255,0)
  place(face,isDog?.69+look*.04-.19*dip:.47-.32*dip,isDog?.46:.19)
 }
}
function segment(g,color,ra,rb,fluff=0){
 let b=batch(g);b.sweep(color,[[0,0,0,ra*.86],[0,-.25,0,ra],[0,-.87,0,rb],[0,-1,0,rb*.7]],fluff?[90,fluff,[-.3,-1,0]]:null)
 let m=b.done()
 return (x,y,X,Y,z)=>{m.position.set(x,y,z);m.rotation.z=atan2(X-x,y-Y);m.scale.y=hypot(X-x,Y-y)}
}
function dog(g,pup){
 const honey=pup?0xb87437:0xce9047,amber=pup?0x83431c:0x9f5c2d,light=pup?0xffe2ab:0xe8b875,
   bib=pup?0xfff0cd:0xf6d7a2,ink=0x1b110f,fur=pup?0x34251f:0xb57937
 const back=(v,n)=>n.y<-.56?light:n.y>(pup?-.04:.52)?fur:honey
 const body=group(g),head=group(body,.355,.673),tail=group(body,-.315,.525)
 let b=batch(body)
 b.sweep(back,[[-.38,.47,0,.009],[-.328,.477,0,.102,.093],[-.215,.49,0,.134,.119],[-.065,.484,0,.123,.113],[.11,.462,0,.165,.141],[.22,.47,0,.172,.143],[.301,.483,0,.13,.114],[.35,.495,0,.007]], [2600,pup?.026:.054,[-1,-.45,0]],26)
 b.sweep((v,n)=>n.x>.54?bib:n.x<-.3?fur:honey,[[.167,.428,0,.08],[.204,.503,0,.159,.133],[.253,.581,0,.137,.119],[.326,.67,0,.096,.098],[.37,.698,0,.052]], [1800,pup?.031:.076,[-.24,-1,0]],22)
 b.oval(bib,.316,.476,0,.064,.126,.093,-.12,[840,pup?.025:.063,[-.3,-1,0]])
 b.done()
 b=batch(tail)
 b.sweep((v,n,t)=>pup?(t>.68?bib:fur):(n.y<.15?light:honey),pup?[[0,0,0,.022],[-.085,.075,0,.05],[-.116,.188,0,.052],[-.05,.259,0,.049],[.053,.229,0,.04],[.082,.166,0,.012]]:[[0,0,0,.032],[-.084,.024,0,.049,.038],[-.202,.063,0,.061,.037],[-.327,.116,0,.058,.033],[-.436,.187,0,.023],[-.486,.225,0,.002]], [910,pup?.035:.091,[-.68,-1,0]])
 b.done()
 b=batch(head)
 b.oval((v,n)=>n.y<-.29?light:pup&&n.y>.52?fur:honey,.018,.016,0,.143,.143,.131,.11,[1220,pup?.015:.027,[-1,-.7,0]])
 b.oval(ink,.182,-.064,0,.116,.036,.062,.09)
 b.oval(light,.164,-.088,0,.112,.031,.059,.025)
 b.oval(ink,.212,-.079,0,.077,.019,.06,.02)
 b.oval(0xd77378,.272,-.094,0,.063,.017,.039,-.44)
 b.oval(0xe48789,.317,-.12,0,.022,.022,.034,-.2)
 b.oval(0xb64355,.306,-.099,0,.023,.002,.0018,-.64)
 b.oval(pup?0x49302a:0xe7a050,.165,.006,0,.119,.061,.067,-.11)
 const eyes=[]
 for(let s of [-1,1]){
   b.oval(pup?0x48342b:light,.201,-.021,s*.036,.094,.048,.047,-.02,[180,.008,[-.6,-.75,0]])
   b.oval(amber,.113,.039,.069*s,.037,.029,.031,0,null,-s*.44)
   let eye=group(head,.141,.043,.079*s),e=batch(eye)
   e.oval(ink,0,0,0,.024,.021,.026)
   e.oval(0x623311,.012,.001,.009*s,.018,.018,.018)
   e.oval(0x0b0908,.017,.002,.01*s,.015,.016,.016)
   e.oval(0xffffff,.029,.011,.016*s,.0044,.0044,.0044)
   e.done();eyes.push(eye)
   b.oval(pup?0xe7a25d:0xe9ac57,.108,.078,.076*s,.04,.013,.023,-.25,null,-s*.38)
   if(pup){
    b.sweep(0x37251e,[[-.031,.071,.08*s,.052,.058],[-.038,.145,.117*s,.052,.044],[-.068,.262,.159*s,.004]])
    b.sweep(0xa76152,[[.013,.115,.104*s,.009,.03],[.007,.151,.12*s,.011,.032],[-.05,.237,.151*s,.003]])
   }else{
    b.sweep(amber,[[-.05,.096,.082*s,.033,.018],[-.045,.068,.125*s,.088,.031],[-.05,-.027,.146*s,.086,.029],[-.077,-.13,.153*s,.065,.024],[-.098,-.159,.149*s,.009]], [650,.036,[-.3,-1,0]])
   }
   for(let j=0;j<7;j++)b.oval(0x693920,.18+.014*j,-.026+.008*sin(12*j),s*(.082-.00091*(j-2)**2),.002,.002,.002)
 }
 b.oval(0x241c19,.284,.009,0,.041,.037,.054,-.22)
 for(let s of [-1,1])b.oval(0x070505,.317,.01,.026*s,.008,.011,.013)
 b.oval(0x665852,.302,.039,0,.012,.003,.022,-.43)
 b.done()
 const legs=[]
 for(let side of [-1,1])for(let front of [true,false]){
   let thigh=segment(g,front?honey:back,front?.072:.098,front?.047:.06,.035),shin=segment(g,honey,front?.043:.055,.031,.029),ankle=segment(g,pup?bib:light,.033,.028)
  const foot=group(g);b=batch(foot)
  b.oval(light,.008,.034,0,.051,.034,.044)
  for(let j=-1;j<=1;j++)b.oval(bib,.044-abs(j)*.01,.024,.023*j,.032,.023,.019)
  b.done()
  const contact=shade(g,0,0,.29,.206,.98)
  legs.push((phase,stride,bounce)=>{
   let t=phase+((side>0)===front?0:PI)+(front?0:.39),hip=front?.214:-.242,z=side*(front?.094:.089)
   let px=hip+(front?.029:-.025)+cos(t)*stride,py=max(0,-sin(t))*stride*.47
   let ay=py+(front?.096:.157),ax=px-(front?.019:.044),hy=.474+bounce
   let q=hypot(ax-hip,ay-hy),flex=Math.sqrt(max(.0003,(front?.208:.195)**2-q*q*.25))
   let kx=(ax+hip)/2+(front?-1:1)*flex*(hy-ay)/q,ky=(ay+hy)/2+(front?-1:1)*flex*(ax-hip)/q
   thigh(hip,hy,kx,ky,z);shin(kx,ky,ax,ay,z);ankle(ax,ay,px,py+.031,z)
   foot.position.set(px,py,z);contact.position.set(px,.016,z);contact.material.opacity=.88-7*py
  })
 }
 shade(g,0,0,1.61,.78,.92)
 return (time,phase,speed,pet,look,sniff,turn)=>{
   let run=min(1,speed*1.6),bounce=.016*run*sin(phase*2)+.004*sin(3*time)
   body.position.y=bounce;tail.rotation.y=(.25+.56*pet+.2*look)*sin(time*(pet?13:7.3));tail.rotation.z=.23-.35*look+.09*cos(3*time)
   head.rotation.set(.09*sin(time*2)+pet*.31*sin(time*6),turn,.02+.38*look-.68*sniff+.04*sin(phase)*run+.13*pet,'YXZ')
   for(let eye of eyes)eye.scale.y=pet?.14+.18*(1+sin(time*5)):1-.95*max(0,1-abs((time%4.7)-2.8)*9)
   head.position.y=.673-.165*sniff+.021*look+.024*pet*sin(time*10)
   for(const leg of legs)leg(phase,run*.149,bounce)
 }
}

function rooster(g,white){
 const red=0xce1811,black=0x121725,wing=white?0xe2d5b7:0x742716,neck=white?0xffedc3:0xe89d27,bronze=white?0xc59454:0xb6450d,leg=0xd49239
 const body=group(g,0,.256),head=group(body,.105,.059)
 let b=batch(body)
 b.oval((v,n)=>n.y>.12?wing:white?0xa19b8c:black,0,0,0,.204,.129,.114,-.06,[800,.023,[-1,-.45,0]])
 for(let s of [-1,1]){
  b.oval(wing,-.028,.013,s*.082,.164,.098,.046,.04)
  for(let k=0;k<10;k++){
   const l=k/10
   b.oval(k<4?black:k<6?0x17403e:wing,-.117+.047*l,-.041+.115*l,s*(.109+.016*sin(l*PI)),.115,.017,.009,l*.48-.13)
   b.oval(bronze,-.031+l*.074,.028+.036*l,s*(.122-.014*l),.085,.018,.008,l*.3+.39)
  }
  // Individually curved sickle feathers with a fine, lighter rachis.
  for(let k=0;k<10;k++){
   const u=k/10,dx=-.43+.088*u,dy=.34-.29*u,z=s*(.035+u*.087)
   let path=[[-.103,.049,s*.04,.008],[-.217,.13-u*.09,z*.9,.032,.014],[-.329,dy*.81,z,.028,.009],[dx,dy*.86,z*1.08,.023,.009],[dx-.068,dy*.5-.02,z*1.21,.002]]
   b.sweep(k%3===1?0x154039:k%3===0?black:0x102628,path,null,7)
   b.sweep(0x416361,path.map(([x,y,z,r,w])=>[x,y,z+s*(w||0),.0014]),null,4)
  }
 }
 b.done()
 b=batch(head)
 b.sweep(neck,[[0,-.08,0,.073],[.006,.004,0,.113,.087],[.031,.093,0,.081,.069],[.049,.187,0,.041],[.062,.222,0,.022]], [520,.031,[-.46,-1,0]])
 for(let s of [-1,1])for(let j=0;j<14;j++){
  let u=j/14
  b.oval(j%3?bronze:neck,.04-u*.123,.065-.051*u,s*(.079-.032*u),.089,.012,.008,.99-.37*u)
 }
 b.oval(red,.064,.204,0,.065,.055,.051)
 b.oval(red,.051,.252,0,.073,.022,.012)
 for(let j=0;j<6;j++)b.oval(red,-.012+.023*j,.255+.016*sin(j*.63),0,.014,.033+.007*sin(j),.01,1-j*.26)
 for(let s of [-1,1]){
  b.oval(red,.104,.145,s*.017,.021,.047,.013,-.23)
  b.oval(0xe4b380,.051,.185,s*.049,.013,.021,.006)
  b.oval(0xffb328,.088,.218,s*.047,.012,.012,.006)
  b.oval(0x090703,.089,.218,s*.052,.007,.007,.004)
  b.oval(0xffffff,.092,.221,s*.056,.0017,.0017,.0017)
 }
 b.sweep(0xefaf40,[[.105,.201,0,.02],[.136,.197,0,.016],[.181,.18,0,.001]])
 b.done()
 const legs=[]
 for(let s of [-1,1]){
  let thigh=segment(g,white?wing:black,.043,.024),shin=segment(g,leg,.012,.009),foot=group(g)
  b=batch(foot)
  for(let i=-1;i<=1;i++)b.sweep(leg,[[0,.014,0,.008],[.04,.007,i*.017,.005],[.083-.019*abs(i),.005,i*.034,.001]],null,6)
  b.oval(leg,-.012,.01,0,.032,.006,.006,.15);b.done()
  legs.push((ph,stride,bounce)=>{
   let px=cos(ph)*s*stride,py=max(0,-s*sin(ph))*stride*.75,z=s*.044
   thigh(.015,.239+bounce,-.047+.4*px,.118+py*.6,z)
   shin(-.047+.4*px,.118+py*.6,px,.012+py,z);foot.position.set(px,py,z)
  })
 }
 shade(g,0,0,.78,.44,.82)
 return (t,phase,speed,pet,look,peck,turn)=>{
  const run=min(1,speed*3),bounce=.01*run*cos(phase*2),dip=peck*(.55+.45*sin(t*13))
  body.position.y=.256+bounce-.062*dip;body.rotation.z=-.48*dip
  head.rotation.set(0,turn+.24*sin(2*t),-1.93*dip+.14*run*sin(phase*2),'YXZ')
  head.position.x=.105+.026*run*sin(phase*2)
  for(let leg of legs)leg(phase,run*.079,bounce)
 }
}

const pets=[],dogs=[],bushes=[[5.93,11.15],[9.1,11.5],[11.48,9.76],[3.9,9.32],[7.89,8.5],[12,8.23],[3,4.57]]
const clear=(i,j)=>room(i,j)&&!bushes.some(([u,v])=>(u-i)**2+(v-j)**2<1.05)
function free(i,j,u,v){
 if(!visiblePath(i,j,u,v))return false
 let n=Math.ceil(hypot(i-u,j-v)*5)
 for(let k=1;k<n;k++)if(!clear(i+(u-i)*k/n,j+(v-j)*k/n))return false
 return clear(u,v)
}
// The dogs can use the same courtyard and gateway as the visitor.
let graph
function findPath(i,j,u,v){
 if(free(i,j,u,v))return [[u,v]]
 const w=66,count=w*87,gx=k=>k%w*.30-3,gz=k=>Math.floor(k/w)*.30
 if(!graph){
   graph=Array.from({length:count},(_,k)=>clear(gx(k),gz(k))?[]:null)
   for(let k=0;k<count;k++)if(graph[k])for(let n of [k-1,k-w,k-w+1,k-w-1]){
    if(graph[n]&&abs(gx(n)-gx(k))<.4&&free(gx(k),gz(k),gx(n),gz(n))){graph[k].push(n);graph[n].push(k)}
   }
 }
 function closest(X,Z){
  let q=-1,d=.8
  const id=Math.round((X+3)/.30)+Math.round(Z/.30)*w
  for(let s=-2;s<=2;s++)for(let t=-2;t<=2;t++){
   let k=id+w*s+t,r=hypot(gx(k)-X,gz(k)-Z)
   if(graph[k]&&r<d&&free(X,Z,gx(k),gz(k))){q=k;d=r}
  }
  return q
 }
 let m=closest(i,j),end=closest(u,v)
 if(m<0||end<0)return []
 let prev=new Int32Array(count).fill(-1),q=[m];prev[m]=m
 for(let k=0;k<q.length&&prev[end]===-1;k++)for(let l of graph[q[k]])if(prev[l]===-1){prev[l]=q[k];q.push(l)}
 if(prev[end]===-1)return []
 let rev=[[u,v]],out=[]
 for(let k=end;;k=prev[k]){rev.push([gx(k),gz(k)]);if(k===m)break}
 for(let k=rev.length-1;k>=0;){
   let t=0;while(t<k&&!free(i,j,...rev[t]))t++
   out.push(rev[t]);[i,j]=rev[t];k=t-1
 }
 return out
}
function clearRoutes(){
 graph=null
 for(const p of pets){p.path=[];p.timer=0}
}
function giveWay(p,i,j){
 const t=atan2(p.j-j,p.i-i)
 for(const d of [0,1.3,-1.3,.65,-.65]){
   const u=p.i+1.33*cos(t+d),v=p.j+1.33*sin(t+d)
   if(free(p.i,p.j,u,v)){p.path=[[u,v]];p.wait=1;return}
 }
}
const delta=b=>atan2(sin(b),cos(b))
function spawn(id,name,i,j,angle,size){
 const root=group(scene,i,0,j),isDog=id<2
 root.name=name;root.scale.setScalar(size)
 const pose=isDog?dog(root,id===1):rooster(root,id===3)
 const p={id,isDog,name,root,pose,size,i,j,angle,phase:id*2,pace:0,wait:[6,4,1.6,3][id],timer:0,pet:0,call:false,follow:false,wantPet:false,stay:0,path:[],idle:0,shade:shadowRig(root,isDog)}
 if(!clear(i,j))throw Error('Animal start '+name)
 pets.push(p);if(isDog)dogs.push(p)
}
spawn(0,'大金毛',10.86,17.09,2.68,1.06)
spawn(1,'小土狗',11.21,18.27,-2.37,.645)
spawn(2,'红公鸡',12.41,16.01,2.54,1.03)
spawn(3,'花公鸡',12.97,18.97,-2.3,.96)
let selected=null,time=0,focus=null
const panel=$('dogPanel'),summon=$('summon')
function closePanel(){selected=null;panel.hidden=true;summon.setAttribute('aria-expanded','false')}
function buttons(p){
 selected=p;panel.hidden=false;summon.setAttribute('aria-expanded','true')
 $('hint').hidden=true;panel.replaceChildren()
 function add(txt,fn,cls=''){
   const b=document.createElement('button');b.textContent=txt;b.className=cls;b.onclick=fn;panel.append(b)
 }
 if(!p){
  for(let dog of dogs)add(dog.name+(dog.follow?' · 跟随中':''),()=>{buttons(dog);call(dog,false)})
 }else{
  add(p.name+'  ‹',()=>buttons(null),'who')
  add('摸摸',()=>call(p,true),'touch')
  add(p.follow?'自由走动':'跟着我',()=>{
    if(gathering.send(['pet',p.id,p.follow?0:3])){
      notice(p.name+(p.follow?'自己去玩了':'会跟着你走'));closePanel();return
    }
    p.follow=!p.follow;p.path=[];p.timer=0;p.wait=.3;p.call=false;p.wantPet=false;p.stay=0;focus=null
    notice(p.name+(p.follow?'会跟着你走':'自己去玩了'));closePanel()
  })
 }
 add('×',closePanel,'closeDog');panel.lastChild.setAttribute('aria-label','关闭')
}
summon.onclick=()=>{if(panel.hidden)buttons(null);else closePanel()}
function call(p,pet){
 if(gathering.send(['pet',p.id,pet?2:1])){
   stopWalk();focus=p;notice(p.name+(pet?' · 过来摸摸':' · 过来'));return
 }
 if(!pet)yardSound.answer(p)
 stopWalk();p.timer=0;p.path=[];p.call=true;p.callAngle=a;p.wantPet=pet;p.pet=0;focus=p
 notice(p.name+(pet?' · 过来摸摸':' · 过来'))
}
function pick(ray){
 const hits=[]
 for(let p of pets){
  p.root.updateMatrixWorld(true)
  const targets=p.isDog?[[0,.44,.35],[.38,.65,.28],[-.28,.44,.26],[.17,.22,.23]]:[[0,.26,.20],[.15,.46,.13],[-.18,.38,.13]]
  for(let [X,Y,r] of targets){
   const pos=p.root.localToWorld(new V(X,Y,0)),l=ray.ray.origin.distanceTo(pos)
   if(ray.ray.intersectsSphere(new T.Sphere(pos,r*p.size+min(.18,.012*l))))hits.push([l,p])
  }
 }
 if(!hits.length){closePanel();focus=null;return false}
 let p=hits.sort((a,b)=>a[0]-b[0])[0][1];stopWalk();if(!gathering.send(['pet',p.id,5]))yardSound.answer(p)
 if(!p.isDog){closePanel();focus=null;return true}
 buttons(p);if(gathering.shared)return true;p.path=[];p.stay=8;p.timer=0
 return true
}
function destination(p){
 const pair=dogs.every(q=>q.follow||q.call),side=p.id===0?1:-1
 const angle=p.call?p.callAngle:a+side*(pair?.96:.67)
 for(let step of [0,.42,-.42,.94,-.94,1.56,-1.56,2.15,-2.15,PI])for(let dist of [1.43,1.14,1.78,.92]){
   let b=angle+step+(p.call&&pair?.31*side:0),i=x+dist*sin(b),j=z-dist*cos(b)
   if(clear(i,j)&&visiblePath(x,z,i,j)&&!dogs.some(q=>q!==p&&hypot(q.i-i,q.j-j)<.85))return [i,j]
 }
 return null
}
function wander(p){
 for(let k=0;k<24;k++){
  const angle=random()*TAU,d=.85+random()*(p.isDog?4.7:2.65)
  const i=p.i+d*cos(angle),j=p.j+d*sin(angle)
  if(i<1.35||i>13.55||j<2||j>23.5||!free(p.i,p.j,i,j))continue
  p.path=[[i,j]];p.wait=1.3+random()*4.2;p.idle=random();return
 }
 // A pet leaving a doorway can find its way back around the columns.
 p.path=findPath(p.i,p.j,7.4,15.4);p.wait=1
}
function solo(){
 closePanel();focus=null;clearRoutes()
 for(const p of pets){
   p.owner=p.action=p.pet=0;p.net=null;p.call=p.follow=p.wantPet=false;p.wait=1
 }
}
function snapshot(animals,t,me,initial){
 if(initial)solo()
 time=t
 for(const [i,data] of animals.entries()){
   const p=pets[i],[u,v,b,phase,pace,pet,look,owner,action]=data
   const follow=owner===me&&action===3
   if(pet&&!p.pet&&owner===me)notice(p.name+'蹭了蹭你的手  ♥')
   if(p===focus&&(owner!==me||action===4))focus=null
   const changed=p.follow!==follow
   Object.assign(p,{net:data,owner,action,follow,pet})
   if(initial||performance.now()-lastDisplayed>340||hypot(u-p.i,v-p.j)>2.8)Object.assign(p,{i:u,j:v,angle:b,pace,phase})
   if(changed&&selected===p&&!panel.hidden)buttons(p)
 }
}
let lastDisplayed=0
function displayShared(dt){
 lastDisplayed=performance.now()
 const k=1-Math.exp(-dt*15)
 time+=dt
 for(const p of pets){
   if(!p.net)continue
   const [i,j,b,phase,pace,pet,look]=p.net
   p.i+=(i-p.i)*k;p.j+=(j-p.j)*k;p.angle+=delta(b-p.angle)*k
   p.pace+=(pace-p.pace)*k;p.phase+=delta(phase-p.phase)*k
   p.root.rotation.y=-p.angle;p.root.position.set(p.i,elev(p.i,p.j),p.j)
   const still=1-min(1,p.pace*3),sniff=still*(p.isDog?(!look&&p.idle>.47?.65+.14*sin(time*4):0):1)
   p.shade(p.i,p.j,p.angle,p.size,look,sniff)
   p.pose(time+p.id*2,p.phase,p.pace,+!!pet,look,sniff,.12*sin(time*1.7+p.id))
   if(p===focus&&!drag&&!route.length&&!yardCar.driving&&hypot(x-p.i,z-p.j)<2.35){
     a+=delta(atan2(p.i-x,z-p.j)-a)*(1-Math.exp(-dt*6))
   }
 }
}
function update(dt){
 if(gathering.shared){displayShared(dt);return}
 time+=dt
 for(let p of pets){
   const dist=hypot(x-p.i,z-p.j),toward=atan2(z-p.j,x-p.i),seek=!yardCar?.driving&&(p.call||p.follow)
   p.timer-=dt;if(!p.path.length)p.wait-=dt;p.stay-=dt;p.pet=max(0,p.pet-dt)
   if(seek&&p.timer<=0&&p.pet<=0){
    p.timer=.48
    let target=destination(p)
    if(target){
      let len=hypot(p.i-target[0],p.j-target[1])
      if((p.call&&len<.26)||(!p.call&&dist<1.86&&dist>.84&&len<1.14&&visiblePath(p.i,p.j,x,z))){
        p.path=[]
        if(p.call){
          p.call=false;p.stay=9;p.wait=9
          if(p.wantPet){p.pet=2.7;p.wantPet=false;notice(p.name+'蹭了蹭你的手  ♥')}
          if(focus===p)focus=null
        }
      }else p.path=findPath(p.i,p.j,...target)
    }
   }else if(!seek&&!p.path.length&&p.wait<=0&&p.stay<=0&&p.pet<=0)wander(p)
   if((p===focus&&dist<2.35||p.pet>1.85)&&!drag&&!route.length){
     const k=1-Math.exp(-dt*6)
     pitch+=(-atan2(y-.48*p.size,max(.56,dist))-pitch)*k
     a+=delta(atan2(p.i-x,z-p.j)-a)*k
   }
   if(!seek&&dist<(p.isDog?.71:.48)&&!p.path.length){
     for(const d of [0,.85,-.85,1.65,-1.65]){
      let u=p.i-1.05*cos(toward+d),v=p.j-1.05*sin(toward+d)
      if(free(p.i,p.j,u,v)){p.path=[[u,v]];break}
     }
   }
   let goal=p.path[0],speed=0,heading=p.angle
   if(goal){
     const d=hypot(goal[0]-p.i,goal[1]-p.j)
     heading=atan2(goal[1]-p.j,goal[0]-p.i)
     let rate=seek?min(4.15,max(1.03,d*1.69)):p.isDog?.69+p.id*.07:.34
     speed=min(d/dt,rate)*clamp(1.3-abs(delta(heading-p.angle))*.75,0,1)
     let ds=speed*dt,ni=p.i+cos(heading)*ds,nj=p.j+sin(heading)*ds
     let blocked=yardCar?.occupied(ni,nj)||pets.some(q=>q!==p&&hypot(q.i-ni,q.j-nj)<.54*(q.size+p.size)*(q.isDog&&p.isDog?1:.71)&&hypot(q.i-ni,q.j-nj)<hypot(q.i-p.i,q.j-p.j))
     if(blocked||(!seek&&hypot(ni-x,nj-z)<.87&&hypot(ni-x,nj-z)<dist)){
       speed=0;p.path=[];p.wait=.4
       if(seek){p.timer=.36;const q=heading+(random()>.5?1:-1)*1.68,u=p.i+.69*cos(q),v=p.j+.69*sin(q);if(free(p.i,p.j,u,v))p.path=[[u,v]]}
     }else{
       p.i=ni;p.j=nj
       if(d-ds<.005){p.i=goal[0];p.j=goal[1];p.path.shift()}
     }
   }else if(p.isDog&&(dist<2.2||p.stay>0||p.pet))heading=toward
   p.angle+=clamp(delta(heading-p.angle),-dt*4.7,dt*4.7)
   p.pace+=(speed-p.pace)*(1-Math.exp(-dt*10))
   p.phase+=min(22,speed*TAU/(p.isDog?.618*p.size:.325))*dt
   const root=p.root
   root.rotation.y=-p.angle;root.position.set(p.i,elev(p.i,p.j),p.j)
   const still=1-min(1,p.pace*3),look=p.isDog?still*clamp((3.6-dist)*.74,0,1):0
   let sniff=still*(p.isDog?(!look&&p.idle>.47?.65+.14*sin(time*4):0):1)
   p.shade(p.i,p.j,p.angle,p.size,look,sniff)
   p.pose(time+p.id*2,p.phase,p.pace,+!!p.pet,look,sniff,clamp(-delta(toward-p.angle),-.54,.54)*look+.12*sin(time*1.7+p.id))
 }
}
function cancel(){focus=null;closePanel();if(gathering.shared)return;for(const p of dogs){if(p.call){p.path=[];p.call=p.wantPet=false}p.pet=0}}
window.addEventListener('keydown',e=>{if(e.key==='Escape')cancel()})
return {update,snapshot,solo,pick,cancel,pets,clearRoutes,giveWay}
})()
