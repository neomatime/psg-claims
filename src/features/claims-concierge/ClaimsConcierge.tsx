import {useEffect,useMemo,useRef,useState,type CSSProperties,type FormEvent,type KeyboardEvent} from "react";
import {Navigate,useNavigate} from "react-router-dom";
import {useAuth} from "../authentication/auth.store";
import {Icon} from "../../shared/ui";
import {getContextPrompt} from "./concierge.config";
import {useClaimsConcierge} from "./ClaimsConciergeContext";
import type {ConciergeSuggestion} from "./concierge.types";

function formatTime(value:number){return new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit"}).format(value)}

function useKeyboardOffset(){
  const [offset,setOffset]=useState(0);
  useEffect(()=>{
    const viewport=window.visualViewport;
    if(!viewport)return;
    const update=()=>setOffset(Math.max(0,Math.round(window.innerHeight-viewport.height-viewport.offsetTop)));
    update();
    viewport.addEventListener("resize",update);
    viewport.addEventListener("scroll",update);
    return()=>{viewport.removeEventListener("resize",update);viewport.removeEventListener("scroll",update)};
  },[]);
  return offset;
}

export function ClaimsConcierge(){
  const {open,unread,isOnline,openConcierge,closeConcierge,messages,responding,error,context,suggestions,ask,retry}=useClaimsConcierge();
  const {user}=useAuth();
  const [question,setQuestion]=useState("");
  const [startedAt]=useState(()=>Date.now());
  const panelRef=useRef<HTMLElement>(null);
  const inputRef=useRef<HTMLTextAreaElement>(null);
  const conversationRef=useRef<HTMLDivElement>(null);
  const returnFocus=useRef<HTMLElement|null>(null);
  const navigate=useNavigate();
  const keyboardOffset=useKeyboardOffset();
  const layerStyle={"--keyboard-offset":`${keyboardOffset}px`} as CSSProperties;
  const firstName=user?.name.trim().split(/\s+/)[0];
  const contextPrompt=useMemo(()=>getContextPrompt(context),[context]);
  const tags=[context.persona==="advisor"?"Adviser":context.persona==="client"?"Client":null,context.claimType,context.incidentType,context.subJourney,context.stage].filter((tag):tag is string=>Boolean(tag));

  useEffect(()=>{
    if(open){returnFocus.current=document.activeElement as HTMLElement;window.setTimeout(()=>inputRef.current?.focus(),0)}
    else returnFocus.current?.focus();
  },[open]);
  useEffect(()=>{if(!open)return;const close=(event:globalThis.KeyboardEvent)=>{if(event.key==="Escape")closeConcierge()};document.addEventListener("keydown",close);return()=>document.removeEventListener("keydown",close)},[open,closeConcierge]);
  useEffect(()=>{if(open)conversationRef.current?.scrollTo({top:conversationRef.current.scrollHeight,behavior:"smooth"})},[messages,open,responding,error]);

  const submit=(event:FormEvent)=>{
    event.preventDefault();
    if(!question.trim()||responding||!isOnline)return;
    ask(question);
    setQuestion("");
    if(inputRef.current)inputRef.current.style.height="auto";
  };
  const onComposerKeyDown=(event:KeyboardEvent<HTMLTextAreaElement>)=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();event.currentTarget.form?.requestSubmit()}};
  const resizeComposer=()=>{const input=inputRef.current;if(!input)return;input.style.height="auto";input.style.height=`${Math.min(input.scrollHeight,112)}px`;input.style.overflowY=input.scrollHeight>112?"auto":"hidden"};
  const keepFocus=(event:KeyboardEvent<HTMLElement>)=>{
    if(event.key!=="Tab"||!panelRef.current)return;
    const focusable=[...panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]),textarea:not([disabled]),a[href]')];
    if(!focusable.length)return;
    const first=focusable[0];const last=focusable[focusable.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  };
  const activateSuggestion=(suggestion:ConciergeSuggestion)=>{
    if(suggestion.kind==="navigate"&&suggestion.to){closeConcierge();navigate(suggestion.to);return}
    if(suggestion.prompt)ask(suggestion.prompt);
  };

  return <div className="concierge-layer" style={layerStyle}>
    {!open&&context.persona!=="guest"&&<button type="button" className="concierge-toggle" onClick={openConcierge} aria-label="Open PSG Claims Concierge" aria-expanded="false" aria-controls="claims-concierge" data-tooltip="Claims concierge"><Icon name="chat"/>{unread&&<span className="concierge-unread" aria-label="New concierge message"/>}</button>}
    {open&&<div className="concierge-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)closeConcierge()}}>
      <section ref={panelRef} id="claims-concierge" className="concierge-panel" role="dialog" aria-modal="true" aria-labelledby="concierge-title" onKeyDown={keepFocus}>
        <div className="concierge-header">
          <span className="concierge-header-icon" aria-hidden="true"><img src="/psg_insure_logo.jpeg" alt="" width="200" height="200"/></span>
          <span className="concierge-header-copy"><strong id="concierge-title">PSG Claims Concierge</strong><small><i className={`concierge-presence ${isOnline?"online":"offline"}`}/>{isOnline?"Available · Claims support":"Offline"}</small></span>
          <span className="concierge-header-actions"><button type="button" onClick={closeConcierge} aria-label="Minimize Claims Concierge" title="Minimize"><Icon name="minus"/></button><button type="button" onClick={closeConcierge} aria-label="Close Claims Concierge" title="Close"><Icon name="close"/></button></span>
        </div>
        {tags.length>0&&<div className="concierge-context" aria-label="Current concierge context">{tags.map((tag,index)=><span key={`${tag}-${index}`}>{tag}</span>)}</div>}
        <div ref={conversationRef} className="concierge-conversation" aria-live="polite" aria-relevant="additions">
          <div className="concierge-message-row assistant">
            <div className="concierge-message assistant"><strong>{firstName?`Hi ${firstName}, I’m your Claims Concierge.`:"Hi, I’m your Claims Concierge."}</strong><p>I can help with claim registration, documents, claim progress and how the platform works.</p></div>
            <time dateTime={new Date(startedAt).toISOString()}>{formatTime(startedAt)}</time>
          </div>
          {contextPrompt&&messages.length===0&&<div className="concierge-context-prompt"><Icon name="info"/><span>{contextPrompt}</span></div>}
          {messages.map(message=><div key={message.id} className={`concierge-message-row ${message.role}`}><div className={`concierge-message ${message.role}`}><span className="visually-hidden">{message.role==="assistant"?"Claims Concierge":"You"}: </span>{message.text}</div><time dateTime={new Date(message.createdAt).toISOString()}>{formatTime(message.createdAt)}</time></div>)}
          {responding&&<div className="concierge-message-row assistant"><div className="concierge-message assistant concierge-typing" role="status" aria-label="Claims Concierge is typing"><span/><span/><span/></div><small>Preparing a response…</small></div>}
          {error&&<div className="concierge-error" role="alert"><Icon name="warning"/><span>{error}</span><button type="button" onClick={retry} disabled={!isOnline||responding}>Try again</button></div>}
        </div>
        {!isOnline&&<div className="concierge-offline" role="status"><Icon name="warning"/>You’re offline. Your conversation is still here.</div>}
        <div className="concierge-suggestions" aria-label="Suggested actions">{suggestions.map(suggestion=><button key={suggestion.id} type="button" className={suggestion.kind==="navigate"?"is-navigation":""} onClick={()=>activateSuggestion(suggestion)} disabled={suggestion.kind==="question"&&(!isOnline||responding)}><span>{suggestion.label}</span>{suggestion.kind==="navigate"&&<Icon name="chevron-right"/>}</button>)}</div>
        <form className="concierge-composer" onSubmit={submit}>
          <label className="visually-hidden" htmlFor="concierge-question">Ask about your claim</label>
          <textarea ref={inputRef} id="concierge-question" rows={1} maxLength={600} placeholder="Ask about your claim…" value={question} onChange={event=>setQuestion(event.target.value)} onInput={resizeComposer} onKeyDown={onComposerKeyDown} disabled={!isOnline} aria-describedby="concierge-composer-help"/>
          <span id="concierge-composer-help" className="visually-hidden">Press Enter to send. Press Shift and Enter for a new line.</span>
          <button className="concierge-send" type="submit" disabled={!question.trim()||responding||!isOnline} aria-label={responding?"Sending question":"Send question"} aria-busy={responding}>{responding?<span className="concierge-spinner"/>:<Icon name="send"/>}</button>
        </form>
      </section>
    </div>}
  </div>;
}

export function LegacyHelpRedirect({role}:{role:"client"|"advisor"}){const {openConcierge}=useClaimsConcierge();useEffect(()=>openConcierge(),[openConcierge]);return <Navigate to={`/${role}/home`} replace/>}
