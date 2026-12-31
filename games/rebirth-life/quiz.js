import {newLife,chapter,choose} from './story.js'
import {startPhotos,photoChapter,pickPhoto} from './photos.js'
import {round,txt,button,hit} from '../../shared/paint.js'
import {reading,choice,fade} from '../../shared/scene.js'
import {numberPad,ticketNumber} from '../../shared/invite.js'

// 原五组保留旧题号。灯店线首步固定，只需保存后四次选择和修灯状态。
const atelierStart=96000+5*729
// 三条路线各有一个可调查的场景。沿用六位题号，给已发现线索的路线独立号段。
const clueOffset=4000
const clueScenes=['keys','design','storm']
export function questionId(book,answers){
  const offset=answers.some(x=>x.detail)?clueOffset:0
  if(book===0&&answers[0].pick===1&&!answers[0].legacy){
    return atelierStart-offset+Number(answers.some(x=>x.lit))*81+answers.slice(1).reduce((n,a,i)=>n+a.pick*3**i,0)
  }
  const kind=book===1?2:(answers.some(x=>x.proof)?3:0)+Number(answers.some(x=>x.annotated))
  return 96000-offset+kind*729+answers.reduce((n,a,i)=>n+a.pick*3**i,0)
}
export function readQuestions(code){
  const detail=code<96000
  const id=detail?code+clueOffset:code
  if(!Number.isInteger(id)||id<96000||id>=atelierStart+162)return null
  const shop=id>=atelierStart
  const kind=Math.floor((id-96000)/729)
  let digits=shop?1+3*((id-atelierStart)%81):(id-96000)%729,marked=false,proof=false
  const contract=kind===1||kind===4
  const book=kind===2?1:0
  let state=book?startPhotos():newLife()
  if(!shop&&!book&&digits%3===1)state.legacy=true
  const steps=[]
  while(state.id!=='end'&&steps.length<6){
    if(detail&&clueScenes.includes(state.id))state.detail=true
    if(state.id==='wick'&&id>=atelierStart+81)state.lit=true
    if(state.id==='deal'&&contract){
      state={...state,annotated:true}
      marked=true
    }
    if(state.id==='crisis'&&kind>=3&&!shop){
      state={...state,proof:true}
      proof=true
    }
    const scene=book?photoChapter(state):chapter(state)
    const pick=digits%3
    digits=Math.floor(digits/3)
    steps.push({scene,pick})
    state=book?pickPhoto(state,pick,true):choose(state,pick)
  }
  if(digits||state.id!=='end'||contract&&!marked||kind>=3&&!shop&&!proof)return null
  const ending=book?photoChapter(state):chapter(state)
  return {book,steps,ending,id:code}
}

const ink='#39251e',red='#a54324',muted='#7b614e',cream='#fbf2e2',green='#246f57'
const colors={bg:cream,panel:'#fffaf1',ink,muted,accent:red,onAccent:'#fffaf0',stroke:'#dcc9b4',danger:'#b93826'}
const theme={panel:'#fffcf6',outline:'#dfcec0',badge:'#f8e2d3',accent:red,ink}
const labels=['A','B','C']
export function createQuiz(c,stories,books,sfx,paintEnding){
  const pad=numberPad(c,sfx,colors)
  let page='',game=null,guesses=[],focus=0,padFrom=''
  function open(book,answers){
    page=answers.length?'send':'intro'
    game=answers.length?readQuestions(questionId(book,answers)):null
    guesses=[];focus=0;pad.reset()
  }
  function header(label,close='Back ×'){
    c.fillStyle=cream;c.fillRect(0,0,390,780)
    c.fillStyle=red;c.fillRect(22,23,4,20)
    txt(c,label,35,33,17,ink,750,'left')
    txt(c,close,323,33,13,red,600,'right')
  }
  function cover(){
    const ready=page==='send'
    header('Friend quiz')
    for(let i=0;i<2;i++){
      c.save();c.translate(119+i*153,182+i*11);c.rotate(i ? .095 : -.105)
      c.shadowColor='#3c241f2b';c.shadowBlur=13
      round(c,-89,-101,178,204,3,'#fffdf5')
      c.shadowBlur=0
      stories[i].draw(c,i?1:2,-93,162,-81)
      txt(c,books[i],0,86,14,ink,600)
      c.restore()
    }
    txt(c,ready?'Pass it to someone close':'Do you know me?',195,344,25,ink,800)
    if(ready){
      txt(c,'Sealed: '+game.steps.length+' choices. Guess them all to reveal.',195,391,15,muted,550)
      round(c,27,428,336,121,14,'#f1e2c9')
      txt(c,'Challenge Code',195,456,14,muted,600)
      const code=ticketNumber(game.id)
      for(let i=0;i<6;i++)txt(c,code[i],98+i*39,503,34,red,800)
      button(c,'Pass the phone to a friend',27,595,336,62,red,'#fffaf1',17)
      txt(c,'Enter the code in Stories › Friend quiz',195,705,13,muted,550)
    }else{
      txt(c,'I choose. You guess. Then see my ending.',195,391,16,muted,550)
      round(c,27,429,336,108,12,'#f2e5d1')
      txt(c,'1   Finish a story for a six-digit code',46,462,15,ink,550,'left')
      txt(c,'2   Pass it on or share the code',46,505,15,ink,550,'left')
      button(c,'Set my quiz  ·  Back to story',27,572,336,58,red,'#fffaf1',16)
      button(c,'Enter a friend\'s code',27,647,336,57,'#533628','#fffaf1',16)
      txt(c,'Code holds choices. No account needed.',195,741,13,muted)
    }
  }
  function question(){
    const n=guesses.length,{scene}=game.steps[n]
    header('Guess their choice','Exit ×')
    c.save();round(c,20,68,350,272,13);c.clip()
    stories[game.book].draw(c,scene.image,48,350,20)
    fade(c,217,123,[[0,'#2d190400'],[1,'#231404fa']]);c.restore()
    txt(c,books[game.book]+'  /  '+scene.date,36,277,13,'#ffd89a',700,'left')
    txt(c,scene.title,36,310,20,'#fff8e9',700,'left',311)
    const w=348/game.steps.length
    for(let i=0;i<game.steps.length;i++)round(c,22+i*w,364,w-5,5,2,i<n?green:i===n?red:'#dfcfb7')
    txt(c,'Q '+(n+1)+' / '+game.steps.length,23,401,14,red,650,'left')
    txt(c,'Think like your friend',365,401,14,muted,500,'right')
    reading(c,scene.body,22,442,337,16,25,ink)
    scene.choices.forEach(([label],i)=>choice(c,529+i*65,labels[i],label,theme,54))
    txt(c,n?'↶   Change last guess':'Guess all to reveal their answers',195,748,14,n?red:muted,600)
  }
  function report(){
    const n=game.steps.length
    const matches=game.steps.filter((s,i)=>s.pick===guesses[i]).length
    header('Quiz results','Done ×')
    round(c,20,69,350,127,14,'#523226')
    c.save();round(c,31,80,105,105,8);c.clip()
    paintEnding(game.book,game.ending,31,80,105);c.restore()
    txt(c,'Right '+matches+' / '+n+' ',155,112,23,'#fff4de',750,'left')
    txt(c,'Their ending',155,145,12,'#efcaaa',550,'left')
    txt(c,game.ending[1],155,169,16,'#ffdda6',700,'left')
    txt(c,'Tap a scene to compare',23,225,14,muted,550,'left')
    game.steps.forEach(({scene,pick},i)=>{
      const y=248+i*48,same=pick===guesses[i]
      round(c,20,y,350,43,9,i===focus?'#ffdfb4':'#fffaf1',i===focus?'#d8a162':'#ebdcc8')
      txt(c,'0'+(i+1),43,y+22,12,muted,600)
      txt(c,scene.title,65,y+22,14,ink,650,'left',228)
      txt(c,same?'Right':'Miss',349,y+22,13,same?green:red,700,'right')
    })
    const {scene,pick}=game.steps[focus]
    round(c,20,550,350,100,12,'#f1e3cf')
    for(let i=0;i<2;i++){
      const y=579+41*i
      txt(c,i?'Friend':'Guess',37,y,13,muted,600,'left')
      txt(c,scene.choices[i?pick:guesses[focus]][0],87,y,14,i?red:ink,650,'left',266)
    }
    button(c,'Again',20,673,164,56,'#5d4231','#fff8f0',16)
    button(c,'My turn',195,673,175,56,red,'#fff8f0',16)
    txt(c,'Code '+ticketNumber(game.id),195,756,13,muted,500)
  }
  function draw(){
    if(page==='question'){question();return}
    if(page==='report'){report();return}
    if(page==='pad'&&padFrom==='report')report()
    else cover()
    if(page==='pad')pad.draw('Quiz code','Ask for the six digits on their ending screen.')
  }
  function tap(x,y){
    if(page==='pad'){
      pad.tap(x,y,()=>{page=padFrom},n=>{
        const found=readQuestions(n)
        if(!found)return false
        guesses=[];game=found;page='question';return true
      });return
    }
    if(hit(x,y,235,5,102,55)){page='';sfx('paper');return}
    if(page==='question'){
      if(guesses.length&&hit(x,y,80,721,230,53)){
        guesses.pop();sfx('rewind');return
      }
      const i=labels.findIndex((_,k)=>hit(x,y,20,529+k*65,350,54))
      if(i<0)return
      guesses.push(i);sfx('paper')
      if(guesses.length===game.steps.length){
        page='report';focus=Math.max(0,game.steps.findIndex((s,i)=>s.pick!==guesses[i]));sfx('camera')
      }
      return
    }
    if(page==='report'){
      const idx=game.steps.findIndex((_,i)=>hit(x,y,20,248+i*48,350,43))
      if(idx>=0){focus=idx;sfx('tick');return}
      if(hit(x,y,20,673,164,56)){padFrom=page;page='pad';pad.reset();sfx('tap')}
      if(hit(x,y,195,673,175,56)){page='';sfx('paper');return game.book}
      return
    }
    if(page==='send'&&hit(x,y,27,595,336,62)){page='question';guesses=[];sfx('paper');return}
    if(page==='intro'&&hit(x,y,27,572,336,58)){page='';sfx('paper');return}
    if(page==='intro'&&hit(x,y,27,647,336,57)){padFrom=page;page='pad';sfx('tap')}
  }
  return {open,draw,tap,get active(){return !!page}}
}
