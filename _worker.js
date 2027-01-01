// Pages entry point for the shared yard. Never forward cookies or query parameters.
export default {
 async fetch(req,env){
   if(new URL(req.url).pathname!=='/yard')return env.ASSETS.fetch(req)
   const origin=req.headers.get('Origin')
   if(!['https://summer-courtyard.pages.dev','https://bo9-zhao.github.io'].includes(origin))return new Response('Forbidden',{status:403})
   if(req.method!=='GET'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket only',{status:426})
   return fetch('https://summer-courtyard-live.tt136971.workers.dev/yard',{headers:{Origin:origin,Upgrade:'websocket'},redirect:'manual'})
 }
}
