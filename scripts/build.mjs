import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {strToU8,zipSync} from 'fflate'

const root=fileURLToPath(new URL('../',import.meta.url))
export const items=[
  ['fair-cut','Fair Cut','Precision','#ffae70','#392521'],
  ['doomsday-survival','Last Escape','Survival','#c8dd8d','#142825'],
  ['midnight-store','Midnight Mart','Mystery','#68ddd9','#0b212b'],
  ['burst-lab','Pop Lab','Sensory','#ff9bc9','#32213a'],
  ['rebirth-life','Second Chance','Story','#ffd690','#332525']
]

const defaultConfig='playgama-bridge-config.json'
const portalConfig='portal-bridge-config.json'
const portalOptions={sendAnalyticsEvents:false,loadingScreenType:'none'}
const usesPortalConfig=id=>id==='fair-cut'||id==='burst-lab'

export async function bridgeFiles(){
  const sdk=new URL(import.meta.resolve('@playgama/bridge/dist/playgama-bridge.js'))
  const config=await readFile(path.join(root,defaultConfig))
  const {name,version,license}=JSON.parse(await readFile(new URL('../package.json',sdk)))
  const notice=`This game uses Playgama Bridge (${name} ${version}) by Playgama.
The library and its use are covered by ${license}.
See bridge-license.txt for the GNU Lesser General Public License, version 3,
and GPL-3.0.txt for the accompanying GNU General Public License, version 3.

Source code and build instructions for the distributed library:
https://github.com/Playgama/bridge/tree/v${version}

The unmodified library is loaded separately at runtime as playgama-bridge.js.
You may replace it with an interface-compatible modified version.
Modification of the library and reverse engineering to debug such
modifications are permitted.
`
  return {
    'playgama-bridge.js':await readFile(sdk),
    [defaultConfig]:config,
    [portalConfig]:Buffer.from(JSON.stringify({...JSON.parse(config),...portalOptions})),
    'bridge-license.txt':await readFile(new URL('../LICENSE',sdk)),
    'GPL-3.0.txt':await readFile(path.join(root,'licenses/GPL-3.0.txt')),
    'THIRD-PARTY-NOTICES.txt':Buffer.from(notice)
  }
}

// 开发服务器可同时提供两套配置，独立发行包只携带自身使用的一套。
export function gameBridgeFiles(id,common){
  const files={...common}
  delete files[usesPortalConfig(id)?defaultConfig:portalConfig]
  return files
}

export async function gameScript([id]){
  const withPets=id==='fair-cut'
  const {outputFiles}=await build({
    stdin:{
      contents:`import {mount} from './shared/runtime.js'
        import * as game from './games/${id}/main.js'
        ${withPets?`
          import {createFairCutAudio} from './games/fair-cut/audio.js'
          import {portalEvents} from './shared/events/portal.js'
        `:''}
        export const start=(bridge,preview=false,reportEvent${withPets?'=portalEvents(bridge?.platform)':''})=>
          mount(game,'${id}',bridge,preview,${withPets?'createFairCutAudio':'undefined'},reportEvent)`,
      resolveDir:root
    },
    loader:{'.webp':'dataurl','.png':'dataurl','.jpg':'dataurl','.mp3':'dataurl'},
    target:'es2019', bundle:true, format:'iife', globalName:'MiniGame', write:false, minify:true, legalComments:'none'
  })
  return outputFiles[0].text
}

export function gamePage([id,title,,accent,shade]){
  // Bridge 只在配置文件加载失败时采用初始化参数中的后备配置。
  const options=usesPortalConfig(id)?JSON.stringify({configFilePath:'./'+portalConfig,...portalOptions}):''
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<script src="playgama-bridge.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="${shade}"><title>${title}</title>
<style>
*{box-sizing:border-box}body{background:radial-gradient(ellipse at 50% 40%,${shade},#080a10);margin:0;overflow:hidden;overscroll-behavior:none;user-select:none;-webkit-user-select:none;color:${accent};font:600 16px Arial,sans-serif}
main{display:grid;place-items:center;height:100vh;height:100dvh;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
canvas{display:block;width:min(100%,50vh);width:min(100%,(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))/2);height:auto;aspect-ratio:1/2;box-shadow:0 0 100px #0005;touch-action:none;-webkit-tap-highlight-color:transparent;cursor:pointer}
</style></head><body><main>${options?'Loading…':''}</main>
<script>
async function boot(){
  const preview=new URLSearchParams(location.search).has('cover')
  let sdk=null
  if(!preview&&window.bridge){
    let timer
    try{
      await Promise.race([window.bridge.initialize(${options}),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(new Error('Bridge timeout')),12000)
      })])
      sdk=window.bridge
      sdk.setGameLoadingProgress(0)
      const language=(sdk.platform.language||'en').toLowerCase()
      document.documentElement.lang=/^en(-[a-z]+)?$/.test(language)?language:'en'
    }catch(error){console.warn('Bridge unavailable',error)}
    finally{clearTimeout(timer)}
  }
  const main=document.querySelector('main')
  main.textContent='Loading…'
  await new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='./${id}.js'
    script.onload=resolve
    script.onerror=reject
    document.head.appendChild(script)
  })
  if(sdk)sdk.setGameLoadingProgress(60)
  main.innerHTML='<canvas width="390" height="780" aria-label="${title}"></canvas>'
  await MiniGame.start(sdk,preview)
}
boot().catch(error=>{
  console.error(error)
  document.querySelector('main').innerHTML='<button onclick="location.reload()">Reload game</button>'
})
</script></body></html>`
}

export async function gallery(){
  const html=await readFile(path.join(root,'shared/gallery.html'),'utf8')
  const prompts=['Split each order just right. Watch out for blueberries.','Three supplies. Seven days. How many can you save?','Watch the cameras and find out what changed after closing.','Pop bubbles, mix up candy and break the ice to rescue a penguin.','Answer an old call or open a lamp shop with Mia.']
  return html.replace('<!--作品-->',items.map(([id,title,tag,color],i)=>`
    <a href="${id}.html" style="--accent:${color}" aria-label="Play ${title}">
      <div class="meta"><span>0${i+1}</span><em>${tag}</em></div>
      <div class="screen"><iframe tabindex="-1" aria-hidden="true" src="${id}.html?cover" title="${title}"></iframe></div>
      <strong>${title}</strong>
      <small>${prompts[i]}</small>
      <div class="play">Play <b>↗</b></div>
    </a>`).join(''))
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const selection=process.argv.slice(2)
  for(const key of selection)if(!items.some(([id])=>id===key))throw Error('找不到作品 '+key)
  const dir=path.join(root,'dist')
  await mkdir(dir,{recursive:true})
  const common=await bridgeFiles()
  for(const [name,content] of Object.entries(common))await writeFile(path.join(dir,name),content)
  for(const item of items.filter(([id])=>!selection.length||selection.includes(id))){
    const [id,title]=item
    const html=gamePage(item),code=await gameScript(item)
    const zip=zipSync({...gameBridgeFiles(id,common),'index.html':strToU8(html),[id+'.js']:strToU8(code)})
    await writeFile(path.join(dir,id+'.html'),html)
    await writeFile(path.join(dir,id+'.js'),code)
    await writeFile(path.join(dir,id+'.zip'),zip)
    console.log(title, Math.ceil(zip.length/1024)+' KB')
  }
  if(!selection.length)await writeFile(path.join(dir,'index.html'),await gallery())
}
