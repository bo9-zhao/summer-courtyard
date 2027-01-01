// Dedicated to the one shared courtyard. No voice or position history is stored.
const ALLOWED=['https://summer-courtyard.pages.dev','https://bo9-zhao.github.io']
const LIMIT=8, FRAME=480
export default {
 async fetch(req,env){
   const url=new URL(req.url),origin=req.headers.get('Origin')
   if(url.pathname!=='/yard')return new Response('Not found',{status:404})
   const local=['localhost','127.0.0.1'].includes(url.hostname)
   if(!ALLOWED.includes(origin)&&!(local&&/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(origin)))return new Response('Forbidden',{status:403})
   if(req.method!=='GET'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket only',{status:426})
   return env.ROOM.get(env.ROOM.idFromName('summer-v1')).fetch(req)
 }
}
export class Yard {
 constructor(ctx){
   this.ctx=ctx
   this.people=new Map()
   for(const ws of ctx.getWebSockets()){
     const state=ws.deserializeAttachment()
     if(state&&ws.readyState===1)this.add(ws,state)
   }
 }
 add(ws,state){this.people.set(ws,{state,start:Date.now(),bytes:0,frames:0})}
 send(ws,data){try{ws.send(data)}catch{this.drop(ws)}}
 broadcast(skip,msg){
   const s=JSON.stringify(msg)
   for(const ws of this.people.keys())if(ws!==skip)this.send(ws,s)
 }
 async fetch(){
   const [client,ws]=Object.values(new WebSocketPair())
   const roster=Array.from(this.people.values(),p=>p.state)
   if(roster.length>=LIMIT){
     ws.accept();ws.send('["full"]');ws.close(4001,'Full')
   }else{
     let id=1
     while(roster.some(p=>p.id===id))id++
     const state={id,pos:null,voice:0}
     this.ctx.acceptWebSocket(ws)
     ws.serializeAttachment(state)
     this.add(ws,state)
     this.send(ws,JSON.stringify(['hello',id,roster]))
     this.broadcast(ws,['join',id])
   }
   return new Response(null,{status:101,webSocket:client})
 }
 webSocketMessage(ws,raw){
   const user=this.people.get(ws)
   if(!user)return
   if(Date.now()-user.start>=1000){user.start=Date.now();user.bytes=user.frames=0}
   user.bytes+=typeof raw==='string'?2*raw.length:raw.byteLength
   if(++user.frames>65||user.bytes>26000){this.drop(ws);ws.close(1008,'Rate limit');return}
   const p=user.state
   if(typeof raw!=='string'){
     if(raw.byteLength!==FRAME+1||p.voice!==2)return
     const packet=new Uint8Array(raw);packet[0]=p.id
     for(const [peer,member] of this.people)if(ws!==peer&&member.state.voice)this.send(peer,packet.buffer)
     return
   }
   if(raw.length>160)return
   if(raw==='?'){this.send(ws,'!');return}
   let msg
   try{msg=JSON.parse(raw)}catch{return}
   if(!Array.isArray(msg)||!msg.every(Number.isFinite))return
   if(msg.length===1&&[0,1,2].includes(msg[0])){
     if(p.voice===msg[0])return
     p.voice=msg[0];this.broadcast(ws,['voice',p.id,p.voice])
   }else if(msg.length===5){
     const [x,z,rot,sit,drive]=msg
     if(x< -3||x>17||z<0||z>26||Math.abs(rot)>7||![0,1,2,3].includes(sit)||![0,1].includes(drive))return
     if(sit>=2&&[...this.people.values()].some(u=>u!==user&&u.state.pos?.[3]===sit)){
       this.send(ws,'["taken"]');return
     }
     p.pos=msg;this.broadcast(ws,['move',p.id,msg])
   }else return
   ws.serializeAttachment(p)
 }
 drop(ws){
   const user=this.people.get(ws)
   if(!user)return
   this.people.delete(ws);this.broadcast(ws,['leave',user.state.id])
 }
 webSocketClose(ws,code){this.drop(ws);try{ws.close(code===1000?1000:1001)}catch{}}
 webSocketError(ws){this.drop(ws);try{ws.close(1011)}catch{}}
}

