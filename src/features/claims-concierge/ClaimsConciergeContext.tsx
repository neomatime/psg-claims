import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from "react";
import {useLocation} from "react-router-dom";
import {useAuth} from "../authentication/auth.store";
import {getConciergeSuggestions,routeContext} from "./concierge.config";
import {requestConciergeReply} from "./concierge.service";
import type {ConciergeContext,ConciergeJourneyContext,ConciergeMessage,ConciergeSuggestion} from "./concierge.types";

type ConciergeValue={open:boolean;unread:boolean;isOnline:boolean;messages:ConciergeMessage[];responding:boolean;error:string|null;context:ConciergeContext;suggestions:ConciergeSuggestion[];openConcierge:()=>void;closeConcierge:()=>void;ask:(question:string)=>void;retry:()=>void;setJourneyContext:(context:ConciergeJourneyContext|null)=>void};
const Context=createContext<ConciergeValue|null>(null);
const conversationKey=(userId:string|undefined)=>`psg-claims.concierge.${userId??"guest"}`;
function loadConversation(userId:string|undefined){try{const value=sessionStorage.getItem(conversationKey(userId));if(!value)return[];const parsed=JSON.parse(value) as ConciergeMessage[];return Array.isArray(parsed)?parsed.slice(-30):[]}catch{return[]}}

export function ClaimsConciergeProvider({children}:{children:ReactNode}){
  const {pathname}=useLocation();
  const {user}=useAuth();
  const [open,setOpen]=useState(false);
  const [unread,setUnread]=useState(false);
  const [messages,setMessages]=useState<ConciergeMessage[]>(()=>loadConversation(user?.id));
  const [responding,setResponding]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const [isOnline,setIsOnline]=useState(()=>typeof navigator==="undefined"||navigator.onLine);
  const [journey,setJourneyContextState]=useState<ConciergeJourneyContext|null>(null);
  const nextId=useRef(messages.reduce((largest,message)=>Math.max(largest,message.id),0)+1);
  const openRef=useRef(false);
  const respondingRef=useRef(false);
  const lastQuestion=useRef<string|null>(null);
  const controller=useRef<AbortController|null>(null);
  const pathContext=useMemo(()=>routeContext(pathname),[pathname]);
  const persona=journey?.persona??user?.role??(pathname.startsWith("/advisor")?"advisor":pathname.startsWith("/client")?"client":"guest");
  const context=useMemo<ConciergeContext>(()=>({...pathContext,...journey,persona,currentScreen:pathContext.currentScreen??"PSG Claims"}),[journey,pathContext,persona]);
  const suggestions=useMemo(()=>getConciergeSuggestions(context),[context]);

  useEffect(()=>{const online=()=>setIsOnline(true);const offline=()=>setIsOnline(false);window.addEventListener("online",online);window.addEventListener("offline",offline);return()=>{window.removeEventListener("online",online);window.removeEventListener("offline",offline)}},[]);
  useEffect(()=>{try{sessionStorage.setItem(conversationKey(user?.id),JSON.stringify(messages.slice(-30)))}catch{/* Conversation persistence is a progressive enhancement. */}},[messages,user?.id]);
  useEffect(()=>()=>controller.current?.abort(),[]);

  const openConcierge=useCallback(()=>{openRef.current=true;setOpen(true);setUnread(false)},[]);
  const closeConcierge=useCallback(()=>{openRef.current=false;setOpen(false)},[]);
  const setJourneyContext=useCallback((value:ConciergeJourneyContext|null)=>setJourneyContextState(value),[]);

  const request=useCallback(async(question:string,requestContext:ConciergeContext)=>{
    const nextController=new AbortController();
    controller.current=nextController;
    respondingRef.current=true;
    setResponding(true);
    setError(null);
    try{
      const text=await requestConciergeReply(question,requestContext,nextController.signal);
      setMessages(current=>[...current,{id:nextId.current++,role:"assistant",text,createdAt:Date.now()}]);
      if(!openRef.current)setUnread(true);
    }catch(reason){
      if(reason instanceof DOMException&&reason.name==="AbortError")return;
      setError(reason instanceof Error?reason.message:"I couldn’t respond just now. Please try again.");
    }finally{
      if(controller.current===nextController)controller.current=null;
      respondingRef.current=false;
      setResponding(false);
    }
  },[]);

  const ask=useCallback((question:string)=>{
    const value=question.trim();
    if(!value||respondingRef.current)return;
    lastQuestion.current=value;
    setMessages(current=>[...current,{id:nextId.current++,role:"user",text:value,createdAt:Date.now()}]);
    void request(value,context);
  },[context,request]);
  const retry=useCallback(()=>{if(lastQuestion.current&&!respondingRef.current)void request(lastQuestion.current,context)},[context,request]);

  return <Context.Provider value={{open,unread,isOnline,messages,responding,error,context,suggestions,openConcierge,closeConcierge,ask,retry,setJourneyContext}}>{children}</Context.Provider>;
}

export function useClaimsConcierge(){const value=useContext(Context);if(!value)throw new Error("Claims Concierge context missing");return value}
