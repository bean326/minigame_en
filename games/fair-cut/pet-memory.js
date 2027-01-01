// 每次实际结算只抽一次。回放、绘制和切回前台都复用当时的结果。
export function createPetMemory(random=Math.random) {
  const bags=new Map()
  let previous,chain=0

  function draw(key) {
    let bag=bags.get(key)
    if(!bag){
      bag={left:[],last:null}
      bags.set(key,bag)
    }
    if(!bag.left.length)bag.left=[0,1,2]
    // 新一袋第一抽避开上一袋最后一个动作，之后仍可抽中它。
    const choices=bag.left.filter(id=>id!==bag.last)
    const id=choices.length===1?choices[0]:choices[Math.floor(random()*choices.length)]
    bag.left.splice(bag.left.indexOf(id),1)
    bag.last=id
    return id
  }

  function next({winner,band}) {
    chain=winner===previous?chain+1:1
    previous=winner
    let egg=null
    if(winner===null)egg=chain===1?'five':'dance'
    else if(chain%3===0)egg=winner==='cat'?'steal':'fury'
    const key=band+'/'+winner
    return {cat:draw('cat/'+key),dog:draw('dog/'+key),egg,chain}
  }

  function clearChain(){
    previous=undefined
    chain=0
  }

  function reset(){
    bags.clear()
    clearChain()
  }

  return {next,clearChain,reset}
}
