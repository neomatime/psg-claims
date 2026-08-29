export type IncidentTimePrecision="exact"|"approximate"|"unknown";
export type IncidentLocationEntryMethod="google_places"|"current_location"|"manual";
export type IncidentLocation={formattedAddress:string;placeId:string|null;latitude:number|null;longitude:number|null;streetNumber?:string;route?:string;suburb?:string;city?:string;municipality?:string;province?:string;postalCode?:string;country?:string;countryCode?:string;entryMethod:IncidentLocationEntryMethod};
export type LocationSuggestion={id:string;primaryText:string;secondaryText:string;matchedText?:string;providerData?:unknown};
export type ManualLocationInput={address:string;suburb:string;province:string;country:string};
