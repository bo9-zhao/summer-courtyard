// Shared by the Worker and the offline build. Plot format: [seed, drinks, readyAt, revision].
export const gardenBeds=Array.from({length:6},(_,i)=>[7.65+i%3*2.73,i<3?2.82:5.54])
export function bedObstacles(list){
 for(const [x,z] of gardenBeds)
   for(const dx of [-.77,0,.77])for(const dz of [-.38,.38])list.push([x+dx,z+dz,.51])
}
export function newGarden(){
 return [0,1,2,3,0,4].map(seed=>[seed,seed?2:0,0,0])
}
export function tendPlot(plot,action,revision,now){
 if(!plot||plot[3]!==revision||plot[2]>now)return null
 const [seed,water]=plot
 if(!seed&&[1,2,3,4].includes(action))return [action,0,0,revision+1]
 if(seed&&water<2&&action==='water')return [seed,water+1,now+(water?12000:8000),revision+1]
 if(seed&&water===2&&action==='pick')return [0,0,0,revision+1]
 return null
}
