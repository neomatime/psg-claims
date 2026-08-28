import type {Policy} from "../../entities/policy";
export const policies:Policy[]=[
 {id:"policy-all-risk-1",number:"2468",description:"All Risk",clientId:"client-neo",insuredItem:"Portable personal items",status:"active",premium:"R214.00 monthly",cover:"Specified personal items",excess:"As scheduled",documents:[{id:"doc-all-risk",name:"All Risk schedule",date:"1 July 2026",size:"612 KB"}]},
 {id:"policy-motor-1",number:"4821",description:"Personal motor",clientId:"client-neo",insuredItem:"Renault Clio V",status:"active",premium:"R1 284.00 monthly",cover:"Comprehensive",excess:"R5 000",documents:[{id:"doc-policy",name:"Policy schedule",date:"1 July 2026",size:"824 KB"},{id:"doc-wording",name:"Policy wording",date:"1 July 2026",size:"1.4 MB"}]},
 {id:"policy-home-1",number:"7354",description:"Home contents",clientId:"client-neo",insuredItem:"Centurion, Gauteng",status:"active",premium:"R486.00 monthly",cover:"Contents comprehensive",excess:"R2 500",documents:[{id:"doc-home",name:"Policy schedule",date:"10 January 2026",size:"740 KB"}]},
];
