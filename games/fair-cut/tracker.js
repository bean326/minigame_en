import {gameEvents} from '../../shared/game-events.js'

// Keep the meanings of actions independent of SDK enums and translated UI labels.
// "level" is one playable attempt. A mode visit can span several plates.
export function createTracker(send){
  const emit=gameEvents('fair-cut',send)
  let mode,round,hint,button,firstCut=false
  let previousId,failures=0
  function leave(){
    if(hint)emit('guide.leave',hint)
    if(round&&!round.result)emit('level.exit',round)
    if(button)emit('home.leave',button)
    hint=button=round=mode=null
  }
  function open(id,name){
    round={mode,id,name,seconds:0,progress:0}
    emit('level.enter',round)
  }
  function begin(key,id,name){
    leave()
    mode=key
    firstCut=false
    emit('mode.enter',{mode})
    if(mode!=='normal'||previousId!==id)failures=0
    previousId=mode==='normal'?id:null
    open(previousId,mode==='normal'?name:undefined)
  }
  function cut(guide,triple){
    if(!round||firstCut)return
    firstCut=true
    emit('mode.firstCut',{mode})
    if(guide&&hint){
      emit('guide.play',hint)
      hint=null
    }
    round.firstCutSeconds=round.seconds
    if(triple||mode==='duel')round.progress=50
  }
  function finish(win,errorPct){
    if(!round||round.result)return
    if(mode==='normal'){
      failures=win?0:failures+1
      round.misses=failures
      round.errorPct=errorPct
    }
    round.progress=win?100:0
    round.result=win?'success':'fail'
    emit('level.'+round.result,round)
  }
  function retry(){
    if(!round)return
    emit('level.retry',round)
    // Restarting halfway through a two-cut dish is a retry, not a second exit.
    round=null
  }
  return {
    begin,leave,finish,retry,cut,
    interrupt(screen){
      emit('game.hide',{screen,mode,id:round?.id,result:round?.result})
    },
    tick(dt){
      if(!(dt>0))return
      if(round&&!round.result)round.seconds+=dt
      if(hint)hint.seconds+=dt
    },
    home(visible,started,dt){
      if(!visible){
        if(button)emit('home.leave',button)
        button=null
      }else if(!button){
        button={key:started?'resume':'start',seconds:0}
        emit('home.view',button)
      }else if(dt>0)button.seconds+=dt
    },
    start(){
      if(button)emit('home.start',button)
      button=null
    },
    next(){if(round?.result==='success')emit('result.next',round)},
    guide(key,skip=false){
      if(hint)emit(skip?'guide.skip':'guide.timeout',hint)
      hint=null
      if(!key||skip)return
      hint={key,seconds:0}
      emit('guide.view',hint)
    },
    plate(){
      if(!round?.result)return
      if(round.result==='fail'&&mode!=='streak')emit('level.retry',round)
      open(round.id,round.name)
    },
    reward(revive){
      if(round?.result!=='fail')return
      emit('level.reward',round)
      emit(revive?'level.revive':'level.item',round)
    }
  }
}
