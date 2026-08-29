import {useEffect,useState} from "react";
import {useLocation,useNavigate,useParams} from "react-router-dom";
import {usePrototypeData} from "../../../app/providers/PrototypeDataProvider";
import type {Claim} from "../../../entities/claim";
import {ButtonLink,Card,DetailRow,InformationPanel,PageActions,PageBackground,SecurityFooter,StatusPill} from "../../../shared/ui";
import {AdviserClientContext,ClaimTypeStep,DetailsStep,EvidenceStep,IncidentSelectionStep,RegistrationHeader,ReviewStep,SubmitStep} from "./RegistrationStepScreens";
import {getIncident,getJourney} from "./config/claimJourneys";
import {policies} from "../../../mocks/fixtures/policies";
import {useClaimRegistration} from "./state/claim-registration.store";
import {validateRegistration,validateStep,type ValidationErrors} from "./validation/registration.schema";
import {useClaimsConcierge} from "../../claims-concierge";
const steps=["policy","incident","people","evidence","review","submit"] as const;
const stageLabels=["Claim type","Incident","Details","Evidence","Review","Submit"];
export function ClaimRegistrationScreen(){
 const {step}=useParams();const {pathname}=useLocation();const index=steps.indexOf(step as typeof steps[number]);const current=index<0?0:index;
 const {context,draft,update,reset}=useClaimRegistration();const {setJourneyContext}=useClaimsConcierge();const {addClaim}=usePrototypeData();const [errors,setErrors]=useState<ValidationErrors>({});const navigate=useNavigate();
 const journey=getJourney(draft);const incident=getIncident(draft);const subJourney=incident?.subOptions?.find(option=>option.value===draft.subJourney)?.label;
 useEffect(()=>{window.scrollTo(0,0)},[pathname]);
 useEffect(()=>{setJourneyContext({persona:context.actorRole,claimType:journey?.label,incidentType:incident?.label,subJourney,stage:stageLabels[current],selectedClient:context.actorRole==="advisor"});return()=>setJourneyContext(null)},[context.actorRole,current,incident?.label,journey?.label,setJourneyContext,subJourney]);
 const prefix=context.actorRole==="client"?"/client/claims/register":`/advisor/clients/${context.clientId}/claims/register`;
 const clearError=(key:string)=>setErrors(current=>{if(!current[key])return current;const next={...current};delete next[key];return next});
 const goTo=(next:number)=>{update({lastStep:next});setErrors({});navigate(`${prefix}/${steps[next]}`)};
 const next=()=>{const found=current===5?validateRegistration(draft):validateStep(current,draft);setErrors(found);if(Object.keys(found).length){if(current===5){const target=Object.keys(found).some(key=>key.startsWith("answers."))?2:found.evidence?3:found.declarationAccepted||found.consentAccepted?4:found.incidentType||found.subJourney?1:0;update({lastStep:target});navigate(`${prefix}/${steps[target]}`)}return}if(current<5)goTo(current+1);else{const policy=policies.find(item=>item.id===draft.policyId);const claim:Claim={id:"claim-new-1049",claimNumber:"1049",clientId:context.clientId,policyId:draft.policyId,incidentType:`${journey?.label??"Claim"} · ${incident?.label??"Incident"}`,insuredItem:policy?.insuredItem??"Insured item",incidentDate:draft.incidentDate||String(draft.answers.incidentDate??"Today"),status:"submitted",stage:"submitted",latestUpdate:"Claim submitted",activities:[{date:"Today",title:"Claim submitted"}]};addClaim(claim);reset();navigate(`${prefix}/submitted`)}};
 const back=()=>current>0?goTo(current-1):navigate(context.actorRole==="client"?"/client/home":`/advisor/clients/${context.clientId}`);const exit=()=>navigate(context.actorRole==="client"?"/client/claims/drafts":"/advisor/home");const props={errors,onNext:next,onBack:back,goTo,onClearError:clearError};const screens=[<ClaimTypeStep {...props}/>,<IncidentSelectionStep {...props}/>,<DetailsStep {...props}/>,<EvidenceStep {...props}/>,<ReviewStep {...props}/>,<SubmitStep {...props}/>];
 return <><RegistrationHeader onExit={exit}/><PageBackground><AdviserClientContext/>{screens[current]}<button className="button text" style={{width:"100%",marginTop:14}} onClick={exit}>Save and continue later</button><SecurityFooter advisor={context.actorRole==="advisor"}/></PageBackground></>
}
export function ClaimSubmittedScreen({role}:{role:"client"|"advisor"}){const client=role==="client";const navigate=useNavigate();return <><RegistrationHeader onExit={()=>navigate(client?"/client/claims":"/advisor/home")}/><PageBackground><div style={{textAlign:"center",paddingTop:28}}><StatusPill tone="green">Submitted</StatusPill><h1>Claim submitted</h1><p>Your claim has been sent to PSG for assessment.</p></div><Card><DetailRow label="Claim reference" value="•••• 1049"/><DetailRow label="Submitted" value="27 August 2026 · 14:32"/><DetailRow label="Status" value="Submitted"/></Card><InformationPanel title="What happens next"><p>We’ll review the information and evidence, then notify you when assessment begins.</p></InformationPanel><PageActions className="stack"><ButtonLink to={client?"/client/claims/claim-new-1049":"/advisor/claims/claim-new-1049"}>View claim details</ButtonLink><ButtonLink kind="secondary" to={client?"/client/claims":"/advisor/claims"}>{client?"Return to My Claims":"Return to assigned claims"}</ButtonLink></PageActions><SecurityFooter advisor={!client}/></PageBackground></>}
