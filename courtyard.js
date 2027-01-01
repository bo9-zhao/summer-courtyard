

for(let i=0;i<35;i++){let x=1.7+rand()*14,z=rand()*1.5;card('woods2',x,-.12,z,1+rand()*1.64,.68+rand()*.73,rand()*2,0x96ad82);shadow(x,z,1.82,1.1,.62)}
for(let i=0;i<75;i++){
 let [x,z,rad]=[[X,Z,2],[4,5,2.1],[11,12,1.02],[4,6,2.9],[2,10,1.35],[9.6,3,3.3]][i%6],a=rand()*6.28,d=rand()*rad
 x+=Math.cos(a)*d;z+=Math.sin(a)*d*.63
 let l=.11+rand()*.28
 for(let m=0;m<3;m++)card('woods2',x,-.017,z,l,l*(.17+rand()*.31),m*1.05+rand()*.6,0xa6b975)
 shadow(x,z,l*1.27,l*.8,.45)
}

for(let [x,z] of data.bars.slice(0,4))shadow(x,z,.9,1.2,.84,.157)
for(let i=0;i<7;i++)shadow(W-.22,R+i*2+.45,1.7,5,.8,.158)
function pot(x,z){
 const ps=[[.021,0],[.247,.015],[.276,.051],[.327,.285],[.354,.628],[.342,.719],[.315,.752],[.345,.765],[.345,.79],[.31,.8],[.295,.78],[.282,.69]].map(p=>new T.Vector2(...p))
 const body=mesh(new T.LatheGeometry(ps,48),'jug',x,0,z);body.rotation.y=-1.67
for(let j=0;j<4;j++){let rim=mesh(new T.TorusGeometry(.332,.015,10,48),'rim',x,.757+.009*j,z);rim.rotation.x=1.57}
for(let j=0;j<12;j++){let rim=mesh(new T.TorusGeometry(.331+.02*Math.sin(j/18*2.9),.003,5,40),mat('jug',0xcccccc),x,.32+.017*j,z);rim.rotation.x=1.57}
 beam('water',[x,.676,z],[x,.709,z],.306);shadow(x,z,1.5,1.23);obs.push([x,z,.54])
}
pot(1.71,19.51)
tube('hose',[[.26,.02,22.81],[.76,.021,21.35],[1.03,.02,20.62],[.92,.02,19.24],[1.32,.04,18.8],[1.37,.02,17.61],[1.01,.02,16.93],[.84,.02,17.46],[1.36,.02,17.55],[1.94,.02,14.1],[2.06,.02,9.92],[1.38,.02,6]],.017)
for(let dx of [0,.42])box('wood',.6,1.06,17.72+dx,.085,2.26,.065).rotation.z=.34
for(let k=0;k<7;k++)box('wood',.94-k*.093,.14+.26*k,17.93,.06,.05,.48)

beam('blueBucket',[1.74,0,5.49],[1.74,.73,5.49],.24,.23)
// Summer-specific geometry. Camera looks in the +X direction at the house.
{
const side=-Math.PI/2

for(let [x,z] of [[X,Z],[9.1,11.5],[11.48,9.76],[3.9,9.32],[7.89,8.5],[12,8.23],[3,4.57]]){
 for(let j=0;j<10;j++){
  let q=rand()*6.28,xx=x+Math.sin(q)*rand(),zz=z+Math.cos(q)*rand()
  card('canopy3',xx,-.092,zz,1.21,.33+rand()*.28,q)
  shadow(xx,zz,1.56,.95,.82)
 }
}

tube('lineG',[[4.67,2.1,17.25],[8.76,1.89,12.36],[11.69,2.22,15.86],[12.23,2.57,19.13],[wellTreeX-.055,2.27,wellTreeZ-.08]],.006)
// Drying line, bowed by the load. UVs remain bound to the folded surfaces when seen from the side.
function line(t){return [14.71-.12*Math.sin(t*3.14),2.21-.176*Math.sin(3.14*t),15.68+3.23*t]}
tube('pipe',[[Tp,2.27,R+2*B],...Array.from({length:13},(_,i)=>line(i/12)),[Tp,2.26,R+3*B]],.004)
for(let [key,u,v,w,h] of data.laundry){
 let geo=new T.PlaneGeometry(1,1,20,14),p=geo.attributes.position,mid=(u+w*.5)/800*.75+.045
 let [xx,yy,zz]=line(mid),top=yy-.068-(v-110)*.0025,phase=(u%14)*.66
 for(let i=0;i<p.count;i++){
  let l=p.getX(i),t=.5-p.getY(i)
  p.setXYZ(i,xx+.054*Math.sin(phase)+.025*Math.sin(l*14+t*1.6+phase)+t*.029,top-t*h*.00325,zz+l*w*.00312+.027*t*Math.sin(phase))
 }
 geo.computeVertexNormals();mesh(geo,mat(key,0xffffff,true))
 let s=Math.min(w*.00133,.165)
 tube('pipe',[[xx,yy+.02,zz+.025],[xx,yy+.028,zz],[xx,yy-.018,zz-.005],[xx,top+.025,zz],[xx,top-.03,zz+s],[xx,top-.03,zz-s],[xx,top+.025,zz]],.004)
}
obs.push([14.61,16.56,.44],[14.65,17.12,.46],[14.65,17.68,.46],[14.65,18.15,.41])
for(let t of [16.12,16.42,16.72]){
 beam('potSmall',[14.22,.151,t],[14.22,.414,t],.098,.141)
 shadow(14.22,t,.56,.53,.98,.158)
}
card('flowers',14.09,.156,16.43,.93,1.05,side)
obs.push([14.26,16.42,.43])
box('paperSide',W-.52,1.02,13.15,.82,1.74,1.09)
card('carton',W-.935,.15,13.15,1.091,1.744,side)
shadow(W-.77,13.15,1.5,1.83,.86,.157)
obs.push([W-.69,13.15,.84])
for(let j=0;j<2;j++){
 let z=15.89+j*1.49
 card('sacks',(1-(z-3)*.061)+.26,.01,z,1.82,.76,1.63,j?0xc2bbb0:0xe1ded1)
 shadow((1-(z-3)*.061)+.28,z,1.36,2,.98)
}
// Pump, twin taps and concrete pad at the washing point.
box('step',Q,.035,J,.99,.07,.86)
for(let i of [-1,1]){
 const z=J+.258*i
 tube('pipe',[[Q,.07,z],[Q,.49,z],[Q,.61,z],[Q+.08,.645,z],[Q+.16,.64,z],[Q+.17,.595,z]],.023)
 beam('metal',[Q+.049,.664,z-.065],[Q+.049,.664,z+.065],.014)
 beam('dark',[Q-.245,.068,J+i*.104],[Q-.245,.894,J+i*.085],.021)
}
beam('pipe',[Q,.41,J-.26],[Q,.41,J+.26],.022)
beam('pump',[Q-.255,.72,J],[Q-.255,.964,J],.125)
beam('pumpTop',[Q-.255,.965,J],[Q-.255,1.044,J],.142,.107)
obs.push([Q,J,.58]);shadow(Q,J,1.71,1.56,.87)
// Low table and a pair of benches under the tree
const tx=9.63,tz=20.57
function stool(x,z,w,d,h){
 box('table',x,h,z,w,.038,d);box('paint',x,h-.066,z,w-.036,.09,d-.036)
 for(let i of [-1,1])for(let j of [-1,1])box('paint',x+i*(w/2-.056),h*.5,z+j*(d/2-.054),.042,h,.042)
 shadow(x,z,1.75*w,1.62*d,.91);obs.push([x,z,.19+Math.max(w,d)/2])
}
stool(tx,tz,.75,1.12,.55);stool(tx+.03,tz-.85,.38,.33,.31);stool(tx-.19,tz+.92,.54,.31,.3)
}




for(let z of [14.14,15.75,17.36,18.98,20.62])shadow(W-.23,z,2.1,4.15,.74,.164)
for(let z of [R+B,R+B*2,R+B*3,R+B*4])shadow(Tp,z,.94,.87,1,.165)
shadow(W-.68,13.24,2.29,2.33,.95,.165)
shadow(14.22,16.41,.97,1.52,1,.165)
tube('pipe',[[Tp-.17,.58,22.6],[Tp-.17,1.01,22.6],[Tp-.28,1.035,22.6],[Tp-.37,1.02,22.6],[Tp-.37,.986,22.6]],.017)



tube('wire',[[Tp,2.7,R+B],[Tp-.4,2.4,D-1],[A+.5,2.58,D+.28],[11.8,2.52,22],[12,2.74,25.59]],.007)
for(let [x,z] of data.bars.slice(0,4)) {
 box(mat('postSide',0xaba199),x,.154+1.51,z+.12,.259,3.014,.031)
 box(mat('postSide',0xaba199),x,.154+1.51,z-.12,.259,3.014,.031)
}
for(let j=0;j<5;j++)shadow(1.1,4+j*4,2,6,.6)
for(let j=0;j<4;j++)shadow(2+j*4,25.44,6,1.8,.67)
shadow(1.6,19.66,1.2,1.09,.84)
shadow(Q,J,.8,.54,.9)
shadow(Q+.48,J-.07,.66,.42,.98)
shadow(1.7,5.47,1.2,.86,.9)
for(let j=0;j<8;j++){let x=Tp-.72,z=R+j*1.6;shadow(x,z,1.6,3.8,.4)}
for(let obj of scene.children){
 if(obj.isMesh&&obj!==sky&&!obj.material.transparent&&obj.material.map!==maps.soil&&Math.hypot(obj.position.x-8,obj.position.z-13)<19)obj.castShadow=true
 if(obj.material?.map===maps.soil)obj.castShadow=false
}
function pack(k,x,y,z,w,h,d,angle=0){let b=box(k,x,y+h*.5,z,w,h,d,angle);b.castShadow=true;shadow(x,z,1.7*w,1.5*d,.81,y+.008);return b}


pack('paper',W-.45,.151,R+1.56,.51,.77,.48,.13)
pack('cab',W-.26,.151,R+2.45,.39,1.15,.56,.04)


for(let z of [R+2.36*B,R+2.96*B]){beam('potSmall',[W-.51,.152,z],[W-.51,.38,z],.106,.133);shadow(W-.51,z,.51,.53,.8,.158)}
for(let z of [R+B*1.5,R+B*2.5]){
 beam('dark',[15.28,3.14,z],[15.28,2.99,z],.021)
 mesh(new T.SphereGeometry(.049,10,10),'white',15.28,2.97,z)
}
tube('wire',[[14.28,3.02,R+B],[15.28,2.99,R+B*1.5],[15.3,2.9,R+B*2],[15.28,2.99,R+B*2.5],[14.32,3.05,R+B*3]],.009)
{
 const x=6.1,z=24.5
 pack('wood',x,.77,z,1.44,.056,.71)
 for(let k of [-1,1])for(let m of [-1,1])pack('wood',x+.59*k,0,z+.26*m,.055,.77,.055)
 beam('metal',[x,.827,z],[x,.957,z],.195,.299);beam('dark',[x,.956,z],[x,.961,z],.26)
 obs.push([x,z,.84])
}
for(let [x,z] of [[.74,17.9],[1.74,5.49],[W-.46,R+1.57],[W-.4,R+B+.56],[W-.4,R+2.14*B]])obs.push([x,z,.56])
for(let j=0;j<3;j++){
 const z=17.27+j*.85
 shadow(.68,z,1.1,1.12,.9)
}
for(let j=0;j<4;j++){
 let t=R+B*(j+1)
 box(mat('column',0xb4ad9f),Tp,.17,t,.29,.065,.29)
}
for(let k=0;k<12;k++)shadow(15.81,10+k,.92,3.4,.93,.161)

shadow(12,14,6,5,.18)
shadow(6,12,7.6,5,.18)
// Separate fabric from the doorway. Its upper corner hangs on the right jamb.
{
 const z=data.entryZ,x=1-(z-3)*.061
 const shape=new T.PlaneGeometry(1,1,34,44),pos=shape.attributes.position,cols=[]
 for(let i=0;i<pos.count;i++){
  const t=pos.getX(i)+.5,v=.5-pos.getY(i),b=Math.sin(v*Math.PI)
  const u=.47+.014*b+(t-.5)*(.145-.038*b)
  const phi=6.12*Math.PI*t+.64*Math.sin(v*5+t*4)+.37*Math.cos(15*t+v)
  const d=.032+.025*b+.026*v+(.016+.039*b+.025*v)*Math.sin(phi)
  const y=2.151-1.977*v+.03*v*Math.cos(phi)+.044*Math.sin(v*2+t*5)
  pos.setXYZ(i,x+.061*u+d,y,z-u)
  const lum=.54+.27*Math.cos(phi-.9)+.07*Math.sin(2*phi)+.075*b+.041*Math.sin(v*46+t*3)
  cols.push(lum,lum,lum)
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(cols,3));shape.computeVertexNormals()
 const cloth=mesh(shape,new T.MeshBasicMaterial({map:maps.drape,side:T.DoubleSide,vertexColors:true}))
 cloth.castShadow=true;const second=cloth.clone();second.position.set(-.056,0,.913);scene.add(second);shadow(x+.19,z-.52,.72,.91,.87,.014)
 shadow(x+.28,z,1.51,1.93,.69,.011)
 const pull=new T.CatmullRomCurve3([[x-.133,1.051,z+.382],[x-.045,1.023,z+.382],[x-.034,.94,z+.382],[x-.127,.915,z+.382]].map(a=>new V(...a)))
 mesh(new T.TubeGeometry(pull,12,.013,8),'fastener')
 obs.push([x+.23,z-.48,.349])
}
