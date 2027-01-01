// Only the server can grant the owner role. The UI flag merely reveals its controls.
if(window.yardOwner){
 const settings=document.createElement('button')
 settings.id='ownerButton';settings.textContent='屋主管理'
 $('lounge').append(settings)
 const dialog=document.createElement('dialog')
 dialog.id='ownerDialog'
 dialog.innerHTML=`<div class="visHead"><strong>屋主管理</strong><button type="button" aria-label="关闭管理" id="closeOwner">×</button></div>
 <details id="visitHistory"><summary>访客记录</summary>
 <p>北京时间 · 最近 7 天，最多 50 条。昵称会重复使用，人数含在线屋主。</p>
 <ol id="visitRows"></ol></details>
 <form id="changeDoor" autocomplete="off">
 <label for="newDoor">修改门禁密码</label>
 <p>使用 3 至 8 位数字。已在院里的人可以继续玩。</p>
 <div><input id="newDoor" inputmode="numeric" autocomplete="off" pattern="[0-9]{3,8}" maxlength="8" placeholder="新门禁密码" required><button>保存</button></div>
 </form>
 <form id="grantOwner" autocomplete="off"><label for="deviceId">绑定另一台屋主设备</label>
 <p>在另一台设备的进院页面长按「回家」5 秒，点「绑定屋主设备」，再在这里输入编号。批准后该设备也能修改门禁密码，只绑定自己的设备。</p>
 <div><input id="deviceId" inputmode="numeric" autocomplete="off" maxlength="8" pattern="[0-9]{8}" placeholder="8 位绑定编号" required><button>批准</button></div></form>
 <output id="ownerNote" role="status"></output><button type="button" id="forgetDevice">取消本机免输</button>`
 document.body.append(dialog)
 dialog.addEventListener('keydown',e=>e.stopPropagation())
 dialog.addEventListener('keyup',e=>e.stopPropagation())
 const visitTime=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
 const describe=r=>visitTime.format(r.at)+' · '+visitors[r.id-1]+'进院 · 共'+r.total+'人'
 const history=$('visitHistory'),list=$('visitRows')
 let request=0
 async function loadVisits(){
   const version=++request
   list.textContent='正在读取…'
   try{
     const res=await fetch('/yard/access',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'visits'})})
     if(!res.ok)throw Error()
     const {rows}=await res.json()
     if(version!==request)return
     list.replaceChildren()
     if(!rows.length)list.textContent='最近还没有访客'
     for(const row of rows){
       const li=document.createElement('li')
       li.textContent=describe(row)
       list.append(li)
     }
   }catch{if(version===request)list.textContent='加载失败，请重新展开'}
 }
 history.ontoggle=()=>{if(history.open)loadVisits()}
 window.yardArrival=row=>{
   notice(describe(row))
   clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>msg.hidden=true,5500)
   if(dialog.open&&history.open)loadVisits()
 }
 const status=t=>$('ownerNote').textContent=t
 settings.onclick=()=>{keys={};stopWalk();status('');dialog.showModal();if(history.open)loadVisits()}
 $('closeOwner').onclick=()=>dialog.close()
 async function action(op,field,msg){
   const number=field?$(field).value:undefined
   const btn=field?$(field).form.querySelector('button'):$('forgetDevice')
   btn.disabled=true;status('正在保存…')
   try{
     const r=await fetch('/yard/access',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,number})})
     if(!r.ok){status(r.status===403?'屋主身份已失效，请重新绑定':r.status===410?'编号不正确或已过期':'未能保存，请重试');return}
     if(field)$(field).value=''
     status(msg)
     if(op==='forget')location.reload()
   }catch{status('网络连接中断，请重试')}
   finally{btn.disabled=false}
 }
 $('changeDoor').onsubmit=e=>{e.preventDefault();action('change','newDoor','新门禁密码已生效')}
 $('grantOwner').onsubmit=e=>{e.preventDefault();if(confirm('确认这是你自己的设备，并允许它修改门禁密码？'))action('approve','deviceId','已绑定新设备')}
 $('forgetDevice').onclick=()=>{if(confirm('取消后本浏览器会退出屋主身份，确定继续？'))action('forget',null,'已取消')}
}
