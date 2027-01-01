// One instanced body per guest, with separate transforms for hips, knees and arms.
const visitors=['青禾','晚杏','阿蓝','小桃','竹青','木槿','云朵','麦芽']
const jackets=[0x248378,0xd98738,0x396da6,0xc95857,0x708944,0x865e91,0xd7d3c4,0xd6ac45]
function makeGuest(id,own){
 const group=new T.Group(),skin=[0xe3a67d,0xeabd96,0xd69a70,0xf0bc92][(id-1)%4],hair=0x281e1c
 const top=jackets[id-1],pants=[0x2d3745,0x3e4755,0x697077,0x3c4149][id%4],white=0xf1eee2
 const parts=[],body=new T.InstancedMesh(new T.SphereGeometry(1,14,10),new T.MeshLambertMaterial(),90)
 body.frustumCulled=false;body.instanceMatrix.setUsage(T.DynamicDrawUsage)
 group.add(body);scene.add(group)
 function joint(parent,x,y,z){
   let o=new T.Object3D();o.position.set(x,y,z);parent.add(o);return o
 }
 function blob(parent,color,x,y,z,w,h,d,angle=0){
   const o=joint(parent,x,y,z);o.scale.set(w,h,d);o.rotation.z=angle
   body.setColorAt(parts.length,new T.Color(color));parts.push(o);return o
 }
 const rig=new T.Group(),hip=joint(rig,0,.91,0),spine=joint(hip,0,0,0),head=joint(spine,0,.647,-.012)
 const long=id%2===0
 blob(hip,pants,0,-.015,0,.162,.121,.119)
 blob(spine,top,0,.219,0,.172,.301,.126)
 blob(spine,top,0,.362,0,.208,.129,.121)
 blob(spine,top,0,.093,0,.173,.116,.126)
 blob(spine,top,0,.18,.013,.167,.197,.122)
 blob(spine,white,-.082,.355,-.109,.023,.015,.007)
 blob(spine,top,0,.44,.013,.153,.046,.123)
 blob(spine,white,0,.473,0,.098,.026,.089)
 blob(spine,skin,0,.514,0,.066,.091,.068)
 blob(head,skin,0,.009,0,.113,.147,.119)
 blob(head,skin,0,-.033,-.018,.103,.099,.105)
 blob(head,skin,0,-.015,-.123,.016,.017,.015)
 blob(head,0x9a594c,0,-.058,-.116,.028,.005,.004)
 blob(head,hair,0,.087,.016,.125,.096,.136)
 blob(head,hair,0,.02,.067,.114,.121,.077)
 blob(head,hair,long?.045:-.049,.102,-.076,.088,.047,.052,long?.39:-.39)
 if(long){
   blob(head,hair,0,.031,.135,.071,.068,.067)
   blob(head,hair,0,-.069,.164,.055,.137,.049)
 }
 const legs=[],arms=[]
 for(const sign of [-1,1]){
   blob(head,skin,sign*.11,-.005,.002,.021,.035,.018)
   blob(head,hair,sign*.104,.053,0,.019,.068,.065)
   blob(head,hair,sign*.043,.006,-.113,.009,.012,.006)
   blob(head,hair,sign*.043,.033,-.108,.022,.004,.006,-.08*sign)
   const leg=joint(hip,sign*.089,0,0),knee=joint(leg,0,-.412,0),foot=joint(knee,0,-.411,0)
   blob(leg,pants,0,-.175,0,.088,.265,.102)
   blob(knee,pants,0,-.005,0,.067,.081,.077)
   blob(knee,pants,0,-.167,.008,.069,.225,.075)
   blob(knee,pants,0,-.315,.003,.055,.091,.058)
   blob(foot,white,0,-.019,-.048,.074,.058,.139)
   blob(foot,0xb8b7af,0,-.049,-.048,.076,.033,.142)
   blob(foot,pants,0,.015,-.042,.051,.026,.068)
   legs.push({leg,knee,foot,sign})
   const shoulder=joint(spine,sign*.181,.371,0),elbow=joint(shoulder,0,-.28,0)
   blob(shoulder,top,0,-.077,0,.07,.15,.077)
   blob(shoulder,skin,0,-.211,0,.045,.107,.047)
   blob(elbow,skin,0,-.107,0,.043,.155,.047)
   blob(elbow,skin,0,-.275,-.004,.033,.077,.048)
   blob(elbow,skin,-sign*.025,-.252,-.028,.02,.037,.018)
   arms.push({shoulder,elbow,sign})
 }
 body.count=parts.length
 const shadowMat=new T.MeshBasicMaterial({map:sh,color:0x15150d,transparent:true,opacity:.97,depthWrite:false})
 const shadow=new T.Mesh(new T.PlaneGeometry(1.23,1.08),shadowMat)
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.046;shadow.position.z=.065;group.add(shadow)
 const bench=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0x996443}),5)
 const tmp=new T.Object3D()
 for(let n=0;n<5;n++){
   tmp.position.set(n?(n%2?.15:-.15):0,n?.165:.352,n?(n>2?.12:-.12):0)
   tmp.scale.set(...(n?[.042,.34,.042]:[.407,.048,.335]));tmp.updateMatrix();bench.setMatrixAt(n,tmp.matrix)
 }
 group.add(bench)
 const c=document.createElement('canvas');c.width=280;c.height=80
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const badge=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
 badge.scale.set(.91,.257,1);group.add(badge);badge.visible=!own
 let label='',step=0,stride=0,sit=0,last=0,angle=0
 function update(px,pz,bearing,seat,driving,moving,voice,talk,dt,visible){
   group.visible=visible
   const ease=1-Math.exp(-12*dt)
   if(!last){angle=bearing;sit=seat?1:0;last=1}
   angle+=Math.atan2(Math.sin(bearing-angle),Math.cos(bearing-angle))*ease
   group.position.set(px,elev(px,pz),pz);group.rotation.y=-angle
   if(!visible)return
   const name=(talk?'◖ )) ':voice===2?'● ':voice===1?'♫ ':'')+visitors[id-1]+(driving?' · 驾车':'')
   if(!own&&label!==name){
     const g=c.getContext('2d');label=name
     g.clearRect(0,0,280,80);g.fillStyle=talk?'#167258':'#142424dd'
     g.beginPath();g.roundRect(4,5,272,70,35);g.fill()
     g.fillStyle='#fff8e9';g.font='bold 37px sans-serif';g.textAlign='center';g.fillText(name,140,54,250);map.needsUpdate=true
   }
   sit+=((seat?1:0)-sit)*ease;stride+=((moving&&!seat?1:0)-stride)*ease
   step+=dt*9.6
   const swing=Math.sin(step)*stride,breath=Math.sin(performance.now()*.0026+id)
   bench.visible=seat===1;body.visible=shadow.visible=!driving
   badge.position.y=1.974-.45*sit
   if(driving)return
   hip.position.y=.91-(seat>=2?.48:.435)*sit+.026*stride*Math.sin(step)**2
   spine.rotation.x=-.07*sit-.048*stride+.012*breath
   head.rotation.y=.066*breath;head.rotation.x=.025*breath+(talk?.04*Math.sin(step*2):0)
   for(const {leg,knee,foot,sign} of legs){
     const phase=sign*swing
     leg.rotation.x=(seat>=2?1.74:1.615)*sit+.48*phase+.15*stride
     knee.rotation.x=-(seat>=2?1.82:1.70)*sit-.16*stride-.57*Math.max(0,-sign*Math.cos(step))*stride
     foot.rotation.x=-knee.rotation.x-leg.rotation.x
   }
   for(const {shoulder,elbow,sign} of arms){
     shoulder.rotation.z=sign*(.098+.053*stride)
     const pet=sign===1&&yardLife.pets.some(p=>p.pet&&p.owner===id)
     shoulder.rotation.x=pet?1.01+.15*Math.sin(performance.now()*.009):-.10-.44*sign*swing+.41*sit
     elbow.rotation.x=.24+.21*stride+.86*sit
   }
   rig.updateMatrixWorld(true)
   parts.forEach((p,i)=>body.setMatrixAt(i,p.matrixWorld));body.instanceMatrix.needsUpdate=true
 }
 return {id,group,update,dispose(){
   group.removeFromParent();map.dispose()
   for(const m of [body,bench,shadow,badge]){if(m!==badge)m.geometry.dispose();m.material.dispose();if(m.isInstancedMesh)m.dispose()}
 }}
}
