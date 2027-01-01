// https://developers.poki.com/guide/game-events
// Only fixed keys and level numbers go to measure(). SDK lifecycle and ads are
// handled by the existing portal bridge, not by the game event stream.
const levels={enter:'start',success:'complete',fail:'fail',exit:'exit',retry:'retry'}
const guide={view:'start',play:'complete',skip:'skip',timeout:'timeout',leave:'exit'}
export function pokiEvents(measure){
  return event=>{
    const {type,key,mode,id}=event
    const [group,action]=type.split('.')
    if(group==='level'&&levels[action]){
      return mode==='normal'
        ?measure('level',String(id),levels[action])
        :measure('challenge',mode,levels[action])
    }
    if(group==='guide'&&guide[action])return measure('tutorial',key,guide[action])
    if(type==='home.view'||type==='home.start')return measure('button',key,type==='home.view'?'visible':'interact')
    if(type==='mode.enter'||type==='mode.firstCut')return measure('mode',mode,type==='mode.enter'?'visible':'interact')
    if(type==='result.next')return measure('continue',String(id),'interact')
    if(type==='game.hide'){
      const context=mode==='normal'&&id?'level-'+id:mode||'home'
      return measure('background',event.screen==='play'?context:event.screen||context,'hidden')
    }
  }
}

// Playgama Bridge 2.5.4 forwards these three fields to PokiSDK.measure.
// Never fall back to a second transport: a delivery failure must not double count.
export function pokiBridgeEvents(platform){
  if(typeof platform.sendCustomMessage!=='function')return
  return pokiEvents((category,what,action)=>
    platform.sendCustomMessage('game-event',{category,what,action}))
}
