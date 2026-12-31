export const stats=['Cash','Allies','Trust','Health']
export const lifeEndings=[
  [8,'Frozen in spring','On launch day I collapsed at work. My phone still glowed by the hospital bed. This time, I\'ll put myself first.'],
  [8,'History repeats','The money arrived. Again, I was missing from the photo. All I needed to do ten years ago was finish reading.'],
  [6,'Side by side','Mia brought new bylaws signed by every founder. When the opening bell rang, we stood together on stage.'],
  [7,'Home for dinner','I sold my shares and opened a bookshop. Closing time gets me home just in time for Mom\'s cooking.'],
  [8,'Cost of freedom','I could live on that money for years. Outside the building, I found no one left to call with the good news.'],
  [6,'In writing','The buyback kept us in control. One extra afternoon ten years ago left my future self a choice.'],
  [7,'A little shop','We lost the office floor but returned to our corner studio. Our own names hang in the window.'],
  [6,'Our rooftop','We never went public. Every old friend stayed. On the roof we raised a glass to who we were ten years ago.'],
  [6,'One more name','Two drawings lit the screen. Mia grabbed the remote before Ming could stop it. “Wait. You haven\'t read all the names.”'],
  [12,'A street of stars','We switched off the window light. Across the street, one, two, three… paper planes lit up every window.'],
  [11,'One of a kind','I turned down the order. Mia opened the box. Our names were carved into the base. This one would never be for sale.'],
  [10,'Far from home','Our lamps sailed to cities I\'d never seen. A year later, in a strange hotel, I switched on a lamp I\'d made.'],
  [9,'Lamp repair','We took the old table outside. Free repairs. Our first customer was Mom, carrying my little desk lamp.']
]
export function newLife(){
  return {id:'phone',stats:[4,3,4,6],flags:[],effect:'',step:0}
}

// 选项依次为文案、四项变化、分支标记、下一幕、对选择的回应。
function scene(date,image,title,body,choices){
  return {date,image,title,body,choices}
}
export function chapter(s){
  const has=k=>s.flags.includes(k)
  const [wealth,network,trust,health]=s.stats
  switch(s.id){
    case 'phone':
      return scene('Summer 2016',0,'The man who betrayed me',
        'Ming pushed me out the day before our IPO. Now I\'m back ten years, on the morning he called to start a business.',[
          ['Answer and hear his terms',[0,1,0,0],'meet','deal','“Hey, brother.” Just like before.'],
          s.legacy?['Decline and find the designer',[0,0,1,0],'solo','design','This time I go straight past Ming.']:['Decline and open a lamp shop with Mia',[0,0,1,0],'atelier','keys','I delete Ming\'s number.'],
          ['Sketch the product from memory',[1,0,0,-1],'idea','design','By morning I have a prototype.']
        ])
    case 'keys':
      return scene('Fall 2016',9,'She gives me a key','Mia rented the last shop on Old Street. One month\'s rent left. A sketch of a paper plane lamp lies on the bench.',[
        s.detail?['Find the repairman in the ledger',[0,2,2,0],['neighbor','master'],'wick','He knows his writing. He brings tools.']:['Fix lamps by day, build by night',[0,2,1,-1],'neighbor','wick','Neighbors bring us spare parts.'],
        ['Take a chain store\'s advance',[3,1,-1,0],'deposit','wick','A hundred lamps due in thirty days.'],
        ['Spend my savings on the sketch',[-2,0,2,1],'savings','wick','Mia writes my name next to hers.']
      ])
    case 'wick':
      return scene('First snow 2016',10,'One last wire',
        s.lit?'The plane glows for the first time. Mia leans over the bench, watching light seep through the folds.':has('deposit')?'Three days left. The lamp dies. The factory wants the plans. Should I try to fix it myself?':'A flash, then darkness. Mia is asleep at the bench. One last try before dawn.',[
          s.lit?['Put the lit plane in the window',[1,2,1,0],'display','parcel','Our first visitor stays ten minutes in the rain.']:has('master')?['Call the repairman for opening night',[-1,1,1,0],'display','parcel','He wires it. The whole street comes.']:['Send it out and miss the show',[-1,0,0,0],'repair','parcel','It comes back after the show ends.'],
          ['Send the plans to the factory',[2,1,-1,-1],'factory','parcel','Hundreds of planes roll out in a day.'],
          ['Wake Mia and go home for New Year',[-1,0,2,1],'rest','parcel','I take her scarf from the chair.']
        ])
    case 'parcel':
      return scene('Spring 2020',11,'The plane comes back',
        has('factory')?'We sold out. Mia shows me a return. A factory stamp has replaced our names.':has('display')?'A boy who saw the lamp sends a paper plane. He wants every elder on our street to find their way home at night.':'Mia opens the old box. Our first plane. Ming wants exclusive production rights.',[
          [has('neighbor')?'Ask the neighbors to teach first':has('deposit')&&!has('factory')?'Refund the advance and teach':'Teach a lamp workshop',[has('neighbor')?1:has('deposit')?-3:-1,1,2,-1],'teach','rainlight',has('neighbor')?'A neighbor brings three students. One is seven.':'A student of seventy sits up front.'],
          [has('factory')?'Reclaim credit, then sign abroad':'Negotiate overseas orders with Mia',[2,2,0,-1],'export','rainlight','New cities fill the order book.'],
          ['Reject the deal and keep our lamp',[0,-1,2,1],'keep','rainlight','I put the box back in the cabinet.']
        ])
    case 'rainlight':{
      const all=has('display')&&has('teach')
      return scene('Today 2026',12,'One minute to closing',
        all?'Every curtain is drawn. Mia asks me to turn off the window lamp. The neighbors have a surprise.':has('export')?'The last truck to the port is waiting. Mia asks if we\'re sending our very first lamp too.':'Ming\'s check is on the counter. This order means leaving Old Street. Mia waits for my answer.',[
          [all?'Turn it off and look across the street':'Stay and fix lamps for the neighbors',[0,0,1,1],all?'stars':'stayLocal','end',''],
          [has('export')?'Ship the first lamp overseas':'Sign and take our lamps abroad',[3,1,0,0],'harbor','end',''],
          ['Give Mia the last prototype',[-1,0,2,0],'present','end','']
        ])
    }
    case 'deal':
      return scene('August 2016',1,'The page I never finished',
        'Ming slides a contract over. “I\'ll hold your shares until we get funding.” Last time I believed him.',[
          s.annotated?['Add a buyback price and deadline',[0,0,2,0],['contract','terms'],'design','Ming signs beside the line I circled.']:['Spell out shares and exit terms',[-1,0,1,0],'contract','design','Six months on, my name is still there.'],
          ['Trust his word and move fast',[2,1,-1,0],'verbal','design','Orders come in. My shares are still a promise.'],
          ['Walk away and start my own studio',[-1,-1,1,0],'solo','design','I rent a room upstairs, alone.']
        ])
    case 'design':
      return scene('Spring 2017',2,'Her last drawing',
        has('idea')?'Mia can turn my sketch into a product. She wants more than a salary.':'Mia hands me a draft. “Every design should carry its maker\'s name.”',[
          s.detail?['Start up with our signed design',[0,2,3,0],['partner','joint'],'home','Mia keeps the draft and leaves the advance.']:['Make her a cofounder',[-1,2,2,0],'partner','home','Our names appear together for the first time.'],
          ['Give credit and pay per project',[1,1,0,-1],'credit','home','Mia takes the first job. I handle sales.'],
          ['Save money and redraw it overnight',[2,-1,-1,-2],'alone','home','Sleepless nights earn our first profit.']
        ])
    case 'home':
      return scene('New Year\'s Eve 2019',3,'The dumplings are getting cold',
        'Dinner is served. Our biggest client needs a revision tonight. Mom nudges the dumplings toward me.',[
          ['Close the laptop and eat together',[-1,0,1,2],'family','crisis','One client lost. One family photo saved.'],
          ['Take my laptop back to work',[2,1,0,-2],'work','crisis','They renew. My family saves me a plate.'],
          has('partner')?['Split shifts with Mia and send a draft',[1,0,1,1],'relay','crisis','Done by ten. We catch the fireworks.']:['Ask for two more days',[0,-1,1,1],'delay','crisis','He agrees. The next job goes elsewhere.']
        ])
    case 'crisis':
      return scene('Winter 2022',4,'Two months of cash left',
        s.proof?'Both our names are on the original. I save a copy. We lost the client. I still need to keep the team together.':'1 a.m. The client cancels by email. Why is Mia\'s name missing from the attached drawing?',[
          ['Fund a new product for loyal users',[-2,1,2,-1],'own','board','Our first users bring in the next order.'],
          ['Take a rush job for three months',[3,-1,-1,-3],'rush','board','My balance grows. So does my medical file.'],
          network>=5?['Ask old friends for steady work',[1,0,1,0],'friends','board','Old friends pull me through.']:['Downsize to the first studio',[-1,0,0,1],'small','board','I can sleep through the night again.']
        ])
    case 'board':
      return scene('Today 2026',5,'That day again',
        has('proof')?'Ming presents our first design. Only his name remains. He wants my signature before the meeting ends.':has('verbal')?'Ming offers me a severance agreement. My name is still missing from the shareholders list.':has('terms')?'Ming wants my vote. I open the page I circled years ago. The buyback price is fixed. He has to honor it.':has('contract')?'Ming wants my vote to take us public. There\'s still a buyback clause.':'Ming is an investor now. He wants to buy the studio I built.',[
          [has('verbal')?'Sign, take the money and leave':'Accept the cash offer',[3,-1,-1,0],'sell','end',''],
          [has('terms')?'Buy back at the old price':has('contract')?'Buy back and keep the team':'Stay independent with the team',[has('terms')?-1:-2,1,1,0],'stay','end',''],
          has('proof')?['Show the original on stage',[-1,1,2,0],'expose','end','']:[has('joint')?'Use the signed draft to vote with Mia':has('partner')?'Propose employee ownership with Mia':'Let the whole team decide',[-1,1,2,0],'vote','end','']
        ])
    case 'end':{
      if(has('atelier'))return lifeEndings[has('stars')?9:has('harbor')?11:has('stayLocal')?12:10]
      if(health===0)return lifeEndings[0]
      if(has('expose'))return lifeEndings[8]
      if(has('verbal')&&has('sell'))return lifeEndings[1]
      if(has('vote')&&has('partner')&&(has('joint')||trust>=8))return lifeEndings[2]
      if(has('sell')&&has('family'))return lifeEndings[3]
      if(has('sell'))return lifeEndings[4]
      if(has('stay')&&has('contract')&&wealth>=2)return lifeEndings[5]
      if(wealth<=1)return lifeEndings[6]
      return lifeEndings[7]
    }
    default:throw Error('Unknown story node')
  }
}
export function choose(s,index){
  const [label,delta,flag,id,effect]=chapter(s).choices[index]
  const next=s.stats.map((value,i)=>Math.max(0,Math.min(10,value+delta[i])))
  const flags=s.flags.concat(flag)
  if(s.id==='wick'&&s.lit)flags.push('lit')
  if(s.id==='crisis'&&s.proof)flags.push('proof')
  return {id:next[3]===0?'end':id,flags,effect,stats:next,step:s.step+1,last:label}
}
