export type ConciergePersona="client"|"advisor"|"guest";
export type ConciergeJourneyContext={persona?:ConciergePersona;claimType?:string;incidentType?:string;subJourney?:string;stage?:string;selectedClient?:boolean};
export type ConciergeContext=ConciergeJourneyContext&{persona:ConciergePersona;currentScreen:string};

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

export function getConciergeSuggestions(context:ConciergeContext){
  if(context.claimType==="Geyser")return ["What does resultant damage mean?","What documents do I need?","Can I continue later?"];
  if(context.stage==="Evidence")return ["What documents do I need?","Can I add documents later?","What happens after I submit?"];
  if(context.stage)return ["What does this step mean?","What documents do I need?","Can I continue later?"];
  if(context.currentScreen==="Claim details"||context.currentScreen==="Claim documents")return ["What happens after I submit?","How do I add documents?","What does in assessment mean?"];
  if(context.currentScreen==="Sign in")return ["How do I register a claim?","What can the Claims Concierge help with?","Can I continue later?"];
  return ["How do I register a claim?","What documents do I need?","What happens after I submit?"];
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
  if(value.includes("assessment"))return "In assessment means the submitted information is being reviewed. The claim screen will show updates or any action required from you.";
  if(value.includes("this step")||value.includes("step mean"))return context.stage?`You are on the ${context.stage} stage. Complete only the information shown for the selected ${context.claimType??"claim"} journey, then continue when you are ready.`:"This screen forms part of the PSG Claims journey. I can explain registration, evidence, review and claim-status steps.";
  if(value.includes("add documents")||value.includes("upload"))return "Open the Evidence or Documents area, choose the relevant item, and select a file. Uploads are simulated locally in this prototype.";
  if(value.includes("concierge")||value.includes("help"))return "I can help explain claim registration, supporting documents, claim journeys and how this prototype works. My responses are mocked and do not make coverage decisions.";
  return `I can help with ${context.stage?`${context.stage.toLowerCase()} for this ${context.claimType??"claim"} journey`:"claim registration, documents and claim progress"}. Try one of the suggested questions for a more specific answer.`;
}
