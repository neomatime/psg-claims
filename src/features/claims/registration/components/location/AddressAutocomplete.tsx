import {useEffect,useMemo,useRef,useState,type KeyboardEvent} from "react";
import {Button,Icon} from "../../../../../shared/ui";
import {GooglePlacesClient,PlacesServiceError,type PlacesClient} from "../../services/googlePlacesService";
import {DeviceLocationError,requestCurrentCoordinates} from "../../services/locationService";
import type {IncidentLocation,LocationSuggestion} from "../../types/incidentLocation";
import {ManualLocationForm} from "./ManualLocationForm";

function searchMessage(reason:unknown){
  if(reason instanceof PlacesServiceError){if(reason.code==="offline")return "Location search is unavailable while offline. You can enter the location manually.";if(reason.code==="configuration")return "Location suggestions are not configured yet. You can enter the location manually.";if(reason.code==="rate_limit")return "Location search is temporarily busy. Try again or enter the location manually.";if(reason.code==="timeout")return "Location search took too long. Try again or enter the location manually."}
  return "We couldn’t load location suggestions. Try again or enter the location manually.";
}

function HighlightedText({text,match}:{text:string;match:string}){const index=text.toLocaleLowerCase().indexOf(match.toLocaleLowerCase());if(index<0)return <>{text}</>;return <>{text.slice(0,index)}<mark>{text.slice(index,index+match.length)}</mark>{text.slice(index+match.length)}</>}

export function AddressAutocomplete({label,query,location,onQueryChange,onSelect,error,disabled=false,placesClient}:{label:string;query:string;location:IncidentLocation|null;onQueryChange:(value:string)=>void;onSelect:(value:IncidentLocation)=>void;error?:string;disabled?:boolean;placesClient?:PlacesClient}){
  const client=useMemo(()=>placesClient??new GooglePlacesClient(),[placesClient]);
  const [suggestions,setSuggestions]=useState<LocationSuggestion[]>([]);const [status,setStatus]=useState<"idle"|"loading"|"selecting"|"locating">("idle");const [message,setMessage]=useState("");const [activeIndex,setActiveIndex]=useState(-1);const [manualOpen,setManualOpen]=useState(false);
  const sessionToken=useRef<unknown>(null);const requestId=useRef(0);const inputRef=useRef<HTMLInputElement>(null);
  useEffect(()=>{
    const text=query.trim();
    if(location||text.length<3)return;
    const id=++requestId.current;
    const timer=window.setTimeout(async()=>{setStatus("loading");setMessage("");try{sessionToken.current??=await client.createSessionToken();const results=await client.search(text,sessionToken.current);if(id!==requestId.current)return;setSuggestions(results);setActiveIndex(results.length?0:-1);setMessage(results.length?"":"No matching locations found. Try another search or enter the location manually.")}catch(reason){if(id!==requestId.current)return;setSuggestions([]);setMessage(searchMessage(reason))}finally{if(id===requestId.current)setStatus("idle")}},300);
    return()=>{window.clearTimeout(timer);if(requestId.current===id)requestId.current=id+1};
  },[client,location,query]);
  const choose=async(suggestion:LocationSuggestion)=>{setStatus("selecting");setMessage("");try{const selected=await client.select(suggestion);onSelect(selected);setSuggestions([]);sessionToken.current=null}catch(reason){setMessage(searchMessage(reason))}finally{setStatus("idle")}};
  const locateCurrentPosition=async()=>{
    setStatus("locating");setMessage("");
    try{
      const coordinates=await requestCurrentCoordinates();let selected:IncidentLocation;let reverseFailed=false;
      try{selected=await client.reverseGeocode(coordinates.latitude,coordinates.longitude)}catch{reverseFailed=true;selected={formattedAddress:`Current location (${coordinates.latitude.toFixed(5)}, ${coordinates.longitude.toFixed(5)})`,placeId:null,latitude:coordinates.latitude,longitude:coordinates.longitude,entryMethod:"current_location"}}
      onSelect(selected);setSuggestions([]);
      if(reverseFailed)setMessage("We found your coordinates but couldn’t load the address. You can change it or enter it manually.");
      else if(coordinates.accuracy>1000)setMessage("The location accuracy is approximate. You can change it if needed.");
    }catch(reason){setMessage(reason instanceof DeviceLocationError?reason.message:"Your current location is unavailable. Search for the incident location instead.")}finally{setStatus("idle")}
  };
  const showSearchState=!location&&query.trim().length>=3;
  const visibleSuggestions=showSearchState?suggestions:[];
  const changeQuery=(value:string)=>{requestId.current++;setSuggestions([]);setMessage("");setActiveIndex(-1);onQueryChange(value)};
  const keyDown=(event:KeyboardEvent<HTMLInputElement>)=>{if(!visibleSuggestions.length)return;if(event.key==="ArrowDown"){event.preventDefault();setActiveIndex(index=>Math.min(index+1,visibleSuggestions.length-1))}else if(event.key==="ArrowUp"){event.preventDefault();setActiveIndex(index=>Math.max(index-1,0))}else if(event.key==="Enter"&&activeIndex>=0){event.preventDefault();void choose(visibleSuggestions[activeIndex])}else if(event.key==="Escape"){setSuggestions([]);setActiveIndex(-1)}};
  return <div className={`form-field enhanced-field address-autocomplete ${error?"has-error":""}`}>
    <span id="incident-location-label">{label}</span>
    {location?<div className="selected-location"><Icon name="location"/><div><strong>{location.formattedAddress}</strong><small>{location.entryMethod==="google_places"?"Google place":location.entryMethod==="current_location"?"Current location":"Manually entered location"}</small></div><div><Button kind="text" onClick={()=>{changeQuery(location.formattedAddress);window.setTimeout(()=>inputRef.current?.focus(),0)}}>Change</Button><Button kind="text" onClick={()=>changeQuery("")}>Clear</Button></div></div>:<div className="address-search-wrap"><div className="enhanced-input-shell"><Icon name="location"/><input ref={inputRef} role="combobox" aria-labelledby="incident-location-label" aria-expanded={visibleSuggestions.length>0} aria-controls="location-suggestions" aria-activedescendant={activeIndex>=0?`location-option-${activeIndex}`:undefined} aria-autocomplete="list" aria-invalid={Boolean(error)} placeholder="Search suburb, town, street or location" value={query} disabled={disabled} onChange={event=>changeQuery(event.target.value)} onKeyDown={keyDown}/>{showSearchState&&(status==="loading"||status==="selecting")?<span className="field-spinner" role="status" aria-label="Loading location suggestions"/>:query&&<button type="button" className="enhanced-clear" onClick={()=>changeQuery("")} aria-label="Clear incident location search"><Icon name="close"/></button>}</div>{visibleSuggestions.length>0&&<ul id="location-suggestions" className="location-suggestions" role="listbox">{visibleSuggestions.map((suggestion,index)=><li key={suggestion.id} id={`location-option-${index}`} role="option" aria-selected={index===activeIndex}><button type="button" onMouseDown={event=>event.preventDefault()} onClick={()=>void choose(suggestion)}><Icon name="location"/><span><strong><HighlightedText text={suggestion.primaryText} match={suggestion.matchedText??""}/></strong>{suggestion.secondaryText&&<small>{suggestion.secondaryText}</small>}</span></button></li>)}<li className="google-attribution"><img src="https://maps.gstatic.com/mapfiles/api-3/images/powered-by-google-on-white3.png" alt="Powered by Google"/></li></ul>}</div>}
    {message&&<small className={message.includes("approximate")?"field-hint":"field-error"} role="status">{message}</small>}
    {error&&<small className="field-error" role="alert">{error}</small>}
    {!location&&<div className="location-secondary-actions"><Button kind="text" onClick={()=>void locateCurrentPosition()} disabled={disabled||status==="locating"}><Icon name="crosshair"/>{status==="locating"?"Finding your location…":"Use my current location"}</Button><Button kind="text" onClick={()=>setManualOpen(true)} disabled={disabled}>Can’t find the location? Enter it manually</Button></div>}
    <ManualLocationForm key={`${manualOpen}-${query}`} open={manualOpen} initialValue={query} onCancel={()=>setManualOpen(false)} onConfirm={selected=>{setMessage("");onSelect(selected);setManualOpen(false)}}/>
  </div>;
}
