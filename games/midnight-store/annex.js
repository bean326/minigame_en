import {round,txt} from '../../shared/paint.js'
import {palm} from './traces.js'

export const wings=['Store','Staff','North','Roof']
export const extraRooms=['Front door','Break room','Basement stairs','Loading bay','Control room','Lockers','Rooftop','Freight lift','Parcels']
export const extraCases=[
  [42,265,33,'Loose change','Check the vending machine tray.','Two old coins drop out. Nobody uses cash anymore.'],
  [192,200,36,'Locked out','Check the door handles.','The lock is inside. Who put that chain on the outside?'],
  [316,323,37,'Reverse ripple','Check the puddle by the right bin.','The other rings spread out. This one shrinks.'],
  [367,93,30,'SOS','The right light under the awning.','Three short, three long, three short. Just like the phone.'],
  [241,179,40,'Second cup','Look above the enamel cup.','Steam rises. The leaves are from last winter.'],
  [148,90,42,'Fog note','Left side of the misty window.','Someone wrote a 2 outside. We\'re on the second floor.'],
  [36,190,36,'Reheating','Check the microwave on the left.','Lunch starts spinning. The plug is out.'],
  [223,302,43,'ID returned','What\'s on the chair back?','The photo is cut out. On the back, just “Ext. 02”.'],
  [183,139,29,'Peephole','Check the window in the far door.','An eye. As you lean closer, so does it.'],
  [304,174,43,'Leaky valve','The pipe joint on the right drips.','No drops hit the floor. They crawl into the valve.'],
  [200,311,46,'Way out','Look for a mark on the steps.','The arrow leads back to the till. Even here, no escape.'],
  [75,208,35,'Old key','Check the left handrail.','Stamped 02. It fits the locker upstairs.'],
  [295,193,29,'Night driver','Something moved in the truck cab.','The wipers are still. Someone nods through the glass.'],
  [190,249,43,'Cordon','Between the cones and the truck.','One truck last night. Two spaces taped off.'],
  [151,94,35,'Second light','Look atop the parking lot lamp.','It turns green. Shadows line up behind the fence.'],
  [89,323,40,'Missing car','Puddle under the left cone.','Two headlights in the water. The space is empty.'],
  [132,73,43,'Live feed','What\'s on the top left screen?','This very room, one minute from now.'],
  [274,78,43,'My double','Top right monitor.','I\'m sitting here, watching my own back on the screen.'],
  [272,197,42,'Missed call','Bottom right monitor.','The last four digits of my home number.'],
  [112,283,37,'Escape key','Left side of the keyboard.','Only Escape glows. I tried it. It takes me to yesterday.'],
  [79,176,40,'Watching','Second locker from the left.','Breathing. That locker is narrower than my shoulders.'],
  [268,97,37,'Blocked vent','Vents, second locker from the right.','A sick note taped inside. Dated tomorrow.'],
  [139,292,39,'Spare uniform','Left end of the bench.','The cap drips. The number is mine.'],
  [316,201,34,'Duty roster','The last locker handle.','Two names on the roster. Both mine.'],
  [144,203,46,'Reverse fan','Watch the center of the AC unit.','The fan spins backward. I smell coffee from inside.'],
  [339,68,37,'Antenna','A signal at the antenna tip.','Each red flash makes the desk phone ring once.'],
  [262,134,33,'Across the way','Middle window across the street.','The light comes on. They\'re holding binoculars too.'],
  [82,309,41,'Roof ripples','Bottom left puddle.','Two rings spread as if someone just stepped there.'],
  [195,13,30,'Level B2','Display above the doors.','The lift stops at B2. The plans show one basement.'],
  [331,179,33,'Going up?','Call button on the right wall.','Up and down light together, then go dark.'],
  [189,229,40,'Folded note','Light between the lift doors.','It\'s a folded roster. Your shift is torn out.'],
  [113,129,41,'Handprint','Left lift door.','Like the cooler print. This time a left hand.'],
  [91,85,34,'Returned','Top left box.','Refused three times. Each time it comes back on its own.'],
  [201,198,45,'Unclaimed','Empty spot in the middle.','The phone is ringing inside that parcel.'],
  [312,202,39,'Eye holes','Far right, middle row.','Two holes in the tape. Eyes follow the light.'],
  [187,319,39,'Cut cord','Middle of the bottom row.','The knot is half undone. The other half is in my pocket.']
]
const dark='#081218',sand='#e7c48a',teal='#8ce7d3',red='#fc623f'
function disk(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function line(c,x,y,a,b,w,col){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function light(c,x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function eye(c,x,y,t,s=1){
  c.save();c.translate(x,y);c.scale(s,s*(1-.87*Math.max(0,Math.cos(t*2))**24))
  disk(c,0,0,8,dark);c.scale(1,.51);disk(c,0,0,10,'#ddd2a9');c.scale(1,1.9)
  disk(c,Math.sin(t*2)*3,0,4.4,dark);disk(c,1,-2,1.2,'#fff');c.restore()
}
function note(c,title,w=38){
  c.rotate(-.12);round(c,-w/2,-16,w,32,1,'#d2c299','#715a42')
  round(c,-9,-20,18,7,0,'#cab185bc')
  txt(c,title,0,-1,13,'#913f2c',800);line(c,11,9,-11,9,1,'#86392b')
}
export function annexDetail(c,id,t,film){
  const [x,y]=extraCases[id-12],wave=Math.sin(t*3),pulse=.73+.25*wave
  c.save();c.translate(x,y);c.lineCap='round'
  switch(id){
    case 12:
      for(const a of [-8,9]){
        disk(c,a,0,9,'#825023');disk(c,a,-1,7,sand);disk(c,a,-1,5,'#ae7633')
        line(c,a-2,-6,a+3,-5,2,'#fff9bd')
      }
      break
    case 13:
      for(let i=0;i<8;i++){
        c.save();c.translate(-25+i*7,Math.sin(i)*3);c.rotate(i%2?.5:-.5)
        round(c,-6,-3,12,6,3,null,'#191a1c',3);round(c,-6,-3,12,6,3,null,'#9b9f99',1.6);c.restore()
      }
      round(c,-6,-6,12,17,5,null,'#cab69e',2.3)
      round(c,-9,1,18,19,3,'#a17136','#50391c');line(c,-7,3,7,3,1,'#ffda96')
      disk(c,0,9,2.4,dark);line(c,0,10,0,13,2,dark);break
    case 14:case 39:
      for(let k=0;k<2;k++){
        const a=(t*.6+k*.5)%1
        c.globalAlpha=id===14?a:1-a
        c.beginPath();c.ellipse(k*8,0,9+37*(id===14?1-a:a),5+10*(id===14?1-a:a),0,0,7)
        c.strokeStyle='#bbebfc';c.lineWidth=2;c.stroke()
      }
      break
    case 15:
      c.globalAlpha='10101000111011101110001010100000'[Math.floor(t*6)%32]==='1'?1:.56
      light(c,0,0,55,red);round(c,-7,-8,14,16,4,red);break
    case 16:
      for(let i=-1;i<2;i++)for(let j=0;j<15;j++){
        const f=(j/15+t*.47)%1
        c.globalAlpha=(1-f)*.26;light(c,i*6+5*Math.sin(i+f*5+t*2),21-49*f,6+f*9,'#eef5eecc')
      }
      break
    case 17:
      light(c,0,0,61,'#c0e6ec91')
      c.rotate(-.13)
      for(const a of [-1,1])line(c,a<0?-13:-19,9*a,a<0?13:19,9*a-2,4,'#d5e6e3a2')
      for(let i=0;i<4;i++)line(c,i*9-14,10,i*9-14,16+Math.sin(i+t*.5)*5,1,'#d5e6e394')
      break
    case 18: round(c,-2,-21,22,34,1,'#fa914898');light(c,7,-4,35,'#ffbd6c9c');disk(c,7+5*wave,3,5,sand);break
    case 19: line(c,-13,-31,0,0,3,'#8a3532');line(c,13,-31,0,0,3,'#8a3532');note(c,'02',28);break
    case 20:eye(c,0,0,t);break
    case 21:
      for(let k=0;k<3;k++){const d=(t*.55+k/3)%1;disk(c,-2,38-d*52,3,teal);line(c,-2,38-d*52,-2,42-d*52,2,teal)}
      break
    case 22:
      c.globalAlpha=pulse
      for(let i=0;i<2;i++)for(const a of [-1,1])line(c,a*17,-16+i*17,0,i*17,5,sand)
      break
    case 23: c.rotate(.16*wave);disk(c,0,-8,9,sand);disk(c,0,-8,5,dark);line(c,0,0,0,24,4,sand);line(c,0,21,7,21,5,sand);break
    case 24: disk(c,1+wave,-1,9,'#02080e');round(c,-11,6,24,7,4,dark);disk(c,-4,0,1,sand);break
    case 25:
      c.rotate(-.055);round(c,-82,-6,158,12,0,'#bc9747')
      for(let i=-74;i<74;i+=14)line(c,i,5,i+7,-5,6,dark)
      break
    case 26: light(c,0,0,52,'#21ff85c1');disk(c,0,0,8,'#8affb9');break
    case 27: for(const a of [-1,1]){light(c,a*24,0,33,'#fc3d27b6');round(c,a*24-8,-3,16,6,3,'#ff7953')}break
    case 28: round(c,-50,-36,100,72,11);c.clip();film.draw(c,4,-48,100,-50);c.fillStyle='#75dfdf77';c.fillRect(-51,t*37%70-35,105,5);break
    case 29: light(c,0,0,53,'#adc9c3b1');disk(c,0,-9+wave,16,dark);round(c,-28,5,56,26,12,dark);break
    case 30: light(c,0,0,48,'#e0633950');txt(c,'0131',0,0,23,sand,650);break
    case 31: light(c,0,0,25,red);round(c,-11,-5,22,11,1,'#b73826');txt(c,'Esc',0,0,9,'#fff');break
    case 32: round(c,9,-66,20,149,1,dark);eye(c,14,0,t,.46);eye(c,24,0,t,.46);break
    case 33: note(c,'Off');break
    case 34: round(c,-21,-9,42,27,12,'#284c64','#77929d');round(c,-28,10,46,8,3,'#101b29','#47647e');txt(c,'02',-6,1,12,sand);break
    case 35: line(c,1,-22,1,-7,2,sand);note(c,'NIGHT');break
    case 36:
      c.rotate(-t*1.5);for(let i=0;i<5;i++){
        c.rotate(Math.PI*.4);c.beginPath();c.ellipse(1,21,7,15,.4,0,7);c.fillStyle='#96b7bb77';c.fill()
      }
      disk(c,0,0,8,'#526065');break
    case 37: c.globalAlpha=pulse;light(c,0,-17,36,red);disk(c,0,-17,5,red);break
    case 38:{
      light(c,0,0,28,'#ffbd6c75')
      round(c,-11,-15,22,29,0,'#d4a879','#14242f',2)
      round(c,-9,-13,18,25,0,'#efcb88')
      line(c,-10,-8,10,-8,1.5,'#694e34')
      for(const a of [-1,1])line(c,a*9,-13,a*7,11,2,'#c08755')
      c.save();c.translate(1.5*Math.sin(t),0)
      disk(c,0,-1,4.4,dark)
      round(c,-2,1,4,4,1,dark)
      c.fillStyle=dark;c.beginPath();c.moveTo(-7,12);c.lineTo(-6,6)
      c.quadraticCurveTo(0,1,6,6);c.lineTo(7,12);c.fill()
      for(const a of [-1,1]){
        line(c,a*7,6,a*4,1,2.4,dark)
        disk(c,a*2.9,-.8,2.5,'#060f18');disk(c,a*2.9,-1,1.1,'#8cabae')
      }
      c.restore();line(c,-11,13,11,13,2,'#15232f');break
    }
    case 40: txt(c,'- 2',0,0,18,red,800);break
    case 41: for(const a of [-1,1]){c.globalAlpha=pulse;light(c,6,a*8,19,sand);disk(c,6,a*8,4,sand)}break
    case 42: line(c,5,-81,5,99,3,'#fff5d8');note(c,'Mon');break
    case 43: palm(c,0,0,.32,.8,.81,'#c5dae9aa');break
    case 44: note(c,'RTS');break
    case 45: round(c,-41,-29,82,64,1,'#927656','#4d3e2a');line(c,1,-27,1,34,4,'#baa67b');note(c,'02',32);break
    case 46: for(const a of [-1,1])eye(c,a*14,0,t,.91);break
    case 47:
      round(c,-32,-27,64,53,2,'#756248')
      for(const a of [-1,1]){line(c,4,26*a,5,19*a,2,'#ddd0b2');line(c,4,a*18,a*14,a*8+wave*2,2,'#ddd0b2')}
      break
  }
  c.restore()
}
