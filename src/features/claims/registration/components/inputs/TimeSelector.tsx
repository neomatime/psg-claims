import {useCallback,useState} from "react";
import {Button,Icon} from "../../../../../shared/ui";
import {isFutureIncidentTime,nearestFiveMinuteTime,type IncidentTimePrecision} from "../../utils/dateTime";
import {SelectorDialog} from "./SelectorDialog";

const pad=(value:number)=>String(value).padStart(2,"0");

export function TimeSelector({label,value,precision,incidentDate,onChange,error,disabled=false}:{label:string;value:string|null;precision:IncidentTimePrecision|null;incidentDate:string;onChange:(value:string|null,precision:IncidentTimePrecision|null)=>void;error?:string;disabled?:boolean}){
  const [open,setOpen]=useState(false);const [hour,setHour]=useState(value?.slice(0,2)??"12");const [minute,setMinute]=useState(value?.slice(3,5)??"00");const [unknown,setUnknown]=useState(precision==="unknown");const [exactMode,setExactMode]=useState(precision==="exact");
  const close=useCallback(()=>setOpen(false),[]);
  const launch=()=>{setHour(value?.slice(0,2)??"12");setMinute(value?.slice(3,5)??"00");setUnknown(precision==="unknown");setExactMode(precision==="exact");setOpen(true)};
  const pending=`${hour}:${minute}`;const future=!unknown&&Boolean(incidentDate)&&isFutureIncidentTime(pending,incidentDate);
  const display=precision==="unknown"?"Time unknown":value??"Select approximate time";
  const chooseNow=()=>{const now=nearestFiveMinuteTime();setHour(now.slice(0,2));setMinute(now.slice(3));setUnknown(false);setExactMode(false)};
  return <div className={`form-field enhanced-field ${error?"has-error":""}`}>
    <span id="incident-time-label">{label}</span>
    <div className={`enhanced-input-shell ${value||precision==="unknown"?"completed":""}`}><Icon name="clock"/><button type="button" className="enhanced-input-trigger" onClick={launch} disabled={disabled} aria-labelledby="incident-time-label" aria-haspopup="dialog" aria-invalid={Boolean(error)} aria-describedby={error?"incident-time-error":undefined}><span className={value||precision==="unknown"?"":"placeholder"}>{display}</span></button>{(value||precision)&&<button type="button" className="enhanced-clear" onClick={()=>onChange(null,null)} disabled={disabled} aria-label="Clear incident time"><Icon name="close"/></button>}</div>
    {error&&<small id="incident-time-error" className="field-error" role="alert">{error}</small>}
    <SelectorDialog open={open} title="Select approximate time" onClose={close}>
      <div className="time-selectors" aria-disabled={unknown}><label>Hour<select value={hour} onChange={event=>{setHour(event.target.value);setUnknown(false)}} disabled={unknown}>{Array.from({length:24},(_,index)=><option key={index} value={pad(index)}>{pad(index)}</option>)}</select></label><span aria-hidden="true">:</span><label>Minute{exactMode?<input aria-label="Exact minute" type="number" min="0" max="59" value={Number(minute)} onChange={event=>setMinute(pad(Math.max(0,Math.min(59,Number(event.target.value)))))} disabled={unknown}/>:<select value={minute} onChange={event=>{setMinute(event.target.value);setUnknown(false)}} disabled={unknown}>{Array.from(new Set([...Array.from({length:12},(_,index)=>pad(index*5)),minute])).sort().map(item=><option key={item}>{item}</option>)}</select>}</label></div>
      {future&&<p className="selector-validation" role="alert">Choose a time that is not in the future.</p>}
      <div className="selector-quick-actions"><Button kind="text" onClick={chooseNow}>Now</Button><Button kind="text" onClick={()=>{setUnknown(false);setExactMode(true)}} aria-pressed={exactMode}>Enter exact time</Button><Button kind="text" onClick={()=>setUnknown(true)} aria-pressed={unknown}>I’m not sure</Button></div>
      <div className="selector-actions"><Button kind="secondary" onClick={close}>Cancel</Button><Button onClick={()=>{onChange(unknown?null:pending,unknown?"unknown":exactMode?"exact":"approximate");close()}} disabled={future}>Confirm</Button></div>
    </SelectorDialog>
  </div>;
}
