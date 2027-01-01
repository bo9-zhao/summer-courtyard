// Only expose the entry screen and verification file before access is granted.
const site='https://summer-courtyard.pages.dev'
const service='https://summer-courtyard-live.tt136971.workers.dev'
const check='/54569d442d856f97057cb25888f234c7.txt'
const deny=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}})
export default {
 async fetch(req,env){
   const url=new URL(req.url),path=url.pathname
   if(req.method==='GET'&&(path==='/'||path==='/index.html'||path===check||path==='/welcome.jpg')){
     const response=await env.ASSETS.fetch(new URL(path==='/index.html'?'/':path,url))
     const out=new Response(response.body,response)
     out.headers.set('Cache-Control','no-store')
     out.headers.set('X-Frame-Options','DENY')
     out.headers.set('Referrer-Policy','no-referrer')
     return out
   }
   if(path!=='/yard'&&path!=='/yard/access')return deny(404)
   if(req.headers.get('Origin')!==site)return deny(403)
   const headers=new Headers({Origin:site})
   const cookies=(req.headers.get('Cookie')||'').split(';').map(v=>v.trim()).filter(v=>/^__Host-yard(Device|Visit)=[a-f0-9-]{72}$/.test(v))
   if(cookies.length)headers.set('Cookie',cookies.join('; '))
   if(path==='/yard'){
     if(req.method!=='GET'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return deny(426)
     headers.set('Upgrade','websocket')
     return fetch(service+path,{headers,redirect:'manual'})
   }
   if(req.method!=='POST'||req.headers.get('Content-Type')?.split(';')[0]!=='application/json'||Number(req.headers.get('Content-Length'))>512)return deny(400)
   const raw=await req.text()
   if(raw.length>512)return deny(400)
   let op
   try{op=JSON.parse(raw).op}catch{return deny(400)}
   headers.set('Content-Type','application/json')
   const response=await fetch(service+path,{headers,method:'POST',body:raw,redirect:'manual'})
   if(op!=='open'||!response.ok){
     const out=new Response(await response.text(),{status:response.status,headers:{'Content-Type':'application/json','Cache-Control':'private, no-store'}})
     if(response.headers.has('Set-Cookie'))out.headers.set('Set-Cookie',response.headers.get('Set-Cookie'))
     return out
   }
   const role=await response.json()
   if(typeof role.owner!=='boolean')return deny(503)
   const game=await env.ASSETS.fetch(new URL('/game',url))
   if(game.status!==200)return deny(503)
   const out=new Response(game.body,{headers:{'Content-Type':'text/html;charset=UTF-8','Cache-Control':'private, no-store','X-Yard-Role':role.owner?'owner':'guest'}})
   if(response.headers.has('Set-Cookie'))out.headers.set('Set-Cookie',response.headers.get('Set-Cookie'))
   return out
 }
}
