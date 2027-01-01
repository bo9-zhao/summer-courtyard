// Room access is checked before accepting a socket or returning the game.
// The device code identifies a pending browser. It cannot authorize a device.
const stamp=()=>Math.floor(Date.now()/1000)
const secret=()=>crypto.randomUUID()+crypto.randomUUID()
const DEVICE='__Host-yardDevice',VISIT='__Host-yardVisit'
function cookie(req,name){
 const s=(req.headers.get('cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(name+'='))
 return s?.slice(name.length+1)||''
}
async function digest(s){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
 return [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('')
}
function result(status,data={},name,value,age){
 const headers={'Cache-Control':'private, no-store','Content-Type':'application/json; charset=utf-8'}
 if(name)headers['Set-Cookie']=name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age
 return new Response(JSON.stringify(data),{status,headers})
}
export class Door{
 constructor(ctx,env){
   this.env=env
   this.db=ctx.storage.sql
   this.exec('CREATE TABLE IF NOT EXISTS door (k TEXT PRIMARY KEY, v TEXT, expires INTEGER)')
   this.exec('CREATE INDEX IF NOT EXISTS expiry ON door(expires)')
 }
 exec(q,...args){return this.db.exec(q,...args)}
 get(k){return this.exec('SELECT v FROM door WHERE k=? AND expires>?',k,stamp()).toArray()[0]?.v}
 put(k,v,ttl=3153600000){this.exec('INSERT OR REPLACE INTO door VALUES(?,?,?)',k,v,stamp()+ttl)}
 remove(k){this.exec('DELETE FROM door WHERE k=?',k)}
 limited(k,max,ttl){
   const key=k+':'+Math.floor(stamp()/ttl),n=Number(this.get(key)||0)
   if(n>=max)return true
   this.put(key,String(n+1),ttl*2);return false
 }
 async access(req,identity={}){
   if(!this.env.OWNER_SHA||!this.env.INITIAL_SHA||!this.env.DOOR_SALT)return result(503)
   const live=new URL(req.url).pathname==='/yard'
   const device=cookie(req,DEVICE),visit=cookie(req,VISIT)
   const dk=device?'device:'+await digest(device):''
   const vk=visit?'session:'+await digest(visit):''
   if(live){
     if(dk&&this.get(dk)==='owner'){identity.owner=dk;return null}
     if(vk&&this.get(vk)===(this.get('generation')||'1')){
       identity.visit=this.get('link:'+vk)||vk
       return null
     }
     return result(401)
   }
   if(req.method!=='POST'||req.headers.get('Content-Type')?.split(';')[0]!=='application/json'||Number(req.headers.get('Content-Length'))>512)return result(400)
   const raw=await req.text()
   if(raw.length>512)return result(400)
   let data
   try{data=JSON.parse(raw)}catch{return result(400)}
   const {op,number,proof}=data||{}
   const addr=req.headers.get('cf-connecting-ip')||'local'
   const ip=await digest(this.env.DOOR_SALT+addr)
   const master=op==='approve'&&typeof proof==='string'&&proof.length===64&&await digest(proof)===this.env.OWNER_SHA
   const code=typeof number==='string'&&/^[0-9]{3,8}$/.test(number)?await digest(this.env.DOOR_SALT+number):null
   const token=secret(),hash=await digest(token)
   const owner=dk&&this.get(dk)==='owner'
   if(op==='visits'){
     if(!owner)return result(403)
     return result(200,{rows:JSON.parse(this.get('visits')||'[]').filter(r=>Date.now()-r.at<7*86400000)})
   }
   if(op==='status')return result(200,{owner:!!owner,valid:!!(owner||(vk&&this.get(vk)===(this.get('generation')||'1')))})
   this.exec('DELETE FROM door WHERE expires<=?',stamp())
   if(op==='pair'){
     if(owner)return result(200,{owner:true})
     if(this.limited('pair:'+ip,12,300)||this.limited('pair-total',120,300))return result(429)
     let id
     do{id=String(10000000+crypto.getRandomValues(new Uint32Array(1))[0]%90000000)}while(this.get('pair:'+id))
     this.put('pair:'+id,hash,300)
     this.put('device:'+hash,'pending',300)
     return result(200,{id},DEVICE,token,31536000)
   }
   if(op==='approve'){
     if(!owner&&!master)return result(403)
     if(!code||number.length!==8)return result(400)
     const h=this.get('pair:'+number)
     if(!h||this.get('device:'+h)!=='pending')return result(410)
     this.remove('pair:'+number)
     this.put('device:'+h,'owner',31536000)
     return result(200,{ok:true})
   }
   if(op==='change'){
     if(!owner)return result(403)
     if(!code)return result(400)
     this.put('number',code)
     this.put('generation',crypto.randomUUID())
     return result(200,{ok:true})
   }
   if(op==='forget'){
     if(!owner)return result(403)
     this.remove(dk)
     return result(200,{ok:true},DEVICE,'',0)
   }
   if(op!=='open')return result(400)
   if(owner)return result(200,{owner:true})
   if(!code)return result(401)
   const gen=this.get('generation')||'1'
   if(this.limited('entry:'+ip+':'+gen,8,60)||this.limited('all:'+gen,100,60))return result(429)
   if(code!==(this.get('number')||this.env.INITIAL_SHA))return result(401)
   this.put('session:'+hash,gen,43200)
   // A fresh password submission rotates the cookie but keeps a short-lived deduplication key.
   this.put('link:session:'+hash,vk&&this.get(vk)===gen?(this.get('link:'+vk)||vk):crypto.randomUUID(),43200)
   return result(200,{owner:false},VISIT,token,43200)
 }
}
