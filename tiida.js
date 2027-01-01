// Local model coordinates: lateral, height, forward in metres.
function makeTiida(){
 const root=new T.Group(),body=new T.Group(),cabin=new T.Group(),outside=new T.Group()
 root.add(body,cabin,outside);root.name='Nissan Tiida';scene.add(root)
 const tau=Math.PI*2,vec=([u,v,f])=>new V(u,v,-f),side=T.DoubleSide
 const light=(color,opt={})=>new T.MeshPhongMaterial({color,side,shininess:24,...opt})
 const flat=(color,map=null)=>new T.MeshBasicMaterial({color,map,side})
 const ink=light(0x171a1f),seal=light(0x0a0c11),steel=light(0xa8afb7,{shininess:68}),rubber=light(0x25252a)
 const paint=light(0x101a2a,{specular:0x414554,shininess:75}),glass=light(0x1a2935,{transparent:true,opacity:.52,depthWrite:false})
 const ivory=light(0xc6b69b),sand=light(0xa5967e),leather=light(0x333338),trim=light(0x686766),lining=light(0xd3caba)
 const wheelParts=[],mirror=light(0x22313c)
 function add(parent,geo,m,u=0,v=0,f=0){
   const ob=new T.Mesh(geo,m);ob.position.set(u,v,-f);parent.add(ob);return ob
 }
 function group(parent,u,v,f){const g=new T.Group();g.position.set(u,v,-f);parent.add(g);return g}
 function box(g,m,u,v,f,w,h,l,r=0){
   if(!r)return add(g,new T.BoxGeometry(w,h,l),m,u,v,f)
   const b=new T.BoxGeometry(w,h,l,6,6,4),p=b.attributes.position
   r=Math.min(w/2,h/2,l/2,r)
   const lim=new V(w/2-r,h/2-r,l/2-r)
   for(let i=0;i<p.count;i++){
    let q=new V().fromBufferAttribute(p,i),o=q.clone().clamp(lim.clone().negate(),lim)
    q.sub(o).setLength(r).add(o);p.setXYZ(i,q.x,q.y,q.z)
   }
   b.computeVertexNormals();return add(g,b,m,u,v,f)
 }
 function ball(g,m,u,v,f,w,h,l){
   let q=add(g,new T.SphereGeometry(1,24,14),m,u,v,f);q.scale.set(w,h,l);return q
 }
 function rod(g,m,pts,r){
   const curve=new T.CatmullRomCurve3(pts.map(vec))
   return add(g,new T.TubeGeometry(curve,Math.max(2,pts.length*3),r,8),m)
 }
 function patch(g,m,rows){
   const b=new T.BufferGeometry(),ps=[],uv=[],ix=[],w=rows[0].length
   rows.forEach((row,i)=>row.forEach(([x,y,s,u,v=1-i/(rows.length-1)],j)=>{
     u??=j/(w-1)
     const k=ps.length/3;ps.push(x,y,-s);uv.push(u,v)
     if(i&&j)ix.push(k-w-1,k-w,k,k-w-1,k,k-1)
   }))
   b.setAttribute('position',new T.Float32BufferAttribute(ps,3));b.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   b.setIndex(ix);b.computeVertexNormals();return add(g,b,m)
 }
 function grid(g,m,n,h,fn){return patch(g,m,Array.from({length:h+1},(_,i)=>Array.from({length:n+1},(_,j)=>fn(j/n,i/h))))}
 function decal(g,m,x,y,s,w,h){return add(g,new T.PlaneGeometry(w,h),m,x,y,s)}
 function texture(w,h,fn){
   const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
   let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return flat(0xffffff,map)
 }
 function photo(k){
   let map=loader.load(tiidaPanels[k]);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return flat(0xeeeeee,map)
 }
 const badge=texture(384,300,c=>{
   c.fillStyle='#24262c';c.fillRect(0,0,384,300);c.strokeStyle='#dee3e8';c.lineWidth=17;c.beginPath();c.arc(192,150,123,0,tau);c.stroke()
   c.fillStyle='#bbc0c7';c.fillRect(23,114,338,72);c.font='bold 64px Arial';c.textAlign='center';c.fillStyle='#12141b';c.fillText('NISSAN',192,173)
 })
 const tag=texture(640,204,c=>{
   const plate='豫N·XA689'
   c.fillStyle='#064b9e';c.fillRect(0,0,640,204)
   c.strokeStyle='#edf4ff';c.lineWidth=4;c.strokeRect(9,9,622,186)
   c.fillStyle='#fffdf5';c.textAlign='center';c.textBaseline='alphabetic'
   const centers=[63,145,202,258,338,418,498,578]
   for(const [i,ch] of [...plate].entries()){
     const x=centers[i]
     if(ch==='·'){c.beginPath();c.arc(x,102,10,0,tau);c.fill();continue}
     c.font=i===0?'bold 150px "Microsoft YaHei",sans-serif':'bold 170px Arial,sans-serif'
     const m=c.measureText(ch)
     c.save();c.translate(x,102)
     c.scale((i===0?74:62)/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),128/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
     c.fillText(ch,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
     c.restore()
   }
 })
 // All exterior panels share the same shoulder, wheel arch and bumper stations.
 // Shape-preserving cubic interpolation keeps the width and roof slopes continuous.
 const {abs,sqrt,sin,cos,PI,pow}=Math
 const mix=(a,b,t)=>a+(b-a)*t,sm=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
 function loft(rows){
   return (s,k=1)=>{
     let i=0
     while(i<rows.length-2 && rows[i+1][0]<s)i++
     const slope=n=>(rows[n+1][k]-rows[n][k])/(rows[n+1][0]-rows[n][0])
     function tangent(n){
       if(!n)return slope(0)
       if(n===rows.length-1)return slope(n-1)
       let a=slope(n-1),b=slope(n)
       return a*b<=0?0:2*a*b/(a+b)
     }
     const a=rows[i],b=rows[i+1],h=b[0]-a[0],t=T.MathUtils.clamp((s-a[0])/h,0,1)
     return mix(a[k],b[k],t*t*(3-2*t))+h*t*(1-t)*((1-t)*tangent(i)-t*tangent(i+1))
   }
 }
 const A=-1.88,B=1.795,C=-1.53,D=1.077,tires=[-1.265,1.335]
 const flank=loft([[A,.837,.958],[-1.64,.856,.99],[C,.863,1],[-1.27,.865,1.007],[-.82,.852,.999],[-.21,.842,.962],[.5,.847,.93],[D,.862,.921],[1.34,.868,.91],[1.57,.861,.877],[B,.843,.832]])
 const hem=loft([[0,-.068],[.058,-.029],[.119,-.011],[.17,-.009],[.208,-.014],[.34,-.008],[.52,0],[.69,-.004],[.84,-.018],[.942,-.041],[1,-.074]])
 const sill=s=>.154+.046*sm(abs(s),1.42,1.88)
 function flankPt(sign,s,t){
   let d=Math.min(...tires.map(n=>abs(n-s)))
   let x=flank(s)+hem(t)+.014*Math.exp(-(((d-.345)/.074)**2))*sm(t,.19,.52)
   return [sign*x,mix(flank(s,2),sill(s),t),s]
 }
 function fender(sign,s,y){
   return flankPt(sign,s,(flank(s,2)-y)/(flank(s,2)-sill(s)))
 }
 function seam(sign,arr,r=.004,m=seal){
   rod(body,m,arr.map(([s,y])=>{const p=fender(sign,s,y);p[0]+=sign*.002;return p}),r)
 }
 for(const sign of [-1,1]){
   const samples=[A,B]
   for(let i=0;i<=92;i++)samples.push(mix(A,B,i/92))
   for(const n of tires)for(let i=0;i<=44;i++)samples.push(n+.348*cos(PI*i/44))
   const rows=[...new Set(samples)].sort((a,b)=>a-b).map(s=>{
     const d=Math.min(...tires.map(n=>abs(n-s)))
     const y=d<=.348001?.306+sqrt(Math.max(0,.348**2-d*d)):.154+.152*(1-sm(d,.348,.382))
     const end=Math.min(1,(flank(s,2)-y)/(flank(s,2)-sill(s)))
     return Array.from({length:30},(_,i)=>flankPt(sign,s,end*i/29))
   })
   patch(body,paint,rows)
   for(const n of tires){
     let lip=Array.from({length:43},(_,i)=>fender(sign,n+.348*cos(i*PI/42),.306+.348*sin(i*PI/42)))
     lip.unshift(fender(sign,n+.38,.171));lip.push(fender(sign,n-.38,.171))
     rod(body,paint,lip,.011)
     patch(body,seal,lip.map(([x,y,s])=>[[x,y,s],[.61*sign,y,s]]))
     // The wheel tub hides the inner door trim at oblique angles.
     patch(body,seal,lip.map(([x,y,s])=>[[x*.989,y,s],[sign*.789,.302,n]]))
     ball(body,seal,.716*sign,.316,n,.102,.347,.35)
   }
   seam(sign,[[-1.153,.998],[-1.089,.868],[-.985,.699],[-.908,.561],[-.862,.31],[-.802,.223],[-.338,.209],[.708,.21],[.817,.237],[.875,.489],[.893,.755],[.882,.925]])
   seam(sign,[[-.27,.96],[-.245,.82],[-.215,.42],[-.195,.216]])
   seam(sign,[[-.925,.461],[-.621,.456],[-.219,.457],[.262,.453],[.872,.456]],.009,paint)
   seam(sign,[[-.89,.192],[-.65,.182],[.33,.18],[.934,.196]],.014,paint)
   for(const s of [-.876,-.087]){
     const [x,y]=flankPt(sign,s,.148)
     ball(body,seal,x,y,s,.008,.036,.095)
     ball(body,steel,x+.013*sign,y+.005,s,.02,.016,.103)
   }
   for(const s of tires){
    const pivot=group(body,.763*sign,.307,s),w=group(pivot,0,0,0)
    wheelParts.push({pivot,w,front:s>0})
    function disc(m,r,d,off){let q=add(w,new T.CylinderGeometry(r,r,d,40),m,sign*off,0,0);q.rotation.z=Math.PI/2}
    disc(rubber,.305,.19,0);disc(seal,.217,.012,.096);disc(trim,.171,.01,.104)
    for(let [r,b,m] of [[.268,.027,rubber],[.207,.009,steel],[.193,.006,trim]]){
     const a=add(w,new T.TorusGeometry(r,b,8,40),m,sign*.1,0,0);a.rotation.y=Math.PI/2
    }
    for(let j=0;j<8;j++){
     let b=tau*j/8
     box(w,steel,sign*.112,.122*Math.cos(b),-.122*Math.sin(b),.026,.158,.048,.01).rotation.x=b
    }
    disc(steel,.072,.024,.115);disc(ink,.042,.013,.13);disc(steel,.029,.01,.139)
    for(let j=0;j<4;j++)ball(w,trim,sign*.135,.054*Math.cos(j*1.57),.054*Math.sin(j*1.57),.009,.01,.01)
   }
 }
 box(body,seal,0,.254,0,1.31,.194,3.85,.06)
 // Cross sections across both end caps. The hood, fascia and curved bumper
 // meet at the same parametric edges, including the wrap-around lamp corners.
 const noseProfile=loft([[0,.823,2.114],[.08,.787,2.148],[.28,.639,2.189],[.402,.564,2.184],[.477,.531,2.219],[.588,.466,2.232],[.764,.315,2.222],[.901,.229,2.192],[1,.173,2.153]])
 const backProfile=loft([[0,.959,2.119],[.05,.938,2.169],[.115,.885,2.189],[.26,.773,2.181],[.443,.625,2.158],[.544,.54,2.162],[.61,.489,2.212],[.713,.411,2.227],[.927,.218,2.194],[1,.173,2.122]])
 function cap(front,q,t,raise=0){
   const s=front?B:A,p=front?noseProfile:backProfile,k=front?1:-1
   const [w,y]=flankPt(1,s,t),a=abs(q),edge=pow(a,5)
   const X=q*(1.166-.075*q*q-.091*pow(q,10))
   const inset=front?.414:.29
   const d=inset*a*a+(1-inset)*pow(a,6)
   return [(w+raise)*X,mix(p(t),y,edge)+(front?.027:.009)*q*q*(1-edge)*(1-t),k*mix(p(t,2)+raise,abs(s),d)]
 }
 const hoodPt=(front,q,t)=>{
   const v=front?D:C,s=front?B:A
   const [x,y,f]=cap(front,q,0)

   const mid=1-q*q
   let g=mix(v,s,t)
   return [q*(flank(g)-.068)+(x-q*(flank(s)-.068))*t,
    flank(g,2)+mid*mix(.047,0,t)+(y-flank(s,2))*t+mid*(front?.024:.019)*sin(PI*t)
       +.013*Math.exp(-(((abs(q)-.813)/.121)**2))*sin(PI*t),
    g+t*(f-s)+(front?.086:-.073)*mid*(1-t)]
 }
 for(const front of [true,false]){
   grid(body,paint,64,38,(u,v)=>cap(front,u*2-1,v))
   grid(body,paint,64,24,(u,v)=>hoodPt(front,u*2-1,v))
   for(const sign of [-1,1]){
     const ridge=Array.from({length:24},(_,i)=>{
       let t=i/23,[x,y,s]=hoodPt(front,sign*mix(.935,front?.622:.832,t),t);return [x,y+.002,s]
     })
     rod(body,ink,ridge,.0035)
   }
 }
 function band(front,t,q0,q1,r,m,h=.004){
   rod(body,m,Array.from({length:41},(_,i)=>cap(front,mix(q0,q1,i/40),t,h)),r)
 }
 const noseMap=photo('nose')
 // The top of the photographed grille is a shallow V, with tapered
 // headlamps reaching over the shoulders on either side.
 const mask=loft([[0,.54,.159,.476,.995],[.15,.534,.154,.473,.988],[.39,.493,.136,.438,.928],[.625,.43,.099,.386,.813],[.731,.376,.082,.365,.784],[.785,.256,.008,.35,.773],[.831,.024,-.092,.332,.745],[.915,.012,-.142,.31,.717],[.972,.274,-.075,.294,.679],[1,.486,-.005,.277,.604]])
 function face(q,v){
   const r=abs(q),m=mask(r,1),t=mix(mask(r,2),mask(r,3),v)
   const sweep=q*(.851+.149*pow(r,6))
   let pos=t<0?hoodPt(true,sweep,1+t):cap(true,sweep,t)
   pos[0]+=.008*q;pos[1]+=.006*(1-sm(t,0,.1));pos[2]+=.007
   return [...pos,.5-q*.499,1-mix(m,mask(r,4),v)]
 }
 grid(body,noseMap,100,20,(u,v)=>face(1-2*u,v))
 rod(body,seal,Array.from({length:101},(_,i)=>face(1-.02*i,0)),.004)
 rod(body,ink,Array.from({length:101},(_,i)=>face(1-.02*i,1)),.004)
 for(let sign of [-1,1]){
   let fog=group(body,...cap(true,.761*sign,.724,-.023))
   fog.rotation.y=-sign*.55
   ball(fog,seal,0,0,.001,.092,.067,.034)
   ball(fog,trim,0,0,.027,.047,.045,.014)
   ball(fog,steel,-.007,.009,.039,.026,.018,.004)
 }
 grid(body,seal,32,10,(u,v)=>cap(true,(2*u-1)*(.554-.129*v),.643+.235*v,.009))
 for(const t of [.698,.774,.844])band(true,t,-(.548-(t-.634)*.48),.548-(t-.634)*.48,.006,leather,.015)
 band(true,.933,-.516,.516,.008,ink)
 const rearLamp=photo('lamp')
 grid(body,photo('tail'),48,8,(u,v)=>[...cap(false,(2*u-1)*.808,.055+.202*v,.004),u,1-v])
 for(let sign of [-1,1]){
   grid(body,rearLamp,20,15,(u,v)=>{
     const outer=.839+.157*sm(v,0,.44),inside=.821-.257*v
     return [...cap(false,sign*mix(outer,inside,u),.072+.457*v,.011),
       mix(.24*(1-sm(v,0,.38)),.282+.704*v,u),1-v]
   })
   const emblem=texture(320,80,c=>{
     c.fillStyle='#d5d7dc';c.font='bold 62px "Microsoft YaHei",Arial';c.textAlign='center'
     c.fillText(sign<0?'T I I D A':'东风日产',160,63)
   });emblem.transparent=true
   grid(body,emblem,10,3,(u,v)=>cap(false,sign*.455+.20*(u-.5),.29+.06*v,.005))
   const seamPts=Array.from({length:24},(_,i)=>cap(false,sign*(.81-.265*i/23),.068+.454*i/23,.008))
   rod(body,seal,seamPts,.005)
   for(let q of [.285,.69]){let [x,y,s]=cap(false,sign*q,.694,.003);ball(body,ink,x,y,s,.016,.016,.008)}
 }
 band(false,.53,-.541,.541,.006,seal)
 band(false,.932,-.806,.806,.01,ink)
 for(let sign of [-1,1]){
   const s=sign>0?2.239:-2.193,y=sign>0?.428:.651
   box(body,seal,0,y,s,.476,.166,.028,.013)
   decal(body,tag,0,y,s+sign*.015,.452,.144).rotation.y=sign>0?PI:0
 }
 // Curved roof rails and a raked, bowed windshield. Both end sections
 // match the corresponding hood and boot lid all the way to the corners.
 const roof=loft([[C,flank(C)-.068,flank(C,2)],[-1.439,.771,1.026],[-1.234,.721,1.187],[-.994,.685,1.384],[-.83,.672,1.464],[-.641,.666,1.493],[-.272,.665,1.504],[.005,.662,1.492],[.19,.665,1.463],[.347,.677,1.399],[.56,.703,1.254],[.872,.76,1.028],[D,flank(D)-.068,flank(D,2)]])
 function roofPt(q,s){
   const bow=1-q*q
   const shift=.086*sm(s,.05,D)-.073*(1-sm(s,C,-.63))
   return [q*roof(s),roof(s,2)+.047*bow,s+shift*bow]
 }
 const stations=[[C,-1.426,paint],[-1.426,-.851,glass],[-.851,.229,paint],[.229,.976,glass],[.976,D,paint]]
 for(let [start,end,m] of stations){
   grid(body,m,36,25,(u,v)=>roofPt(2*u-1,mix(start,end,v)))
   if(m===glass)for(let s of [start,end]){
     rod(body,seal,Array.from({length:35},(_,i)=>roofPt(i/17-1,s)),.012)
   }
 }
 for(let sign of [-1,1]){
   const edge=(s,t)=>[sign*(mix(roof(s),flank(s)-.068,t)+.024*sin(PI*t)),mix(roof(s,2),flank(s,2),t),s]
   const rimPts=(f,start,end,n=44)=>Array.from({length:n},(_,i)=>f(mix(start,end,i/(n-1))))
   const belt=s=>edge(s,1)
   const rail=s=>edge(s,0)
   rod(body,paint,rimPts(rail,C,D,70),.021)
   rod(body,ink,rimPts(s=>roofPt(sign*.962,s),-.86,.25),.006)
   for(const [f,b,m] of [[C,-1.209,paint],[-1.209,-.312,glass],[-.312,-.195,ink],[-.195,.916,glass],[.916,D,paint]]){
     function bound(u){
       const s=mix(f,b,u)
       let shoulder=.041+.022*sm(s,.125,.8)
       let inset=.049+.13*sm(s,.12,.98)+.044*(1-sm(s,-1.21,-.58))
       if(f===-1.209)inset+=.735*(1-sqrt(1-(1-u)**10))
       if(b===.916)inset+=.62*(1-sqrt(1-u**14))
       return [s,inset,1-shoulder]
     }
     if(m===paint){grid(body,m,18,8,(u,v)=>edge(mix(f,b,u),v));continue}
     const point=(u,t)=>{let [s,a,b]=bound(u);return edge(s,mix(a,b,t))}
     grid(body,m,44,9,point)
     grid(body,paint,44,5,(u,v)=>{let [s,t]=bound(u);return edge(s,t*v)})
     grid(body,paint,44,3,(u,v)=>{let [s,,t]=bound(u);return edge(s,mix(t,1,v))})
     rod(body,seal,rimPts(u=>point(u,0),0,1,45),.013)
     rod(body,ink,rimPts(u=>point(u,1),0,1,45),.011)
     for(let u of [0,1])rod(body,seal,rimPts(t=>point(u,t),0,1,7),.012)
   }
   rod(body,steel,rimPts(belt,-1.195,.904),.006)
   rod(body,paint,rimPts(s=>roofPt(sign*.975,s),.225,.997),.032)
   rod(body,ink,[[sign*.772,.966,.773],[sign*.902,.993,.714]],.032)
   ball(body,paint,sign*.929,1.009,.729,.115,.069,.084)
   ball(body,seal,sign*.929,1.009,.689,.101,.061,.047)
   ball(body,mirror,sign*.929,1.01,.662,.091,.049,.022)
 }
 rod(body,ink,[[0,1.536,-.685],[0,1.691,-.88]],.007)
 ball(body,ink,0,1.536,-.685,.036,.025,.071)
 for(let i of [-.397,.416])rod(body,ink,Array.from({length:12},(_,j)=>{
   const [x,y,s]=roofPt(i-.341+.065*j,.967-.027*j/11);return [x,y+.008,s+.008]
 }),.008)
 // Interior trim, cushions and adjustable driver view.
 box(cabin,ink,0,.33,-.175,1.54,.107,2.66)
 box(cabin,sand,0,.682,-1.282,1.258,.56,.423,.064)
 box(cabin,lining,0,1.437,-.319,1.26,.038,.966,.032)
 // Grain on the cloth and vinyl, with darker lower edges on the door panels.
 for(const m of [ivory,leather,sand,lining]){
   const t=texture(256,256,(c,w,h)=>{
    const b=c.createImageData(w,h)
    let k=101
    for(let j=0;j<w*h;j++){
      k=(k*16807)%2147483647
      const v=Math.min(255,211+Math.floor(k/56000000)+(j%2)*6)
      b.data.set([v,v,v,255],4*j)
    }
    c.putImageData(b,0,0)
   })
   m.map=t.map;m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(2,2)
 }
 const seats=[]
 function seat(u,s){
   const g=group(cabin,u,0,s);seats.push(g)
   box(g,sand,0,.466,0,.587,.173,.532,.078)
   box(g,ivory,0,.543,0,.48,.089,.513,.044)
   box(g,ivory,0,.777,-.231,.524,.564,.163,.078).rotation.x=.15
   for(let j of [-1,1]){
    box(g,sand,j*.233,.789,-.183,.098,.49,.164,.049).rotation.x=.16
    box(g,sand,j*.222,.546,.022,.101,.132,.473,.05)
    rod(g,steel,[[j*.076,1,-.267],[j*.076,1.176,-.267]],.009)
    rod(g,lining,[[j*.165,.579,-.108],[j*.171,.852,-.135],[j*.171,1.006,-.19]],.003)
   }
   box(g,ivory,0,1.156,-.281,.319,.231,.178,.078).rotation.x=.08
   box(g,ink,.3*(u<0?1:-1),.573,-.07,.036,.071,.057,.013)
   box(g,flat(0xad3226),.3*(u<0?1:-1),.61,-.07,.033,.008,.05)
 }
 for(let sign of [-1,1]){
  seat(sign*.378,-.134)
  box(cabin,sand,sign*.74,.683,-.096,.08,.45,1.924,.044)
  box(cabin,leather,sign*.742,.868,-.158,.098,.097,2.165,.043)
  box(cabin,sand,sign*.706,1.153,-.258,.047,.565,.098,.028).rotation.z=sign*.18
  for(let s of [.32,-.764]){
    box(cabin,ivory,sign*.717,.727,s,.053,.198,.832,.026)
    box(cabin,trim,sign*.681,.794,s+.243,.03,.062,.169,.013)
    box(cabin,steel,sign*.661,.799,s+.25,.016,.024,.101,.008)
    box(cabin,sand,sign*.677,.63,s,.147,.102,.603,.049)
    box(cabin,ink,sign*.652,.683,s+.1,.068,.011,.146)
  }
  box(cabin,ivory,sign*.387,1.143,-1.041,.288,.195,.134,.062)
  box(cabin,ivory,sign*.39,1.405,.162,.475,.032,.165,.015)
  rod(cabin,leather,[[sign*.701,1.29,-.279],[sign*.59,.973,-.429],[sign*.664,.535,-.43]],.022)
  rod(cabin,sand,[[sign*.636,1.386,.265],[sign*.729,.932,.945]],.031)
 }
 box(cabin,sand,0,.51,-.807,1.274,.193,.507,.089)
 box(cabin,ivory,0,.829,-1.059,1.324,.546,.19,.09).rotation.x=.129
 for(let u of [-.61,-.18,.18,.61])rod(cabin,sand,[[u,.607,-.933],[u,.913,-.965],[u,1.051,-.993]],.005)
 box(cabin,leather,0,.553,.99,1.28,.568,.103)
 box(cabin,sand,0,.701,.799,1.295,.335,.388,.096)
 box(cabin,leather,0,.867,.806,1.528,.144,.465,.07)
 box(cabin,trim,.398,.719,.607,.427,.168,.019,.009)
 box(cabin,ivory,.398,.719,.595,.42,.161,.017,.008)
 box(cabin,trim,.39,.765,.583,.118,.03,.016,.008)
 // Hand-drawn dial faces and illuminated needles.
 const dial=texture(1024,390,(c,w,h)=>{
   c.fillStyle='#111319';c.fillRect(0,0,w,h)
   for(const [x,y,r,n,step,label] of [[337,193,170,10,20,'km/h'],[97,207,81,8,1,'x1000'],[597,208,80,4,1,'FUEL']]){
     c.strokeStyle='#898988';c.lineWidth=7;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
     for(let i=0;i<=n*5;i++){
       const angle=2.34+4.74*i/(5*n),u=Math.cos(angle),v=Math.sin(angle),big=i%5===0
       c.lineWidth=big?4:2;c.strokeStyle=i>=n*4?'#e17644':'#fff9e8';c.beginPath();c.moveTo(x+u*(r-8),y+v*(r-8));c.lineTo(x+u*(r-(big?24:15)),y+v*(r-(big?24:15)));c.stroke()
       if(big){
         c.font='bold '+(r>100?25:16)+'px Arial';c.fillStyle='#fffbea';c.textAlign='center'
         c.fillText(label==='FUEL'?(['E','','½','','F'][i/5]):String(step*i/5),x+u*(r-43),y+v*(r-43)+6)
       }
     }
     c.font='bold 15px Arial';c.fillStyle='#f0ddbd';c.fillText(label,x,y+r*.38)
   }
   c.fillStyle='#de903e';c.fillRect(268,285,140,35);c.fillStyle='#1e1512';c.font='24px monospace';c.fillText('126483',338,310)
   c.fillStyle='#ef9f42';c.font='bold 30px monospace';c.fillText('P R N D',842,197)
 })
 ball(cabin,leather,-.361,.909,.765,.267,.110,.195)
 box(cabin,ink,-.351,.911,.569,.484,.171,.052,.025)
 decal(cabin,dial,-.34,.911,.54,.459,.174)
 const needles=[]
 for(const [u,r,theta] of [[-.419,.059,2.33],[-.526,.026,2.96],[-.302,.025,5.5]]){
   let g=group(cabin,u,.91,.533);needles.push(g);g.rotation.z=-theta
   box(g,flat(0xff602f),r*.45,0,0,r*1.16,.0028,.002)
   ball(g,ink,0,0,-.002,.009,.009,.004)
 }
 function vent(u,v,w){
   box(cabin,steel,u,v,.571,w,.102,.047,.02)
   box(cabin,ink,u,v,.557,w-.011,.091,.043,.016)
   for(let j=-2;j<=2;j++)box(cabin,trim,u,v+j*.014,.534,w-.023,.004,.017)
   box(cabin,steel,u,v,.526,.021,.009,.012)
 }
 box(cabin,steel,0,.715,.616,.334,.44,.154,.05)
 box(cabin,leather,0,.681,.552,.301,.378,.074,.035)
 vent(-.083,.883,.132);vent(.083,.883,.132);vent(-.687,.845,.109);vent(.673,.841,.121)
 box(cabin,flat(0xcd493e),0,.879,.518,.022,.029,.01)
 const radio=texture(768,364,(c,w,h)=>{
   c.fillStyle='#191918';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#9daba1';c.font='24px Arial';c.fillText('NISSAN        •        CD   AUDIO',w/2,39)
   c.fillStyle='#030403';c.fillRect(61,59,644,12)
   c.fillStyle='#e59b4c';c.fillRect(144,96,480,120);c.fillStyle='#342519';c.font='bold 50px monospace';c.fillText('FM   98.6',w/2,158);c.font='26px monospace';c.fillText('STEREO            14:27',w/2,195)
   for(let i=0;i<6;i++){c.fillStyle='#343539';c.fillRect(38+i*117,274,104,55);c.fillStyle='#efeee7';c.font='26px Arial';c.fillText(String(i+1),90+i*117,310)}
 })
 decal(cabin,radio,0,.749,.511,.277,.132)
 function knob(u,y,r){
   for(let [size,m,s] of [[r,steel,.504],[r*.87,ink,.493]]){
    add(cabin,new T.CylinderGeometry(size,size,.02,32),m,u,y,s).rotation.x=Math.PI/2
   }
   box(cabin,ivory,u,y+r*.69,.481,.003,r*.24,.004)
 }
 for(let u of [-.112,.112])knob(u,.754,.019)
 for(let u of [-.093,0,.093])knob(u,.607,.036)
 box(cabin,sand,0,.462,.095,.224,.191,.951,.045)
 box(cabin,steel,0,.553,.191,.177,.018,.284,.009)
 box(cabin,ink,0,.566,.191,.104,.011,.217)
 rod(cabin,steel,[[0,.565,.198],[0,.702,.168]],.015)
 box(cabin,leather,0,.701,.171,.069,.086,.084,.032)
 box(cabin,leather,0,.574,-.193,.192,.074,.264,.034)
 const wheel=group(cabin,-.37,.751,.366)
 wheel.rotation.x=-.337
 const rim=group(wheel,0,0,0)
 add(rim,new T.TorusGeometry(.177,.0185,12,56),ink)
 add(rim,new T.TorusGeometry(.156,.003,6,48),trim)
 for(let sign of [-1,1]){
   const z=box(rim,leather,.112*sign,.002,0,.127,.053,.032,.014);z.rotation.z=.153*sign
   rod(rim,steel,[[.055*sign,-.009,-.016],[.135*sign,-.006,-.017],[.156*sign,.022,-.014]],.005)
   for(let i=0;i<3;i++)box(rim,ink,sign*(.09+i*.015),.011,-.019,.012,.013,.007)
   rod(cabin,ink,[[-.37,.816,.462],[-.37+sign*.169,.845,.446]],.012)
 }
 box(rim,leather,0,-.107,0,.065,.125,.029,.014)
 box(rim,ink,0,-.004,-.017,.164,.129,.047,.023)
 decal(rim,badge,0,.004,-.042,.061,.048)
 rod(cabin,ink,[[0,1.46,.33],[0,1.335,.457]],.012)
 box(cabin,ink,0,1.339,.452,.241,.076,.033,.014)
 box(cabin,mirror,0,1.339,.432,.225,.062,.006)
 // Image-based reflections from the actual courtyard, captured once.
 const probe=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 let captured=false
 function reflection(){
  if(captured)return
  captured=true
  const c=new T.CubeCamera(.08,86,probe)
  c.position.set(4,1.37,22.76)
  root.visible=false
  try{c.update(renderer,scene)}catch{renderer.setRenderTarget(null);return}finally{root.visible=true}
  for(const [m,k] of [[paint,.076],[glass,.32],[steel,.34],[mirror,.91]]){
   m.envMap=probe.texture;m.combine=T.MixOperation;m.reflectivity=k;m.needsUpdate=true
  }
 }
 const shade=texture(128,256,(c,w,h)=>{
  for(let i=0;i<19;i++){c.fillStyle='rgba(0,0,0,.105)';c.beginPath();c.rect(5+i,6+i,118-i*2,244-i*2);c.fill()}
 })
 shade.transparent=true;shade.opacity=.82;shade.depthWrite=false
 const shadowMesh=decal(outside,shade,0,.042,0,2.54,5.35);shadowMesh.rotation.x=-Math.PI/2
 for(const q of wheelParts){
   let m=new T.MeshBasicMaterial({map:sh,color:0x0c0b0a,transparent:true,depthWrite:false})
   decal(outside,m,q.pivot.position.x,.045,-q.pivot.position.z,.59,.91).rotation.x=-Math.PI/2
 }
 // Merge immobile details by material for mobile GPUs.
 function batch(g,skip){
   const groups=new Map()
   g.updateMatrixWorld(true)
   function visit(q){
     if(skip.includes(q))return
     if(q.isMesh&&!q.material.transparent){
       if(!groups.has(q.material))groups.set(q.material,[])
       groups.get(q.material).push(q)
     }
     q.children.forEach(visit)
   }
   visit(g)
   for(const [mat,list] of groups){
    if(list.length<2)continue
    const ps=[],ns=[],uv=[],ii=[],inv=g.matrixWorld.clone().invert()
    for(const o of list){
      const b=o.geometry.applyMatrix4(inv.clone().multiply(o.matrixWorld)),n=ps.length/3
      ps.push(...b.attributes.position.array);ns.push(...b.attributes.normal.array);uv.push(...b.attributes.uv.array)
      for(const i of b.index.array)ii.push(i+n)
      o.removeFromParent();b.dispose()
    }
    const b=new T.BufferGeometry()
    for(const [k,t,n] of [['position',ps,3],['normal',ns,3],['uv',uv,2]])b.setAttribute(k,new T.Float32BufferAttribute(t,n))
    b.setIndex(ii);add(g,b,mat)
   }
 }
 batch(body,wheelParts.map(w=>w.pivot))
 for(const w of wheelParts)batch(w.w,[])
 batch(cabin,[wheel,...seats,...needles]);batch(rim,[])
 for(const seat of seats)batch(seat,[])
 function animate(ds,speed,steer,mode){
   for(const q of wheelParts){
     if(q.front)q.pivot.rotation.y=-steer
     q.w.rotation.x-=ds/.307
   }
   rim.rotation.z=-steer*4.8
   needles[0].rotation.z=-2.34-Math.abs(speed)*3.6/200*4.74
   needles[1].rotation.z=-2.34-(.76+Math.abs(speed)*.53)*.59
   seats[0].visible=mode!==1
   glass.opacity=mode===1||mode===2?.067:.78
 }
 return {root,body,animate,reflection}
}


yardCar=(()=>{
 const {sin,cos,abs,max,min,PI,hypot}=Math,clamp=T.MathUtils.clamp
 const car=makeTiida(),park=[-.19,22.77,PI/2]
 let [cx,cz,yaw]=park,mode=0,speed=0,steer=0,lastNotice=0
 const held={},views=['','驾驶位','后排','车外'],panel=$('driving')
 function offset(u,f,dir=yaw,i=cx,j=cz){return [i+cos(dir)*u+sin(dir)*f,j+sin(dir)*u-cos(dir)*f]}
 function distance(i,j,dir=yaw,xx=cx,zz=cz){
   const dx=i-xx,dz=j-zz
   return hypot(max(0,abs(dx*cos(dir)+dz*sin(dir))-.89),max(0,abs(dx*sin(dir)-dz*cos(dir))-2.255))
 }
 function occupied(i,j){return abs(i-cx)<2.8&&abs(j-cz)<2.8&&distance(i,j)<.225}
 // Sample the full rectangular perimeter, including the two gate jambs.
 const contour=[]
 for(const sign of [-1,1]){
   for(let n=-11;n<=11;n++)contour.push([sign*.9,n*.204])
   for(let n=-4;n<=4;n++)contour.push([n*.214,sign*2.26])
 }
 function collision(i,j,b){
   for(const [u,f] of contour){
     const [px,pz]=offset(u,f,b,i,j)
     if(px>13.83||pz<.48||pz>25.02||px<1.26-.061*pz&&(pz<21.73||px< -2.56))return '前后有遮挡，换个方向'
   }
   if(obs.some(([u,v,r])=>distance(u,v,b,i,j)<Math.max(.16,r-.115)))return '靠近障碍物，已停车'
   for(const p of gathering.others.values()){
     if(!p.pos||p.pos[4])continue
     const [u,v]=p.pos,d=distance(u,v,b,i,j)
     if(d<.43&&d<distance(u,v)-.000001)return '前方有人，已停车'
   }
   for(const p of yardLife.pets){
     const d=distance(p.i,p.j,b,i,j)
     if(d<(p.isDog?.58:.37)&&d<distance(p.i,p.j)-.000001){
       if(!gathering.shared)yardLife.giveWay(p,i,j)
       else if(performance.now()>(p.yieldAt||0)){gathering.send(['yield',p.id]);p.yieldAt=performance.now()+760}
       return '等小动物走开再开车'
     }
   }
   return ''
 }
 function sync(ds=0){
   car.root.position.set(cx,.028,cz);car.root.rotation.y=-yaw
   car.root.updateMatrixWorld(true)
   car.animate(ds,speed,steer,mode)
 }
 function safe(i,j){
   return room(i,j)&&yardLife.pets.every(p=>hypot(p.i-i,p.j-j)>.48)
 }
 function stepOut(){
   for(const f of [0,-.5,.5,-1.2,1.2,1.86,-1.86])for(const u of [-1.29,1.29,-1.17,1.17]){
     let pos=offset(u,f);if(safe(...pos))return pos
   }
   for(const f of [2.72,-2.72])for(const u of [0,-.63,.63]){let pos=offset(u,f);if(safe(...pos))return pos}
   return points.map(p=>p.slice(1,3)).find(p=>safe(...p))
 }
 function release(){
   for(const key of Object.keys(held))delete held[key]
   panel.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))
   keys={};speed=0;steer=0;scroll=0;origin=drag=null
 }
 function setView(k){
   mode=k;a=yaw;pitch=k===3?-.48:k===1?-.30:-.18
   $('seat').textContent=views[k]
   $('viewCar').textContent=views[k%3+1]
   sync();resize()
 }
 let target=null
 function remote(position,snap){
   const [i,j,b]=position
   if(!snap&&hypot(i-cx,j-cz)<2){target=position;return}
   target=null
   const changed=hypot(cx-i,cz-j)>.001||abs(yaw-b)>.001
   if(!changed)return
   cx=i;cz=j;yaw=b;speed=steer=0;sync();routeGrid=null
   if(!mode&&occupied(x,z)){
     gathering.release();stopWalk();[x,z]=stepOut();y=h+elev(x,z)
   }
 }
 function interpolate(dt){
   if(!target)return
   const [i,j,b]=target,k=1-Math.exp(-dt*16)
   const roll=((i-cx)*sin(yaw)-(j-cz)*cos(yaw))*k
   cx+=(i-cx)*k;cz+=(j-cz)*k
   yaw+=atan(b-yaw)*k
   routeGrid=null;sync(roll)
 }
 function atan(b){return Math.atan2(sin(b),cos(b))}
 function enter(granted=false){
   if(mode||album>=0)return
   if(granted!==true&&gathering.ride())return
   target=null
   gathering.release();stopWalk();yardLife.cancel();release()
   document.body.classList.remove('hide');document.body.classList.add('inCar')
   $('hint').hidden=true;panel.hidden=false;idx=-1
   setView(1);camera()
   notice('拖动看内饰 · 按住前进，松手停车')
 }
 function exit(silent=false,forced=false){
   if(!mode)return
   if(!forced)gathering.parkCar()
   release();mode=0;panel.hidden=true;document.body.classList.remove('inCar')
   ;[x,z]=stepOut();h=1.57;y=h+elev(x,z);a=Math.atan2(cx-x,z-cz);pitch=-.34
   idx=-1;routeGrid=null;yardLife.clearRoutes();walkMenu();sync();resize()
   if(!silent)notice('已下车 · 轻点车辆可再上车')
 }
 function resetCar(){
   if([...gathering.others.values()].some(p=>p.pos&&distance(p.pos[0],p.pos[1],park[2],park[0],park[1])<.4)){notice('门洞里有人，请稍等');return}
   if(yardLife.pets.some(p=>distance(p.i,p.j,park[2],park[0],park[1])<.4)){notice('门洞里有小动物，请稍等');return}
   release();[cx,cz,yaw]=park;routeGrid=null;yardLife.clearRoutes();setView(1);notice('已停回大门')
 }
 function camera(){
   let asp=innerWidth/innerHeight
   cam.fov=mode===3?clamp(78/Math.sqrt(asp),62,92):clamp(90/Math.sqrt(asp),73,105)
   cam.updateProjectionMatrix()
   if(mode===3){
     // Keep the chase camera inside the courtyard. Look from the front at the gate.
     let range=asp<1?5.85:5.45,ang=a,el=clamp(-pitch,.16,1.23)
     const blend=clamp((cx-1.35)/3.1,0,1)
     ang+=PI*(1-blend*blend*(3-2*blend))
     const dx=-sin(ang)*cos(el),dz=cos(ang)*cos(el)
     let i=clamp(cx+dx*range,.22,13.87),j=clamp(cz+dz*range,.42,24.94)
     let ht=.73+range*sin(el)+max(0,range*cos(el)-hypot(i-cx,j-cz))*1.19
     cam.position.set(i,ht,j);cam.lookAt(cx,.69,cz)
     x=cx;z=cz;y=ht
   }else{
     ;[x,z]=mode===1?offset(-.37,-.102):offset(0,-.82);y=mode===1?1.204:1.228
     cam.position.set(x,y,z);cam.rotation.set(pitch,-a,0,'YXZ')
   }
 }
 function update(dt){
   const left=held.left||keys.a||keys.arrowleft,right=held.right||keys.d||keys.arrowright
   const forward=held.gas||keys.w||keys.arrowup,back=held.back||keys.s||keys.arrowdown
   const target=keys[' ']?0:((+!!forward)-(+!!back))
   steer+=clamp((+!!right-!!left)*.71-steer,-dt*2.45,dt*2.45)
   const desired=target>0?2.45:target<0?-1.57:0
   const accel=desired*speed<0?7:2.3
   speed=target?speed+clamp(desired-speed,-accel*dt,accel*dt):0
   const d=speed*dt,n=max(1,Math.ceil(abs(d)/.035));let roll=0
   for(let k=0;k<n&&speed!==0;k++){
     let ds=d/n,da=ds*Math.tan(steer)/2.60,b=yaw+da
     const [i,j]=offset(0,1.265,b,cx+sin(yaw+da/2)*ds-1.265*sin(yaw),cz-cos(yaw+da/2)*ds+1.265*cos(yaw))
     let hit=collision(i,j,b)
     if(hit){speed=0;if(performance.now()>lastNotice){notice(hit);lastNotice=performance.now()+2600}break}
     cx=i;cz=j;yaw=b;a+=da;roll+=ds
   }
   if(roll)routeGrid=null
   const label=(speed<0?'R':speed>0?'D':'P')+'  '+Math.round(abs(speed)*3.6)+' km/h'
   if($('velocity').textContent!==label)$('velocity').textContent=label
   sync(roll);camera()
 }
 function pick(ray){
   if(ray.ray.distanceToPoint(car.root.position)>3)return false
   if(!ray.intersectObject(car.body,true).length)return false
   enter();return true
 }
 $('ride').onclick=()=>enter();$('exitCar').onclick=()=>exit();$('parkCar').onclick=resetCar
 $('viewCar').onclick=()=>setView(mode%3+1)
 $('seat').onclick=()=>setView(mode)
 for(const b of panel.querySelectorAll('[data-drive]')){
   const k=b.dataset.drive
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held[k]=true;b.classList.add('down')}
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{held[k]=false;b.classList.remove('down')}
   b.oncontextmenu=e=>e.preventDefault()
 }
 window.addEventListener('blur',()=>{if(mode)release()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode)release()})
 sync()
 return {enter,exit,remote,interpolate,occupied,update,pick,resetCar,stepOut,setView,collision,
   capture:car.reflection,get driving(){return mode>0},get state(){return {cx,cz,yaw,mode,speed,steer}}}
})()
