export const family = 'Arial, Helvetica, sans-serif'

// 字号用 390 宽的画布坐标表示，平台按最终显示的 CSS 像素检查。
// 225×450 为最小目标窗口。更小的临时窗口（例如转屏中）保留同一布局。
const minimumSizes=new WeakMap()
export function setTextScale(c,displayWidth){
  const width=Math.max(225,displayWidth)
  minimumSizes.set(c,Math.ceil(11*390/width))
}

export const compact=c=>(minimumSizes.get(c)??0)>14

export function round(c,x,y,w,h,r,fill,stroke,lineWidth=1){
  c.beginPath()
  const k=Math.max(0,Math.min(r,w/2,h/2))
  c.moveTo(x+k,y)
  c.arcTo(x+w,y,x+w,y+h,k)
  c.arcTo(x+w,y+h,x,y+h,k)
  c.arcTo(x,y+h,x,y,k)
  c.arcTo(x,y,x+w,y,k)
  c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=lineWidth;c.stroke()}
}

export function txt(c,str,x,y,size,color,weight=500,align='center',width=360){
  size=Math.max(size,minimumSizes.get(c)??0)
  c.font=weight+' '+size+'px '+family
  c.textAlign=align
  c.textBaseline='middle'
  c.fillStyle=color
  c.fillText(String(str),x,y,width)
}

export function button(c,label,x,y,w,h,fill,color,size=16){
  round(c,x,y,w,h,Math.min(15,h/2),fill)
  txt(c,label,x+w/2,y+h/2,size,color,700,'center',w-12)
}

export const hit=(x,y,rx,ry,w,h)=>x>=rx&&y>=ry&&x<=rx+w&&y<=ry+h

// 英文优先按整词换行。段落有行数限制时缩小字号，避免覆盖下方交互区。
export function wrap(c,str,x,y,maxWidth,lineHeight,size,color,weight=500,align='left',limit=3){
  const minimum=minimumSizes.get(c)??0
  size=Math.max(size,minimum)
  if(minimum)lineHeight=Math.max(lineHeight,minimum+2)
  let lines
  do{
    c.font=weight+' '+size+'px '+family
    lines=[]
    for(const paragraph of str.split('\n')){
      let line=''
      for(const word of paragraph.split(' ')){
        const next=line?line+' '+word:word
        if(line&&c.measureText(next).width>maxWidth){
          lines.push(line)
          line=word
        }else line=next
      }
      lines.push(line)
    }
    if(lines.length<=limit||size<=Math.max(12,minimum))break
    size--
  }while(true)
  for(const line of lines){
    txt(c,line,x,y,size,color,weight,align,maxWidth)
    y+=lineHeight
  }
  return y
}
