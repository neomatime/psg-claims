import type {RegistrationAnswer,RegistrationDraft} from "../../../../entities/claim";

export type ClaimCategoryId="all-risk"|"home-contents"|"motor"|"geyser"|"windscreen";
export type QuestionSection="incident"|"asset"|"parties"|"damage";
export type SelectionOption={value:string;label:string;description?:string};
export type QuestionCondition={field:string;equals?:RegistrationAnswer;oneOf?:RegistrationAnswer[]};
export type QuestionConfig={id:string;label:string;type:"text"|"textarea"|"select"|"yes-no"|"multiselect";section:QuestionSection;required?:boolean;placeholder?:string;hint?:string;options?:SelectionOption[];condition?:QuestionCondition};
export type EvidenceRequirement={id:string;label:string;description:string;priority:"required"|"recommended"};
export type IncidentConfig={id:string;label:string;description?:string;subQuestion?:string;subOptions?:SelectionOption[];questions?:QuestionConfig[];subQuestions?:Record<string,QuestionConfig[]>;evidence?:EvidenceRequirement[];subEvidence?:Record<string,EvidenceRequirement[]>};
export type ClaimJourneyConfig={id:ClaimCategoryId;label:string;description:string;policyTags:string[];questions:QuestionConfig[];evidence:EvidenceRequirement[];incidents:IncidentConfig[]};

const yesNo=[{value:"yes",label:"Yes"},{value:"no",label:"No"}];
const text=(id:string,label:string,section:QuestionSection,required=false,placeholder=""):QuestionConfig=>({id,label,type:"text",section,required,placeholder});
const area=(id:string,label:string,section:QuestionSection,required=false,hint=""):QuestionConfig=>({id,label,type:"textarea",section,required,hint});
const yn=(id:string,label:string,section:QuestionSection,condition?:QuestionCondition):QuestionConfig=>({id,label,type:"yes-no",section,options:yesNo,condition});
const ev=(id:string,label:string,description:string,priority:"required"|"recommended"="recommended"):EvidenceRequirement=>({id,label,description,priority});

const sharedIncident:QuestionConfig[]=[text("incidentDate","When did it happen?","incident",true),text("incidentTime","Approximately what time?","incident"),text("incidentLocation","Where did it happen?","incident",true,"Suburb, town or location"),area("description","Briefly describe what happened","incident",true,"Use your own words. You can add more information later.")];
const policeQuestions:QuestionConfig[]=[yn("policeContacted","Were the authorities contacted?","incident"),text("policeReference","SAPS or authority reference number","incident",false,"Enter the case or reference number")];
policeQuestions[1].condition={field:"policeContacted",equals:"yes"};
const injuryQuestions:QuestionConfig[]=[yn("injuries","Was anyone injured?","parties"),area("injuryDetails","Tell us briefly about the injuries","parties",false)];
injuryQuestions[1].condition={field:"injuries",equals:"yes"};

export const allRiskItemOptions:SelectionOption[]=[
 {value:"mobile-phone",label:"Mobile phone"},
 {value:"tablet",label:"Tablet"},
 {value:"laptop",label:"Laptop or notebook"},
 {value:"smartwatch-wearable",label:"Smartwatch or connected wearable"},
 {value:"mobile-router",label:"Mobile router or Wi-Fi hotspot"},
 {value:"camera",label:"Camera, lens or video equipment"},
 {value:"drone",label:"Drone"},
 {value:"gaming-console",label:"Portable gaming console"},
 {value:"audio-equipment",label:"Headphones or portable audio equipment"},
 {value:"jewellery",label:"Jewellery"},
 {value:"watch",label:"Watch"},
 {value:"eyewear",label:"Prescription glasses or sunglasses"},
 {value:"bicycle",label:"Bicycle"},
 {value:"sports-equipment",label:"Sports or golf equipment"},
 {value:"musical-instrument",label:"Musical instrument"},
 {value:"medical-device",label:"Medical device or hearing aid"},
 {value:"tools",label:"Portable tools or equipment"},
 {value:"handbag-luggage",label:"Handbag or luggage"},
 {value:"other-portable-item",label:"Other portable item"},
];
const imeiItemCategories=allRiskItemOptions.filter(option=>["mobile-phone","tablet","smartwatch-wearable","mobile-router"].includes(option.value)).map(option=>option.value);
const allRiskItemQuestions:QuestionConfig[]=[
 {id:"itemCategory",label:"What item is affected?",type:"select",section:"asset",required:true,options:allRiskItemOptions},
 {id:"imeiNumber",label:"IMEI number (if available)",type:"text",section:"asset",placeholder:"Enter the 15-digit IMEI",condition:{field:"itemCategory",oneOf:imeiItemCategories}},
];

export const claimJourneys:ClaimJourneyConfig[]=[
 {id:"all-risk",label:"All Risk",description:"Portable personal items",policyTags:["All Risk"],questions:[...sharedIncident,...allRiskItemQuestions],evidence:[ev("ownership","Proof of ownership","Invoice, receipt or other ownership information"),ev("item-details","Item identification","Serial number, IMEI or item photographs")],incidents:[
  {id:"lost",label:"Lost",description:"The item cannot be located",evidence:[ev("loss-support","Supporting information","Tracking information or other useful records")]},
  {id:"stolen",label:"Stolen",description:"The item was taken",subQuestion:"How was the item stolen?",subOptions:[{value:"with-force",label:"With Force",description:"Force, threat or forced entry was involved"},{value:"without-force",label:"Without Force",description:"No force, threat or forced entry was involved"}],questions:[...policeQuestions],evidence:[ev("theft-reference","Theft reference information","SAPS case information where available"),ev("ownership-theft","Proof of ownership","Invoice, receipt or item schedule")]},
  {id:"damaged",label:"Damaged",description:"The item was physically damaged",subQuestion:"What caused the damage?",subOptions:[{value:"lightning",label:"Lightning"},{value:"water-storm-rain",label:"Water / Storm / Rain"},{value:"accidental-damage",label:"Accidental Damage"}],evidence:[ev("damage-photos","Photos of the damaged item","Clear photographs from more than one angle","required")],subEvidence:{lightning:[ev("technical-assessment","Technical assessment","Assessment or repair quotation where available")],"water-storm-rain":[ev("inspection","Inspection or repair information","Supporting assessment where available")],"accidental-damage":[ev("repair-quote","Repair quotation","Quotation where the item has been assessed")]}}
 ]},
 {id:"home-contents",label:"Home Contents",description:"Household contents and belongings",policyTags:["Home contents"],questions:[...sharedIncident,area("affectedItems","What was damaged or stolen?","damage",true,"A short list is enough. You can add values and more detail later."),yn("propertySafe","Is the property currently safe?","damage")],evidence:[ev("contents-photos","Photos of affected contents","Clear overview and close-up photographs","required"),ev("contents-inventory","Inventory of affected items","A list of items and approximate values")],incidents:[
  {id:"stolen",label:"Stolen",subQuestion:"How was access gained?",subOptions:[{value:"with-force",label:"With Force"},{value:"without-force",label:"Without Force"}],questions:[...policeQuestions],evidence:[ev("saps-home","SAPS reference information","Case details where available"),ev("entry-photos","Entry and damage photos","Photographs of access points and affected rooms")]},
  {id:"fire-smoke",label:"Fire / Smoke",questions:[yn("fireBrigade","Was the fire brigade contacted?","incident")],evidence:[ev("fire-photos","Fire and smoke damage photos","Photographs of affected rooms and contents","required"),ev("fire-reference","Fire brigade information","Reference or report where available")]},
  {id:"water-damage",label:"Water Damage",subQuestion:"What caused the water damage?",subOptions:[{value:"burst-pipe-leak",label:"Burst Pipe / Leak"},{value:"other-water-damage",label:"Other Water Damage"}],subQuestions:{"burst-pipe-leak":[yn("sourceIsolated","Has the source been isolated?","damage")]},evidence:[ev("water-photos","Water damage photos","Affected areas and contents","required"),ev("repair-info","Repair information","Plumber or repair information where available")]},
  {id:"storm-weather",label:"Storm / Weather",evidence:[ev("storm-photos","Storm damage photos","Affected property and contents","required")]},
  {id:"accidental-damage",label:"Accidental Damage",evidence:[ev("accidental-photos","Damage photos","Clear photographs of each affected item","required"),ev("contents-quote","Repair quotation","Quotation where available")]}
 ]},
 {id:"motor",label:"Motor",description:"Vehicle-related claims",policyTags:["Personal motor"],questions:[...sharedIncident,text("vehicleLocation","Where is the vehicle now?","asset",true),yn("driveable","Can the vehicle be driven safely?","damage")],evidence:[ev("vehicle-photos","Vehicle damage photos","Clear photographs from several angles","required"),ev("drivers-licence","Driver’s licence","Front and back where available")],incidents:[
  {id:"accident-collision",label:"Accident / Collision",subQuestion:"What was involved in the accident?",subOptions:[{value:"single-vehicle",label:"Single Vehicle"},{value:"another-vehicle",label:"Another Vehicle"},{value:"object-property",label:"Object / Property"}],questions:[...injuryQuestions,...policeQuestions],evidence:[ev("scene-photos","Accident scene photos","Vehicles, road and surrounding scene","required"),ev("third-party","Third-party information","Registration and contact information where relevant")]},
  {id:"theft",label:"Theft",questions:[yn("tracker","Is a tracker fitted?","asset"),...policeQuestions],evidence:[ev("theft-case","SAPS case information","Case or reference details","required"),ev("vehicle-keys","Vehicle and key information","Supporting records where available")]},
  {id:"hijacking",label:"Hijacking",questions:[...injuryQuestions,...policeQuestions],evidence:[ev("hijack-case","SAPS case information","Case or reference details","required")]},
  {id:"hail-storm",label:"Hail / Storm Damage",evidence:[ev("hail-photos","Damage photos","Clear photographs of all affected panels","required")]},
  {id:"malicious-vandalism",label:"Malicious / Vandalism Damage",questions:[...policeQuestions],evidence:[ev("vandalism-photos","Damage photos","Clear photographs of the damage","required")]},
  {id:"fire",label:"Fire",questions:[yn("emergencyCalled","Was emergency assistance called?","incident"),...injuryQuestions],evidence:[ev("motor-fire-photos","Vehicle fire photos","Photographs where it is safe to take them","required"),ev("emergency-info","Emergency service information","Reference details where available")]}
 ]},
 {id:"geyser",label:"Geyser",description:"Geyser failure or related damage",policyTags:["Home contents"],questions:[...sharedIncident,yn("waterIsolated","Has the water supply been isolated?","damage")],evidence:[ev("geyser-photos","Geyser photos","Photographs of the geyser or visible failure","required")],incidents:[
  {id:"burst",label:"Burst",subQuestion:"Has the geyser caused damage to anything else?",subOptions:[{value:"none",label:"No resultant damage"},{value:"building",label:"Building damage"},{value:"contents",label:"Contents damage"},{value:"both",label:"Both building and contents damage"}]},
  {id:"leaking",label:"Leaking",subQuestion:"Has the geyser caused damage to anything else?",subOptions:[{value:"none",label:"No resultant damage"},{value:"building",label:"Building damage"},{value:"contents",label:"Contents damage"},{value:"both",label:"Both building and contents damage"}]},
  {id:"other-failure",label:"Other Failure",subQuestion:"Has the geyser caused damage to anything else?",subOptions:[{value:"none",label:"No resultant damage"},{value:"building",label:"Building damage"},{value:"contents",label:"Contents damage"},{value:"both",label:"Both building and contents damage"}]}
 ]},
 {id:"windscreen",label:"Windscreen",description:"Vehicle glass damage",policyTags:["Personal motor"],questions:[...sharedIncident,yn("safeToDrive","Is the vehicle currently safe to drive?","damage")],evidence:[ev("glass-photos","Clear photographs of the glass damage","Include an overview and a close-up","required")],incidents:[
  {id:"front-windscreen",label:"Front Windscreen",subQuestion:"What type of damage is it?",subOptions:[{value:"chipped",label:"Chipped"},{value:"cracked",label:"Cracked"},{value:"shattered-broken",label:"Shattered / Broken"}]},
  {id:"rear-windscreen",label:"Rear Windscreen",subQuestion:"What type of damage is it?",subOptions:[{value:"chipped",label:"Chipped"},{value:"cracked",label:"Cracked"},{value:"shattered-broken",label:"Shattered / Broken"}]},
  {id:"driver-window",label:"Driver-side Window",subQuestion:"What type of damage is it?",subOptions:[{value:"chipped",label:"Chipped"},{value:"cracked",label:"Cracked"},{value:"shattered-broken",label:"Shattered / Broken"}]},
  {id:"passenger-window",label:"Passenger-side Window",subQuestion:"What type of damage is it?",subOptions:[{value:"chipped",label:"Chipped"},{value:"cracked",label:"Cracked"},{value:"shattered-broken",label:"Shattered / Broken"}]},
  {id:"other-glass",label:"Other Vehicle Glass",subQuestion:"What type of damage is it?",subOptions:[{value:"chipped",label:"Chipped"},{value:"cracked",label:"Cracked"},{value:"shattered-broken",label:"Shattered / Broken"}]}
 ]}
];

export function getJourney(draft:RegistrationDraft){return claimJourneys.find(item=>item.id===draft.claimCategory)}
export function getIncident(draft:RegistrationDraft){return getJourney(draft)?.incidents.find(item=>item.id===draft.incidentType)}
export function conditionMatches(condition:QuestionCondition|undefined,answers:RegistrationDraft["answers"]){if(!condition)return true;const value=answers[condition.field];if(condition.oneOf)return condition.oneOf.some(item=>item===value);return value===condition.equals}
export function getActiveQuestions(draft:RegistrationDraft){const journey=getJourney(draft);const incident=getIncident(draft);if(!journey||!incident)return[];return [...journey.questions,...(incident.questions??[]),...(incident.subQuestions?.[draft.subJourney]??[])].filter(question=>conditionMatches(question.condition,draft.answers))}
export function getEvidenceRequirements(draft:RegistrationDraft){const journey=getJourney(draft);const incident=getIncident(draft);if(!journey||!incident)return[];const resultant=journey.id==="geyser"&&draft.subJourney!=="none"?[...(draft.subJourney==="building"||draft.subJourney==="both"?[ev("building-damage","Building damage photos","Ceilings, walls, floors, cupboards or fixtures","required")]:[]),...(draft.subJourney==="contents"||draft.subJourney==="both"?[ev("contents-damage","Contents damage photos","Furniture, appliances, electronics or belongings","required")]:[]),ev("plumber-assessment","Plumber assessment","Assessment or repair information where available")]:[];return [...journey.evidence,...(incident.evidence??[]),...(incident.subEvidence?.[draft.subJourney]??[]),...resultant]}
export function labelFor(options:SelectionOption[]|undefined,value:string){return options?.find(option=>option.value===value)?.label??value}
