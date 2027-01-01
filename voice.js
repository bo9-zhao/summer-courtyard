// Live, opt-in audio. 40 ms of companded mono at 12 kHz per packet.
// No recorder, disk writes, analytics or third-party call service.
function yardVoice(link,onChange){
 const RATE=12000,N=480,Context=window.AudioContext||window.webkitAudioContext
 let context,master,source,proc,stream,token=0,mode=0,loading=false
 const players=new Map(),active=new Set()
 const lut=Float32Array.from({length:256},(_,b)=>{
   const v=b-128;return Math.sign(v)*(Math.pow(256,Math.abs(v)/127)-1)/255
 })
 function muteCapture(){
   if(proc){proc.disconnect();proc.onaudioprocess=null;if(proc.port)proc.port.onmessage=null}
   source?.disconnect()
   if(stream)for(const t of stream.getTracks()){t.onended=null;t.stop()}
   stream=proc=source=null
 }
 function clear(id){
   for(const node of active)if(!id||node.guest===id){node.stop();active.delete(node)}
   if(id)players.delete(id);else players.clear()
 }
 function end(listen=false){
   ++token;loading=false;muteCapture()
   mode=listen&&context?.state==='running'?1:0
   if(!mode){clear();context?.close().catch(()=>{});context=master=null}
   onChange(mode)
 }
 function encode(hz,emit){
   // Input buffers may be 44.1 or 48 kHz. Carry the fractional phase across blocks.
   let out=new Uint8Array(481),index=1,phase=0,sum=0,count=0,peak=0,hang=0
   return block=>{
     for(let i=0;i<block.length;i++){
       sum+=block[i];count++;phase+=12000
       if(phase<hz)continue
       phase-=hz
       const v=Math.max(-1,Math.min(1,sum/count*1.06))
       sum=count=0;peak=Math.max(peak,Math.abs(v))
       out[index++]=128+Math.round(Math.sign(v)*127*Math.log1p(255*Math.abs(v))/Math.log(256))
       if(index===481){
         if(peak>.009)hang=8
         if(hang>0){emit(out);hang--}
         peak=0;index=1;out=new Uint8Array(481)
       }
     }
   }
 }
 async function join(speak){
   if(!link()){notice('连上院子后再加入语音');return}
   if(!Context||speak&&!navigator.mediaDevices?.getUserMedia){notice('请用支持麦克风的系统浏览器打开');return}
   const n=++token
   muteCapture();loading=true
   try{
     if(!context){
       context=new Context({latencyHint:'interactive'})
       master=context.createDynamicsCompressor();master.connect(context.destination)
     }
     const ctx=context,started=ctx.resume().catch(()=>{})
     if(speak){
       const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1},video:false})
       if(n!==token){mic.getTracks().forEach(t=>t.stop());return}
       stream=mic
       stream.getAudioTracks()[0].onended=()=>{if(n===token)end(true)}
     }
     await started
     if(n!==token)return
     if(document.hidden||!link()||ctx.state!=='running')throw Error('inactive')
     if(speak){
       const send=packet=>{
         const socket=link()
         if(n!==token||mode!==2||!socket||document.hidden||socket.bufferedAmount>6000)return
         socket.send(packet);onChange(2,true)
       }
       source=ctx.createMediaStreamSource(stream)
       if(ctx.audioWorklet&&window.AudioWorkletNode){
         const code='const encode='+encode.toString()+';class VoiceInput extends AudioWorkletProcessor{constructor(){super();this.consume=encode(sampleRate,b=>this.port.postMessage(b))}process(input){if(input[0]?.[0])this.consume(input[0][0]);return true}}registerProcessor("yard-'+n+'",VoiceInput)'
         const blob=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
         try{
           await ctx.audioWorklet.addModule(blob)
           if(n!==token)return
           proc=new AudioWorkletNode(ctx,'yard-'+n)
           proc.port.onmessage=e=>send(e.data)
         }catch{}finally{URL.revokeObjectURL(blob)}
       }
       if(n!==token)return
       if(!proc){
         const convert=encode(ctx.sampleRate,send)
         proc=ctx.createScriptProcessor(1024,1,1)
         proc.onaudioprocess=e=>convert(e.inputBuffer.getChannelData(0))
       }
       source.connect(proc);proc.connect(ctx.destination)
     }
     mode=speak?2:1;loading=false;onChange(mode)
   }catch(e){
     if(n!==token)return
     end(mode===1)
     notice(e.name==='NotAllowedError'?'麦克风未授权，可仅收听':'语音无法启动，请检查麦克风或用系统浏览器')
   }
 }
 function play(packet){
   if(!mode||context?.state!=='running'||document.hidden||packet.length!==N+1)return
   const id=packet[0],now=context.currentTime
   let at=players.get(id)||0
   if(at-now>.32)return
   if(at<now+.005)at=now+.096
   const buf=context.createBuffer(1,N,RATE),samples=buf.getChannelData(0)
   for(let i=0;i<N;i++)samples[i]=lut[packet[i+1]]
   const node=context.createBufferSource();node.buffer=buf;node.guest=id
   node.connect(master);active.add(node);node.onended=()=>{active.delete(node);node.disconnect()}
   node.start(at);players.set(id,at+N/RATE)
 }
 return {join,end,clear,play,get mode(){return mode},get loading(){return loading},get audio(){return context}}
}

