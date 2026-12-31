import {createServer} from 'node:http'
import {items,gamePage,gameScript,gallery,bridgeFiles} from './build.mjs'

const common=await bridgeFiles()
const server=createServer(async (req,res)=>{
  const p=req.url.split('?')[0].slice(1)
  const item=items.find(([id])=>p===id+'.html'||p===id+'.js')
  try{
    let content
    if(Object.hasOwn(common,p))content=common[p]
    else if(item)content=p.endsWith('.js')?await gameScript(item):gamePage(item)
    else if(!p||p==='index.html')content=await gallery()
    else return res.writeHead(p==='favicon.ico'?204:404).end()
    const type=p.endsWith('.js')?'text/javascript':p.endsWith('.json')?'application/json':p.endsWith('.txt')?'text/plain':'text/html'
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'})
    res.end(content)
  }catch(e){
    console.error(e.message)
    res.writeHead(500,{'Content-Type':'text/plain; charset=utf-8'}).end('Build failed.')
  }
})
server.listen(Number(process.env.PORT||5186),'127.0.0.1',()=>{
  console.log('本地试玩 http://127.0.0.1:'+server.address().port+'/')
})
