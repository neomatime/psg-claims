import {describe,expect,it} from "vitest";
import {getConciergeSuggestions,getMockConciergeResponse,routeContext} from "./concierge.config";
import type {ConciergeContext} from "./concierge.types";

const context=(patch:Partial<ConciergeContext>):ConciergeContext=>({persona:"client",currentScreen:"Claim registration",...patch});

describe("Claims Concierge mock context",()=>{
 it("suggests resultant-damage help for a geyser journey",()=>expect(getConciergeSuggestions(context({claimType:"Geyser",stage:"Details"})).map(item=>item.label)).toContain("What does resultant damage mean?"));
 it("returns journey-specific Motor evidence guidance",()=>expect(getMockConciergeResponse("What documents do I need?",context({claimType:"Motor",incidentType:"Accident / Collision",subJourney:"Another Vehicle",stage:"Evidence"}))).toContain("third-party details"));
 it("keeps responses neutral about submission",()=>expect(getMockConciergeResponse("What happens after I submit?",context({}))).toContain("does not make a coverage decision"));
 it("offers role-specific advisor actions",()=>expect(getConciergeSuggestions(context({persona:"advisor",currentScreen:"Home"})).map(item=>item.label)).toEqual(["Find a client","Register a claim for a client","Track a client claim","Message a client"]));
 it("derives selected claim and outstanding-action context from the route",()=>expect(routeContext("/client/claims/claim-9184/action-required")).toMatchObject({currentScreen:"Claim details",selectedClaimId:"claim-9184",hasOutstandingAction:true}));
});
