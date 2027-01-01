import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {strToU8,unzipSync,zipSync} from 'fflate'

const root=fileURLToPath(new URL('../',import.meta.url))
const output=path.join(root,'publishing/fair-cut/poki')

// Poki 申请页独立托管，沿用旧试玩版的浏览器存档，不加载平台 SDK。
const entry=`
import {mount} from './shared/runtime.js'
import {openSave} from './shared/platform.js'
import {createGame} from './games/fair-cut/main.js'
import {createFairCutAudio} from './games/fair-cut/audio.js'

const store={
  get:key=>window.localStorage.getItem('faircut-demo:'+key),
  set:(key,value)=>window.localStorage.setItem('faircut-demo:'+key,value)
}
const openProgress=(_,id)=>openSave(store,id)
mount({createGame,openProgress},'fair-cut',null,false,createFairCutAudio).catch(error=>{
  console.error(error)
  const retry=document.createElement('button')
  retry.textContent='Reload Fair Cut'
  retry.onclick=()=>location.reload()
  document.querySelector('main').replaceChildren(retry)
})`

function page(code){
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex,nofollow,noarchive"><link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#392521"><title>Fair Cut</title>
<style>
*{box-sizing:border-box}body{background:radial-gradient(ellipse at 50% 40%,#392521,#080a10);margin:0;overflow:hidden;overscroll-behavior:none;user-select:none;-webkit-user-select:none;color:#ffae70;font:600 16px Arial,sans-serif}
main{display:grid;place-items:center;height:100vh;height:100dvh;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
canvas{display:block;width:min(100%,50vh);width:min(100%,(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))/2);height:auto;aspect-ratio:1/2;box-shadow:0 0 100px #0005;touch-action:none;-webkit-tap-highlight-color:transparent;cursor:pointer}
</style></head><body><main><canvas width="390" height="780" aria-label="Fair Cut"></canvas></main>
<script>${code}</script></body></html>
`
}

// node scripts/fair-cut-play.mjs [输出目录]
export async function buildFairCutPlay(dest=output){
  const {outputFiles}=await build({
    stdin:{contents:entry,resolveDir:root},
    loader:{'.webp':'dataurl','.png':'dataurl','.jpg':'dataurl','.mp3':'dataurl'},
    target:'es2019',bundle:true,format:'iife',write:false,minify:true,legalComments:'none'
  })
  assert.equal(outputFiles.length,1)
  const code=outputFiles[0].text
  assert.doesNotMatch(code,/<\/script\b/i)
  assert.match(code,/faircut-demo:/)
  const html=strToU8(page(code))
  const zip=zipSync({'index.html':html})
  const files=unzipSync(zip)
  assert.deepEqual(Object.keys(files),['index.html'])
  assert.deepEqual(files['index.html'],html)
  const dir=path.resolve(dest,'Fair-Cut-Play')
  await mkdir(dir,{recursive:true})
  await writeFile(path.join(dir,'index.html'),html)
  await writeFile(dir+'.zip',zip)
  return {dir,htmlBytes:html.length,zipBytes:zip.length}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  console.log(await buildFairCutPlay(process.argv[2]))
}
