import {useEffect,useRef,type KeyboardEvent,type ReactNode} from "react";
import {Icon} from "../../../../../shared/ui";

export function SelectorDialog({open,title,onClose,children}:{open:boolean;title:string;onClose:()=>void;children:ReactNode}){
  const dialogRef=useRef<HTMLElement>(null);
  const originRef=useRef<HTMLElement|null>(null);
  useEffect(()=>{
    if(!open)return;
    originRef.current=document.activeElement as HTMLElement;
    const previous=document.body.style.overflow;
    document.body.style.overflow="hidden";
    window.setTimeout(()=>dialogRef.current?.querySelector<HTMLElement>("button:not([disabled]),select:not([disabled]),input:not([disabled])")?.focus(),0);
    const escape=(event:globalThis.KeyboardEvent)=>{if(event.key==="Escape")onClose()};
    document.addEventListener("keydown",escape);
    return()=>{document.body.style.overflow=previous;document.removeEventListener("keydown",escape);originRef.current?.focus()};
  },[open,onClose]);
  if(!open)return null;
  const trap=(event:KeyboardEvent<HTMLElement>)=>{if(event.key!=="Tab"||!dialogRef.current)return;const focusable=[...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]),select:not([disabled]),input:not([disabled]),textarea:not([disabled])')];if(!focusable.length)return;const first=focusable[0];const last=focusable[focusable.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}};
  return <div className="selector-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}><section ref={dialogRef} className="selector-sheet" role="dialog" aria-modal="true" aria-labelledby="selector-dialog-title" onKeyDown={trap}><header><h2 id="selector-dialog-title">{title}</h2><button type="button" onClick={onClose} aria-label={`Close ${title}`}><Icon name="close"/></button></header>{children}</section></div>;
}
