import type {IncidentLocation,LocationSuggestion} from "../types/incidentLocation";

type GoogleAddressComponent={longText?:string;shortText?:string;long_name?:string;short_name?:string;types?:string[]};
type GoogleLatLng={lat:number|(()=>number);lng:number|(()=>number)};
type GooglePlace={id?:string;formattedAddress?:string;displayName?:string;location?:GoogleLatLng;addressComponents?:GoogleAddressComponent[];fetchFields:(request:{fields:string[]})=>Promise<void>};
type GooglePrediction={placeId?:string;mainText?:{toString:()=>string};secondaryText?:{toString:()=>string};text?:{toString:()=>string};toPlace:()=>GooglePlace};
type GoogleSuggestion={placePrediction?:GooglePrediction};
type PlacesLibrary={AutocompleteSessionToken:new()=>unknown;AutocompleteSuggestion:{fetchAutocompleteSuggestions:(request:Record<string,unknown>)=>Promise<{suggestions:GoogleSuggestion[]}>}};
type GeocodingLibrary={Geocoder:new()=>{geocode:(request:{location:{lat:number;lng:number}})=>Promise<{results:Array<{place_id?:string;formatted_address?:string;address_components?:GoogleAddressComponent[];geometry?:{location?:GoogleLatLng}}>}>}};
type GoogleMapsNamespace={importLibrary:(name:string)=>Promise<unknown>};

export type GooglePlacesConfig={apiKey:string;countryCode:string;language:string;region:string};
export type PlacesClient={isConfigured:()=>boolean;createSessionToken:()=>Promise<unknown>;search:(input:string,sessionToken:unknown)=>Promise<LocationSuggestion[]>;select:(suggestion:LocationSuggestion)=>Promise<IncidentLocation>;reverseGeocode:(latitude:number,longitude:number)=>Promise<IncidentLocation>};

export class PlacesServiceError extends Error{
  constructor(public code:"configuration"|"offline"|"timeout"|"rate_limit"|"service",message:string){super(message);this.name="PlacesServiceError"}
}

export function getGooglePlacesConfig():GooglePlacesConfig{
  return {apiKey:import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim()??"",countryCode:(import.meta.env.VITE_GOOGLE_PLACES_COUNTRY??"ZA").trim().toUpperCase(),language:(import.meta.env.VITE_GOOGLE_PLACES_LANGUAGE??"en-ZA").trim(),region:(import.meta.env.VITE_GOOGLE_PLACES_REGION??"ZA").trim().toLowerCase()};
}

let loaderPromise:Promise<GoogleMapsNamespace>|null=null;
function mapsNamespace(){return (window as unknown as {google?:{maps?:GoogleMapsNamespace}}).google?.maps}

function loadGoogleMaps(apiKey:string){
  const existing=mapsNamespace();
  if(existing)return Promise.resolve(existing);
  if(loaderPromise)return loaderPromise;
  loaderPromise=new Promise<GoogleMapsNamespace>((resolve,reject)=>{
    const callback=`__psgMapsReady${Date.now()}`;
    const scoped=window as unknown as Record<string,unknown>;
    const cleanup=()=>{delete scoped[callback]};
    const timeout=window.setTimeout(()=>{cleanup();loaderPromise=null;reject(new PlacesServiceError("timeout","Google Maps took too long to load."))},10000);
    scoped[callback]=()=>{window.clearTimeout(timeout);cleanup();const maps=mapsNamespace();if(maps)resolve(maps);else reject(new PlacesServiceError("service","Google Maps did not initialise."))};
    const script=document.createElement("script");
    script.id="psg-google-maps";
    script.async=true;
    script.src=`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&loading=async&v=weekly&callback=${callback}&auth_referrer_policy=origin`;
    script.onerror=()=>{window.clearTimeout(timeout);cleanup();loaderPromise=null;reject(new PlacesServiceError("service","Google Maps could not be loaded."))};
    document.head.append(script);
  });
  return loaderPromise;
}

const componentText=(component:GoogleAddressComponent)=>component.longText??component.long_name??"";
const componentShort=(component:GoogleAddressComponent)=>component.shortText??component.short_name??"";
const findComponent=(components:GoogleAddressComponent[],types:string[])=>components.find(component=>types.some(type=>component.types?.includes(type)));
const coordinate=(value:number|(()=>number)|undefined)=>typeof value==="function"?value():typeof value==="number"?value:null;

export function parseAddressComponents({formattedAddress,placeId,location,components,entryMethod}:{formattedAddress:string;placeId?:string|null;location?:GoogleLatLng;components?:GoogleAddressComponent[];entryMethod:IncidentLocation["entryMethod"]}):IncidentLocation{
  const values=components??[];
  const street=findComponent(values,["street_number"]);const route=findComponent(values,["route"]);const suburb=findComponent(values,["sublocality_level_1","sublocality","neighborhood"]);const city=findComponent(values,["locality","postal_town"]);const municipality=findComponent(values,["administrative_area_level_2"]);const province=findComponent(values,["administrative_area_level_1"]);const postalCode=findComponent(values,["postal_code"]);const country=findComponent(values,["country"]);
  return {formattedAddress,placeId:placeId??null,latitude:coordinate(location?.lat),longitude:coordinate(location?.lng),streetNumber:street?componentText(street):undefined,route:route?componentText(route):undefined,suburb:suburb?componentText(suburb):undefined,city:city?componentText(city):undefined,municipality:municipality?componentText(municipality):undefined,province:province?componentText(province):undefined,postalCode:postalCode?componentText(postalCode):undefined,country:country?componentText(country):undefined,countryCode:country?componentShort(country).toUpperCase():undefined,entryMethod};
}

function serviceError(reason:unknown){
  const message=reason instanceof Error?reason.message:String(reason);
  if(/quota|rate|resource_exhausted/i.test(message))return new PlacesServiceError("rate_limit","Location search is temporarily busy.");
  if(/api.?key|referer|referrer|billing|not authorized|denied/i.test(message))return new PlacesServiceError("configuration","Google Places is not configured correctly.");
  return reason instanceof PlacesServiceError?reason:new PlacesServiceError("service","We couldn’t load location suggestions.");
}

function withTimeout<T>(request:Promise<T>,milliseconds=8000){return new Promise<T>((resolve,reject)=>{const timer=window.setTimeout(()=>reject(new PlacesServiceError("timeout","The location request took too long.")),milliseconds);request.then(value=>{window.clearTimeout(timer);resolve(value)},reason=>{window.clearTimeout(timer);reject(reason)})})}

export class GooglePlacesClient{
  constructor(private config=getGooglePlacesConfig()){}
  isConfigured(){return Boolean(this.config.apiKey)}
  private async maps(){if(!this.config.apiKey)throw new PlacesServiceError("configuration","Google Places is not configured.");if(!navigator.onLine)throw new PlacesServiceError("offline","Location search is unavailable while offline.");return loadGoogleMaps(this.config.apiKey)}
  async createSessionToken(){const maps=await this.maps();const library=await maps.importLibrary("places") as PlacesLibrary;return new library.AutocompleteSessionToken()}
  async search(input:string,sessionToken:unknown):Promise<LocationSuggestion[]>{
    try{
      const maps=await this.maps();const library=await maps.importLibrary("places") as PlacesLibrary;
      const {suggestions}=await withTimeout(library.AutocompleteSuggestion.fetchAutocompleteSuggestions({input,sessionToken,includedRegionCodes:this.config.countryCode?[this.config.countryCode.toLowerCase()]:undefined,language:this.config.language,region:this.config.region}));
      return suggestions.flatMap(item=>{const prediction=item.placePrediction;if(!prediction)return[];const primary=prediction.mainText?.toString()??prediction.text?.toString()??"Location";return [{id:prediction.placeId??primary,primaryText:primary,secondaryText:prediction.secondaryText?.toString()??"",matchedText:input,providerData:prediction}]});
    }catch(reason){throw serviceError(reason)}
  }
  async select(suggestion:LocationSuggestion):Promise<IncidentLocation>{
    try{
      const prediction=suggestion.providerData as GooglePrediction|undefined;if(!prediction)throw new PlacesServiceError("service","The selected location is unavailable.");const place=prediction.toPlace();await withTimeout(place.fetchFields({fields:["id","formattedAddress","location","addressComponents","displayName"]}));
      return parseAddressComponents({formattedAddress:place.formattedAddress??place.displayName??suggestion.primaryText,placeId:place.id??prediction.placeId,location:place.location,components:place.addressComponents,entryMethod:"google_places"});
    }catch(reason){throw serviceError(reason)}
  }
  async reverseGeocode(latitude:number,longitude:number):Promise<IncidentLocation>{
    try{
      const maps=await this.maps();const {Geocoder}=await maps.importLibrary("geocoding") as GeocodingLibrary;const {results}=await withTimeout(new Geocoder().geocode({location:{lat:latitude,lng:longitude}}));const result=results[0];if(!result)throw new PlacesServiceError("service","No address was found for your current location.");return parseAddressComponents({formattedAddress:result.formatted_address??"Current location",placeId:result.place_id,location:result.geometry?.location??{lat:latitude,lng:longitude},components:result.address_components,entryMethod:"current_location"});
    }catch(reason){throw serviceError(reason)}
  }
}
