let yardCar=null
const points=[['老树下',8.04,17.63,1.58,1.484,-.065,9],['院子里',6.89,18.23,1.57,1.99,.012,10],['水泵旁',7.87,20.5,1.55,-1.31,-.22,13],['檐下',13.05,16.32,1.51,1.81,.045,11],['往回看',15.25,14.45,1.59,-1.55,-.07,12],['砖房门',3.05,data.entryZ+.65,1.56,-1.324,-.156,12],['大门',4.98,22.14,1.53,-1.73,-.165,8],['进院',-1.54,24.39,1.54,1.15,-.19,8],['红帘门',15.18,19.72,1.53,3.12,-.166,11],['菜园',4.02,3.03,1.59,1.77,-.32,10]]
let x,z,y,h,a,pitch,drag,scroll=0,keys={},idx=0,album=-1,zoom=1,dirty=true
function controls(buttons){
 $('nav').replaceChildren()
 for(const [label,action,sel] of buttons){let btn=document.createElement('button');btn.textContent=label;btn.onclick=()=>{action();btn.blur()};btn.className=sel?'on':'';$('nav').append(btn)}
}
function walkMenu(){controls(points.slice(0,9).map(([name],i)=>[name,()=>go(i),idx===i]))}
$('gardenGo').onclick=()=>go(9)
function go(i){garden.close();if(Number.isFinite(x))gathering.preset(i);if(yardCar?.driving)yardCar.exit(true);stopWalk();yardLife.cancel();[,x,z,h,a,pitch]=points[i];if(yardCar?.occupied(x,z))[x,z]=yardCar.stepOut();idx=i;scroll=0;zoom=1;dirty=true;keys={};y=h+elev(x,z);resize();walkMenu();if(i===9)garden.visit()}
function elev(x,z){return z>R&&z<F?.15*T.MathUtils.smoothstep(x,Tp-.48,Tp-.12):0}
function room(x,z){return !yardCar?.occupied(x,z)&&(x>.55+1-z*.061 || passage(x,z))&&x<W-.44&&z>.48&&z<25.1&&(z<=F-.2||x<Tp-.4)&&(z>R||x<Tp-.36||z<R-.38)&&!obs.some(([j,k,r])=>(j-x)**2+(k-z)**2<r*r)}
function resize(){let asp=innerWidth/innerHeight;cam.aspect=asp;cam.fov=2*Math.atan(Math.min(1.17,Math.max(.52,1.03/asp))*zoom)*180/Math.PI;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);dirty=true}
function reset(){go(0)}
$('share').onclick=async()=>{
 const url=location.href.split('#')[0]
 if(navigator.share)try{await navigator.share({title:'回家 · 夏日老院',text:'来院子里走一走',url});return}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);notice('链接已复制，可以粘贴给朋友了')}catch(e){window.prompt('复制这个链接分享',url)}
}

$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
$('clean').onclick=$('leave').onclick=()=>document.body.classList.toggle('hide')
onresize=resize
onkeydown=e=>{
 let k=e.key.toLowerCase()
 if(yardCar?.driving){
   if(k.startsWith('arrow')||k===' ')e.preventDefault()
   if(!e.repeat){
     if(k==='escape'||k==='e'){yardCar.exit();return}
     if(k==='v')$('viewCar').click()
     if(k==='r')$('parkCar').click()
   }
   keys[k]=1;return
 }
 if(k==='e'&&!e.repeat&&album<0){yardCar.enter();return}
 if(k==='escape'){garden.close();document.body.classList.remove('hide')}
 if(k==='h'&&!e.repeat)$('clean').click()
 
 keys[k]=1;if(k==='r')reset();if('123456789'.includes(k)&&k.length===1)go(Number(k)-1)
}
onkeyup=e=>delete keys[e.key.toLowerCase()]
onblur=()=>{drag=null;keys={};scroll=0}
