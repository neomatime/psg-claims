import {getMockConciergeResponse} from "./concierge.config";
import type {ConciergeContext} from "./concierge.types";

export class ConciergeOfflineError extends Error{
  constructor(){super("You appear to be offline. Reconnect and try again.");this.name="ConciergeOfflineError"}
}

export function requestConciergeReply(question:string,context:ConciergeContext,signal?:AbortSignal){
  return new Promise<string>((resolve,reject)=>{
    if(typeof navigator!=="undefined"&&!navigator.onLine){reject(new ConciergeOfflineError());return}
    const timer=window.setTimeout(()=>resolve(getMockConciergeResponse(question,context)),520);
    signal?.addEventListener("abort",()=>{window.clearTimeout(timer);reject(new DOMException("Request aborted","AbortError"))},{once:true});
  });
}
