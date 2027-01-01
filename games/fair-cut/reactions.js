import {dot,path,shine,ink} from './bakery.js'
import {face,heart,paw} from './kitchen.js'
import {radial} from './brush.js'
import {drawStone} from './petrified.js'
import {drawCake,drawBack,drawPlate,drawClap,drawNotes,drawFur,drawSlam} from './pet-props.js'

const rank={close:1,small:2,medium:3,big:4,huge:5,equal:5}
const sides=[-1,1]
const tau=Math.PI*2
const clamp=x=>Math.max(0,Math.min(1,x))
function ease(x){
  x=clamp(x)
  return x*x*(3-2*x)
}
function jump(time,start,span){
  const u=clamp((time-start)/span)
  return 4*u*(1-u)
}

// 滑入、交棒、退回都使用游戏时钟。重切和切后台不留下延时回调。
export function duetFrame(act){
  if(!act?.band)return null
  const {elapsed:t,reply,end,role}=act
  const hold=act.show?.egg?1.8:1.35
  const enter=ease(t/.23),leave=ease((t-Math.max(hold,end+.06))/.28)
  const progress=enter*(1-leave)
  if(!progress)return null
  const turn=role?ease((t-reply+.15)/.23):0
  return {progress,turn,rank:rank[act.band]}
}

// 胜方先往前扑，另一方随后冲到前景。以交接的时刻为抗议动作的零点。
export function poseFor(kind,act,frame){
  const cat=kind==='cat',dir=cat?-1:1
  const {progress:p,turn,rank:k}=frame
  const {elapsed:t,call,role}=act
  const sad=role==='loser',both=!role
  const lead=both ? .72:sad?turn:1-turn
  const u=t-(sad?act.reply-.14:cat?0:.04)
  const beat=Math.max(0,u)
  const a=jump(u,.075,.35),b=jump(u,.45,.34),d=jump(u,.81,.3)
  const sway=Math.sin(beat*(cat?13:17))
  const react=ease(u/.14)
  const windup=jump(u,0,.1),land=jump(u,.41,.095)
  const energy=both?1:.45+.55*lead
  let lift=0,rock=0,shift=0,left=0,right=0,reach=0
  if(!sad){
    // 眨眼招手、击掌、摇摆、左右挥爪、连跳。猫的弧线较长，狗的节奏更碎。
    if(k===1){
      lift=19*a+6*call;rock=.21*a-.1*b;left=a;right=.22*call
    }else if(k===2){
      lift=23*a+14*b;rock=.16*(a-b);left=right=Math.max(a,b);reach=-11*(a+b)
    }else if(k===3){
      lift=23*a+14*b+9*d;rock=.22*sway;shift=7*sway
      left=.54+.42*sway;right=1-left
    }else if(k===4){
      lift=30*a+24*b+12*d;rock=.27*(a-b)+.06*sway
      left=Math.max(a,d,call*.6);right=Math.max(b,call*.7);reach=5*(a+b)
    }else{
      const encore=jump(u,1.14,.3)+jump(u,1.46,.29)
      lift=33*a+28*b+23*d+16*encore;rock=.17*(a-b+d-encore)
      left=right=Math.max(a,b,d,encore,call);reach=6*left
    }
    lift+=call*(cat?6:10)
    if(!cat){[left,right]=[right,left];rock-=.09*call}
  }else if(k===1){
    rock=.29*react-.12*b;lift=9*a;right=.62*react
  }else if(k===2){
    rock=-.2*react+.1*sway;shift=7*sway;lift=7*b
    left=right=.42*react;reach=-8*react
  }else if(k===3){
    lift=15*(a+b+d);rock=.17*sway
    left=Math.max(a,d);right=b
  }else if(k===4){
    rock=.16*Math.sin(beat*27);shift=6*Math.sin(beat*25)
    lift=9*a+13*call;left=right=.51*react
  }else{
    lift=13*a+24*call;rock=.14*sway
    left=.76+.21*sway;right=.76-.21*sway;reach=-13*react
  }
  const jumpHeight=(lift*energy-9*windup-5*land)*p
  const faceSize=(cat?1.34:1.23)+lead*(.43+.053*k)
  const stretch=faceSize-1+.07*call+.065*a
  const scale=1+p*(cat?Math.min(1.03,stretch):Math.min(.85,stretch))
  const x=195+dir*(100-p*(both?2:12*(2*lead-1)+3)+shift*p*.56)
  const y=189+5*p-jumpHeight
  const pose={cat,dir,sad,both,k,p,t,u,call,lead,x,y,scale,react,sway,
    tilt:dir*p*(rock*energy+(sad ? .06:-.045)),squash:p*(.10*windup+.08*land-.04*a),
    ear:p*(sad?-2.4*react:2.8*a-1.5*b+3.4*call+1.2*sway)*(cat?1:.7),
    paws:[left*p*react,right*p*react],reach:p*reach,ground:220+48*p}
  if(act.show)perform(pose,act)
  return pose
}

// 每一行依次为五档。每档的第一套沿用基础动作，另外两套突出各自性格。
const moves={
  'cat-win':[['smirk','smirk','hug','hug','hug'],['peek','peek','smirk','peek','smirk']],
  'cat-lose':[['glare','glare','slam','slam','slam'],['snub','snub','glare','turn','turn']],
  'dog-win':[['pant','pant','twirl','twirl','twirl'],['bounce','bounce','pant','flip','flip']],
  'dog-lose':[['droop','droop','flop','flop','flop'],['pout','pout','droop','roll','roll']]
}

function perform(a,act){
  const {cat,sad,both,k,p,t,u,dir,react,sway,call}=a
  const pet=cat?'cat':'dog',variant=act.show[pet],egg=act.show.egg
  const power=.48+k*.1,go=react*p
  const bounce=jump(u,.10,.32)+jump(u,.5,.32)+jump(u,.9,.32)
  const move=!both&&variant?moves[pet+(sad?'-lose':'-win')][variant-1][k-1]:'base'
  a.move=move
  a.egg=egg
  if(act.show.comfort){
    // 刚才受委屈的一方先愣一拍，再扑上来。另一方凑近回应。
    const relieved=act.show.comfort===pet
    const start=relieved ? .17 : .32
    const lift=jump(t,start,.39)+.72*jump(t,start+.47,.38)
    a.x-=dir*9*p*lift
    a.y-=p*(relieved?14:6)*lift
    a.tilt+=dir*.17*lift
    a.ear+=p*lift*2
    if(relieved){
      a.move=t<start?'gasp':'relieved'
      a.paws=[lift*p,lift*p]
    }
  }
  if(egg==='five'){
    // 先各自蓄力，内侧爪在中央相碰，停一拍后向两边弹开。
    a.clap=ease((t-.19)/.29)*(1-ease((t-.72)/.26))
    a.x+=dir*(7*jump(t,.04,.24)-6*a.clap)
    a.tilt=dir*(.22*a.clap-.25*jump(t,.7,.45))
    a.y+=11*jump(t,.1,.2)-20*jump(t,.29,.44)
    a.paws[cat?1:0]=a.clap
  }else if(egg==='dance'){
    const beat=(t-.18)/.4,step=Math.sin(beat*Math.PI),hop=1-Math.abs(step)
    a.y=189-p*(30*hop+6*call)
    a.x+=step*p*13
    a.tilt=.31*step*p
    a.paws=[.5+.5*step,.5-.5*step].map(v=>v*p)
    a.ear+=hop*3*p
  }else if(sad&&egg==='stone'){
    a.stone=ease((u-.12)/.13)*p
    a.y=189-18*jump(u,0,.2)
    a.scale=1+p*(cat ? .91 : .75)
    a.tilt=0
    a.move='gasp'
  }else if(egg==='steal'){
    const grab=t-act.reply
    a.move=sad?'steal':grab>=.1?'gasp':'base'
    if(sad){
      a.grab=grab
      a.x+=p*(-35*jump(grab,-.17,.42)+12*ease((grab-.16)/.36))
      a.scale-=.16*go
      a.y=191+p*(9*jump(grab,-.12,.34)-26*jump(grab,.15,.5))
      a.tilt=p*(.28*jump(grab,-.14,.36)-.24*jump(grab,.18,.6))
      a.paws=[.12,.12]
    }else if(grab>=.1){
      a.y-=24*jump(grab,.1,.4)
      a.paws=[.18,.18]
    }
  }else if(egg==='fury'&&!sad){
    a.move='base'
    if(t>=act.reply-.14){
      a.move='gasp'
      a.y-=23*jump(t,act.reply+.11,.33)
    }
  }else if(egg==='fury'||move==='slam'){
    a.move='slam'
    a.flare=go*(egg==='fury'?1:.72)
    const swing=Math.max(0,Math.sin((u-.04)*Math.PI/.26))
    a.slam=jump(u,.30,.19)+jump(u,.82,.19)
    a.paws=[swing*go,swing*go]
    a.tilt=.115*Math.sin(u*30)*go
    a.y+=go*(12*a.slam-15*swing)
    a.x+=6*a.slam*Math.sin(58*u)
  }else if(move==='smirk'){
    a.tilt=go*(.19+.15*bounce)
    a.y-=12*go*power*call
    a.paws=[.12*go,(.65+.25*sway)*go]
    a.reach=-9*go
  }else if(move==='hug'){
    a.hug=go
    a.y+=go*(7+4*Math.sin(u*27))
    a.tilt=.22*go*Math.sin(u*10)
  }else if(move==='peek'){
    a.x-=14*go*power*sway
    a.paws=[.6+.36*sway,.6-.36*sway].map(v=>v*go)
    a.tilt=-.31*sway*go
  }else if(move==='snub'||move==='glare'){
    a.x-=go*10
    a.tilt=go*(move==='snub'?-.32:.13)*(.8+.4*bounce)
    a.paws=move==='glare'?[0,.76*go]:[.42*go,.42*go]
    a.reach=-14*go
  }else if(move==='turn'){
    const turn=ease((u-.11)/.28)*p
    a.back=turn>=.5
    a.width=1-.82*Math.sin(turn*Math.PI)
    a.y+=go*(12+3*Math.sin(28*u))
    a.tilt=go*(.16+.065*sway)
  }else if(move==='pant'||move==='bounce'){
    a.ear+=go*(move==='pant'?3.6*bounce:2*sway)
    a.y-=go*power*(move==='pant'?12*call:20*bounce)
    a.tilt+=go*.22*Math.sin(9*u)
    a.paws=move==='pant'?[0,0]:[bounce*go,bounce*go]
  }else if(move==='twirl'||move==='flip'||move==='roll'){
    const phase=ease((u-.09)/(move==='roll' ? .78 : .66))
    const air=Math.sin(phase*Math.PI)
    a.turn=air
    if(move==='twirl'){
      a.width=.19+.81*Math.abs(Math.cos(phase*tau))
      a.back=phase>.25&&phase<.75
      a.y-=22*air
      a.x-=17*Math.sin(phase*tau)
    }else{
      a.spin=phase*tau*(move==='roll'?1:-1)
      a.y+=air*(sad?13:-16)
      a.x-=19*Math.sin(phase*tau)
    }
  }else if(move==='flop'||move==='droop'||move==='pout'){
    a.ear=-go*(move==='droop'?5.8:4.6)
    a.y=189+go*(move==='flop'?28:14)-bounce*6*power
    a.tilt=go*(move==='flop'?-.36:move==='pout' ? .27*dir : .1*sway)
    a.paws=move==='pout'?[.34*go,.34*go]:[0,0]
    a.reach=move==='flop'?8*go:-5*go
  }
}

function sunburst(c,x,y,r,time,color){
  c.save()
  c.translate(x,y)
  c.rotate(time*.75)
  for(let i=0;i<14;i++){
    c.rotate(tau/14)
    c.beginPath()
    c.moveTo(-3,-r*.48)
    c.lineTo(0,-r*(i%2 ? .87:1))
    c.lineTo(5,-r*.48)
    c.fillStyle=color
    c.fill()
  }
  c.restore()
}

function body(c,a){
  const {cat,x,y,p,scale,dir,t,sad,k,lead,ground}=a
  const fur=cat?'#ffb34f':'#ffc985'
  const wag=Math.sin(t*(cat?8:20))
  // 尾巴从身体背后翘起来。猫尾分节，狗尾在欢呼时快速摆动。
  c.save()
  const wagSide=cat?dir:-dir
  c.translate(x+wagSide*19*scale,ground-10)
  c.scale(wagSide*p*(cat ? .83 : 1.18),p)
  c.rotate((sad ? .44:-.03)+(cat ? .22:.52)*wag*(sad ? .4:1))
  const tail=cat?'M0 0 Q44 4 33 -26 Q27 -37 37 -42':'M0 0 Q32 -3 34 -27'
  path(c,tail,null,ink,21)
  path(c,tail,null,cat?'#ffac3e':'#a85431',15)
  if(cat)path(c,'M17 -2 L19 1 M30 -12 L35 -10',null,'#db7031',8)
  dot(c,cat?37:34,cat?-42:-27,7,'#fff4da')
  c.restore()
  c.save()
  c.translate(x,ground)
  c.scale(scale,(ground-y)/54)
  path(c,'M-26 1 Q-24 -53 0 -51 Q24 -53 26 1Z',fur,ink,2.1)
  if(a.back){c.restore();return}
  path(c,'M-17 1 Q-16 -34 0 -31 Q17 -34 17 1','#fff5db')
  const bib=cat?'#f45f52':'#279d94'
  path(c,'M-18 -22 Q0 -13 18 -22 L0 -5 Z',bib,ink,1.4)
  dot(c,0,-13,3.1,'#ffcf42')
  c.restore()
  if(!sad&&k>=3&&p*lead>.2){
    c.save()
    c.globalAlpha*=p*lead
    for(const s of sides){
      const f=(t*1.5+(s+1)*.22)%1
      const px=x+s*(44+17*f)*scale*.82
      const py=y-scale*(17+42*f)
      shine(c,px,py,15*Math.sin(Math.PI*f),'#fffdf0')
      shine(c,px,py,10*Math.sin(Math.PI*f),'#ffbc18')
    }
    c.restore()
  }
}

function teardrop(c,x,y,r,angle){
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(r,r)
  path(c,'M0 -7 Q9 5 0 6 Q-9 5 0 -7','#62d8fa','#f7ffff',1.3)
  dot(c,-1.4,1.5,1.3,'white')
  c.restore()
}

function eyes(c,a){
  const {sad,k,dir,call,react,t,sway,both,move}=a
  for(const s of sides){
    c.save()
    c.scale(s,1)
    dot(c,27,8,10,radial(c,27,8,11,'#fc7354d9','#ff806224'),6.6)
    path(c,'M25 6 L23 10 M29 6 L27 10 M33 6 L31 10',null,'#e3645688',1.3)
    if(move==='gasp'){
      dot(c,16,-1,9.5,ink,10)
      dot(c,16,-1,8,'#fff',8.5)
      dot(c,16-s*dir*3,0,3.6,ink)
    }else if(move==='slam'){
      path(c,'M7 -1 L26 -11 Q21 9 7 -1Z','#fff7dc',ink,2.5)
      dot(c,16,-2,2.4,'#bc3332')
      path(c,'M7 -4 L24 -15',null,ink,3)
    }else if(move==='glare'||move==='snub'){
      path(c,'M7 -4 L25 -4 Q23 9 12 5 Q8 3 7 -4Z','#fff9ed',ink,2)
      dot(c,16+(move==='snub'?-4:4)*s,-1,3.6,ink)
      path(c,'M6 -5 L26 -5',null,ink,3.4)
    }else if(move==='flop'){
      path(c,'M8 0 Q18 6 25 -3',null,ink,3)
      dot(c,23,2,4,'#94eeff',2.5)
      teardrop(c,24,7+((t*28)%12),1.05,.08)
    }else if(move==='steal'){
      path(c,'M8 -5 L23 -11 M10 -1 Q17 5 23 -3',null,ink,3.2)
    }else if(sad){
      const crying=k>=4
      if(k===3){
        path(c,'M9 -7 L24 -13',null,ink,3)
        path(c,'M22 -4 L10 0 L22 2',null,ink,3)
      }else if(k===5&&react>.25){
        path(c,'M23 -6 L10 0 L22 3',null,ink,3.5)
        path(c,'M10 4 Q15 1 22 6 Q29 12 25 23 Q20 27 18 19 Q19 10 10 8Z','#6edff2','#fff8ea',1.3)
        dot(c,22,11+2*sway,1.8,'#fff')
      }else{
        const ex=16-s*dir*2
        dot(c,ex,-.5,crying?9:7.1,ink,crying?10:7.9)
        dot(c,ex-2,-3,crying?3.7:2.5,'#fff')
        dot(c,ex+3,0,1.25,'#fff')
        path(c,'M8 -14 Q14 -9 24 -12',null,ink,2.4)
        if(crying){
          dot(c,ex,6,8,'#78dcf5',3.8)
          dot(c,ex-2,5,2.8,'#edffff',1.4)
          teardrop(c,ex+3,10+((t*30)%11),.86,-.1)
        }
      }
      if(k===2){
        dot(c,22,11,11.5,'#ffb288bc',9.5)
        path(c,'M27 4 Q37 12 26 18',null,'#d56c4b',1.8)
      }
    }else if(move==='smirk'||move==='hug'||move==='peek'&&s===dir){
      path(c,'M8 -1 Q15 5 25 -3 M21 -1 L27 0',null,ink,3)
      if(move==='hug')heart(c,28,7,5+call,'#ff5a56')
    }else if(move==='relieved'){
      dot(c,16,-1,9.8,ink,10.5)
      heart(c,16,-1,7.2+call,'#ff4a63')
    }else if(both||k===5){
      dot(c,16,-1,9.3,ink,10.2)
      shine(c,16,-1,8.1+call*1.4,'#ffe058')
      dot(c,13,-5,1.4,'white')
    }else if(k===2||k===4){
      dot(c,16,-1,9.3,ink,9.7)
      heart(c,16,-1,7.3+call,'#ff4b65')
    }else if(k===1&&s===dir){
      dot(c,16,-1,7.2,ink,8.1)
      dot(c,14,-4,2.7,'#fff')
      dot(c,19,0,1.4,'#fff')
    }else{
      path(c,'M9 0 Q16 -12 24 0',null,ink,3.5)
      if(k===1)path(c,'M21 -3 L26 -6',null,ink,2)
    }
    c.restore()
  }
}

function mouth(c,a){
  const {cat,sad,k,call,react}=a
  c.save()
  c.translate(0,11)
  if(a.move==='gasp'){
    dot(c,0,5,5,ink,5+call*3)
  }else if(a.move==='slam'){
    path(c,'M-12 1 L-6 3 L0 1 L6 3 L12 1 Q9 13 0 13 Q-9 13 -12 1Z','#b22a31',ink,2)
    path(c,'M-9 2 L-5 3 L-7 7 M5 3 L9 2 L7 7','#fff')
    dot(c,0,10,5,'#ff8d8b',1.6+call)
  }else if((a.move==='smirk'||a.move==='hug')&&call<.3){
    path(c,'M-9 1 Q-5 8 0 2 Q6 9 10 -1',null,ink,2.4)
  }else if(!sad){
    c.scale(1+.23*call,.63+.55*call)
    path(c,'M-11 0 Q0 3 11 0 Q9 14 0 14 Q-9 14 -11 0','#842d31',ink,2)
    path(c,'M-6 9 Q0 5 6 9 Q1 16 -6 9','#ff998f')
    if(!cat){
      c.translate(0,9)
      c.rotate(.16*a.sway)
      path(c,'M-5 1 Q0 -2 5 1 C7 15 -7 15 -5 1','#ff857e','#c85349',1)
      path(c,'M0 2 L0 6',null,'#da5448',1.2)
    }
  }else if(k===2&&call<.2){
    path(c,'M-6 3 Q-3 0 0 3 Q3 6 6 3',null,ink,2.6)
  }else if(call>.035||k===5&&react>.3){
    const h=k===5?5.5+3.6*call:1.5+5.3*call
    dot(c,0,6,4+4*call,ink,h)
    dot(c,0,6+h*.5,2.7+2*call,'#ff8c86',h*.34)
  }else path(c,'M-7 6 Q0 -1 7 6',null,ink,2.7)
  c.restore()
  dot(c,0,7,cat?3.8:5.2,ink,cat?2.7:3.8)
  dot(c,-1.4,5.8,1.1,'white')
}

function paws(c,a){
  const {cat,k,x,y,ground,paws,scale,reach,sad,react,sway}=a
  for(let i=0;i<2;i++){
    const s=sides[i],wave=paws[i]
    const wipe=sad&&k===5&&(!a.move||a.move==='base'||a.move==='roll')?react:0
    const dx=s*scale*(23+reach+wave*5)
    const dy=ground-wave*(ground-y-(k===2&&!sad?22:9))
    let px=x+dx*(1-wipe)+(17+3*sway)*s*scale*wipe
    let py=dy*(1-wipe)+(y+(9+3*sway*s)*scale)*wipe
    if(a.hug){
      px+=(x+s*32-px)*a.hug
      py+=(ground-23-6*sway-py)*a.hug
    }
    const clap=a.clap&&s===-a.dir?a.clap:0
    if(clap){
      px+=(195+a.dir*19-px)*clap
      py+=(136-py)*clap
    }
    const size=scale*(1+.1*wave)
    const fur=cat?'#fff3db':'#ffdda6'
    const fromX=x+s*18*scale,fromY=ground-8*scale
    dot(c,x+s*23*scale,ground+3,14*scale,'#83361540',6*scale)
    if(wave>.09||a.hug){
      c.beginPath()
      c.moveTo(fromX,fromY)
      c.quadraticCurveTo(px+s*(4+16*clap),fromY-3,px,py)
      for(const [w,color] of [[17,ink],[13,cat?'#ffb95d':'#efad61']]){
        c.lineWidth=w*scale
        c.strokeStyle=color
        c.stroke()
      }
    }
    c.save()
    c.translate(px,py)
    c.scale(size,size)
    c.rotate(s*(wave*.65-.08))
    dot(c,0,0,12.7,ink,11.4)
    dot(c,0,0,10.6,fur,9.3)
    if(!sad&&wave>.25&&!a.hug)paw(c,0,-.3,7.6,'#e87e78')
    else path(c,'M-3 5 L-3 8 M3 5 L3 8',null,'#da9472',1.4)
    c.restore()
  }
}

function marks(c,a){
  const {cat,x,y,dir,sad,k,scale,react,u,p,t,both}=a
  c.save()
  const px=x+dir*Math.min(72,47*scale)
  const py=y-39*scale
  c.translate(px,py)
  c.scale(p,p)
  if(a.move==='gasp'){
    path(c,'M-4 -13 L4 -13 L2 3 L-2 3Z','#ff943b','#fff',2)
    dot(c,0,10,4,'#ff712e')
  }else if(!sad){
    heart(c,0,0,10+2*Math.sin(t*15),'#ff534e')
    if(k>=4)shine(c,-dir*23,-17,9+Math.sin(t*17)*3,'#ffe657')
  }else if(k===1&&!a.flare){
    c.rotate(dir*(.18+.12*Math.cos(t*12)))
    const hook='M-8 -6 C-8 -18 10 -18 9 -6 Q8 -1 3 1 Q-1 3 0 7'
    path(c,hook,null,'#fffde9',10)
    path(c,hook,null,'#863d27',5.2)
    dot(c,0,14,5.5,'#fffde9')
    dot(c,0,14,3.2,'#863d27')
  }else if(k===2||k===3||a.flare||a.move==='steal'||a.back){
    c.rotate(.23*Math.sin(t*32))
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2)
      path(c,'M-9 -6 Q-2 -7 -3 -14',null,'#fff6cc',7)
      path(c,'M-9 -6 Q-2 -7 -3 -14',null,'#f75137',3.7)
    }
  }else{
    for(let i=0;i<3;i++){
      c.rotate(dir*.58)
      path(c,'M0 -9 L0 -22',null,'#fff5db',6)
      path(c,'M0 -9 L0 -22',null,'#5989c3',3)
    }
  }
  c.restore()
  if(sad&&k>=4&&react>0&&!a.flare&&!a.back&&a.move!=='steal'){
    for(let i=0;i<6;i++){
      const side=i%2?1:-1
      const z=(u*2.6+Math.floor(i/2)/3)%1
      teardrop(c,x+side*(16*scale+z*68),y+8*scale-36*z+63*z*z,
        1.7*p*react*Math.sin(Math.PI*z),-side*(1.45-z))
    }
  }
  if(!sad&&k===5&&!both&&a.move!=='gasp'){
    c.save()
    c.translate(x,Math.max(79,y-scale*(cat?39:45)))
    c.rotate(.14*Math.sin(10*t))
    c.scale(p,p)
    path(c,'M-16 7 L-22 -13 L-8 -5 L0 -20 L9 -5 L22 -13 L16 7Z','#ffcf3e',ink,2.3)
    path(c,'M-14 1 L14 1',null,'#fff6a4',3)
    dot(c,0,-5,4,'#ff6348')
    c.restore()
  }
}

export function drawDuet(c,frame,cat,dog){
  const actors=[poseFor('cat',cat,frame),poseFor('dog',dog,frame)]
  if(actors[0].lead>actors[1].lead)actors.reverse()
  c.save()
  c.globalAlpha*=frame.progress
  for(const a of actors){
    sunburst(c,a.x,185,130,a.t*a.dir,a.sad?'#c4efffad':'#fff2a5cc')
  }
  c.restore()
  for(const a of actors){
    c.save()
    if(a.stone>=.5){
      c.save()
      drawStone(c,a)
      c.restore()
      if(a.stone<1)shine(c,a.x,a.y,84*Math.sin(Math.PI*a.stone),'#fffbd6')
      c.restore()
      continue
    }
    if(a.spin||a.width){
      const zoom=1-.39*(a.turn??0)
      const cy=a.sad?195:181
      c.translate(a.x,cy)
      c.rotate(a.spin??0)
      c.scale(a.width??zoom,a.width?1:zoom)
      c.translate(-a.x,-cy)
    }
    if(a.flare)drawFur(c,a)
    body(c,a)
    c.save()
    c.translate(a.x,a.y)
    c.rotate(a.tilt)
    c.scale(a.scale*(1+a.squash),a.scale*(1-a.squash))
    if(a.back)drawBack(c,a)
    else{
      face(c,a.cat?'cat':'dog',a.cat?a.ear*.65:a.ear)
      eyes(c,a)
      mouth(c,a)
    }
    c.restore()
    if(a.slam)drawSlam(c,a)
    if(a.hug)drawCake(c,a)
    if(!a.back)paws(c,a)
    if(a.grab!=null)drawPlate(c,a)
    marks(c,a)
    if(a.stone)shine(c,a.x,a.y,84*Math.sin(Math.PI*a.stone),'#fffbd6')
    c.restore()
  }
  if(cat.show?.egg==='five')drawClap(c,cat.elapsed)
  if(cat.show?.egg==='dance')drawNotes(c,cat.elapsed,frame.progress)
  if(cat.show?.comfort){
    const t=cat.elapsed,side=cat.show.comfort==='cat'?-1:1
    // 两颗小爱心在中间合在一起，避开平分时两爪碰触的位置。
    const merge=ease((t-.62)/.52)
    const size=16*ease((t-.52)/.24)*(1-ease((t-1.4)/.28))
    if(size>0){
      const y=111-23*merge
      if(merge<1){
        for(const s of sides)heart(c,195+side*s*74*(1-merge),y+10*s*(1-merge),size*.68,s>0?'#ff5576':'#ff9252')
      }else{
        const pop=jump(t,1.14,.34)
        heart(c,195,y,size*(1+.38*pop),'#ff4c66')
        for(const s of sides)shine(c,195+s*31,y-6,8*pop,'#fff6af')
      }
    }
  }
}
