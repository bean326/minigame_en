import {saves} from './platform.js'
const clamp=(value,max)=>Math.max(0,Math.min(max,value))

// 环境声轨只在玩家首次触碰后开启，切后台时连同短音效一起暂停。
export function createSound(id){
  const pref='h5:mute:'+id
  let audio,master,noise,bed,muted=false,allowed=true,started=false,visible=true
  let voice,spoken='',narrate=true
  try{narrate=saves.getItem(pref+':voice')!=='0'}catch{}
  try{muted=saves.getItem(pref)==='1'}catch{}
  function background(track){
    if(!track||typeof Audio==='undefined')return
    bed=new Audio()
    bed.preload='none';bed.loop=true
    bed.src=track.src;bed.base=track.volume??.28
    bed.volume=bed.base
  }
  function adjust(value){
    if(bed)bed.volume=bed.base*(value ? .22 : 1)
  }
  function quiet(){
    if(voice){
      voice.onended=voice.onerror=null
      voice.pause()
    }
    spoken='';adjust(false)
    voice=null
  }
  function say(id,url){
    quiet()
    if(!narrate||!allowed||muted||!visible||!started||typeof Audio==='undefined')return
    const part=new Audio(url)
    voice=part
    spoken=id
    adjust(true)
    const stop=()=>{if(voice===part)quiet()}
    part.onended=part.onerror=stop
    part.play()?.catch(stop)
  }
  function toggleVoice(){
    narrate=!narrate
    if(!narrate)quiet()
    try{saves.setItem(pref+':voice',narrate?'1':'0')}catch{}
  }
  function refresh(){
    const paused=!visible||!allowed||muted||!started
    if(paused)quiet()
    if(bed){
      if(paused)bed.pause()
      else if(bed.paused)bed.play()?.catch(()=>{})
    }
    if(!audio)return
    const now=audio.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setTargetAtTime(paused?0:.78,now,.012)
    if(!visible&&audio.state==='running')audio.suspend().then(()=>{
      if(visible&&allowed&&!muted&&started&&audio.state==='suspended')return audio.resume()
    }).catch(()=>{})
    if(!paused&&audio.state==='suspended')audio.resume().catch(()=>{})
  }
  function unlock(){
    started=true
    if(!allowed||muted)return
    if(!audio){
      try{
        const Engine=window.AudioContext||window.webkitAudioContext
        if(Engine){
          audio=new Engine()
          master=audio.createGain()
          master.connect(audio.destination)
        }
      }catch{audio=null}
    }
    refresh()
  }

  function sound(kind='tap',power=1){
    if(!audio||!allowed||muted||!visible||audio.state!=='running')return
    const now=audio.currentTime, intensity=clamp(power,1.4)
    function ramp(source,start,duration,volume,attack=.004){
      const env=audio.createGain()
      env.gain.setValueAtTime(0,start)
      env.gain.linearRampToValueAtTime(Math.max(.0001,volume*intensity),start+attack)
      env.gain.exponentialRampToValueAtTime(.0001,start+duration)
      source.connect(env);env.connect(master)
    }
    function tone(hz,endHz,duration,volume=.09,delay=0,type='sine',attack=.004){
      const o=audio.createOscillator(),start=now+delay
      o.type=type
      o.frequency.setValueAtTime(hz,start)
      o.frequency.exponentialRampToValueAtTime(endHz,start+duration)
      ramp(o,start,duration,volume,attack)
      o.start(start);o.stop(start+duration)
    }
    function rustle(freq,endHz,duration,volume,delay=0,q=.8,attack=.005){
      if(!noise){
        noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
        const data=noise.getChannelData(0)
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
      }
      const n=audio.createBufferSource(),f=audio.createBiquadFilter(),start=now+delay
      n.buffer=noise;n.loop=true
      f.type='bandpass';f.Q.value=q
      f.frequency.setValueAtTime(freq,start)
      f.frequency.exponentialRampToValueAtTime(endHz,start+duration)
      n.connect(f)
      ramp(f,start,duration,volume,attack)
      n.start(start,Math.random()*.75);n.stop(start+duration)
    }
    switch(kind){
      case 'good':tone(520,780,.23);tone(1100,1200,.27,.05,.09);break
      case 'bad':tone(149,50,.41,.14,0,'triangle');rustle(400,90,.34,.17);break
      case 'swish':rustle(640,6300,.17,.18);break
      case 'crack':rustle(5800,750,.11,.28);rustle(8300,1800,.15,.22,.05);tone(240,87,.1);break
      case 'pop':tone(128,710,.12,.14);tone(430,190,.11,.07,.043);break
      case 'tick':tone(720,420,.045,.04);break
      case 'door':tone(910,890,.38,.07);tone(616,590,.55,.07,.16);break
      case 'lock':rustle(1800,200,.1,.16);tone(200,75,.12,.08,.055,'triangle');break
      case 'ring':
        for(let i=0;i<7;i++){
          tone(1032,1018,.16,.028,i*.065)
          tone(1364,1338,.115,.018,i*.065,'triangle')
        }
        break
      case 'perfect':
        for(let i=0;i<5;i++)tone(1000+i*283,1450+i*269,.45,.032,.04*i)
        rustle(800,7500,.45,.075);break
      case 'slice':
        rustle(350,4100,.18,.26,0,.8,.023);rustle(3100,1050,.22,.21,.046)
        tone(290,92,.06,.072,.128,'triangle');break
      case 'purr':
        for(let i=0;i<12;i++)tone(95+i*3,78+i*2,.094,.04,i*.038,'triangle')
        tone(550,850,.3,.041,.04,'triangle',.1);tone(840,520,.32,.047,.22,'triangle');break
      case 'dog':case 'whine':
        for(let i=0;i<2;i++){
          tone(610-i*83,kind==='dog'?195:414,.23,.059,i*.18,'triangle',.025)
          rustle(800,330,.25,.14,i*.18,3)
        }break
      case 'glass':
        for(let i=0;i<8;i++){
          const f=1800+Math.random()*3600
          tone(f,f*.94,.09+Math.random()*.22,.021,i*.019)
        }
        rustle(6410,2790,.13,.133);break
      case 'crunch':
        for(let i=0;i<10;i++)rustle(850+Math.random()*6700,576,.05+Math.random()*.08,.188,i*.012)
        tone(160,83,.15,.079);break
      case 'jelly':
        tone(174,511,.105,.105);tone(466,147,.16,.088,.083)
        tone(174,370,.1,.048,.213);break
      case 'squish':
        rustle(201,1670,.32,.24,0,4,.045)
        for(let i=0;i<5;i++)tone(500+Math.random()*180,135,.068,.043,i*.04);break
      case 'drip':{
        const base=385+Math.random()*130
        tone(base,base*2.82,.082,.078);tone(base*1.25,base*.82,.096,.041,.043);break
      }
      case 'zip':for(let i=0;i<16;i++)rustle(600+i*85,340,.032,.18,i*.009);break
      case 'wind':rustle(184,510,1.7,.14,0,.8,.38);rustle(670,320,2,.09,.16,2,.49);break
      case 'wave':rustle(670,275,1.6,.2,0,.5,.31);rustle(4200,700,1.5,.14,.12,.7,.26);break
      case 'radio':rustle(2200,840,.49,.12);tone(890,879,.085,.038,.04);tone(890,878,.16,.038,.2);break
      case 'knock':
        for(const d of [0,.155,.46]){
          tone(174,65,.23,.15,d,'triangle');tone(265,147,.16,.044,d)
          rustle(710,340,.125,.21,d,1)
        }break
      case 'power':tone(141,32,.76,.084,0,'triangle');rustle(5700,500,.34,.14);break
      case 'camera':rustle(4920,457,.092,.26);tone(236,74,.06,.077);rustle(2160,930,.128,.12,.125);break
      case 'rewind':rustle(184,7400,.51,.125,0,2,.15);tone(144,930,.42,.062,0,'sine',.15);break
      case 'heartbeat':
        for(const d of [0,.185])tone(92,45,.25,.235,d,'sine',.032)
        break
      case 'paper':rustle(980,5200,.28,.122,0,1,.064);rustle(3400,420,.32,.104,.078);break
      default:tone(436,244,.088,.058)
    }
  }

  return {unlock,background,sound,say,quiet,toggleVoice,
    get speaking(){return spoken},
    get voiceEnabled(){return narrate},
    get muted(){return !allowed||muted},
    allow(value){if(allowed!==value){allowed=value;refresh()}},

    toggle(){
      if(!allowed)return
      muted=!muted
      try{saves.setItem(pref,muted?'1':'0')}catch{}
      if(!muted)unlock()
      else refresh()
      sound()
    },
    pause(){visible=false;refresh()},
    resume(){visible=true;refresh()}
  }
}
