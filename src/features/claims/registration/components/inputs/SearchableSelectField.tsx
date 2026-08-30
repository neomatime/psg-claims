import {useCallback,useEffect,useId,useMemo,useRef,useState,type KeyboardEvent} from "react";
import {Icon} from "../../../../../shared/ui";
import {SelectorDialog} from "./SelectorDialog";

type SearchableOption={value:string;label:string};

export function SearchableSelectField({label,value,options,error,onChange}:{label:string;value:string;options:SearchableOption[];error?:string;onChange:(value:string)=>void}){
  const [open,setOpen]=useState(false);
  const [query,setQuery]=useState("");
  const searchRef=useRef<HTMLInputElement>(null);
  const optionRefs=useRef<Array<HTMLButtonElement|null>>([]);
  const id=useId();
  const labelId=`searchable-label-${id}`;
  const valueId=`searchable-value-${id}`;
  const errorId=`searchable-error-${id}`;
  const selected=options.find(option=>option.value===value);
  const filtered=useMemo(()=>{const term=query.trim().toLocaleLowerCase();return term?options.filter(option=>option.label.toLocaleLowerCase().includes(term)):options},[options,query]);
  const close=useCallback(()=>setOpen(false),[]);

  useEffect(()=>{
    if(!open)return;
    const timer=window.setTimeout(()=>searchRef.current?.focus(),0);
    return()=>window.clearTimeout(timer);
  },[open]);

  const choose=(next:string)=>{onChange(next);setOpen(false)};
  const launch=()=>{setQuery("");setOpen(true)};
  const focusOption=(index:number)=>optionRefs.current[Math.max(0,Math.min(filtered.length-1,index))]?.focus();
  const searchKeys=(event:KeyboardEvent<HTMLInputElement>)=>{if(event.key==="ArrowDown"&&filtered.length){event.preventDefault();focusOption(0)}else if(event.key==="ArrowUp"&&filtered.length){event.preventDefault();focusOption(filtered.length-1)}};
  const optionKeys=(event:KeyboardEvent<HTMLButtonElement>,index:number)=>{
    if(event.key==="ArrowDown"){event.preventDefault();focusOption(index+1)}
    else if(event.key==="ArrowUp"){event.preventDefault();if(index===0)searchRef.current?.focus();else focusOption(index-1)}
    else if(event.key==="Home"){event.preventDefault();focusOption(0)}
    else if(event.key==="End"){event.preventDefault();focusOption(filtered.length-1)}
  };

  return <div className={`form-field searchable-select ${error?"has-error":""}`}>
    <span id={labelId}>{label}</span>
    <button type="button" className="searchable-select-trigger" aria-labelledby={`${labelId} ${valueId}`} aria-haspopup="dialog" aria-expanded={open} aria-invalid={Boolean(error)} aria-describedby={error?errorId:undefined} onClick={launch}>
      <span id={valueId} className={selected?"":"placeholder"}>{selected?.label??"Select an option"}</span><Icon name="chevron-right"/>
    </button>
    {error&&<small id={errorId} className="field-error" role="alert">{error}</small>}
    <SelectorDialog open={open} title={`Choose ${label.toLocaleLowerCase()}`} onClose={close}>
      <div className="searchable-select-sheet">
        <label className="picker-search"><span className="visually-hidden">Search items</span><Icon name="search"/><input ref={searchRef} type="search" value={query} onChange={event=>setQuery(event.target.value)} onKeyDown={searchKeys} placeholder="Search items" autoComplete="off" aria-controls={`searchable-options-${id}`} aria-describedby={`searchable-count-${id}`}/>{query&&<button type="button" aria-label="Clear item search" onClick={()=>{setQuery("");searchRef.current?.focus()}}><Icon name="close"/></button>}</label>
        <p id={`searchable-count-${id}`} className="picker-count" aria-live="polite">{filtered.length} {filtered.length===1?"item":"items"}</p>
        <div id={`searchable-options-${id}`} className="picker-options" role="listbox" aria-label={label}>
          {filtered.map((option,index)=><button ref={node=>{optionRefs.current[index]=node}} key={option.value} type="button" role="option" aria-selected={option.value===value} tabIndex={index===0?0:-1} onClick={()=>choose(option.value)} onKeyDown={event=>optionKeys(event,index)}><span>{option.label}</span>{option.value===value&&<Icon name="check"/>}</button>)}
          {filtered.length===0&&<p className="picker-empty" role="status">No matching items. Try a different search.</p>}
        </div>
      </div>
    </SelectorDialog>
  </div>;
}
