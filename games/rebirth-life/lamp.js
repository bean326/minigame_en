import {round,txt,button,hit} from '../../shared/paint.js'

// 顺时针四个接口分别是上、右、下、左。每种排布都能靠旋转恢复，不依赖点击顺序。
const goal=[6,12,12,9,5,6,3,3,9]
const dirs=[[0,-1],[1,0],[0,1],[-1,0]]
const amber='#ffdc89',cream='#fff7df',dark='#142727'
export const turnTile=ports=>((ports<<1)&15)|(ports>>3)
export function wiring(done=false,variant=Math.floor(Math.random()*4)){
  const board=goal.slice()
  if(!done){
    const pattern=[[0,1,4],[0,7,5],[1,4,8,5],[0,4,7,8]][variant]
    for(const i of pattern)board[i]=turnTile(turnTile(turnTile(board[i])))
  }
  return board
}
export function circuit(board){
  const active=Array(9).fill(false)
  function feed(i){
    if(active[i])return
    active[i]=true
    dirs.forEach(([dx,dy],j)=>{
      const x=i%3+dx,y=Math.floor(i/3)+dy
      if(x<0||x>2||y<0||y>2||!(board[i]&(1<<j)))return
      const k=x+3*y
      if(board[k]&(1<<((j+2)%4)))feed(k)
    })
  }
  if(board[3]&8)feed(3)
  return {active,lit:!!(active[5]&&(board[5]&2))}
}
export function tileAt(x,y){
  if(!hit(x,y,54,207,281,281))return -1
  return Math.floor((x-54)/94)+3*Math.floor((y-207)/94)
}
function glow(c,x,y,r,alpha){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#fffcb9');g.addColorStop(.43,'#ffc6559a');g.addColorStop(1,'#ff953000')
  c.save();c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
export function lamplight(c,t,lit){
  if(lit)glow(c,211,117,132,.34+.06*Math.sin(3*t))
  else{
    c.fillStyle='#09233191';c.fillRect(0,0,390,390)
    glow(c,203,132,85,.09+.17*Math.max(0,Math.cos(t*4))**12)
  }
}
export function drawBench(c,board,t){
  const {active,lit}=circuit(board)
  c.fillStyle=dark;c.fillRect(0,0,390,780)
  txt(c,'Mia\'s bench   /   Model 01',22,36,15,amber,700,'left')
  txt(c,'Close  ×',328,35,14,cream,650,'right')
  txt(c,lit?'It works. Let her sleep.':'Wire the bulb',22,99,25,cream,800,'left')
  txt(c,lit?'A golden paper plane shines in the window.':'Tap tiles to turn wires. Lit wires carry power.',22,144,15,'#cfdfd9',500,'left')
  round(c,42,195,306,306,16,'#102122','#59706b')
  for(const [x,y] of [[49,202],[341,202],[49,494],[341,494]])round(c,x-2,y-2,4,4,2,'#bd9760')
  for(let i=0;i<9;i++){
    const x=101+94*(i%3),y=254+94*Math.floor(i/3)
    round(c,x-44,y-44,88,88,9,'#102524')
    round(c,x-44,y-44,88,86,9,active[i]?'#38504a':'#253e40',active[i]?'#8d8260':'#465d5c')
    c.save()
    c.lineCap='round'
    c.beginPath()
    dirs.forEach(([dx,dy],j)=>{
      if(board[i]&(1<<j)){c.moveTo(x,y);c.lineTo(x+dx*46,y+dy*46)}
    })
    c.lineWidth=12;c.strokeStyle='#101d1f';c.stroke()
    if(active[i]){c.shadowBlur=9;c.shadowColor='#ffb340'}
    c.lineWidth=8;c.strokeStyle=active[i]?'#ef9f3a':'#91654d';c.stroke()
    c.lineWidth=3;c.strokeStyle=active[i]?'#fff9a6':'#cda175';c.stroke()
    round(c,x-9,y-9,18,18,9,'#6f4a36',active[i]?amber:'#b08969',3)
    round(c,x-3,y-3,6,6,3,active[i]?'#fffad3':'#d1a273')
    c.restore()
  }
  round(c,26,344,29,8,3,amber)
  round(c,335,344,29,8,3,lit?amber:'#90664b')
  round(c,13,331,19,34,4,amber)
  round(c,18,328,9,4,1,amber)
  txt(c,'+',23,342,12,dark,800)
  txt(c,'−',23,356,12,dark,800)
  if(lit)glow(c,364,348,46,.8)
  round(c,352,334,24,25,12,lit?'#fff7a9':'#3c5454',amber,1.5)
  round(c,358,358,12,8,3,amber)
  txt(c,'Battery',23,387,11,amber,600)
  txt(c,'Bulb',364,387,11,amber,600)
  if(lit){
    glow(c,195,572,88,.45+.15*Math.sin(t*3))
    c.beginPath();c.moveTo(130,564);c.lineTo(255,534);c.lineTo(219,602);c.lineTo(179,578);c.lineTo(167,596);c.lineTo(163,577);c.closePath()
    c.fillStyle='#ffdf8f';c.fill()
    c.beginPath();c.moveTo(164,577);c.lineTo(255,534);c.lineTo(179,578);c.lineTo(167,596);c.closePath();c.fillStyle='#eb9643';c.fill()
  }else{
    txt(c,'“I want people to linger at our window.”',195,558,16,cream,600)
    txt(c,'Mia, on the back of the plans',195,593,13,'#a9c1bb',500)
  }
  button(c,lit?'Take the lamp to the shop  ›':'Back to shop',22,661,346,58,lit?amber:'#345252',lit?dark:cream,17)
  txt(c,lit?'New choice unlocked':'Come back to finish anytime',195,749,13,amber,600)
}
