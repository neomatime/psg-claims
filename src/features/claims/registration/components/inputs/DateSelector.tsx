import {useCallback,useMemo,useState} from "react";
import {Button,Icon} from "../../../../../shared/ui";
import {formatDateOnly,isAllowedIncidentDate,monthGrid,parseDateOnly,toDateOnly,todayDateOnly,yesterdayDateOnly} from "../../utils/dateTime";
import {SelectorDialog} from "./SelectorDialog";

const weekdays=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

export function DateSelector({label,value,onChange,error,minimumDate,disabled=false}:{label:string;value:string;onChange:(value:string)=>void;error?:string;minimumDate?:string;disabled?:boolean}){
  const today=todayDateOnly();
  const initial=parseDateOnly(value)??new Date();
  const [open,setOpen]=useState(false);
  const [pending,setPending]=useState(value);
  const [month,setMonth]=useState(()=>new Date(initial.getFullYear(),initial.getMonth(),1));
  const close=useCallback(()=>setOpen(false),[]);
  const launch=()=>{const selected=parseDateOnly(value)??new Date();setPending(value);setMonth(new Date(selected.getFullYear(),selected.getMonth(),1));setOpen(true)};
  const days=useMemo(()=>monthGrid(month),[month]);
  const minimum=parseDateOnly(minimumDate??"");
  const firstMonth=minimum?new Date(minimum.getFullYear(),minimum.getMonth(),1):new Date(new Date().getFullYear()-100,0,1);
  const currentMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
  const years=Array.from({length:currentMonth.getFullYear()-firstMonth.getFullYear()+1},(_,index)=>firstMonth.getFullYear()+index);
  const setQuick=(next:string)=>{if(isAllowedIncidentDate(next,{minimumDate})) {setPending(next);const date=parseDateOnly(next)!;setMonth(new Date(date.getFullYear(),date.getMonth(),1))}};
  return <div className={`form-field enhanced-field ${error?"has-error":""}`}>
    <span id="incident-date-label">{label}</span>
    <div className={`enhanced-input-shell ${value?"completed":""}`}>
      <Icon name="calendar"/><button type="button" className="enhanced-input-trigger" onClick={launch} disabled={disabled} aria-labelledby="incident-date-label" aria-haspopup="dialog" aria-invalid={Boolean(error)} aria-describedby={error?"incident-date-error":undefined}><span className={value?"":"placeholder"}>{value?formatDateOnly(value):"Select incident date"}</span></button>
      {value&&<button type="button" className="enhanced-clear" onClick={()=>onChange("")} disabled={disabled} aria-label="Clear incident date"><Icon name="close"/></button>}
    </div>
    {error&&<small id="incident-date-error" className="field-error" role="alert">{error}</small>}
    <SelectorDialog open={open} title="Select incident date" onClose={close}>
      <div className="calendar-toolbar">
        <button type="button" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))} disabled={month<=firstMonth} aria-label="Previous month"><Icon name="chevron-right"/></button>
        <div><label><span className="visually-hidden">Month</span><select aria-label="Calendar month" value={month.getMonth()} onChange={event=>setMonth(new Date(month.getFullYear(),Number(event.target.value),1))}>{Array.from({length:12},(_,index)=><option key={index} value={index} disabled={month.getFullYear()===currentMonth.getFullYear()&&index>currentMonth.getMonth()||month.getFullYear()===firstMonth.getFullYear()&&index<firstMonth.getMonth()}>{new Intl.DateTimeFormat("en-ZA",{month:"long"}).format(new Date(2026,index,1))}</option>)}</select></label><label><span className="visually-hidden">Year</span><select aria-label="Calendar year" value={month.getFullYear()} onChange={event=>{const year=Number(event.target.value);const monthIndex=year===currentMonth.getFullYear()?Math.min(month.getMonth(),currentMonth.getMonth()):year===firstMonth.getFullYear()?Math.max(month.getMonth(),firstMonth.getMonth()):month.getMonth();setMonth(new Date(year,monthIndex,1))}}>{years.map(year=><option key={year}>{year}</option>)}</select></label></div>
        <button type="button" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))} disabled={month>=currentMonth} aria-label="Next month"><Icon name="chevron-right"/></button>
      </div>
      <div className="calendar-grid" role="grid" aria-label={new Intl.DateTimeFormat("en-ZA",{month:"long",year:"numeric"}).format(month)}>{weekdays.map(day=><span key={day} role="columnheader">{day}</span>)}{days.map(day=>{const dateOnly=toDateOnly(day);const allowed=isAllowedIncidentDate(dateOnly,{minimumDate});const outside=day.getMonth()!==month.getMonth();const selected=dateOnly===pending;return <button type="button" key={dateOnly} role="gridcell" className={`${outside?"outside":""} ${selected?"selected":""} ${dateOnly===today?"today":""}`} disabled={!allowed} aria-selected={selected} aria-current={dateOnly===today?"date":undefined} aria-label={new Intl.DateTimeFormat("en-ZA",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(day)} onClick={()=>setPending(dateOnly)}>{day.getDate()}</button>})}</div>
      <div className="selector-quick-actions"><Button kind="text" onClick={()=>setQuick(today)}>Today</Button><Button kind="text" onClick={()=>setQuick(yesterdayDateOnly())}>Yesterday</Button></div>
      <div className="selector-actions"><Button kind="secondary" onClick={close}>Cancel</Button><Button onClick={()=>{if(pending){onChange(pending);close()}}} disabled={!pending||!isAllowedIncidentDate(pending,{minimumDate})}>Confirm</Button></div>
    </SelectorDialog>
  </div>;
}
