import {compact,round,txt} from '../../shared/paint.js'
import {cores,flavors,shells,rare,total,collectionSize,recipeId,clamp} from './candy.js'
import {gradient,oval,stroke,star,bubble,ingredient} from './shapes.js'
import {silhouette} from './glass.js'

const ink='#36254e'
const violet='#7351df'

export function backdrop(c,p,t) {
  c.fillStyle=gradient(c.createLinearGradient(50,8,330,780),'#fcf5ff',p.tint,'#dcd6fe','#f9eaff')
  c.fillRect(0,0,390,780)
  const glow=gradient(c.createRadialGradient(110,243,3,131,236,264),'#fffff9','#fffcf3cc','#fffbf000')
  c.fillStyle=glow
  c.fillRect(0,0,390,526)
  for(let y=79;y<454;y+=18)for(let x=6;x<390;x+=18) {
    if((x-195)**2+(y-279)**2<23040)continue
    oval(c,x,y,1,1,'#fff9')
  }
  c.beginPath()
  c.ellipse(195,277,232,108,-0.47,0,Math.PI*2)
  c.lineWidth=1.5;c.strokeStyle='#fffb';c.stroke()
  for(let i=0;i<8;i++) {
    const x=[54,294,350,330,58,27,364,30][i]
    const y=[163,135,199,395,402,353,310,237][i]
    const dy=Math.sin(t*1.8+i)*5
    if(i===7 || i===3 || i===2)bubble(c,x,y+dy,[8,9,13][i%3],p)
    else star(c,x,y+dy,8+i%3*4,[p.mid,'#fff',p.rim,'#fff'][i%4])
  }
  // 双层玻璃托盘。
  oval(c,195,442,155,24,'#8f63cb2c')
  const side=gradient(c.createLinearGradient(40,438,350,438),'#e9d8ff','#ffffff',p.rim+'6d','#b8dbff','#fffbff','#cca9f9')
  oval(c,195,437,155,24,side)
  oval(c,195,430,155,25,gradient(c.createLinearGradient(195,405,195,454),'#fbf9ff','#fff','#f1edff'))
  oval(c,195,430,144,19,p.tint)
  c.save()
  c.translate(195,429);c.scale(1,0.132)
  oval(c,0,0,134,134,gradient(c.createRadialGradient(0,0,3,0,0,134),p.deep+'94',p.mid+'75',p.mid+'00'))
  c.restore()
  oval(c,120,454,16,1.5,'#fffd',0.075)
}

function pearl(c,x,y,r,shell,core) {
  const p=flavors[core]
  c.save();c.translate(x,y)
  silhouette(c,shell,r,0)
  c.fillStyle=gradient(c.createRadialGradient(-r*0.3,-r*0.43,0,0,0,r),p.light,p.mid,p.deep,p.rim)
  c.fill()
  c.lineWidth=1.2;c.strokeStyle='#fff';c.stroke()
  if(r>16)ingredient(c,core,0,0,r*0.68)
  oval(c,-r*0.3,-r*0.56,r*0.25,r*0.095,'#fffdf6e3',-0.55)
  c.restore()
}

export function header(c,p,count,title,studio=false) {
  c.save()
  c.translate(29,32);c.rotate(-0.27)
  c.beginPath()
  c.moveTo(-4,-11);c.lineTo(-4,-3);c.lineTo(-11,8)
  c.quadraticCurveTo(-13,13,-7,13);c.lineTo(8,13)
  c.quadraticCurveTo(13,13,11,8);c.lineTo(4,-3);c.lineTo(4,-11)
  c.fillStyle='#fff';c.fill()
  c.strokeStyle=ink;c.lineWidth=2.2;c.stroke()
  stroke(c,[-6,-12,6,-12],2.7,ink)
  c.beginPath();c.moveTo(-8,9);c.lineTo(-3,1);c.quadraticCurveTo(0,5,4,1);c.lineTo(8,9);c.closePath()
  c.fillStyle=p.mid;c.fill()
  c.restore()
  txt(c,'Pop Lab',49,33,23,ink,900,'left')
  round(c,223,15,104,37,18,'#aa8ce03f')
  round(c,223,13,104,37,18,'#ffffffc6','#fff',1.4)
  if(compact(c)) {
    txt(c,(studio?'Stamps ':'Book ')+count+'/'+(studio?9:collectionSize),275,32,20,violet,800,'center',94)
  } else {
    txt(c,studio?'Stamps':'Book',248,32,13,violet,800,'center',45)
    txt(c,count+' / '+(studio?9:collectionSize),295,32,14,ink,800)
  }
  round(c,18,69,174,46,23,'#ffffff80','#ffffffa8',1.4)
  if(studio)txt(c,title,105,93,17,p.ink,800,'center',165)
  else {
    if(compact(c)){
      txt(c,p.title,93,83,20,p.ink,800,'center',128)
      txt(c,rare.includes(p)?'Secret':'Remix',93,104,20,ink,600)
    }else{
      txt(c,title,93,85,15,p.ink,800,'center',129)
      txt(c,(rare.includes(p)?'Secret':'Mix Lab')+' · Remix',94,104,12,ink,600)
    }
    c.beginPath();c.arc(168,92,8,-1.38,3.74)
    c.strokeStyle=p.ink;c.lineWidth=2.1;c.stroke()
    stroke(c,[159,93,161,87,167,89],2,p.ink)
  }
}

function done(c,x,y) {
  oval(c,x,y,7,7,'#38bb9e')
  stroke(c,[x-3,y,x-1,y+2,x+3,y-2.3],1.7,'#fff')
}

export function recipeTray(c,shell,core,book) {
  const small=compact(c)
  c.save()
  c.translate(0,10)
  txt(c,'Shell',small?21:33,632,14,ink,700,'left',50)
  txt(c,'Filling',small?21:33,705,14,ink,700,'left',50)
  function tile(x,y,w,h,active) {
    round(c,x,y+3,w,h,15,active?'#bca8ef':'#eae6f1')
    round(c,x,y,w,h,15,active?'#f2edff':'#fffeff',active?violet:'#efeaf5',active?2:1.4)
  }
  shells.forEach((s,i)=>{
    const x=76+96*i
    tile(x,606,88,52,shell===i)
    pearl(c,x+(small?44:23),small?620:632,small?11:14,i,core>=cores.length && i!==shell?0:core)
    txt(c,s.name,x+(small?44:60),small?644:632,14,shell===i?violet:ink,700,'center',small?79:45)
  })
  cores.forEach((p,i)=>{
    const x=76+72*i
    tile(x,671,64,70,core===i)
    ingredient(c,i,x+32,693,18)
    txt(c,p.name,x+32,723,14,core===i?violet:ink,700,'center',60)
    if(book & (1<<recipeId(shell,i)))done(c,x+53,682)
  })
  c.restore()
}

export function journal(c,book,shell,core,count,bonus,tip) {
  round(c,0,0,390,780,0,'#2815378a')
  round(c,18,89,354,610,30,'#fffafc')
  txt(c,'Candy book',41,126,23,ink,900,'left')
  txt(c,count+' / '+collectionSize,223,127,15,violet,700)
  round(c,311,109,36,36,18,'#f3eefa')
  stroke(c,[323,121,335,133],2.1,ink)
  stroke(c,[323,133,335,121],2.1,ink)
  txt(c,compact(c)?'Pick a recipe. Pop to collect!':'Tap to try a recipe. Pop it to collect it.',42,157,14,'#786987',500,'left')
  for(let s=0;s<shells.length;s++)for(let f=0;f<cores.length;f++){
    const x=34+82*f, y=178+101*s
    const unlocked=book & (1<<recipeId(s,f))
    const active=s===shell && f===core
    round(c,x,y,75,93,16,unlocked?cores[f].tint:'#f2eef6',active?violet:null,2)
    c.save()
    c.globalAlpha=unlocked?1:0.53
    pearl(c,x+37.5,y+28,20,s,f)
    c.restore()
    if(compact(c)){
      txt(c,cores[f].name,x+37.5,y+59,20,ink,700,'center',69)
      txt(c,shells[s].name,x+37.5,y+80,20,unlocked?cores[f].ink:'#786987',600,'center',69)
      if(unlocked)done(c,x+63,y+12)
    }else{
      txt(c,cores[f].name+' '+shells[s].name,x+37.5,y+60,12,ink,700,'center',68)
      txt(c,unlocked?'Found':'Missing',x+37.5,y+78,11,unlocked?cores[f].ink:'#86768e',600)
    }
  }
  txt(c,'Secret recipes',38,498,17,ink,800,'left')
  txt(c,'Earn a taste',351,498,13,'#816490',500,'right')
  rare.forEach((p,i)=>{
    const x=34+110*i
    const picked=book & (1<<(total+i))
    const active=core===cores.length+i
    round(c,x,520,101,123,16,bonus[i]?p.tint:'#f0edf5',active?violet:null,2)
    c.save();c.globalAlpha=bonus[i]?1:0.55
    pearl(c,x+50,552,23,p.shell,cores.length+i)
    c.restore()
    if(picked)done(c,x+85,534)
    txt(c,bonus[i]?p.title:'Secret 0'+(i+1),x+50,588,14,ink,700,'center',92)
    txt(c,p.achievement,x+50,609,12,bonus[i]?p.ink:'#77677f',700,'center',92)
    const clue=compact(c)?'Tap for tip':p.hint
    txt(c,bonus[i]?(picked?'Found':'Tap to play'):clue,x+50,compact(c)?630:626,11,bonus[i]?p.ink:'#786987',500,'center',94)
  })
  txt(c,tip||(count===collectionSize?'Full set · Candy master':'Each shell feels different'),195,673,14,violet,700,'center',334)
}

export function pressButton(c,motion,burst,age,p,prize) {
  const {down,mix}=motion
  const pressure=mix.drawing?mix.count/mix.beads.length:motion.pressure
  const shift=down?3:0
  if(!burst && !motion.chain && (!down||mix.drawing)){
    const text=mix.count?'Swipe '+(mix.beads.length-mix.count)+' more for a rainbow':'Swipe all six beads for a rainbow'
    const small=compact(c)
    round(c,small?24:94,429,small?342:202,32,16,'#ffffffde')
    txt(c,text,195,445,15,violet,800,'center',small?323:360)
  }
  const x=burst?36:17,w=burst?318:201
  round(c,x,478,w,56,24,'#7444c6')
  round(c,x,473+shift,w,56,24,gradient(c.createLinearGradient(x,473,x+w,522),'#7353ec','#9959ea','#8451ec'))
  if(pressure>0 && !burst) {
    c.save()
    round(c,x,473+shift,w,56,24,'#ffffff08')
    c.clip()
    c.fillStyle=gradient(c.createLinearGradient(x,0,x+w,0),p.deep,p.rim)
    c.fillRect(x,473+shift,w*pressure,56)
    c.restore()
  }
  round(c,x+5,477+shift,w-10,45,23,gradient(c.createLinearGradient(0,476,0,522),'#fff3','#fff0','#fff0'))
  if(burst) {
    if(prize>=0 && age>=0.5) {
      round(c,36,473,130,56,28,'#f5eaff')
      txt(c,'Pop again',101,501,17,violet,800)
      txt(c,'Try '+rare[prize].title,258,501,17,'#fff',800,'center',150)
    } else {
      txt(c,age<0.5?'Pop!':'Pop again',195,501,19,'#fff',800)
      if(age>=0.5) {
        stroke(c,[252,501,266,501],2.4,'#fff')
        stroke(c,[260,495,266,501,260,507],2.4,'#fff')
      }
    }
  } else if(mix.drawing) {
    txt(c,'Swipe beads '+mix.count+' / '+mix.beads.length,118,502+shift,17,'#fff',800,'center',179)
  } else if(pressure>0) {
    const status=motion.chain?(motion.chain.progress<0.48?'Squish':'Bounce'):down?'Keep holding':'Let go'
    txt(c,status+'  '+Math.floor(pressure*100)+'%',118,502+shift,17,'#fff',800,'center',179)
  } else {
    if(compact(c)){
      txt(c,'Tap to burst',118,491,20,'#fff',800)
      txt(c,'Hold to squish',118,512,20,'#fff',800)
    }else txt(c,'Tap to burst · Hold to squish',118,501,15,'#fff',800,'center',180)
  }
}

export function resultCard(c,f,isNew,count,time,p,prize,t) {
  const appear=clamp((f.age-0.43)*5.5,0,1)
  if(!appear||f.pull)return
  c.save()
  c.globalAlpha=appear
  c.translate(0,(1-appear)*18)
  round(c,61,138,268,141,25,'#fffdfbe6','#fff',1.5)
  txt(c,count===collectionSize && isNew?'Set complete!':isNew?'New recipe!':'Popped!',195,175,27,p.ink,900)
  txt(c,f.effect || (time>=0.01?'Held '+time.toFixed(2)+' s':'Speed pop'),195,212,18,ink,700)
  const label=prize>=0?'Unlocked · '+rare[prize].achievement:'Recipes '+count+' / '+collectionSize
  txt(c,label,195,247,15,violet,700,'center',250)
  star(c,86,164,10,p.mid)
  star(c,304,164,10,p.mid)
  if(f.age>0.83 && !f.jet) {
    const y=327+3*Math.sin(t*4)
    round(c,79,y-30,232,31,15,'#ffffffdc')
    txt(c,compact(c)?'Tap or drag upward':'Tap for sparks or drag the filling up',195,y-14,15,ink,700)
    stroke(c,[195,y+23,195,y+5],2.5,p.ink)
    stroke(c,[188,y+12,195,y+5,202,y+12],2.5,p.ink)
  }
  c.restore()
}
