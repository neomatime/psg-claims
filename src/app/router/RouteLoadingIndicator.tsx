import {useEffect,useState} from "react";
import {useLocation} from "react-router-dom";

export function RouteLoadingIndicator(){
  const {pathname}=useLocation();
  return <TimedRouteLoadingIndicator key={pathname}/>;
}

function TimedRouteLoadingIndicator(){
  const [loading,setLoading]=useState(true);
  useEffect(()=>{const timer=window.setTimeout(()=>setLoading(false),320);return()=>window.clearTimeout(timer)},[]);
  return loading?<div className="route-loader" role="status" aria-live="polite" aria-label="Loading page"><span/><span className="visually-hidden">Loading page</span></div>:null;
}
