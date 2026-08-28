import {describe,expect,it} from "vitest";
import {getConciergeSuggestions,getMockConciergeResponse,type ConciergeContext} from "./concierge.config";

const context=(patch:Partial<ConciergeContext>):ConciergeContext=>({persona:"client",currentScreen:"Claim registration",...patch});

describe("Claims Concierge mock context",()=>{
 it("suggests resultant-damage help for a geyser journey",()=>expect(getConciergeSuggestions(context({claimType:"Geyser",stage:"Details"}))).toContain("What does resultant damage mean?"));
 it("returns journey-specific Motor evidence guidance",()=>expect(getMockConciergeResponse("What documents do I need?",context({claimType:"Motor",incidentType:"Accident / Collision",subJourney:"Another Vehicle",stage:"Evidence"}))).toContain("third-party details"));
 it("keeps responses neutral about submission",()=>expect(getMockConciergeResponse("What happens after I submit?",context({}))).toContain("does not make a coverage decision"));
});
