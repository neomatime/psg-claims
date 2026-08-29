import {useCallback,useState} from "react";
import {Button,FormField} from "../../../../../shared/ui";
import type {IncidentLocation,ManualLocationInput} from "../../types/incidentLocation";
import {SelectorDialog} from "../inputs/SelectorDialog";

export function ManualLocationForm({open,initialValue,onCancel,onConfirm}:{open:boolean;initialValue:string;onCancel:()=>void;onConfirm:(location:IncidentLocation)=>void}){
  const [values,setValues]=useState<ManualLocationInput>({address:initialValue,suburb:"",province:"",country:"South Africa"});
  const [error,setError]=useState("");
  const close=useCallback(()=>onCancel(),[onCancel]);
  const update=(field:keyof ManualLocationInput,value:string)=>setValues(current=>({...current,[field]:value}));
  const submit=()=>{if(!values.address.trim()){setError("Enter an address or describe the incident location.");return}const parts=[values.address,values.suburb,values.province,values.country].map(item=>item.trim()).filter(Boolean);onConfirm({formattedAddress:parts.join(", "),placeId:null,latitude:null,longitude:null,suburb:values.suburb.trim()||undefined,province:values.province.trim()||undefined,country:values.country.trim()||undefined,countryCode:values.country.trim().toLowerCase()==="south africa"?"ZA":undefined,entryMethod:"manual"})};
  return <SelectorDialog open={open} title="Enter location manually" onClose={close}><div className="manual-location-form"><p>Use this option when the location is not available in search.</p><FormField label="Address or location description" value={values.address} error={error} onChange={event=>{update("address",event.target.value);if(event.target.value.trim())setError("")}}/><FormField label="Suburb or town" value={values.suburb} onChange={event=>update("suburb",event.target.value)}/><FormField label="Province or region" value={values.province} onChange={event=>update("province",event.target.value)}/><FormField label="Country" value={values.country} onChange={event=>update("country",event.target.value)}/></div><div className="selector-actions"><Button kind="secondary" onClick={close}>Cancel</Button><Button onClick={submit}>Use this location</Button></div></SelectorDialog>;
}
