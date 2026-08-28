import type {ConciergeContext,ConciergeSuggestion} from "./concierge.types";

const question=(id:string,label:string,prompt=label):ConciergeSuggestion=>({id,label,kind:"question",prompt});
const navigate=(id:string,label:string,to:string):ConciergeSuggestion=>({id,label,kind:"navigate",to});

export function screenFromPath(pathname:string){
  if(pathname==="/sign-in")return "Sign in";
  if(pathname.endsWith("/home"))return "Home";
  if(pathname.includes("/claims/register/submitted"))return "Submission confirmation";
  if(pathname.includes("/claims/register/"))return "Claim registration";
  if(pathname.includes("/claims/")&&pathname.includes("/documents"))return "Claim documents";
  if(pathname.includes("/claims/"))return "Claim details";
  if(pathname.endsWith("/claims"))return "Claims";
  if(pathname.includes("/clients/"))return "Selected client";
  if(pathname.endsWith("/clients"))return "Find client";
  if(pathname.includes("/messages"))return "Messages";
  if(pathname.includes("/profile"))return "Profile and account";
  return "PSG Claims";
}

export function routeContext(pathname:string):Partial<ConciergeContext>{
  const selectedClientId=pathname.match(/^\/advisor\/clients\/([^/]+)/)?.[1];
  const selectedClaimId=pathname.match(/\/claims\/(?!register(?:\/|$))([^/]+)/)?.[1];
  return {currentScreen:screenFromPath(pathname),selectedClient:Boolean(selectedClientId),selectedClientId,selectedClaimId,hasOutstandingAction:pathname.includes("/action-required")};
}

export function getContextPrompt(context:ConciergeContext){
  if(context.stage==="Evidence")return "Need help understanding which documents to upload?";
  if(context.stage==="Details")return "I can explain the information needed on this step.";
  if(context.hasOutstandingAction)return "I can explain the outstanding action and what to do next.";
  if(context.currentScreen==="Claim details")return "Would you like an explanation of this claim status?";
  if(context.currentScreen==="Claim documents")return "I can help you understand the documents for this claim.";
  if(context.currentScreen==="Selected client")return "I can help with this client’s claims and next actions.";
  return null;
}

function journeySuggestions(context:ConciergeContext):ConciergeSuggestion[]|null{
  if(context.claimType==="Geyser")return [question("resultant-damage","What does resultant damage mean?"),question("documents","What documents do I need?"),question("step","What does this step mean?"),question("continue","Can I continue later?")];
  if(context.stage==="Evidence")return [question("documents","What documents do I need?"),question("documents-later","Can I add documents later?"),question("after-submit","What happens after I submit?"),question("step","What does this step mean?")];
  if(context.stage)return [question("step","What does this step mean?"),question("documents","What documents do I need?"),question("continue","Can I continue later?")];
  return null;
}

export function getConciergeSuggestions(context:ConciergeContext):ConciergeSuggestion[]{
  const journey=journeySuggestions(context);
  if(journey)return journey;
  if(context.currentScreen==="Claim details"||context.currentScreen==="Claim documents"){
    const contact=context.persona==="advisor"?navigate("message-client","Message client","/advisor/messages"):navigate("contact-advisor","Contact my advisor","/client/messages");
    return [question("status","Explain this claim status","What does this claim status mean?"),question("documents","What documents do I need?"),contact];
  }
  if(context.persona==="advisor"){
    const registerPath=context.selectedClientId?`/advisor/clients/${context.selectedClientId}/claims/register/policy`:"/advisor/clients";
    return [navigate("find-client","Find a client","/advisor/clients"),navigate("register-client","Register a claim for a client",registerPath),navigate("track-client","Track a client claim","/advisor/claims"),navigate("message-client","Message a client","/advisor/messages")];
  }
  if(context.persona==="client")return [navigate("register","Register a new claim","/client/claims/register/policy"),navigate("continue","Continue a claim","/client/claims/drafts"),navigate("track","Track my claim","/client/claims"),question("documents","What documents do I need?"),navigate("contact-advisor","Contact my advisor","/client/messages")];
  return [question("register-help","How do I register a claim?"),question("documents","What documents do I need?"),question("continue","Can I continue later?")];
}

function documentResponse(context:ConciergeContext){
  if(context.claimType==="Motor"&&context.incidentType==="Accident / Collision"&&context.subJourney==="Another Vehicle")return "You may need supporting items such as photos of the vehicles, driver information and third-party details. The Evidence section will show what is required for this journey.";
  if(context.claimType==="All Risk"&&context.incidentType==="Stolen")return "Supporting information may include proof of ownership, item identification and theft reference information where available. The Evidence section shows the items for this journey.";
  if(context.claimType==="Geyser")return "Supporting information may include geyser photos, resultant-damage photos and a plumber assessment. The Evidence section will show the items relevant to the damage selected.";
  if(context.claimType==="Home Contents")return "Supporting information may include photos, an affected-item list and repair or incident information. The Evidence section will tailor the list to this journey.";
  if(context.claimType==="Windscreen")return "For a windscreen claim, the journey asks for clear overview and close-up photographs of the damaged glass.";
  return "The Evidence section shows the supporting information relevant to your selected claim journey. You can add, preview, replace or remove mocked files in this prototype.";
}

export function getMockConciergeResponse(question:string,context:ConciergeContext){
  const value=question.trim().toLowerCase();
  if(value.includes("resultant damage"))return "Resultant damage is damage caused by the geyser failure, such as damage to ceilings, walls, cupboards or household contents.";
  if(value.includes("document")||value.includes("evidence")||value.includes("photo"))return documentResponse(context);
  if(value.includes("continue later")||value.includes("save"))return "This prototype keeps your current claim progress in this browser session, so you can save and continue the journey later.";
  if(value.includes("register"))return "Choose Register a new claim, select what you are claiming for, then follow the incident, details, evidence and review stages.";
  if(value.includes("after")&&value.includes("submit"))return "After submission, the claim appears in the claims area with its current status and next update. Submission does not make a coverage decision.";
  if(value.includes("status")||value.includes("assessment"))return context.hasOutstandingAction?"This claim needs information from you before it can continue. Open the highlighted action on the claim and provide the requested item.":"The claim screen shows the current status, latest update and any action required. In assessment means the submitted information is being reviewed.";
  if(value.includes("this step")||value.includes("step mean"))return context.stage?`You are on the ${context.stage} stage. Complete only the information shown for the selected ${context.claimType??"claim"} journey, then continue when you are ready.`:"This screen forms part of the PSG Claims journey. I can explain registration, evidence, review and claim-status steps.";
  if(value.includes("add documents")||value.includes("upload"))return "Open the Evidence or Documents area, choose the relevant item, and select a file. Uploads are simulated locally in this prototype.";
  if(value.includes("concierge")||value.includes("help"))return "I can help explain claim registration, supporting documents, claim journeys and how this prototype works. My responses are mocked and do not make coverage decisions.";
  return `I can help with ${context.stage?`${context.stage.toLowerCase()} for this ${context.claimType??"claim"} journey`:"claim registration, documents and claim progress"}. Try one of the suggested questions for a more specific answer.`;
}
