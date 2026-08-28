import {createContext,useContext,useMemo,useState,type ReactNode} from "react";
import type {Claim} from "../../entities/claim";
import type {ClientProfile,Message,Notification} from "../../entities/prototype";
import {claims as baseClaims} from "../../mocks/fixtures/claims";
import {clientProfile as baseClient,initialMessages,initialNotifications} from "../../mocks/mock-data";
type Value={client:ClientProfile;claims:Claim[];messages:Message[];notifications:Notification[];updateClient:(patch:Partial<ClientProfile>)=>void;addClaim:(claim:Claim)=>void;sendMessage:(conversationId:string,text:string)=>void;markAllRead:()=>void};
const Context=createContext<Value|null>(null);
export function PrototypeDataProvider({children}:{children:ReactNode}){
 const [client,setClient]=useState(baseClient);
 const [claims,setClaims]=useState(baseClaims);
 const [messages,setMessages]=useState(initialMessages);
 const [notifications,setNotifications]=useState(initialNotifications);
 const value=useMemo<Value>(()=>({
  client,claims,messages,notifications,
  updateClient:patch=>setClient(current=>({...current,...patch})),
  addClaim:claim=>setClaims(current=>[claim,...current]),
  sendMessage:(conversationId,text)=>setMessages(current=>[...current,{id:`m-${Date.now()}`,conversationId,sender:"client",text,time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),read:true}]),
  markAllRead:()=>setNotifications(current=>current.map(item=>({...item,read:true}))),
 }),[client,claims,messages,notifications]);
 return <Context.Provider value={value}>{children}</Context.Provider>
}
export function usePrototypeData(){const value=useContext(Context);if(!value)throw new Error("PrototypeDataProvider missing");return value}
