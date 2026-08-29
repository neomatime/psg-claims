import {describe,expect,it} from "vitest";
import type {RegistrationDraft} from "../../../../entities/claim";
import {claimJourneys,getActiveQuestions,getEvidenceRequirements,getIncident} from "../config/claimJourneys";
import {emptyRegistrationDraft} from "../state/claim-registration.store";
import {validateStep} from "../validation/registration.schema";

const makeDraft=(patch:Partial<RegistrationDraft>):RegistrationDraft=>({...emptyRegistrationDraft,answers:{},evidence:[],people:[],...patch});

describe("shared category-driven registration",()=>{
  it("exposes all five customer-facing claim categories",()=>expect(claimJourneys.map(item=>item.label)).toEqual(["All Risk","Home Contents","Motor","Geyser","Windscreen"]));
  it("contains the complete incident taxonomy",()=>{
    const incidents=Object.fromEntries(claimJourneys.map(journey=>[journey.id,journey.incidents.map(incident=>incident.label)]));
    expect(incidents).toEqual({
      "all-risk":["Lost","Stolen","Damaged"],
      "home-contents":["Stolen","Fire / Smoke","Water Damage","Storm / Weather","Accidental Damage"],
      motor:["Accident / Collision","Theft","Hijacking","Hail / Storm Damage","Malicious / Vandalism Damage","Fire"],
      geyser:["Burst","Leaking","Other Failure"],
      windscreen:["Front Windscreen","Rear Windscreen","Driver-side Window","Passenger-side Window","Other Vehicle Glass"],
    });
  });
  it("supports the required All Risk stolen classification",()=>{const draft=makeDraft({claimCategory:"all-risk",incidentType:"stolen",subJourney:"with-force"});expect(getIncident(draft)?.subOptions?.map(item=>item.label)).toEqual(["With Force","Without Force"]);expect(getActiveQuestions(draft).some(item=>item.id==="forceDetails")).toBe(true)});
  it("shows and hides conditional police reference questions",()=>{const base=makeDraft({claimCategory:"motor",incidentType:"accident-collision",subJourney:"another-vehicle",answers:{policeContacted:"no"}});expect(getActiveQuestions(base).some(item=>item.id==="policeReference")).toBe(false);expect(getActiveQuestions({...base,answers:{policeContacted:"yes"}}).some(item=>item.id==="policeReference")).toBe(true)});
  it("adds both building and contents questions and evidence for geyser resultant damage",()=>{const draft=makeDraft({claimCategory:"geyser",incidentType:"burst",subJourney:"both"});expect(getActiveQuestions(draft).map(item=>item.id)).toEqual(expect.arrayContaining(["buildingAreas","contentsAreas"]));expect(getEvidenceRequirements(draft).map(item=>item.id)).toEqual(expect.arrayContaining(["building-damage","contents-damage","plumber-assessment"]))});
  it("keeps the windscreen journey concise and glass-specific",()=>{const draft=makeDraft({claimCategory:"windscreen",incidentType:"front-windscreen",subJourney:"chipped"});expect(getActiveQuestions(draft).map(item=>item.id)).toEqual(["incidentDate","incidentLocation","damageCause","safeToDrive","glassIntact","vehicleLocation"]);expect(getEvidenceRequirements(draft).map(item=>item.id)).toEqual(["glass-photos"])});
  it("validates active required questions and dynamic evidence only",()=>{const draft=makeDraft({claimCategory:"windscreen",policyId:"policy-motor-1",incidentType:"front-windscreen",subJourney:"chipped"});expect(validateStep(2,draft)).toHaveProperty("answers.incidentDate");expect(validateStep(3,draft)).toHaveProperty("evidence")});
  it("rejects future incident dates and unconfirmed typed locations",()=>{const draft=makeDraft({claimCategory:"all-risk",policyId:"policy-all-risk-1",incidentType:"lost",incidentDate:"2999-01-01",incidentLocationQuery:"Centurion",answers:{incidentDate:"2999-01-01",incidentLocation:"Centurion",description:"Lost while travelling",itemCategory:"Phone"}});expect(validateStep(2,draft)).toMatchObject({"answers.incidentDate":"Select a valid date that is not in the future.","answers.incidentLocation":"Select a suggested location or enter it manually."})});
});
