// Local model coordinates: lateral, height, forward in metres.
function makeTiida(){
 const root=new T.Group(),body=new T.Group(),cabin=new T.Group(),outside=new T.Group()
 root.add(body,cabin,outside);root.name='Nissan Tiida';scene.add(root)
 const tau=Math.PI*2,vec=([u,v,f])=>new V(u,v,-f),side=T.DoubleSide
 const light=(color,opt={})=>new T.MeshPhongMaterial({color,side,shininess:24,...opt})
 const flat=(color,map=null)=>new T.MeshBasicMaterial({color,map,side})
 const ink=light(0x171a1f),seal=light(0x0a0c11),steel=light(0xa8afb7,{shininess:68}),rubber=light(0x25252a)
 const paint=light(0x101a2a,{specular:0x414554,shininess:75}),glass=light(0x344756,{transparent:true,opacity:.52,depthWrite:false})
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
   c.fillStyle='#134587';c.fillRect(0,0,640,204);c.strokeStyle='#bfd0e6';c.lineWidth=5;c.strokeRect(10,10,620,184)
   c.fillStyle='#eeeada';c.textAlign='center';c.font='bold 116px "Microsoft YaHei",sans-serif';c.fillText('夏 日 老 院',320,143)
 })
 // Lower body, arched wheel wells and crowned bonnet.
 const shell=[[-2.205,.71,.825],[-2.15,.797,.94],[-1.98,.846,.977],[-1.65,.853,.986],[-1.46,.863,.996],[-1.25,.857,.995],[-.65,.848,.969],[0,.848,.94],[.9,.85,.913],[1.15,.857,.907],[1.52,.861,.858],[1.82,.849,.809],[2.025,.816,.772],[2.15,.735,.726],[2.205,.577,.704]]
 function line(s,k){
  let i=1;while(i<shell.length-1&&shell[i][0]<s)i++
  const a=shell[i-1],b=shell[i];return a[k]+(b[k]-a[k])*(s-a[0])/(b[0]-a[0])
 }
 const tires=[-1.265,1.335],arch=s=>Math.min(...tires.map(d=>Math.abs(s-d)))
 for(let sign of [-1,1]){
   grid(body,paint,160,9,(t,q)=>{
     let s=t*4.41-2.205,d=arch(s),base=d<.351?.311+Math.sqrt(.351**2-d*d):.168+.063*(Math.abs(s)/2.21)**6
     return [sign*(line(s,1)-.036+.041*Math.sin(q*2.8)-.022*q**6),line(s,2)*(1-q)+base*q,s]
   })
   for(const s of tires){
    const arc=Array.from({length:23},(_,i)=>[.844*sign,.30+.356*Math.sin(i*Math.PI/22),s+.354*Math.cos(i*Math.PI/22)])
    rod(body,paint,arc,.019);ball(body,seal,.751*sign,.32,s,.078,.35,.353)
   }
   rod(body,paint,[[.82*sign,.18,-.91],[.84*sign,.175,.05],[.82*sign,.18,.981]],.039)
   for(let s of [-1.02,-.25,.87]){
     let low=s<-.8?-.89:s
     rod(body,seal,[[.825*sign,line(s,2),s],[.846*sign,.8,s],[.85*sign,.58,(s+low)/2],[.825*sign,.24,low]],.004)
   }
   for(const s of [-.88,-.10]){
     ball(body,ink,.85*sign,.821,s,.009,.037,.092);ball(body,steel,.863*sign,.83,s,.017,.017,.107)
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
    disc(steel,.072,.024,.115);disc(ink,.039,.013,.13)
    for(let j=0;j<4;j++)ball(w,trim,sign*.128,.054*Math.cos(j*1.57),.054*Math.sin(j*1.57),.009,.01,.01)
   }
 }
 box(body,seal,0,.255,0,1.53,.2,4.17,.08)
 for(let [start,end] of [[-2.17,-1.441]]){
   grid(body,paint,32,20,(u,v)=>{
    const s=start+(end-start)*v,q=u*2-1
    return [q*(line(s,1)-.035),line(s,2)+.035*(1-q*q),s]
   })
 }
 // The three UV panels contain only the grille, trunk trim and lamp.
 function nose(q,v){
    return [q*(.810+.022*v),.864-.334*v-.028*q*q,2.149+.11*v-(.264-.102*v)*q*q]
 }
 grid(body,paint,36,12,(u,v)=>{
    const q=1-2*u,[a,b,c]=nose(q,0)
    return [a, .953+(b-.953)*v-.032*q*q*(1-v)+.02*Math.sin(Math.PI*v),.94+(c-.94)*v]
 })
 grid(body,photo('nose'),36,10,(u,v)=>[...nose(1-2*u,v),u,.993-v*.99])
 for(const side of [-1,1])grid(body,paint,10,6,(u,v)=>{
   const [a,b,c]=nose(side,v)
   return [a*(1-u)+u*side*.848,b*(1-u)+u*(.85-v*.56),c*(1-u)+u*1.76]
 })
 box(body,paint,0,.374,2.016,1.645,.337,.377,.127)
 grid(body,paint,36,5,(u,v)=>{
    let q=1-2*u,[a,b,c]=nose(q,1)
    return [a*(1-.023*v),b-(b-.428)*v,c-.028*v]
 })
 box(body,seal,0,.332,2.217,1.13,.166,.042,.02)
 for(let i=0;i<3;i++)box(body,ink,0,.292+i*.05,2.228,1.075,.008,.012)
 for(let sign of [-1,1]){
   ball(body,seal,sign*.686,.357,2.156,.092,.079,.051)
   ball(body,trim,sign*.686,.357,2.194,.048,.048,.016)
   rod(body,paint,[[sign*.798,.526,1.994],[sign*.803,.737,1.96],[sign*.796,.814,1.86]],.016)
 }
 box(body,paint,0,.548,-2.05,1.64,.693,.307,.105)
 const rearLamp=photo('lamp')
 grid(body,photo('tail'),28,3,(u,v)=>[(u*2-1)*.744,.944-v*.179,-2.231+.033*(u*2-1)**2])
 for(let sign of [-1,1]){
   grid(body,rearLamp,12,9,(u,v)=>[sign*(.74+.064*Math.sin(v*2.1)-u*(.042+.252*v)),.925-.345*v,-2.219-.022*u,.21*(1-v)+u*(.12+.80*v),1-v])
   const mark=texture(320,80,c=>{
     c.fillStyle='#d5d7dc';c.font='bold 62px "Microsoft YaHei",Arial';c.textAlign='center'
     c.fillText(sign<0?'T I I D A':'东风日产',160,63)
   });mark.transparent=true
   decal(body,mark,sign*.433,.714,-2.221,.207,.052)
 }
 box(body,paint,0,.375,-2.114,1.658,.31,.265,.113)
 for(let sign of [-1,1]){
   box(body,seal,0,sign>0?.409:.641,sign*2.25,.487,.175,.024,.012)
   decal(body,tag,0,sign>0?.409:.641,sign*2.265,.46,.147).rotation.y=sign>0?Math.PI:0
 }
 // Tinted glass, pillars, roof and weather strips.
 const top=[[-1.49,.82,.985],[-.94,.685,1.447],[-.79,.682,1.492],[-.42,.692,1.516],[.114,.671,1.51],[.302,.666,1.473],[1.048,.823,.922]]
 function roof(s,k){
   let i=1;while(i<top.length-1&&top[i][0]<s)i++
   let a=top[i-1],b=top[i];return a[k]+(s-a[0])*(b[k]-a[k])/(b[0]-a[0])
 }
 const roofPt=(u,s)=>[(u*2-1)*roof(s,1),roof(s,2)+.043*(1-(u*2-1)**2),s]
 for(let [start,end,m] of [[-1.49,-.94,glass],[-.94,.302,paint],[.302,1.048,glass]]){
   grid(body,m,26,24,(u,v)=>roofPt(u,start+(end-start)*v))
   for(let q of [0,1])rod(body,paint,Array.from({length:24},(_,j)=>roofPt(q,start+(end-start)*j/23)),m===paint?.024:.037)
 }
 for(let s of [-1.47,-.94,.3,1.04])rod(body,seal,Array.from({length:12},(_,j)=>roofPt(j/11,s)),.014)
 for(let sign of [-1,1]){
   const edge=(s,r)=>[sign*((line(s,1)-.029)*r+roof(s,1)*(1-r)),line(s,2)*r+roof(s,2)*(1-r),s]
   for(let [f,b,m] of [[-1.49,-1.067,paint],[-1.067,-.313,glass],[-.313,-.20,ink],[-.20,.946,glass],[.946,1.048,paint]]){
    grid(body,m,15,3,(u,v)=>edge(f+(b-f)*u,v))
    rod(body,seal,[edge(f,0),edge(f,1)],.016)
   }
   rod(body,steel,[edge(-1.11,1),edge(-.25,1),edge(.937,1)],.009)
   rod(body,ink,[[sign*.761,.972,.76],[sign*.902,.999,.72]],.031)
   box(body,paint,sign*.936,1.012,.74,.198,.132,.145,.06)
   ball(body,mirror,sign*.936,1.013,.676,.084,.054,.012)
 }
 rod(body,ink,[[0,1.54,-.685],[0,1.704,-.85]],.008)
 ball(body,ink,0,1.55,-.685,.046,.034,.074)
 for(let i of [-.32,.35])rod(body,ink,[[i-.27,.974,1.011],[i,.988,1.012],[i+.286,.97,1.008]],.009)

 // Interior trim, cushions and adjustable driver view.
 box(cabin,ink,0,.33,-.175,1.54,.107,2.66)
 box(cabin,sand,0,.682,-1.282,1.614,.56,.423,.064)
 box(cabin,lining,0,1.453,-.319,1.30,.038,1.09,.032)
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
  box(cabin,sand,sign*.774,.644,-.194,.093,.539,2.235,.044)
  box(cabin,leather,sign*.767,.885,-.158,.11,.105,2.165,.043)
  box(cabin,sand,sign*.721,1.153,-.258,.056,.565,.11,.028).rotation.z=sign*.18
  for(let s of [.32,-.764]){
    box(cabin,ivory,sign*.717,.727,s,.053,.198,.832,.026)
    box(cabin,trim,sign*.681,.794,s+.243,.03,.062,.169,.013)
    box(cabin,steel,sign*.661,.799,s+.25,.016,.024,.101,.008)
    box(cabin,sand,sign*.677,.63,s,.147,.102,.603,.049)
    box(cabin,ink,sign*.652,.683,s+.1,.068,.011,.146)
  }
  box(cabin,ivory,sign*.387,1.143,-1.041,.288,.195,.134,.062)
  box(cabin,ivory,sign*.39,1.419,.197,.475,.032,.165,.015)
  rod(cabin,leather,[[sign*.701,1.29,-.279],[sign*.59,.973,-.429],[sign*.664,.535,-.43]],.022)
  rod(cabin,sand,[[sign*.651,1.455,.294],[sign*.774,.944,1.013]],.039)
 }
 box(cabin,sand,0,.51,-.807,1.486,.193,.507,.089)
 box(cabin,ivory,0,.829,-1.059,1.459,.546,.19,.09).rotation.x=.129
 for(let u of [-.61,-.18,.18,.61])rod(cabin,sand,[[u,.607,-.933],[u,.913,-.965],[u,1.051,-.993]],.005)
 box(cabin,leather,0,.553,.99,1.542,.568,.103)
 box(cabin,sand,0,.701,.799,1.519,.335,.388,.096)
 box(cabin,leather,0,.867,.806,1.583,.144,.503,.07)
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
  for(const [m,k] of [[paint,.095],[glass,.59],[steel,.34],[mirror,.91]]){
   m.envMap=probe.texture;m.combine=T.MixOperation;m.reflectivity=k;m.needsUpdate=true
  }
 }
 const shade=texture(128,256,(c,w,h)=>{
  for(let i=0;i<19;i++){c.fillStyle='rgba(0,0,0,.105)';c.beginPath();c.rect(5+i,6+i,118-i*2,244-i*2);c.fill()}
 })
 shade.transparent=true;shade.opacity=.54;shade.depthWrite=false
 const shadowMesh=decal(outside,shade,0,.042,0,2.42,5.14);shadowMesh.rotation.x=-Math.PI/2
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
   glass.opacity=mode===1||mode===2?.067:.69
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
   for(const p of yardLife.pets){
     const d=distance(p.i,p.j,b,i,j)
     if(d<(p.isDog?.58:.37)&&d<distance(p.i,p.j)-.000001){
       yardLife.giveWay(p,i,j);return '等小动物走开再开车'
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
 function enter(){
   if(mode||album>=0)return
   stopWalk();yardLife.cancel();release()
   document.body.classList.remove('hide');document.body.classList.add('inCar')
   $('hint').hidden=true;panel.hidden=false;idx=-1
   setView(1);camera()
   notice('拖动看内饰 · 按住前进，松手停车')
 }
 function exit(silent=false){
   if(!mode)return
   release();mode=0;panel.hidden=true;document.body.classList.remove('inCar')
   ;[x,z]=stepOut();h=1.57;y=h+elev(x,z);a=Math.atan2(cx-x,z-cz);pitch=-.34
   idx=-1;routeGrid=null;yardLife.clearRoutes();walkMenu();sync();resize()
   if(!silent)notice('已下车 · 轻点车辆可再上车')
 }
 function resetCar(){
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
 $('ride').onclick=enter;$('exitCar').onclick=()=>exit();$('parkCar').onclick=resetCar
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
 return {enter,exit,occupied,update,pick,resetCar,stepOut,setView,collision,
   capture:car.reflection,get driving(){return mode>0},get state(){return {cx,cz,yaw,mode,speed,steer}}}
})()


