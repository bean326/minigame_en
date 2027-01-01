// Both repositories can build alone. Run this check when working with both copies.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

const english=fileURLToPath(new URL('../',import.meta.url))
const chinese=path.resolve(process.argv[2]||path.join(english,'../minigame_ch'))
for(const file of ['shared/game-events.js','games/fair-cut/tracker.js']){
  const contents=await Promise.all([english,chinese].map(async root=>
    (await readFile(path.join(root,file),'utf8')).replaceAll('\r\n','\n')))
  assert.ok(contents[0]===contents[1],file+' differs across editions')
  console.log('OK',file)
}
