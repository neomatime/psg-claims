export type ConciergePersona="client"|"advisor"|"guest";

export type ConciergeJourneyContext={
  persona?:ConciergePersona;
  claimType?:string;
  incidentType?:string;
  subJourney?:string;
  stage?:string;
  selectedClient?:boolean;
  selectedClientId?:string;
  selectedClaimId?:string;
  hasOutstandingAction?:boolean;
};

export type ConciergeContext=ConciergeJourneyContext&{persona:ConciergePersona;currentScreen:string};

export type ConciergeSuggestion={id:string;label:string;kind:"question"|"navigate";prompt?:string;to?:string};

export type ConciergeMessage={id:number;role:"user"|"assistant";text:string;createdAt:number};
