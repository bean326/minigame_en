import company from './finales.jpg'
import neighborhood from './afterlight.jpg'
import {album} from '../../shared/scene.js'

const clamp=x=>Math.max(0,Math.min(1,x))
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function flecks(c,t,confetti=false){
  for(let i=0;i<(confetti?52:25);i++){
    const f=(i*.317+t*(confetti ? .27 : .046))%1
    const x=i*139%400+Math.sin(i*13+t*1.6)*12
    c.save();c.translate(x,confetti?410*f-10:360-290*f)
    c.globalAlpha=Math.sin(f*Math.PI)*.76
    if(confetti){
      c.rotate(i*31+t*4)
      c.fillStyle=['#eb5632','#fff2bc','#eeb956'][i%3]
      c.fillRect(-2,-4,4,4+4*Math.sin(t*4+i))
    }else glow(c,0,0,2+i%3,'#fff0bbda')
    c.restore()
  }
}
function reflection(c,x,y,t){
  c.save();c.translate(x,y);c.rotate(-.23)
  c.globalAlpha=.55+.4*Math.sin(t*3)
  for(let k=0;k<6;k++){
    const w=18+6*Math.cos(t*6+k)
    c.fillStyle='#f6e2ac9e';c.fillRect(-w/2,k*4,w,1.5)
  }
  c.restore()
}
function steam(c,x,y,t){
  for(let k=0;k<3;k++){
    const a=(k/3+t*.41)%1
    c.globalAlpha=(1-a)*.55
    glow(c,x+21*Math.cos(7*k+3*a),y-a*67,10+19*a,'#fff4dac3')
  }
  c.globalAlpha=1
}
function effects(c,i,t,age){
  const beat=.5+.5*Math.sin(t*2.3)
  if(i===0||i===4){
    glow(c,i===0?269:214,i===0?235:191,26+beat*31,'#c1eaff88')
    if(i===0)flecks(c,t)
  }else if(i===1||i===14){
    c.strokeStyle='#bdd9f653';c.lineWidth=1.2;c.beginPath()
    for(let k=0;k<69;k++){
      const x=k*83%390,y=(k*31+t*234)%405
      c.moveTo(x,y);c.lineTo(x-1,y+12)
    }
    c.stroke()
  }else if(i===2||i===7){
    flecks(c,t,true)
    if(i===2){
      for(let j=0;j<3;j++){
        const a=(age*.65+j/3)%1
        c.strokeStyle='rgba(255,222,110,'+.48*(1-a)+')';c.lineWidth=2
        c.beginPath();c.arc(373,218,17+a*138,0,Math.PI*2);c.stroke()
      }
    }else glow(c,205,242,35+beat*28,'#ffcf5589')
  }else if(i===3)steam(c,199,251,t)
  else if(i===8){
    c.globalAlpha=.3+.09*Math.sin(t*32)
    const u=118+64*Math.sin(t)
    glow(c,u,96,104,'#b4f4ffee');c.globalAlpha=1
  }else if(i===9||i===10||i===11){
    const [x,y]=[[265,270],[146,167],[301,175]][i-9]
    if(i!==11||age>.65)glow(c,x,y,(i===11?65:86)+beat*21,'#ffbc49a0')
    if(i===10)reflection(c,282,170,t)
    if(i===11&&age<.65)glow(c,x,y,45*Math.abs(Math.cos(t*30)),'#ffe28bd6')
  }else if(i===16){
    for(let j=0;j<3;j++){
      const a=(j/3+t*.72)%1
      c.strokeStyle='rgba(255,211,105,'+.7*(1-a)+')';c.lineWidth=1.8
      c.beginPath();c.arc(260,68,9+61*a,2.6,4.83);c.stroke()
    }
  }else flecks(c,t)
  if([12,13,15,17].includes(i)&&age<.65){
    c.fillStyle='rgba(255,250,229,'+.83*(1-clamp(age/.65))**2+')';c.fillRect(0,0,390,390)
  }
}
export function endingArt(c,records,street,faces,lights){
  const sheets=[album(company),album(neighborhood)]
  function paint(book,ending,x=0,y=0,size=390,t=0,age=9){
    const id=records[book].indexOf(ending)
    c.save();c.translate(x,y);c.scale(size/390,size/390)
    c.beginPath();c.rect(0,0,390,390);c.clip()
    if(!book&&id===9)lights(c,street,faces,t,8)
    else{
      const index=book?id+12:id>9?id-1:id
      sheets[Math.floor(index/9)].draw(c,index%9,0)
      if(size>160)effects(c,index,t,age)
    }
    c.restore()
  }
  return {paint,ready:Promise.all(sheets.map(a=>a.ready))}
}
