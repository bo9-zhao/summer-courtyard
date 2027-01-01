const $=id=>document.getElementById(id),T=THREE,cv=$('world'),scene=new T.Scene(),cam=new T.PerspectiveCamera(70,1,.035,180),V=T.Vector3
let renderer
try{renderer=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:false})}catch(e){$('load').textContent="请用开启硬件加速的 Edge 或 Chrome 打开";throw e}
renderer.setPixelRatio(Math.min(innerWidth<750?1.36:1.6,devicePixelRatio));scene.background=new T.Color(0xbad4ee)
scene.fog=new T.FogExp2(0xcad7de,.0105)
const [f,g,W,H,L,R,U,B,E,X,Z,A,D,Q,J,K,O,P,N,dep]=data.values,Tp=W-dep,F=R+4*B
const loader=new T.TextureLoader(),maps={},mats={},ready=[],obs=data.bars
for(let [k,u] of Object.entries(data.m))if(!k.startsWith('ref'))ready.push(new Promise((res,rej)=>{
 let a=maps[k]=loader.load(u,res,null,rej);a.colorSpace=T.SRGBColorSpace;a.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());a.wrapS=a.wrapT=['green','elm','shrub','woods','woods2','herb','linen','wash'].includes(k)?T.ClampToEdgeWrapping:T.MirroredRepeatWrapping
}))
function mat(k,tint=0xffffff,alpha=false){
 let id=[k,tint,alpha].join('/')
 return mats[id]??=new T.MeshBasicMaterial({map:maps[k],color:tint,side:T.DoubleSide,alphaTest:alpha?.34:0,transparent:k==='blessing'})
}
function mesh(shape,m,x=0,y=0,z=0){let b=new T.Mesh(shape,typeof m=='string'?mat(m):m);scene.add(b);b.position.set(x,y,z);return b}
for(let [k,a,b,c,r,s] of data.p){
 const d=c.map((v,i)=>v+b[i]-a[i]),shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));shape.setAttribute('uv',new T.Float32BufferAttribute([0,s,r,s,0,0,r,0],2));shape.setIndex([0,2,1,1,2,3]);mesh(shape,k)
}
function box(k,x,y,z,w,h,d,ang=0){let b=mesh(new T.BoxGeometry(w,h,d),k,x,y,z);b.rotation.y=ang;return b}
function beam(k,a,b,ra,rb=ra){
 const A=new V(...a),B=new V(...b),m=mesh(new T.CylinderGeometry(rb,ra,A.distanceTo(B),16),k)
 m.position.lerpVectors(A,B,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());return m
}
function tube(k,pts,r){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),pts.length*9,r,6),k)}
function card(k,x,y,z,w,h,angle=0,shade=0xffffff){let b=mesh(new T.PlaneGeometry(w,h),mat(k,shade,true),x,y+h/2,z);b.rotation.y=angle;return b}
let seed=8122;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const ds=document.createElement('canvas');ds.width=ds.height=128
const cx=ds.getContext('2d'),gr=cx.createRadialGradient(64,64,0,64,64,63)
gr.addColorStop(0,'#1c100dc0');gr.addColorStop(.48,'#211b1660');gr.addColorStop(1,'#110c0b00');cx.fillStyle=gr;cx.fillRect(0,0,128,128);const sh=new T.CanvasTexture(ds)
function shadow(x,z,w,d,opacity=.8,y=.009,angle=0){let b=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false,opacity}),x,y,z);b.rotation.order='YXZ';b.rotation.set(-Math.PI/2,angle,0,'YXZ')}
const sun=new T.DirectionalLight(0xffebc8,1)
sun.position.set(25,34,2);sun.target.position.set(8,0,13);scene.add(sun,sun.target)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:70});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00035;sun.shadow.radius=2
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
scene.add(new T.HemisphereLight(0xe2efff,0xffefd9,2.25))
sun.position.set(-6,28,5)
sun.intensity=3.55;sun.color.set(0xffefd3);sun.shadow.normalBias=.009;sun.shadow.bias=-.00016
sun.shadow.mapSize.set(2048,2048)

const sky=mesh(new T.SphereGeometry(85,64,40),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{cloud:{value:maps.clouds}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D cloud; varying vec3 p;
void main(){vec3 d=normalize(p); vec2 uv=d.xz/(max(0.,d.y)+.45);
vec3 c=texture2D(cloud,uv*.91).rgb*.56+texture2D(cloud,uv*.62+vec2(.31,.62)).rgb*.44;
gl_FragColor=vec4(mix(vec3(.785,.86,.98),c*(1.-.21*d.y),smoothstep(0.,.38,d.y)),1.);
#include <colorspace_fragment>
}`}))
sky.renderOrder=4
for(let i=0;i<103;i++){
 let a=i*.061,r=22+rand()*7,h=7+rand()*9
 card(i%3?'woods':'woods2',8+r*Math.sin(a),-.1,13+r*Math.cos(a),9+rand()*6,h,a,0xd0ddc4)
}
