import {round,txt,compact} from '../../shared/paint.js'
import {ink,red,path,dot,shine} from './bakery.js'
import {gradient} from './kitchen.js'
import {blade} from './effects.js'

const dishes=[0,2,10,8,9,3,6,13,5,12,4]
const green='#087562'
export const streakBox=[119,687,126,53]
export const intermission=1.25

export function nextPlate(count,series=0) {
  // 首盘给玩家熟悉刀速。每轮更换其余菜式的排列，盘位与角度仍可由局次复现。
  const variant=series+Math.floor(count/dishes.length)
  const slot=count%dishes.length
  const step=[1,3,7,9][variant%4]
  const index=slot===0?0:1+((slot-1)*step+3*variant)%10
  return {
    dish:dishes[index],series,
    ordinal:count+1,
    limit:Math.max(4,9-Math.floor(count/2)),
    firstPass:Math.max(.5,.88-.035*count),
    direction:(count+(slot===0?0:variant))%2===0?1:-1
  }
}

// 每盘从同相位开始。位移、转角、刀线都由本盘时间直接确定，不按帧累加。
export function pose(plate,seconds) {
  const {firstPass,direction,ordinal}=plate
  const phase=Math.PI/2*seconds/firstPass
  const sweep=direction*Math.cos(phase)
  return {
    center:[195+11*Math.sin(phase),420+15*sweep],
    angle:direction*phase*(.28+.025*(ordinal%5)),
    bladeY:420-41*sweep
  }
}

function flame(c,x,y,scale) {
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  path(c,'M-12 -6 Q-11 -3 -9 -2 Q-12 -10 -2 -17 Q0 -21 -1 -24 Q9 -18 7 -7 L12 -12 Q20 -1 14 8 C8 20 -7 20 -14 10 Q-20 0 -12 -6 Z',
    gradient(c,0,-22,0,19,'#ffd248','#ff8433','#ed4234'),'#9c331d',2)
  path(c,'M-7 4 Q-7 2 -5 -2 L-4 2 Q2 -2 1 -10 C11 -2 11 14 1 14 Q-9 14 -7 4','#fff2a5')
  path(c,'M-10 5 Q-12 3 -10 0',null,'#fff8cd',2)
  c.restore()
}

export function streakButton(c,pressed,time) {
  const [x,y,w,h]=streakBox
  round(c,x,y+4,w,h,17,'#07584b')
  c.save()
  c.translate(x,y+(pressed?3:0))
  round(c,0,0,w,h,17,gradient(c,0,0,0,h,'#26b497','#119575','#047761'),'#094b3c',2)
  round(c,3,3,w-6,h-6,14,null,'#fff8d68b',1.5)
  flame(c,23,27,.76+.035*Math.sin(time*7))
  txt(c,'Rush',79,27,18,'#fffce0',900)
  shine(c,108,9,4+Math.sin(time*4),'#ffed9e')
  c.restore()
}

export function streakBadge(c,run,time,won,age) {
  c.save()
  c.translate(195,179)
  const pulse=won&&age<.45 ? .14*Math.sin(age/.45*Math.PI) : 0
  c.scale(1+pulse,1+pulse)
  flame(c,0,-12+1.2*Math.cos(time*5),1.08)
  const width=compact(c)?106:88
  round(c,-width/2,1,width,31,14,'#762d19','#fff5c6',2.5)
  txt(c,'Streak '+run.count,0,16,16,'#ffed9e',900,'center',compact(c)?width-8:360)
  c.restore()
}

export function movingBlade(c,y,time) {
  c.save()
  c.translate(0,y)
  c.shadowColor='#80332270'
  c.shadowBlur=4
  round(c,36,-3,315,6,3,'#fffce6','#803c21',1.5)
  c.shadowColor='transparent'
  c.beginPath()
  c.moveTo(41,0)
  c.lineTo(344,0)
  c.setLineDash([7,6])
  c.lineDashOffset=-time*23
  c.strokeStyle='#dc412e'
  c.lineWidth=3
  c.stroke()
  c.setLineDash([])
  path(c,'M335 0 L355 -11 L355 11 Z','#e44237','#712e19',2)
  dot(c,350,0,2.7,'#fff2b0')
  blade(c,69,0,0,1.42)
  shine(c,69,0,8+1.6*Math.cos(time*6),'#fffce4')
  c.restore()
}

export function streakPanel(c,run,outcome,age) {
  const {plate,best,count}=run
  if(!outcome) {
    const hint=plate.dish===3?'Filling 2× · ':plate.dish===9?'Yolks 2× · ':''
    const first=compact(c)?'Tap at the center line!':'Tap when the line hits the middle!'
    txt(c,plate.ordinal===1?first:'Tap to split the weight evenly',195,627,21,ink,800,'center',315)
    txt(c,hint+'Gap ≤ '+plate.limit+'%   ·   Best '+best+(compact(c)?'':best===1?' plate':' plates'),195,659,15,green,700,'center',313)
  } else if(outcome.win) {
    const praise=outcome.diff<=.1?'Perfect cut!':run.record?'New record!':'Nice!'
    txt(c,praise+' Streak '+count+(count===1?' plate':' plates'),195,627,22,green,900,'center',315)
    const next=nextPlate(count,plate.series)
    const hint=next.limit<plate.limit?'Next goal '+next.limit+'%':next.firstPass<plate.firstPass?'Speeding up':'Next plate'
    txt(c,'Gap '+outcome.diff.toFixed(2)+'%   ·   '+hint,195,659,15,ink,700)
    round(c,198,707,151,12,6,'#ebd2ae')
    round(c,198,707,Math.max(2,151*age/intermission),12,6,'#149275')
  } else {
    const direction=outcome.scores[0]<outcome.scores[1]?'Too high':'Too low'
    txt(c,'Streak '+count+(count===1?' plate':' plates')+'   ·   Best '+best+(best===1?' plate':' plates'),195,627,21,ink,900,'center',315)
    txt(c,'Line '+direction.toLowerCase()+'   Gap '+outcome.diff.toFixed(2)+'%   ·   Goal '+plate.limit+'%',195,659,15,red,700,'center',313)
  }
}
