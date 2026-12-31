import {round,txt,wrap} from './paint.js'

// 九格按原图像素取景，缩入几像素以免插值带入相邻画面。
export function album(src,grid=3){
  const img=new Image()
  const ready=new Promise((done,reject)=>{
    img.onload=done
    img.onerror=()=>reject(new Error('Scene failed to load'))
  })
  img.src=src
  function draw(ctx,index,y,size=390,x=0){
    if(!img.naturalWidth)return
    const w=img.naturalWidth/grid,h=img.naturalHeight/grid
    ctx.drawImage(img,(index%grid)*w+5,Math.floor(index/grid)*h+5,w-10,h-10,x,y,size,size)
  }
  return {ready,draw}
}
export function fade(c,y,h,stops){
  const gr=c.createLinearGradient(0,y,0,y+h)
  for(const [at,color] of stops)gr.addColorStop(at,color)
  c.fillStyle=gr
  c.fillRect(0,y,390,h)
}
export function reading(c,str,x,y,width,size,step,col,bold=500,limit=3){
  return wrap(c,str,x,y,width,step,size,col,bold,'left',limit)
}

export function choice(c,y,index,text,theme,height=50){
  round(c,20,y,350,height,12,theme.panel,theme.outline)
  round(c,31,y+(height-26)/2,26,26,8,theme.badge)
  txt(c,index,44,y+height/2,14,theme.accent,750)
  txt(c,text,69,y+height/2,15,theme.ink,650,'left',263)
  txt(c,'›',348,y+height/2-1,22,theme.accent,500)
}

export function tapOnly(handler){
  let start=null
  return (type,x,y)=>{
    if(type==='down')start={x,y}
    if(type==='cancel')start=null
    if(type==='up'){
      const tap=start&&Math.hypot(start.x-x,start.y-y)<21
      start=null
      if(tap)handler(x,y)
    }
  }
}
