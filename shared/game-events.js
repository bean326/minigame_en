// Each build explicitly supplies one destination. No SDK, storage or network defaults.
// Send a snapshot. An unavailable or asynchronous analytics SDK must never stop play.
export function gameEvents(game,send){
  if(typeof send!=='function')return ()=>{}
  return (type,fields)=>{
    try{
      const result=send({...fields,game,type})
      result?.catch?.(()=>{})
    }catch{}
  }
}
