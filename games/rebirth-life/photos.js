export const labels=['Family','Memory','Locals','Film']
export function startPhotos(){
  return {id:'lens',step:0,stats:[3,3,2,3],flags:[],effect:''}
}
const scene=(date,image,title,body,choices)=>({date,image,title,body,choices})
export const photoEndings=[
  [6,'Ten years late','Dad squeezed in as the shutter clicked. My eyes were shut. My sister doubled over laughing. Nobody asked for a retake.'],
  [7,'Our street','At the show, Dad spotted a childhood neighbor. The street was gone, but here they all were, together on paper.'],
  [8,'Unspent frame','Only a chair remained. I saved that last frame, then forgot which shirt Dad wore that night.'],
  [1,'Behind the lens','I caught Dad smiling behind the till. On the back he wrote, “Next time, get yourself in the picture too.”'],
  [7,'Missing person','I mailed the photo to the radio station. A box of letters arrived the next day. Everyone remembered Dad.'],
  [6,'Frame thirteen','Sis painted Dad\'s words across the backdrop. Click. Ten years later we finally used the frame he saved for us.']
]
export function photoChapter(s){
  const has=x=>s.flags.includes(x)
  const [bond,memory,neighbors,film]=s.stats
  const hiddenFrame=has('note')&&has('paint')&&memory>=6&&film>0
  const familyFrame=(has('timer')||has('neighbor'))&&bond+(s.id==='album'?1:0)>=7&&film>0
  switch(s.id){
    case 'lens':
      return scene('07:10',0,'Closing day','Ten years ago I missed our last family photo. Now the camera\'s back on the counter. Demolition trucks honk outside.',[
        ['Call my sister first',[2,0,0,0],'call','father','“I\'ll pack my paints and run.”'],
        ['Find Dad\'s old negatives',[0,2,0,1],'negatives','father','A yellowed roll hides in a cookie tin.'],
        ['Offer free portraits today',[0,0,2,-1],'notice','father','A line forms outside.']
      ])
    case 'father':
      return scene('09:30',1,'He hands me the camera','“One last batch, then we go.” Dad wipes the camera three times. I remember the rain due this afternoon.',[
        ['Move the album upstairs',[1,1,0,0],'shelf','storm','Our album is safe. The street book sits on the desk.'],
        ['Show him the self-timer',[2,0,0,-1],'timer','storm','Three seconds. Enough for Dad to join in.'],
        ['Photograph the last customers',[0,1,2,-1],'queue','storm','The alley bustles again.']
      ])
    case 'storm':
      return scene('14:20',2,'Here comes the rain',has('shelf')?'The street book is soaked. Our album is safe upstairs. The power is about to go.':'Drops hit the album. Before the lights go out, I can save just one thing.',[
        s.detail?['Find the street negatives',[1,3,2,1],'rescued','darkroom','A roll under the tarp holds the whole street.']:[has('shelf')?'Save the street book':'Save our family photos',[1,2,has('shelf')?2:0,0],'save','darkroom','Two stuck photos slowly peel apart.'],
        ['Move the chemicals and film',[0,1,0,2],'stock','darkroom','The developer and a fresh roll are safe.'],
        ['Get Dad out of the rain',[2,-1,0,0],'shelter','darkroom','Dad grips my hand. For once, no talk of the camera.']
      ])
    case 'darkroom':
      return scene('16:05',3,'Two figures emerge','Tap three drops or wipe the print to see what Dad left. Take one thing before the power goes out.',[
        ['Take a photo of my young parents',[1,2,0,0],'parents','sister','The date on the back is their wedding year.'],
        [has('rescued')?'Develop the rescued panorama':'Keep the first street panorama',[0,1,2,0],'street','sister','A young neighbor stands in every window.'],
        ['Keep the note and frame thirteen',[1,2,0,1],'note','sister','An unused frame sticks to the back of the note.']
      ])
    case 'sister':
      return scene('17:42',4,'Sis makes it',has('call')?'She ran all the way. Her paints are soaked. “This time we\'re all in the picture. No excuses.”':'A box of unsold paintings in her arms. “You were going to leave without me again?”',[
        ['Ask her to paint a backdrop',[2,1,0,0],'paint','album',has('note')?'She traces Dad\'s words stroke by stroke.':'She paints us under the eaves.'],
        ['Ask a neighbor to take the photo',[1,0,2,0],'neighbor','album','The watchmaker next door agrees.'],
        ['Give her the best negative',[1,2,0,-1],'gift','album','She slips it inside her coat.']
      ])
    case 'album':{
      const familyShot=has('timer')?'Set the timer and run into frame':'Let the watchmaker take it'
      const lastShot=hiddenFrame?'Use frame thirteen for all of us':familyFrame?familyShot:'Take one last photo of Dad'
      return scene('18:59',5,'Who gets the last frame?','Thousands of faces in the album. Hardly any of Dad. The crew wants the keys. One minute left.',[
        [lastShot,[1,0,0,0],'family','end',''],
        ['Keep the prints for a street show',[0,1,1,0],'exhibit','end',''],
        ['Put it down and walk them home',[1,0,0,0],'leave','end','']
      ])
    }
    case 'end':
      if(has('leave'))return photoEndings[2]
      if(has('exhibit'))return photoEndings[neighbors>=6?1:4]
      if(hiddenFrame)return photoEndings[5]
      if(familyFrame)return photoEndings[0]
      return photoEndings[3]
    default:throw Error('Photo not found')
  }
}

export function pickPhoto(s,index,revealed=false){
  if(s.id==='darkroom'&&index===2&&!revealed)return s
  const [label,delta,flag,id,effect]=photoChapter(s).choices[index]
  const stats=s.stats.map((n,i)=>Math.max(0,Math.min(10,n+delta[i])))
  return {id,flags:s.flags.concat(flag),stats,effect,step:s.step+1,last:label}
}
