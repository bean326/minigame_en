import {createSound} from './audio.js'
import {connect,openSave,useStorage,saves} from './platform.js'
import {hit,setTextScale} from './paint.js'

export async function mount({createGame,openProgress},id,bridge,preview,makeSound=createSound,reportEvent){
  useStorage(await (openProgress&&!preview?openProgress(bridge,id):openSave(bridge?.storage,id)))
  bridge?.setGameLoadingProgress(80)
  const audio=makeSound(id)
  const canvas=document.querySelector('canvas')
  const ctx=canvas.getContext('2d',{alpha:false})
  const portalGame=id==='fair-cut'||id==='burst-lab'
  const game=createGame({ctx,sfx:audio.sound,audio,preview,reportEvent:preview?undefined:reportEvent})
  await game.ready
  if(!preview)audio.background?.(game.background)
  let running=false,hidden=false,blocked=false
  const host=bridge&&connect(bridge,(pause,muted)=>{
    audio.allow(!muted)
    blocked=pause
    resume()
  })
  let active=null,elapsed=0,last=null,loop=0
  function drawSound(music=false){
    ctx.save()
    ctx.translate(music?316:361,33)
    ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2)
    ctx.fillStyle='rgba(15,20,27,.54)';ctx.fill()
    ctx.lineWidth=1.6
    ctx.strokeStyle=ctx.fillStyle='#fff'
    ctx.lineJoin='round';ctx.lineCap='round'
    if(music){
      ctx.beginPath()
      ctx.moveTo(-4,4);ctx.lineTo(-4,-6);ctx.lineTo(7,-8);ctx.lineTo(7,2)
      ctx.moveTo(-4,-4);ctx.lineTo(7,-6)
      ctx.stroke()
      for(const [x,y] of [[-7,5],[4,3]]){
        ctx.beginPath();ctx.arc(x,y,3.35,0,Math.PI*2);ctx.fill()
      }
      if(audio.musicMuted||audio.muted){
        ctx.beginPath();ctx.moveTo(-9,-9);ctx.lineTo(9,9)
        ctx.lineWidth=4;ctx.strokeStyle='#4a3b35';ctx.stroke()
        ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke()
      }
      ctx.restore()
      return
    }
    ctx.beginPath()
    ctx.moveTo(-8,-3);ctx.lineTo(-5,-3);ctx.lineTo(-1,-6);ctx.lineTo(-1,6);ctx.lineTo(-5,3);ctx.lineTo(-8,3)
    ctx.closePath();ctx.fill()
    ctx.beginPath()
    if(audio.muted){
      ctx.moveTo(3,-3);ctx.lineTo(8,3);ctx.moveTo(8,-3);ctx.lineTo(3,3)
    }else{
      ctx.moveTo(2,-3);ctx.quadraticCurveTo(5,0,2,3)
      ctx.moveTo(5,-5.6);ctx.quadraticCurveTo(10.5,0,5,5.6)
    }
    ctx.stroke();ctx.restore()
  }

  function draw(dt){
    ctx.save()
    ctx.setTransform(canvas.width/390,0,0,canvas.height/780,0,0)
    ctx.clearRect(0,0,390,780)
    ctx.save()
    game.draw(elapsed,Math.min(.08,dt),dt)
    ctx.restore()
    if(!preview){
      if(audio.toggleMusic)drawSound(true)
      drawSound()
    }
    ctx.restore()
    if(running)report()
  }
  function report(){
    const complete=!!game.finished
    host?.state(running&&!complete&&game.playing!==false,complete,!portalGame&&running&&active===null&&!audio.speaking)
  }
  function resize(){
    if(!preview&&portalGame){
      setTextScale(ctx,canvas.getBoundingClientRect().width)
    }
    const scale=preview?1:Math.min(3,Math.max(1,canvas.clientWidth/390*(window.devicePixelRatio||1)))
    canvas.width=Math.round(390*scale)
    canvas.height=canvas.width*2
    draw(0)
  }
  // 逻辑计时用前台实际耗时，形变和粒子模拟单独限制步长。
  function tick(){
    const now=performance.now()
    const dt=last===null?0:(now-last)/1000
    last=now
    elapsed+=dt
    draw(dt)
  }
  function frame(){
    if(!running)return
    loop=requestAnimationFrame(frame)
    tick()
  }
  function stop(){
    running=false
    if(!blocked&&(hidden||document.hidden))game.onHide?.()
    cancelAnimationFrame(loop)
    audio.pause()
    last=null
    if(active!==null)game.pointer('cancel',0,0)
    active=null
    report()
    saves.commit()
  }
  function resume(){
    const play=!preview&&!blocked&&!hidden&&!document.hidden
    if(play===running)return
    if(!play){stop();return}
    running=true
    audio.resume()
    report()
    if(running)loop=requestAnimationFrame(frame)
  }
  function input(e){
    if(!running||e.button>0&&e.type==='pointerdown')return
    const box=canvas.getBoundingClientRect()
    const x=(e.clientX-box.left)*390/box.width, y=(e.clientY-box.top)*780/box.height
    const type=e.type.slice(7)
    if(type==='down'){
      if(active!==null)return
      if(hit(x,y,339,10,45,46)){audio.toggle();draw(0);return}
      if(audio.toggleMusic&&hit(x,y,294,10,45,46)){audio.toggleMusic();draw(0);return}
      audio.unlock()
      active=e.pointerId
      canvas.setPointerCapture(active)
    }
    if(e.pointerId!==active)return
    // 低帧率时一次完整长按可能落在两次刷新之间，松手前先结算。
    if(type==='down'||type==='up')tick()
    if(!running)return
    if(type==='cancel'||type==='up')active=null
    const action=game.pointer(type,x,y)
    // 仅在玩家确认下一局的手势中请求插屏，不在结算动画或恢复页面时弹出。
    if(portalGame&&action==='next-round'&&!audio.speaking)host?.roundBreak()
    if(type!=='move')draw(0)
  }
  for(const key of ['down','move','up','cancel'])canvas.addEventListener('pointer'+key,input)
  canvas.addEventListener('lostpointercapture',e=>{
    if(e.pointerId===active){active=null;game.pointer('cancel',0,0)}
  })
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('resize',resize)
  window.addEventListener('pagehide',()=>{hidden=true;resume()})
  window.addEventListener('pageshow',()=>{hidden=false;resume()})
  document.addEventListener('visibilitychange',resume)
  resize()
  if(host)host.ready()
  else resume()
}
