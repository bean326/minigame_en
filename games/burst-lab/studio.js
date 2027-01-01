import {saves} from '../../shared/platform.js'
import {compact,hit,round,txt} from '../../shared/paint.js'
import {tau,flavors,clamp} from './candy.js'
import {glaze,gradient,oval,star,stroke} from './shapes.js'
import {backdrop,header} from './ui.js'
import {bubbleWrap} from './wrap.js'
import {iceRescue} from './ice.js'
import {cheesePull} from './cheese.js'

const ink='#39264e',purple='#7345d6'
const stampKey='burst-lab:stamps:v1'
const materials=[
  {name:'Candy',color:'#e23d81',theme:0},
  {name:'Bubbles',color:'#7345d6',theme:3,make:bubbleWrap,reset:'New wrap',
    labels:['Pop a|sheet','Pop 12 in|one swipe','One swipe|clear'],
    goals:['Pop a sheet','Pop 12 in one swipe','One swipe clear']},
  {name:'Ice',color:'#107aa9',theme:5,make:iceRescue,reset:'New ice',
    labels:['Save the|penguin','Break 3|in one hit','Save in|3 hits'],
    goals:['Save the penguin','Break 3 in one hit','Save in 3 hits']},
  {name:'Cheese',color:'#bd5719',theme:1,make:cheesePull,reset:'More',
    labels:['Tear all|3 slices','Pull|diagonally','Finish in|3 pulls'],
    goals:['Tear all 3 slices','Pull diagonally','Finish in 3 pulls']}
]

function icon(c,mode,x,y,size) {
  c.save();c.translate(x,y);c.scale(size/14,size/14)
  if(mode===0){
    oval(c,0,0,12,12,gradient(c.createRadialGradient(-4,-6,1,0,0,13),'#fff8b4','#ff7498','#e2328d','#a860fa'))
    oval(c,-5,-6,4,1.8,'#fffbfc',-0.6)
    for(const k of [-1,1])oval(c,5*k,1,1.3,1.9,ink)
    glaze(c,0,3,2,0.2,Math.PI-0.2,1.4,ink)
  } else if(mode===1) {
    for(let i=0;i<3;i++){
      const xx=[-6,6,0][i],yy=i===2?6:-5
      oval(c,xx,yy,6.5,6.5,gradient(c.createRadialGradient(xx-2,yy-4,0,xx,yy,7),'#fff','#99eaff',['#655de4','#d052e8','#168cd7'][i]))
      oval(c,xx-2,yy-3,2,1.4,'#fff',-0.5)
    }
  } else if(mode===2) {
    c.rotate(-0.22)
    round(c,-11,-10,22,22,5,gradient(c.createLinearGradient(0,-11,6,11),'#edffff','#79dcfd','#2c8ae0'),'#439ecc',1.2)
    stroke(c,[-10,-3,3,-2,9,-8,9,4,4,10,3,-2],1.3,'#fff')
    stroke(c,[-5,-8,-6,-6],2.6,'#fff')
    star(c,-3,3,5,'#fff')
  } else {
    c.rotate(-0.22)
    round(c,-12,-9,24,20,6,'#b04d1a')
    round(c,-12,-12,24,20,6,gradient(c.createLinearGradient(0,-12,0,9),'#ffefb4','#ffc13e','#ff9032'),'#ec9025',1)
    for(const [x,y,r] of [[-6,-6,2],[4,-3,3],[-4,3,2.2],[8,4,1.5]]){
      oval(c,x,y,r,r,'#d87726');glaze(c,x,y,r,0.2,2.7,1,'#fff3a0')
    }
    stroke(c,[-4,7,-4,11],4,'#ffca36')
  }
  c.restore()
}

export function materialTabs(c,mode) {
  round(c,12,550,366,219,26,'#b99dda3d')
  round(c,12,546,366,218,26,'#fffdfbf5','#fff',1.6)
  materials.forEach(({name,color,theme},i)=>{
    const x=60+i*90,selected=i===mode
    const p=flavors[theme]
    round(c,x-42,553,84,54,17,selected?p.tint:'#f8f4fc',selected?color:'#eee8f6',selected?2:1)
    icon(c,i,x,570,13)
    txt(c,name,x,594,15,selected?color:ink,800)
  })
}

function stamp(c,x,y,mode,level,lit,size) {
  c.save();c.translate(x,y)
  oval(c,0,2,size,size,lit?'#fed781':'#e3d9ef')
  oval(c,0,0,size,size,lit?'#fff0be':'#f4eff8')
  glaze(c,0,0,size-2,0,tau,1.4,lit?'#e9ab37':'#d7cde3')
  if(!lit)c.globalAlpha=0.27
  icon(c,mode,0,-1,size*0.63)
  if(lit)for(let i=0;i<=level;i++){
    const d=(i-level/2)*10
    star(c,d,size-4,5,'#e3881a')
  }
  c.restore()
}

function showSet(c,index,y,book) {
  const m=materials[index]
  let count=0
  for(let i=0;i<3;i++){
    const lit=book&(1<<((index-1)*3+i))
    if(lit)count++
    const x=83+i*112
    const small=compact(c)
    stamp(c,x,y+(small?41:50),index,i,lit,small?18:21)
    const lines=small?m.labels[i].split('|'):[m.goals[i]]
    lines.forEach((line,j)=>txt(c,line,x,y+(small?76+j*20:90),13,lit?m.color:'#655873',700,'center',99))
  }
  txt(c,m.name+(compact(c)?'  ':' Stamps ')+count+' / 3',34,y,16,ink,800,'left')
}

function album(c,book,count) {
  round(c,0,0,390,780,0,'#2917399a')
  round(c,17,86,356,605,29,'#fffcff')
  txt(c,'My stamp book',39,131,24,ink,900,'left')
  round(c,311,110,36,36,18,'#efe7fa')
  stroke(c,[323,122,335,134],2,ink)
  stroke(c,[335,122,323,134],2,ink)
  txt(c,'Found '+count+' / 9 stamps',39,163,15,purple,700,'left')
  for(let i=1;i<=3;i++) {
    const y=213+(i-1)*140
    round(c,26,y-20,338,127,19,flavors[materials[i].theme].tint+'68')
    showSet(c,i,y,book)
    txt(c,'Play ›',343,y,15,purple,800,'right')
  }
  txt(c,count===9?'All stamps earned!':compact(c)?'Try all three toys!':'Three toys. Nine stamps. Try them all!',195,644,16,purple,800)
}

function readStamps(){
  try {
    const saved=Number(saves.getItem(stampKey))
    if(Number.isInteger(saved)&&saved>0&&saved<512)return saved
  } catch { /* 本地存储不可用时，印章仍在本轮生效。 */ }
  return 0
}

export function createStudio(c,sfx) {
  const stations=[],variants=[0,0,0,0]
  let book=readStamps(),show=false
  function reset(index) {
    const m=materials[index]
    const earn=i=>{
      const bit=1<<((index-1)*3+i)
      if(book&bit)return
      book|=bit
      try {saves.setItem(stampKey,String(book))} catch { /* 本轮仍然可见。 */ }
    }
    stations[index]=m.make(sfx,earn,variants[index]++)
  }

  function pointer(index,type,x,y) {
    if(show) {
      if(type==='down'){
        show=false;sfx('tap')
        for(let i=1;i<=3;i++){
          if(hit(x,y,26,193+(i-1)*140,338,127))return i
        }
      }
      return index
    }
    if(!stations[index])reset(index)
    const current=stations[index]
    if(type==='down') {
      if(hit(x,y,216,10,115,47)||hit(x,y,16,615,358,148)){
        show=true;sfx('tap');return index
      }
      if(hit(x,y,202,66,173,57)||(current.done&&hit(x,y,25,471,340,64))){
        reset(index);sfx('swish');return index
      }
    }
    current.pointer(type,x,y)
    return index
  }

  function draw(index,t,wall){
    if(!stations[index])reset(index)
    const current=stations[index],m=materials[index],p=flavors[m.theme]
    if(!show)current.advance(wall)
    const count=book.toString(2).split('1').length-1
    const {progress,hint,score}=current.status()
    backdrop(c,p,t)
    c.save()
    round(c,0,117,390,353,0,null)
    c.clip()
    current.paint(c,t)
    c.restore()
    header(c,p,count,m.name+'  '+score,true)
    round(c,207,72,164,46,22,p.deep)
    round(c,207,68,164,46,22,gradient(c.createLinearGradient(207,70,370,120),p.mid,p.deep),'#fff',1.6)
    c.beginPath();c.arc(237,91,8,-1.3,3.75)
    c.strokeStyle='#fff';c.lineWidth=2.1;c.stroke()
    stroke(c,[228,93,230,86,237,88],2,'#fff')
    txt(c,m.reset,303,91,17,'#fff',800,'center',100)
    round(c,23,476,344,56,22,'#aa89de4d')
    round(c,23,472,344,56,22,current.done?purple:'#ffffffed','#fff',1.3)
    if(current.done){
      txt(c,hint+'  ·  Again ›',195,500,17,'#fff',800,'center',324)
    }else{
      txt(c,hint,195,494,17,ink,800,'center',316)
      round(c,52,512,286,6,3,'#e8e1f0')
      if(progress>0)round(c,52,512,286*clamp(progress,0,1),6,3,m.color)
    }
    materialTabs(c,index)
    showSet(c,index,639,book)
    txt(c,'Stamp book ›',352,639,14,purple,700,'right')
    if(show)album(c,book,count)
  }
  return {pointer,draw,finished:index=>stations[index]?.done,get album(){return show}}
}
