import {extraCases,extraRooms} from './annex.js'
import {round,txt} from '../../shared/paint.js'
import {palm} from './traces.js'

// 每路监控有四种异常，坐标、可点半径和线索对应同一处实景。
export const rooms=['Store aisle','Cooler','Stockroom',...extraRooms]
export const cases=[
  [106,88,42,'Back in time','The clock over the till.','The battery is dead. The minute hand runs backward.'],
  [186,305,57,'Wet tracks','Something crosses the floor.','Prints lead from the till and vanish at the door.'],
  [194,180,51,'Late shadow','Is someone outside in the rain?','The figure is staring past you.'],
  [319,208,39,'Free goods','Right shelf price tag.','No sale today. The price just dropped to zero.'],
  [201,150,57,'Frosty hand','Check the middle pane.','A palm print on the inside. Still warm.'],
  [72,179,52,'Swapped cans','Third shelf behind the left door.','A yellow can turns blue. The seal is intact.'],
  [311,255,47,'Glass eyes','Lower half of the right door.','When you blink, the eyes blink too.'],
  [193,330,38,'Warm cooler','Below the middle door.','37 degrees. Body temperature.'],
  [151,206,40,'Extra lock','Check both door handles.','A new lock on the left. The key is on the other side.'],
  [209,112,43,'Don\'t look back','Green sign over the door.','It reads “Don\'t look back.”'],
  [268,283,46,'Fingers','Light at the lower right gap.','The door opened a crack. A hand drew back.'],
  [90,294,42,'For me','Tape on the bottom left box.','Delivery at 01:31. Exactly when your shift began.'],
  ...extraCases
]
const tau=Math.PI*2
function dot(c,x,y,r,ink){
  c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function line(c,x,y,u,v,w,color){
  c.beginPath();c.strokeStyle=color;c.lineWidth=w
  c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function haze(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,'#00000000')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function clock(c,t,changed){
  c.save();c.translate(106,88)
  line(c,0,-29,0,-59,2,'#122023')
  dot(c,1,2,27,'#0a141c');dot(c,0,0,25,'#729292');dot(c,0,0,23,'#c3d4c3')
  for(let i=0;i<12;i++){c.rotate(tau/12);line(c,0,-18,0,-21,2,'#183032')}
  line(c,0,0,8,-8,3,'#202b2c')
  const a=changed?1.5+t*1.55:1.5
  line(c,0,0,-17*Math.cos(a),17*Math.sin(a),2.8,changed?'#9c211c':'#142b35')
  dot(c,0,0,2.8,'#682a23');c.restore()
}
function silhouette(c,t){
  c.save();c.translate(194,193+1.6*Math.sin(t*2))
  haze(c,0,-12,54,'#030d16f9')
  c.fillStyle='#050c13ed';c.beginPath()
  c.moveTo(-23,43);c.quadraticCurveTo(-31,-18,-11,-11)
  c.bezierCurveTo(-28,-59,24,-65,11,-12)
  c.quadraticCurveTo(31,-7,25,44);c.closePath();c.fill()
  for(const i of [-1,1])dot(c,i*6,-27,1.55,'#f2cdc8b0')
  for(let i=0;i<13;i++)line(c,i*4-24,-42,i*4-24,44,1,'#c3e6e91a')
  c.restore()
}
function footprints(c,t){
  for(let i=0;i<4;i++){
    c.save();c.globalAlpha=.72+.15*Math.cos(t*2-i)
    c.translate(159+i*19+(i%2)*11,350-i*26);c.rotate(.37+i%2*.35)
    c.scale(1-i*.08,1-i*.08)
    round(c,-8,-19,16,22,7,'#031016','#51757c')
    round(c,-6,6,13,10,4,'#021013','#65868c')
    for(let j=0;j<4;j++)line(c,-5,-13+j*4,5,-14+j*4,1.4,'#38555c')
    c.restore()
  }
}
export function decor(c,album,room,change,t){
  const on=id=>Array.isArray(change)?change.includes(id):change===id
  c.save()
  if(room===0){
    clock(c,t,on(0))
    if(on(1))footprints(c,t)
    if(on(2))silhouette(c,t)
    c.save();c.translate(319,208);c.rotate(.08)
    round(c,-24,-13,48,26,2,'#c8b477','#413426')
    txt(c,on(3)?'0.00':'8.90',0,0,16,'#602f1d',850);c.restore()
  }
  if(room===1){
    if(on(4)){
      haze(c,201,150,75,'#bbfbffcb')
      palm(c,201,150,-.23,1,.99,'#c3e7eecc')
      for(let i=0;i<5;i++){
        const x=181+i*9
        line(c,x,174,x,193+16*Math.sin(i*34+t*.65),1.3,'#e9ffff7b')
      }
    }
    if(on(5)){
      c.save();c.beginPath();c.rect(28,155,93,39);c.clip()
      album.draw(c,1,-38,390,0)
      c.restore()
    }
    if(on(6)){
      haze(c,311,255,65,'#020a13fc')
      for(const sign of [-1,1]){
        c.save();c.translate(311+sign*16,254);c.rotate(sign*-.2)
        c.scale(1,1-.88*Math.pow(Math.max(0,Math.cos(2.1*t)),28))
        c.beginPath();c.ellipse(0,0,11,4.8,0,0,tau);c.fillStyle='#cad9c6';c.fill()
        dot(c,2*Math.cos(t),0,4.8,'#133035');dot(c,1,-1,1.2,'#fbffc9')
        c.restore()
      }
    }
    round(c,164,320,58,21,4,'#070d13','#2e5255')
    txt(c,on(7)?'37 °C':'03 °C',193,331,14,on(7)?'#ffa795':'#86ebca',700)
  }
  if(room===2){
    const col=on(9)?'#9f302d':'#126459'
    haze(c,206,110,57,on(9)?'#da382272':'#55f7cd45')
    round(c,168,99,78,26,3,col,'#afbaaf')
    txt(c,on(9)?'DON\'T LOOK BACK':'EXIT',207,112,14,'#e8e7cf',700,'center',82)
    if(on(8)){
      dot(c,151,207,10,'#0b171b');dot(c,151,206,8,'#495454')
      dot(c,152,205,6,'#2a3335');dot(c,155,202,2.2,'#ddc9a1')
    }
    if(on(10)){
      line(c,267,111,267,337,6,'#100d10')
      line(c,269,111,269,337,1,'#ef9565')
      for(let i=0;i<4;i++){
        const y=268+i*8,x=247-5*Math.sin(i)+Math.sin(t*3+i)*3
        round(c,x,y,270-x,7,3.5,'#b08a76','#372322')
        round(c,x+1,y+1,7,3,1.4,'#dcb4a6')
      }
    }
    if(on(11)){
      c.save();c.translate(90,294);c.rotate(-.15)
      round(c,-22,-17,44,34,2,'#ded1a8')
      txt(c,'Night',0,-8,10,'#4b3532',700)
      txt(c,'01:31',0,6,13,'#942820',800);c.restore()
    }
  }
  c.restore()
}
