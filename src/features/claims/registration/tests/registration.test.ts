import {describe,expect,it} from "vitest";
import type {RegistrationDraft} from "../../../../entities/claim";
import {allRiskItemOptions,claimJourneys,getActiveQuestions,getEvidenceRequirements,getIncident} from "../config/claimJourneys";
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
  it("supports the required All Risk stolen classification without repeating the description",()=>{const draft=makeDraft({claimCategory:"all-risk",incidentType:"stolen",subJourney:"with-force"});expect(getIncident(draft)?.subOptions?.map(item=>item.label)).toEqual(["With Force","Without Force"]);expect(getActiveQuestions(draft).map(item=>item.id)).toEqual(["incidentDate","incidentTime","incidentLocation","description","itemCategory","policeContacted"])});
  it("offers a comprehensive All Risk item dropdown with an explicit fallback",()=>{const question=getActiveQuestions(makeDraft({claimCategory:"all-risk",incidentType:"lost"})).find(item=>item.id==="itemCategory");expect(question?.type).toBe("select");expect(question?.options).toEqual(allRiskItemOptions);expect(allRiskItemOptions.map(item=>item.label)).toEqual(expect.arrayContaining(["Mobile phone","Tablet","Laptop or notebook","Jewellery","Bicycle","Medical device or hearing aid","Other portable item"]));expect(allRiskItemOptions.at(-1)?.value).toBe("other-portable-item")});
  it.each(["mobile-phone","tablet","smartwatch-wearable","mobile-router"])("shows IMEI for the %s category",itemCategory=>{const questions=getActiveQuestions(makeDraft({claimCategory:"all-risk",incidentType:"lost",answers:{itemCategory}}));expect(questions.some(item=>item.id==="imeiNumber")).toBe(true)});
  it.each(["laptop","camera","jewellery","bicycle","other-portable-item"])("hides IMEI for the %s category",itemCategory=>{const questions=getActiveQuestions(makeDraft({claimCategory:"all-risk",incidentType:"lost",answers:{itemCategory}}));expect(questions.some(item=>item.id==="imeiNumber")).toBe(false)});
  it("shows and hides conditional police reference questions",()=>{const base=makeDraft({claimCategory:"motor",incidentType:"accident-collision",subJourney:"another-vehicle",answers:{policeContacted:"no"}});expect(getActiveQuestions(base).some(item=>item.id==="policeReference")).toBe(false);expect(getActiveQuestions({...base,answers:{policeContacted:"yes"}}).some(item=>item.id==="policeReference")).toBe(true)});
  it("uses the resultant-damage choice for geyser evidence without asking for another inventory",()=>{const draft=makeDraft({claimCategory:"geyser",incidentType:"burst",subJourney:"both"});expect(getActiveQuestions(draft).map(item=>item.id)).toEqual(["incidentDate","incidentTime","incidentLocation","description","waterIsolated"]);expect(getEvidenceRequirements(draft).map(item=>item.id)).toEqual(expect.arrayContaining(["building-damage","contents-damage","plumber-assessment"]))});
  it("keeps the windscreen journey concise and glass-specific",()=>{const draft=makeDraft({claimCategory:"windscreen",incidentType:"front-windscreen",subJourney:"chipped"});expect(getActiveQuestions(draft).map(item=>item.id)).toEqual(["incidentDate","incidentTime","incidentLocation","description","safeToDrive"]);expect(getEvidenceRequirements(draft).map(item=>item.id)).toEqual(["glass-photos"])});
  it("limits every quick-capture path to four follow-up essentials after the description",()=>{for(const journey of claimJourneys){for(const incident of journey.incidents){const questions=getActiveQuestions(makeDraft({claimCategory:journey.id,incidentType:incident.id,subJourney:incident.subOptions?.[0]?.value??""}));const descriptionIndex=questions.findIndex(item=>item.id==="description");expect(descriptionIndex,`${journey.label} / ${incident.label} should include a brief description`).toBeGreaterThanOrEqual(0);expect(questions.slice(descriptionIndex+1).length,`${journey.label} / ${incident.label} has too many follow-up questions`).toBeLessThanOrEqual(4)}}});
  it("validates active required questions and dynamic evidence only",()=>{const draft=makeDraft({claimCategory:"windscreen",policyId:"policy-motor-1",incidentType:"front-windscreen",subJourney:"chipped"});expect(validateStep(2,draft)).toHaveProperty("answers.incidentDate");expect(validateStep(3,draft)).toHaveProperty("evidence")});
  it("rejects future incident dates and unconfirmed typed locations",()=>{const draft=makeDraft({claimCategory:"all-risk",policyId:"policy-all-risk-1",incidentType:"lost",incidentDate:"2999-01-01",incidentLocationQuery:"Centurion",answers:{incidentDate:"2999-01-01",incidentLocation:"Centurion",description:"Lost while travelling",itemCategory:"Phone"}});expect(validateStep(2,draft)).toMatchObject({"answers.incidentDate":"Select a valid date that is not in the future.","answers.incidentLocation":"Select a suggested location or enter it manually."})});
});
