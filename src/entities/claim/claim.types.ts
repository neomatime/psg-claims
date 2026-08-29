export type ClaimStatus = "draft"|"submitted"|"assessment"|"completed";
import type {ClaimActivity,EvidenceItem,Person} from "../prototype";
import type {IncidentLocation,IncidentTimePrecision} from "./incident-location.types";
export type Claim = {id:string;claimNumber:string;clientId:string;policyId:string;incidentType:string;insuredItem:string;incidentDate:string;status:ClaimStatus|"action-required"|"approved"|"repairs";stage:"submitted"|"assessment"|"repairs"|"complete";latestUpdate:string;activities:ClaimActivity[]};
export type ClaimRegistrationContext = {actorRole:"client"|"advisor";clientId:string;policyId?:string;initiatedByUserId:string};
export type RegistrationAnswer=string|string[]|boolean;
export type RegistrationDraft={policyId:string;claimCategory:string;incidentType:string;subJourney:string;answers:Record<string,RegistrationAnswer>;primaryIncidentType:string;secondaryIncidentType:string;incidentDate:string;incidentTime:string|null;incidentTimePrecision:IncidentTimePrecision|null;incidentLocation:IncidentLocation|null;incidentLocationQuery:string;description:string;wasDriving:boolean;anotherVehicle:boolean;injured:boolean;reportedToPolice:boolean;policeCaseNumber:string;driveable:boolean;people:Person[];evidence:EvidenceItem[];declarationAccepted:boolean;consentAccepted:boolean;contactPreference:"email-sms"|"email";lastStep:number};
