{
 const xx=W-1.0,zz=F-.042
 box('clay2',xx,1.322,zz,1.04,2.34,.057)
 for(let k of [-1,1])box('clay2',xx+k*.506,1.331,zz-.047,.055,2.36,.1)
 box('clay2',xx,2.49,zz-.048,1.07,.066,.091)
 box('plinth',xx,.18,zz-.06,1.11,.061,.196)
 const drape=new T.PlaneGeometry(.954,2.246,60,30),p=drape.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),t=Math.sin(x*44+y*.18)*.024+Math.sin(x*81+.3*y)*.011
  p.setZ(i,t+.022*(1-y));p.setY(i,y+.005*Math.sin(x*45))
 }
 drape.computeVertexNormals();mesh(drape,'sideCurtain',xx,1.345,zz-.099).rotation.y=Math.PI
 shadow(xx,zz-.136,1.8,.91,.9,.161)
}
{
 const baseMaterials=new Map()
 for(const ob of scene.children){
  if(!ob.isMesh||ob===sky||ob.material.transparent||ob.material.isMeshLambertMaterial)continue
  if(ob.material.map===maps.woods||ob.material.map===maps.woods2){ob.castShadow=false;continue}
  if(!ob.geometry.attributes.normal)ob.geometry.computeVertexNormals()
  const old=ob.material
  if(!baseMaterials.has(old)){
   const m=new T.MeshLambertMaterial({color:old.color,map:old.map,side:T.DoubleSide,vertexColors:old.vertexColors,alphaTest:old.alphaTest})
   m.shadowSide=T.DoubleSide
   baseMaterials.set(old,m)
  }
  ob.material=baseMaterials.get(old)
  ob.receiveShadow=true;ob.castShadow=ob.material.map!==maps.soil
 }
 // Merge compatible static meshes once, retaining visual detail on mobile.
 const groups=new Map()
 for(const ob of scene.children){
   if(!ob.isMesh||ob===sky||ob.name||ob.material.transparent||ob.geometry.attributes.color)continue
   if(!groups.has(ob.material))groups.set(ob.material,[])
   groups.get(ob.material).push(ob)
 }
 for(const [material,list] of groups){
   if(list.length<3)continue
   const ps=[],ns=[],us=[],idx=[]
   for(let obj of list){
    obj.updateMatrix()
    let g=obj.geometry.clone().applyMatrix4(obj.matrix),n=ps.length/3
    if(!g.attributes.normal)g.computeVertexNormals()
    ps.push(...g.attributes.position.array);ns.push(...g.attributes.normal.array);us.push(...g.attributes.uv.array)
    if(g.index)for(let j of g.index.array)idx.push(j+n)
    else for(let j=0;j<g.attributes.position.count;j++)idx.push(n+j)
    scene.remove(obj);g.dispose()
   }
   let g=new T.BufferGeometry()
   for(const [k,v,n] of [['position',ps,3],['normal',ns,3],['uv',us,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
   g.setIndex(idx);const ob=mesh(g,material);ob.castShadow=list[0].castShadow;ob.receiveShadow=list[0].receiveShadow
 }
}

const gate=data.gate
function passage(x,z){
 let u=Math.abs(gate.z-z),inward=1-(z-3)*.061-x
 return u<gate.w-.29 && inward<gate.d-1.19+.58*Math.max(0,u-.22)
}
shadow(.37,gate.z,1.78,4.12,.76,.025)
shadow(.31,21.73,1.29,1.39,.65,.024)
