// Shared by the Worker and the offline build. Plot format: [seed, legacyStage, 0, revision, plantedAt, wateredAt, pastBoostMs].
export const gardenBeds=Array.from({length:6},(_,i)=>[7.65+i%3*2.73,i<3?2.82:5.54])
export function bedObstacles(list){
 for(const [x,z] of gardenBeds)
   for(const dx of [-.77,0,.77])for(const dz of [-.38,.38])list.push([x+dx,z+dz,.51])
}
export const growthDays=[0,4,1,2,3]
const gardenHour=3600000,wetTime=6*gardenHour
export function plantAge(plot,now){
 const [seed,,,rev,start,water,boost]=plot
 if(!seed)return {fraction:0,wet:false,ripe:false,remaining:0}
 const length=growthDays[seed]*24*gardenHour
 const damp=water?Math.min(wetTime,Math.max(0,now-water)):0
 const wet=!!water&&damp<wetTime
 const age=Math.max(0,now-start)+boost+damp*.25
 const left=Math.max(0,length-age)
 // Predict the harvest assuming no additional watering.
 const remaining=left-(wet?Math.min(left/5,(wetTime-damp)/4):0)
 return {fraction:Math.min(1,age/length),wet,ripe:!left,remaining}
}
export function migrateGarden(plots,now){
 return plots.map(p=>{
   if(p.length===7)return p
   const [seed,stage,end,rev]=p
   // Older seeds had no sowing time. Preserve earned stages and the
   // old watering deadline, including an in-flight final watering.
   const life=growthDays[seed]*24*gardenHour
   let start=0
   if(seed){
     if(stage===2)start=(end||now)-life
     else if(stage===1)start=(end||now)-life*.5
     else start=now-life*.08
   }
   return [seed,stage,0,rev,start,0,0]
 })
}
export function newGarden(now=Date.now()){
 return migrateGarden([0,1,2,3,0,4].map(seed=>[seed,seed?2:0,0,0]),now)
}
export function tendPlot(plot,action,revision,now){
 if(!plot||plot[3]!==revision)return null
 const [seed,,,rev,start,water,boost]=plot
 if(!seed&&[1,2,3,4].includes(action))return [action,0,0,rev+1,now,0,0]
 const {fraction,wet,ripe}=plantAge(plot,now)
 if(seed&&!ripe&&!wet&&action==='water')
   return [seed,fraction>=.4?1:0,0,rev+1,start,now,boost+(water?wetTime*.25:0)]
 if(seed&&ripe&&action==='pick')return [0,0,0,rev+1,0,0,0]
 return null
}
