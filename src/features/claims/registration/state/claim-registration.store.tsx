import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from "react";
import type {ClaimRegistrationContext,RegistrationDraft} from "../../../../entities/claim";
import {clearDraft,loadDraft,saveDraft} from "./claim-registration.persistence";
export const emptyRegistrationDraft:RegistrationDraft={policyId:"",claimCategory:"",incidentType:"",subJourney:"",answers:{},primaryIncidentType:"",secondaryIncidentType:"",incidentDate:"",incidentTime:null,incidentTimePrecision:null,incidentLocation:null,incidentLocationQuery:"",description:"",wasDriving:true,anotherVehicle:true,injured:false,reportedToPolice:true,policeCaseNumber:"",driveable:false,people:[],evidence:[],declarationAccepted:false,consentAccepted:false,contactPreference:"email-sms",lastStep:0};
type Value={context:ClaimRegistrationContext;draft:RegistrationDraft;update:(patch:Partial<RegistrationDraft>)=>void;reset:()=>void};
const Context=createContext<Value|null>(null);
export function ClaimRegistrationProvider({registrationContext,children}:{registrationContext:ClaimRegistrationContext;children:ReactNode}){
  const [draft,setDraft]=useState(()=>{
    const stored=loadDraft(registrationContext.clientId);
    const answers=stored?.answers??{};
    const legacyLocation=typeof stored?.incidentLocation==="string"?stored.incidentLocation:String(answers.incidentLocation??"");
    const legacyTime=typeof answers.incidentTime==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(answers.incidentTime)?answers.incidentTime:null;
    return {...emptyRegistrationDraft,...stored,policyId:registrationContext.policyId??stored?.policyId??"",answers,incidentDate:stored?.incidentDate||String(answers.incidentDate??""),incidentTime:stored?.incidentTime||legacyTime,incidentTimePrecision:stored?.incidentTimePrecision??(stored?.incidentTime||legacyTime?"approximate":answers.incidentTime==="Time unknown"?"unknown":null),incidentLocation:stored?.incidentLocation&&typeof stored.incidentLocation==="object"?stored.incidentLocation:null,incidentLocationQuery:stored?.incidentLocationQuery??legacyLocation};
  });
  useEffect(()=>saveDraft(registrationContext.clientId,draft),[draft,registrationContext.clientId]);
  const value=useMemo(()=>({context:registrationContext,draft,update:(patch:Partial<RegistrationDraft>)=>setDraft(current=>({...current,...patch})),reset:()=>{clearDraft(registrationContext.clientId);setDraft({...emptyRegistrationDraft,answers:{},evidence:[],people:[]})}}),[registrationContext,draft]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useClaimRegistration(){const value=useContext(Context);if(!value)throw new Error("Claim registration context missing");return value}
