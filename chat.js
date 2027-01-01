const yardChat=(()=>{
 const panel=$('chatBox'),log=$('chatLog'),input=$('chatInput'),btn=$('chatOpen'),send=$('chatSend'),badge=$('unread')
 let pending=null,missed=0,connected=false,timer,composing=false
 const status=text=>$('chatStatus').textContent=text
 function update(){
   send.disabled=!connected||pending!==null||!input.value.trim()||composing
 }
 function hint(){
   status(connected?'同院玩家都能看到 · 刷新后清空':location.protocol==='file:'?'文字聊天需要打开联机版':'等待连接院子…')
   update()
 }
 function connect(state){
   if(!state&&pending!==null)fail('连接中断，未确认送达')
   connected=state;hint()
 }
 function fail(reason){
   clearTimeout(timer);pending=null;status(reason);update()
 }
 function scrollEnd(){log.scrollTop=log.scrollHeight}
 function message(id,text,mine){
   if(mine){
     clearTimeout(timer)
     if(pending===input.value)input.value=''
     pending=null;hint()
   }
   $('noText')?.remove()
   const row=document.createElement('div'),who=document.createElement('small'),bubble=document.createElement('span')
   row.className=mine?'ownText':'peerText'
   who.textContent=mine?'我 · '+visitors[id-1]:visitors[id-1]
   bubble.textContent=text
   const atEnd=log.scrollHeight-log.scrollTop-log.clientHeight<35
   row.append(who,bubble);log.append(row)
   if(log.childElementCount>60)log.firstElementChild.remove()
   if(atEnd||mine)scrollEnd()
   if(panel.hidden&&!mine){
     missed++;badge.hidden=false;badge.textContent=missed>99?'99+':String(missed)
     if(!document.body.classList.contains('hide')&&!document.hidden&&!$('ownerDialog')?.open)
       notice(visitors[id-1]+'  '+Array.from(text).slice(0,20).join('')+(Array.from(text).length>20?'…':''))
   }
 }
 function fit(){
   if(panel.hidden)return
   const v=window.visualViewport,height=v?.height||innerHeight
   panel.style.top=((v?.offsetTop||0)+maxTop(height))+'px'
   panel.style.height=Math.min(412,height-maxTop(height)-12)+'px'
   scrollEnd()
 }
 function maxTop(height){return height<540?6:innerWidth<=560?168:innerWidth<=750?120:146}
 function show(open){
   btn.setAttribute('aria-expanded',String(open));panel.hidden=!open
   if(!open){input.blur();return}
   stopWalk();keys={};scroll=0;garden.close()
   if(!$('lounge').hidden)$('dismiss').click()
   missed=0;badge.hidden=true;badge.textContent=''
   hint();fit()
   if(connected)input.focus({preventScroll:true})
 }
 btn.onclick=()=>show(panel.hidden)
 $('chatClose').onclick=()=>show(false)
 document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!e.target.closest('#chatOpen,#chatBox'))show(false)},true)
 window.visualViewport?.addEventListener('resize',fit)
 window.visualViewport?.addEventListener('scroll',fit)
 window.addEventListener('resize',fit)
 panel.addEventListener('keydown',e=>{
   e.stopPropagation()
   if(e.key==='Escape'&&!e.isComposing)show(false)
   if(e.key==='Enter'&&(e.isComposing||composing||e.keyCode===229))e.preventDefault()
 })
 panel.addEventListener('keyup',e=>e.stopPropagation())
 input.oncompositionstart=()=>{composing=true;update()}
 input.oncompositionend=()=>{composing=false;update()}
 input.oninput=update
 $('chatForm').onsubmit=e=>{
   e.preventDefault()
   if(send.disabled||!input.value.trim()||composing||!connected||pending!==null)return
   if(!gathering.send(['chat',input.value.trim()])){fail('尚未连上院子，请稍后再试');return}
   pending=input.value;status('发送中…');update()
   timer=setTimeout(()=>fail('未确认送达，请检查连接'),7000)
   input.focus({preventScroll:true})
 }
 hint()
 return {message,connect,fail}
})()
