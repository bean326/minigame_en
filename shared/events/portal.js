import {pokiBridgeEvents} from './poki.js'

// Default transports for the multi-portal build. A dedicated distribution can
// supply its own reportEvent function without implementing a Playgama bridge.
const adapters=new Map([['poki',pokiBridgeEvents]])
export function portalEvents(platform){
  try{return adapters.get(platform?.id)?.(platform)}catch{return undefined}
}
