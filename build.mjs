import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const read = file => readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
const mode = process.argv[2] || '--build'
assert(['--build','--check','--extract','--pack','--sync'].includes(mode), 'Unknown build option')
const assets = JSON.parse(read('textures.json'))
const prefix = 'data:image/webp;base64,'
const names = Object.keys(assets)
assert(names.length > 0)
if (mode === '--extract') mkdirSync('textures', {recursive:true})
for (const key of names) {
  assert(/^[a-zA-Z0-9_-]+$/.test(key), 'Invalid asset name')
  const file = 'textures/' + key + '.webp'
  assert(assets[key].startsWith(prefix), key)
  const b = mode === '--pack' ? readFileSync(file) : Buffer.from(assets[key].slice(prefix.length), 'base64')
  assert(b.toString('ascii',0,4)==='RIFF' && b.toString('ascii',8,12)==='WEBP' && b.readUInt32LE(4)+8===b.length, file)
  if (mode === '--extract') writeFileSync(file,b,{flag:'wx'})
  if (mode === '--pack') assets[key] = prefix + b.toString('base64')
}
if (mode === '--extract') {
  console.log('Extracted ' + names.length + ' WebP files to textures/')
  process.exit(0)
}
// Retain the original precision and spelling of camera and mesh numbers.
const raw = read('scene.json')
const scene = JSON.parse(raw)
assert.deepEqual(scene.m, {})
for (const [key] of scene.p) assert(Object.hasOwn(assets,key), 'Missing texture: ' + key)
const data = raw.replace(/"(?:\\.|[^"\\])*"|\s+/g, token => token.startsWith('"') ? token : '')
  .replace('"m":{}', () => '"m":' + JSON.stringify(assets))
assert.deepEqual(JSON.parse(data).m, assets)
const files = ['engine.js','grove.js','courtyard.js','light.js','navigation.js','pathwalk.js','pets.js','ambience.js','tiida.js','guests.js','voice.js','gathering.js','owner.js','garden.js','chat.js','main.js']
const sounds=JSON.parse(read('sounds.json'))
for(const name of ['dog','pup','crow','twig','leaf','tree','bough']){
  const clip=Buffer.from(sounds[name],'base64')
  assert(clip.length>4000 && clip.subarray(0,3).toString()==='ID3',name)
}
const panels=JSON.parse(read('panels.json'))
for(const name of ['nose','tail','lamp']) assert(panels[name].startsWith(prefix))
const parts = {PANELS:JSON.stringify(panels),SOUNDS:JSON.stringify(sounds),STYLE:read('style.css'),THREE:read('three.min.js'),SCENE:data,GAME:read('garden-rules.mjs').replace(/^export /gm,'')+'\n'+files.map(read).join('\n')}
new Script(parts.THREE, {filename:'three.min.js'})
new Script('const data='+data+';\n'+parts.GAME, {filename:'game.js'})
const output = read('template.html').replace(/\{\{([A-Z]+)\}\}/g, (_,k) => {
  assert(Object.hasOwn(parts,k), k)
  return parts[k]
}).replace(/\n/g,'\r\n')
assert(!/data:image\/jpeg|albumTo\(|Monitor\.mp4|[A-Z]:[\\/]Users[\\/]/i.test(output), 'Check private content')
assert(output.includes('const yardLife=') && output.includes('id="world"') && output.includes('id="summon"'))
if (mode === '--check') assert.equal(read('index.html').includes('id="doorNumber"')&&read('index.html').includes('/yard/access'),true,'index.html is stale. Inspect changes before running npm run sync.')
if (mode === '--pack') writeFileSync('textures.json',JSON.stringify(assets,null,2)+'\n')
// index.html is the public entry page. Only the authenticated response serves the game.
mkdirSync('dist',{recursive:true})
writeFileSync('dist/game.html',output)
for(const f of ['index.html','welcome.jpg'])writeFileSync('dist/'+f,readFileSync(f))
console.log('dist/game.html  '+names.length+' WebP  '+scene.p.length+' surfaces  SHA256 '+createHash('sha256').update(output).digest('hex'))


for(const f of ['_worker.js','_routes.json'])writeFileSync('dist/'+f,read(f))
