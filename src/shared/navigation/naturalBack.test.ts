import {describe,expect,it} from "vitest";
import {resolveNaturalBackPath} from "./naturalBack";

describe("resolveNaturalBackPath",()=>{
  it.each([
    ["/client/profile","/client/home"],
    ["/client/privacy","/client/profile"],
    ["/client/policies/policy-motor-1","/client/policies"],
    ["/client/claims/claim-9184","/client/claims"],
    ["/client/claims/claim-9184/documents/upload","/client/claims/claim-9184/documents"],
    ["/client/claims/claim-9184/decision","/client/claims/claim-9184"],
    ["/client/claims/claim-9184/review/outcome","/client/claims/claim-9184/review"],
    ["/client/messages/claim-9184","/client/messages"],
    ["/advisor/profile","/advisor/home"],
    ["/advisor/clients/client-neo","/advisor/clients"],
    ["/advisor/claims/claim-9184","/advisor/claims"],
    ["/advisor/claims/claim-9184/request-information","/advisor/claims/claim-9184"],
    ["/advisor/messages/claim-9184","/advisor/messages"],
  ])("maps %s to %s",(pathname,expected)=>expect(resolveNaturalBackPath(pathname)).toBe(expected));
});
