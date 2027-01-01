// World-space branches and folded leaves, batched by tree.
const up=new V(0,1,0),dir=(a,h)=>new V(Math.cos(a),h,Math.sin(a)).normalize()
function grove(x,z,height,reach,dx,dz,radius,species){
 const trunks=[],green=[]
 const point=(a,b,c)=>new V(x+a,b,z+c)
 const woodBatch={p:[],uv:[],idx:[],colors:[]},leafBatch={p:[],uv:[],idx:[],colors:[]}
 function push(g,v,u,b,l){
   g.p.push(v.x,v.y,v.z);g.uv.push(u,b);g.colors.push(l.r,l.g,l.b)
 }
 function stem(start,end,r,r2,n=5){
   const axis=end.clone().sub(start),length=axis.length(),s=new V(-axis.z,0,axis.x).normalize()
   if(s.length()<.01)s.set(1,0,0)
   const t=axis.clone().cross(s).normalize(),off=woodBatch.p.length/3,offset=rand()
   for(let j=0;j<=n;j++){
    const q=j*6.283185/n,vec=s.clone().multiplyScalar(Math.cos(q)).addScaledVector(t,Math.sin(q))
    const val=.49+.13*Math.cos(2*q)+rand()*.12
    const col=new T.Color(val*1.13,val*1.1,val*.94)
    push(woodBatch,start.clone().addScaledVector(vec,r),j/n*2,offset,col)
    push(woodBatch,end.clone().addScaledVector(vec,r2),j/n*2,offset+length*.86,col)
    const u=off+2*j;if(j<n)woodBatch.idx.push(u,u+2,u+1,u+1,u+2,u+3)
   }
 }
 // Parallel rings prevent cracks at bends along the main trunk.
 let prev,sz=16
 for(let i=0;i<=26;i++){
   const f=i/26,center=point(dx*(f+.08*Math.sin(9*f)),height*.82*f-.04,dz*f+.067*Math.sin(f*8)+.097*Math.sin(f*3.4+x)*f),off=woodBatch.p.length/3
   const size=radius*(1.07-.82*f+.39*Math.exp(-f*28)+.038*Math.sin(f*19))
   trunks.push(center)
   for(let j=0;j<=sz;j++){
     const a=j*2*Math.PI/sz,r=size*(1+.059*Math.sin(5*a+f*3)+.039*Math.cos(8*a-4*f))
     const val=.78+.11*Math.sin(a*7+f*4)+.12*Math.sin(a*3+f*8)-.22*Math.exp(-f*9)
     push(woodBatch,center.clone().addScaledVector(dir(a,0),r),j/sz*1.64,f*height*.79,new T.Color(val,val,val))
     const n=off+j;if(i&&j<sz)woodBatch.idx.push(n-sz-1,n,n+1,n-sz-1,n+1,n-sz)
   }
 }
 for(let i=0;i<8;i++){
   let angle=i*.785+rand()*.15
   stem(trunks[1],point(Math.cos(angle)*radius*2.42,-.035,Math.sin(angle)*radius*2.42),radius*.79,radius*.21,7)
 }
 function leaf(o,a,t,scale,lum){
    const len=(.121+rand()*.123)*scale,wide=len*(.185+.095*rand())
    const d=dir(a,t),s=dir(a+1.57,rand()*.86-.43),k=leafBatch.p.length/3
    const c=new T.Color().setHSL((species===2?.282:.218)+rand()*.056,.33+rand()*.28,.065+.225*rand())
    c.multiplyScalar(lum)
    push(leafBatch,o,0,.5,c)
    for(let i=0;i<3;i++){
     let f=[.22,.49,.76][i],v=o.clone().addScaledVector(d,len*f)
     v.y+=len*(.13*Math.sin(f*3.17)-.12*f*f)
     let w=wide*[.72,1,.69][i]
     let left=v.clone().addScaledVector(s,-w),right=v.clone().addScaledVector(s,w)
     left.y-=w*.265;right.y-=w*.24
     push(leafBatch,left,f,0,c);push(leafBatch,v,f,.5,c.clone().multiplyScalar(1.26));push(leafBatch,right,f,1,c)
     let n=k+1+3*i
     if(!i)leafBatch.idx.push(k,n,n+1,k,n+1,n+2)
     else for(let j of [n,n+1])leafBatch.idx.push(j-3,j,j+1,j-3,j+1,j-2)
    }
    const tip=o.clone().addScaledVector(d,len);tip.y-=len*.14
    push(leafBatch,tip,1,.5,c.clone().multiplyScalar(1.08))
    leafBatch.idx.push(k+7,k+10,k+8,k+8,k+10,k+9)
 } 
 function bent(start,end,r0,r1){
   let v=start.clone(),vec=end.clone().sub(start).normalize()
   let side=new V(-vec.z,.25,vec.x),sway=rand()*.26-.13
   for(let i=1;i<=6;i++){
    let f=i/6,p=start.clone().lerp(end,f).addScaledVector(side,Math.sin(f*3.14)*sway)
    p.y-=Math.sin(f*3.14)*.07
    stem(v,p,r0+(r1-r0)*(f-1/6),r0+(r1-r0)*f,7)
    v=p
   }
 }
 const count=species===3?24:18
 for(let i=0;i<count;i++){
  let az=i*2.399+rand()*.39,f=(i+rand())/count
  const j=Math.floor(26*(.55+f*.38+rand()*.076)),base=trunks[j]
  const rad=reach*(.69+rand()*.34)*(1-.52*Math.pow(f,3))
  let h=Math.max(2.81,height*(.65+.35*f)+rand()*.97-.52)
  if(species===3)h+=.4
  const mid=base.clone().addScaledVector(dir(az+.5-rand()*.92,.26+rand()*.92),rad*(.28+rand()*.27))
  const end=point(dx+Math.cos(az)*rad,h,dz+Math.sin(az)*rad)
  bent(base,mid,radius*.4*(1-.6*f),radius*.21,8)
  bent(mid,end,radius*.23,radius*.068,6)
  for(let k=0;k<7;k++){
    const ang=az+(k%2?1:-1)*(.35+rand()*1.05)
    const cp=mid.clone().lerp(end,.12+k*.145)
    const outer=cp.clone().addScaledVector(dir(ang,rand()*1.55-.53),reach*(.12+rand()*.24))
    outer.y=Math.max(2.79,outer.y)
    stem(cp,outer,.013,.004)
    const lum=.59+.78*rand()+.47*f
    for(let u=0;u<6;u++){
      let start=cp.clone().lerp(outer,.24+u*.15),a=ang+(u%2?1:-1)*(.35+rand()*1.22)
      let end=start.clone().addScaledVector(dir(a,rand()*2.15-.83),.23+.22*rand())
      end.y=Math.max(2.53,end.y)
      stem(start,end,.0046,.001,3)
      for(let v=0;v<10;v++){
       const p=start.clone().lerp(end,.04+v/10)
       leaf(p,a+(v%2?1:-1)*(.63+rand()*1.08),rand()*2.6-1.45,(species===2?1.17:1)*Math.min(1.4,reach*.22+.6),lum)
      }
    }
  }
 }
 for(const g of [woodBatch,leafBatch]){
  let geom=new T.BufferGeometry()
  for(let [name,val,n] of [['position',g.p,3],['uv',g.uv,2],['color',g.colors,3]])geom.setAttribute(name,new T.Float32BufferAttribute(val,n))
  geom.setIndex(g.idx);geom.computeVertexNormals()
  const isLeaf=g===leafBatch
  const m=new T.MeshLambertMaterial({map:isLeaf?maps.blade:maps.trunk,vertexColors:true,side:T.DoubleSide})
  if(isLeaf){
   m.emissive.setRGB(.001,.003,.0008)
   m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb *= 1.05;').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*(.13+.14*abs(normal.z));\n#include <opaque_fragment>')}
  }
  const treeMesh=mesh(geom,m);treeMesh.name=isLeaf?'foliage':'tree'
  treeMesh.castShadow=treeMesh.receiveShadow=true
 }
 obs.push([x,z,radius+.24]);shadow(x,z,1.47,1.39,.8)
}
grove(X,Z,9.5,3.43,.07,.04,.185,3)
grove(A,D,5.05,2.24,.49,.26,.105,2)
grove(11.54,15.68,4.78,2.38,.14,.29,.099,0)
// The tree beside the low table and the pump share a line across the yard.
const wellTreeX=9.1,wellTreeZ=J
grove(wellTreeX,wellTreeZ,5.71,2.93,-.13,-.09,.145,1)
// Move the soft contact shade baked into the paving. Use a fine grid only
// around the two footprints so the original texture stays untouched.
{
 const floor=scene.children.find(o=>o.material?.map===maps.soil)
 const axis=(lo,hi,limit)=>[0,...Array.from({length:Math.round((hi-lo)*15)+1},(_,i)=>lo+i/15),limit]
 const xs=axis(7.4,10.8,W),zs=axis(17.5,23.7,26)
 const pos=[],uv=[],col=[],faces=[]
 for(const z of zs)for(const x of xs){
   const k=pos.length/3, w=xs.length
   const shade=(cx,cz)=>.53*Math.exp(-2.6*((x-cx)**2+(z-cz)**2))
   const base=1-shade(9.63,20.57)-shade(11.66,18.89)
   const gain=((base-shade(wellTreeX,wellTreeZ))/(base-shade(9.1,22.08)))**2.15
   pos.push(x,0,z);uv.push(x/W,1-z/26);col.push(gain,gain,gain)
   if(k>=w&&k%w)faces.push(k-w-1,k-1,k-w,k-w,k-1,k)
 }
 const ground=new T.BufferGeometry()
 for(const [key,buf,count] of [['position',pos,3],['uv',uv,2],['color',col,3]])ground.setAttribute(key,new T.Float32BufferAttribute(buf,count))
 ground.setIndex(faces);ground.computeVertexNormals()
 floor.geometry.dispose();floor.geometry=ground;floor.material.vertexColors=true
}
grove(4.63,17.25,4.67,2.11,-.29,-.22,.07,1)
grove(2.02,14.45,4.62,1.87,-.03,.12,.096,0)
grove(8.81,12.36,4.7,2.12,-.17,.1,.063,0)
grove(10.5,6.79,5.58,3.42,.19,.14,.139,1)
grove(5.23,4.56,6.3,4.1,.4,.1,.17,1)
