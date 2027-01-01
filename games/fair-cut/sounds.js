import {grade} from './geometry.js'
import {createPetMemory} from './pet-memory.js'
import voices from './voices.json' with {type:'json'}

// 整桌完成或本轮首次集齐一章，才播放带有猫狗回应的完整主题。
const complete=(outcome,batch)=>outcome.chapterClear||(batch&&batch.hits===batch.menu.length)
const milestone=run=>run?.count>0&&run.count%5===0
const cheers={perfect:'purr',master:'pets-master',great:'pets-great',good:'pets-good'}

function feeling(outcome){
  if(!outcome.win)return outcome.diff>15?'sulk':'ask'
  const score=grade(outcome.diff)
  // 连切的前几盘容差可能大于 5%。
  return score==='miss'?'good':score
}

// 成绩由整盘偏差决定，表情由各自实际拿到的份量相对目标决定。
function duet(outcome,run,batch,replay){
  if(outcome.scores?.length!==2||(run&&outcome.win)||(!replay&&(complete(outcome,batch)||outcome.show?.comfort)))return null
  const goal=(replay?outcome.order:batch?.order)?.cat??50
  const delta=outcome.scores[0]-goal
  if(!delta)return null
  const winner=delta>0?'cat':'dog'
  const d=outcome.diff
  const band=d<=1?'close':d<=3?'small':d<=5?'medium':d<=15?'big':'huge'
  const name='pets-'+winner+'-'+band
  return {winner,band,name}
}

function voice(outcome,run,batch,tier){
  if(complete(outcome,batch))return null
  if(outcome.win){
    if(run)return milestone(run)?'pets-streak':null
    if(outcome.show?.comfort)return 'purr'
    return cheers[tier]
  }
  const {scores}=outcome
  if(!scores)return null
  // 点单时按食客要求分配。三分关由差得最多的角色先反应，兔子只做动作。
  const least=scores.length===3?scores.indexOf(Math.min(...scores)):
    scores[0]<(batch?.order?.cat??50)?0:1
  return least===2?null:(least===0?'cat-':'dog-')+tier
}

// 只在落刀结算时抽动作。回放、暂停和重绘不消费动作或连击次数。
function createDirector(random){
  const memory=createPetMemory(random)
  let mode
  return (outcome,run,batch,previousMiss)=>{
    if(outcome.scores?.length!==2||complete(outcome,batch)||run){
      memory.reset()
      return
    }
    const current=batch??null
    if(mode!==current)memory.reset()
    mode=current
    const pair=duet(outcome,run,batch,false)
    // 哄好时不把达标的小偏差计入下一次抗议，也不消耗下一组动作。
    const comfort=outcome.win&&previousMiss?.upset?previousMiss.pet:null
    if(comfort&&pair){
      memory.clearChain()
      return {comfort,egg:null,chain:0}
    }
    const show=memory.next(pair??{winner:null,band:'equal'})
    // 只向同一盘的重试传递少拿方。过关的小偏差不计入连续失利。
    if(!outcome.win&&pair){
      const pet=pair.winner==='cat'?'dog':'cat'
      show.miss={pet,upset:previousMiss?.pet===pet}
    }else if(comfort)show.comfort=comfort
    // 份量相差悬殊时，石化优先于第三次连续偏心。
    if(pair&&Math.min(...outcome.scores)<=1)show.egg='stone'
    if(show.egg){
      const reply=pair ? .34+voices[pair.name].find(e=>e.pet!==pair.winner).start : 0
      const impact={five:.48,dance:.38,steal:reply+.18,fury:reply+.16,stone:reply+.025}
      show.accentAt=.33+impact[show.egg]
    }
    return show
  }
}

export const cues={
  createDirector,
  slice(kind){
    if(['cookie','bar','glass','star','pizza','lotus','paw'].includes(kind))return 'slice-crisp'
    if(['egg','melon','jelly','mochi'].includes(kind))return 'slice-jelly'
    if(['cake','tower','donut','pancake','moon'].includes(kind))return 'slice-soft'
    return 'slice'
  },
  result(outcome,run,batch){
    if(!outcome.win)return 'bad'
    if(complete(outcome,batch))return 'signature'
    if(milestone(run))return 'milestone'
    if(outcome.diff<=.1)return 'perfect'
    if(run?.count>0&&run.count%3===0)return 'combo'
    return outcome.diff<=3?'great':'good'
  },
  reaction(sfx,outcome,run,batch){
    const pair=duet(outcome,run,batch,false)
    const name=pair?.name??voice(outcome,run,batch,feeling(outcome))
    if(name)sfx(name,pair||outcome.win?1.31:.94)
  },
  expression(outcome,pet,age,run,batch,replay=false){
    const full=!replay&&complete(outcome,batch)
    const pair=duet(outcome,run,batch,replay)
    const role=pair?(pet===pair.winner?'winner':'loser'):null
    const tier=full||outcome.show?.comfort?'perfect':role==='winner'?'great':role==='loser'?(outcome.diff>5?'sulk':'ask'):feeling(outcome)
    const name=pair?.name??(full?'purr':voice(outcome,run,batch,tier))
    const elapsed=age-.33
    // 通关彩蛋的叫声在主题音轨中，常规反应在结算音后 340 毫秒独立触发。
    const time=elapsed-(full ? .83 : .34)
    let call=0
    if(!replay&&name&&time>=0){
      for(const event of voices[name]){
        if(event.pet!==pet||time<event.start||time>=event.end)continue
        const phase=(time-event.start)/(event.end-event.start)
        call=Math.min(1,phase*5,(1-phase)*3.2)*(.88+.12*Math.sin(phase*9))
      }
    }
    if(!replay&&outcome.scores?.length===2&&(!run||!outcome.win)){
      const events=voices[name]
      if(events){
        const offset=full ? .83 : .34
        const reply=pair?events.find(e=>e.pet!==pair.winner).start:0
        return {tier,elapsed,call,role,band:pair?.band??'equal',show:outcome.show,
          reply:offset+reply,end:offset+events[events.length-1].end}
      }
    }
    return {tier,elapsed,call,role}
  }
}
