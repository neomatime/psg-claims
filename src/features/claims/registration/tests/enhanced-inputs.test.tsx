import {act,cleanup,fireEvent,render,screen} from "@testing-library/react";
import {useState} from "react";
import {afterEach,describe,expect,it,vi} from "vitest";
import type {IncidentLocation,LocationSuggestion} from "../types/incidentLocation";
import type {PlacesClient} from "../services/googlePlacesService";
import {parseAddressComponents,PlacesServiceError} from "../services/googlePlacesService";
import {requestCurrentCoordinates} from "../services/locationService";
import {DateSelector} from "../components/inputs/DateSelector";
import {TimeSelector} from "../components/inputs/TimeSelector";
import {AddressAutocomplete} from "../components/location/AddressAutocomplete";
import {formatDateOnly,isAllowedIncidentDate,isFutureIncidentTime,parseDateOnly,toDateOnly,todayDateOnly,yesterdayDateOnly} from "../utils/dateTime";
import {emptyRegistrationDraft} from "../state/claim-registration.store";
import {clearDraft,loadDraft,saveDraft} from "../state/claim-registration.persistence";

afterEach(()=>{cleanup();vi.useRealTimers();vi.restoreAllMocks()});

describe("incident date selector",()=>{
  it("stores today as a local date-only ISO value",()=>{const onChange=vi.fn();render(<DateSelector label="When did it happen?" value="" onChange={onChange}/>);fireEvent.click(screen.getByRole("button",{name:"When did it happen?"}));fireEvent.click(screen.getByRole("button",{name:"Today"}));fireEvent.click(screen.getByRole("button",{name:"Confirm"}));expect(onChange).toHaveBeenCalledWith(todayDateOnly())});
  it("stores yesterday without a timezone conversion",()=>{const value=yesterdayDateOnly(new Date(2026,7,29,0,15));expect(value).toBe("2026-08-28");expect(toDateOnly(parseDateOnly(value)!)).toBe(value);expect(formatDateOnly(value)).toContain("28 August 2026")});
  it("blocks future and invalid dates",()=>{expect(isAllowedIncidentDate("2026-08-30",{now:new Date(2026,7,29,12)})).toBe(false);expect(isAllowedIncidentDate("2026-02-30",{now:new Date(2026,7,29,12)})).toBe(false);expect(isAllowedIncidentDate("2026-08-29",{now:new Date(2026,7,29,12)})).toBe(true)});
  it("cancels without replacing an existing selection",()=>{const onChange=vi.fn();render(<DateSelector label="When did it happen?" value="2026-08-20" onChange={onChange}/>);fireEvent.click(screen.getByRole("button",{name:"When did it happen?"}));fireEvent.click(screen.getByRole("button",{name:"Today"}));fireEvent.click(screen.getByRole("button",{name:"Cancel"}));expect(onChange).not.toHaveBeenCalled()});
});

describe("incident time selector",()=>{
  it("confirms a 24-hour approximate time",()=>{const onChange=vi.fn();render(<TimeSelector label="Approximately what time?" value={null} precision={null} incidentDate="2026-08-20" onChange={onChange}/>);fireEvent.click(screen.getByRole("button",{name:"Approximately what time?"}));fireEvent.change(screen.getByLabelText("Hour"),{target:{value:"14"}});fireEvent.change(screen.getByLabelText("Minute"),{target:{value:"30"}});fireEvent.click(screen.getByRole("button",{name:"Confirm"}));expect(onChange).toHaveBeenCalledWith("14:30","approximate")});
  it("supports an explicit unknown time",()=>{const onChange=vi.fn();render(<TimeSelector label="Approximately what time?" value={null} precision={null} incidentDate="2026-08-20" onChange={onChange}/>);fireEvent.click(screen.getByRole("button",{name:"Approximately what time?"}));fireEvent.click(screen.getByRole("button",{name:"I’m not sure"}));fireEvent.click(screen.getByRole("button",{name:"Confirm"}));expect(onChange).toHaveBeenCalledWith(null,"unknown")});
  it("handles midnight, midday and future-today rules",()=>{const now=new Date(2026,7,29,12,0);expect(isFutureIncidentTime("00:00","2026-08-29",now)).toBe(false);expect(isFutureIncidentTime("12:00","2026-08-29",now)).toBe(false);expect(isFutureIncidentTime("12:05","2026-08-29",now)).toBe(true);expect(isFutureIncidentTime("23:59","2026-08-28",now)).toBe(false)});
});

const selectedLocation:IncidentLocation={formattedAddress:"1 Main Road, Centurion, South Africa",placeId:"place-1",latitude:-25.86,longitude:28.19,city:"Centurion",province:"Gauteng",country:"South Africa",countryCode:"ZA",entryMethod:"google_places"};
const suggestion:LocationSuggestion={id:"place-1",primaryText:"1 Main Road",secondaryText:"Centurion, South Africa",matchedText:"Main"};
function makeClient(overrides:Partial<PlacesClient>={}):PlacesClient{return {isConfigured:()=>true,createSessionToken:vi.fn(async()=>"session"),search:vi.fn(async()=>[suggestion]),select:vi.fn(async()=>selectedLocation),reverseGeocode:vi.fn(async()=>({...selectedLocation,entryMethod:"current_location"} as IncidentLocation)),...overrides}}

function AddressHarness({client}:{client:PlacesClient}){const [query,setQuery]=useState("Main");const [location,setLocation]=useState<IncidentLocation|null>(null);return <AddressAutocomplete label="Where did it happen?" query={query} location={location} onQueryChange={setQuery} onSelect={value=>{setLocation(value);setQuery(value.formattedAddress)}} placesClient={client}/>}

describe("incident address input",()=>{
  it("debounces autocomplete and selects structured place data",async()=>{
    vi.useFakeTimers();const client=makeClient();render(<AddressHarness client={client}/>);
    expect(client.search).not.toHaveBeenCalled();
    await act(async()=>{await vi.advanceTimersByTimeAsync(300)});
    expect(client.search).toHaveBeenCalledWith("Main","session");
    await act(async()=>{fireEvent.click(screen.getByRole("option").querySelector("button")!);await Promise.resolve()});
    expect(screen.getByText("1 Main Road, Centurion, South Africa")).toBeInTheDocument();expect(client.select).toHaveBeenCalled();
  });
  it("ignores a stale response after the query changes",async()=>{vi.useFakeTimers();let resolveFirst:(value:LocationSuggestion[])=>void=()=>undefined;const client=makeClient({search:vi.fn((input:string,token:unknown)=>{void input;void token;return new Promise<LocationSuggestion[]>(resolve=>{resolveFirst=resolve})})});const {rerender}=render(<AddressAutocomplete label="Where did it happen?" query="Main" location={null} onQueryChange={vi.fn()} onSelect={vi.fn()} placesClient={client}/>);await vi.advanceTimersByTimeAsync(300);rerender(<AddressAutocomplete label="Where did it happen?" query="Church" location={null} onQueryChange={vi.fn()} onSelect={vi.fn()} placesClient={client}/>);resolveFirst([suggestion]);await vi.advanceTimersByTimeAsync(300);expect(screen.queryByRole("option")).not.toBeInTheDocument()});
  it("shows empty and API failure states without losing manual fallback",async()=>{vi.useFakeTimers();const client=makeClient({search:vi.fn(async()=>{throw new PlacesServiceError("service","failed")})});render(<AddressHarness client={client}/>);await act(async()=>{await vi.advanceTimersByTimeAsync(300)});expect(screen.getByText(/couldn’t load location suggestions/)).toBeInTheDocument();expect(screen.getByRole("button",{name:/Enter it manually/})).toBeVisible()});
  it("parses inconsistent Google address components into structured fields",()=>{const parsed=parseAddressComponents({formattedAddress:"12 Main Road, Centurion, 0157, South Africa",placeId:"abc",location:{lat:()=>-25.86,lng:()=>28.19},components:[{longText:"12",types:["street_number"]},{longText:"Main Road",types:["route"]},{longText:"Centurion",types:["locality"]},{longText:"Gauteng",types:["administrative_area_level_1"]},{longText:"South Africa",shortText:"ZA",types:["country"]}],entryMethod:"google_places"});expect(parsed).toMatchObject({placeId:"abc",streetNumber:"12",route:"Main Road",city:"Centurion",province:"Gauteng",countryCode:"ZA",latitude:-25.86,longitude:28.19})});
  it("supports the manual location fallback",async()=>{render(<AddressHarness client={makeClient()}/>);fireEvent.click(screen.getByRole("button",{name:/Enter it manually/}));fireEvent.change(screen.getByLabelText("Address or location description"),{target:{value:"Near the R21 off-ramp"}});fireEvent.change(screen.getByLabelText("Suburb or town"),{target:{value:"Centurion"}});fireEvent.click(screen.getByRole("button",{name:"Use this location"}));expect(await screen.findByText(/Near the R21 off-ramp, Centurion/)).toBeVisible();expect(screen.getByText("Manually entered location")).toBeVisible()});
});

describe("current location service",()=>{
  it("returns device coordinates after permission succeeds",async()=>{Object.defineProperty(navigator,"geolocation",{configurable:true,value:{getCurrentPosition:(success:PositionCallback)=>success({coords:{latitude:-25.86,longitude:28.19,accuracy:50}} as GeolocationPosition)}});await expect(requestCurrentCoordinates()).resolves.toEqual({latitude:-25.86,longitude:28.19,accuracy:50})});
  it("returns the calm permission-denied message",async()=>{Object.defineProperty(navigator,"geolocation",{configurable:true,value:{getCurrentPosition:(_success:PositionCallback,error:PositionErrorCallback)=>error({code:1,PERMISSION_DENIED:1,POSITION_UNAVAILABLE:2,TIMEOUT:3,message:"denied"})}});await expect(requestCurrentCoordinates()).rejects.toThrow("Location access is unavailable. Search for the incident location instead.")});
});

describe("enhanced incident draft persistence",()=>{
  it("restores date, time precision and structured location",()=>{const clientId="enhanced-input-test";const draft={...emptyRegistrationDraft,incidentDate:"2026-08-28",incidentTime:"14:30",incidentTimePrecision:"approximate" as const,incidentLocation:selectedLocation,incidentLocationQuery:selectedLocation.formattedAddress,answers:{incidentDate:"2026-08-28",incidentTime:"14:30",incidentLocation:selectedLocation.formattedAddress}};saveDraft(clientId,draft);expect(loadDraft(clientId)).toMatchObject({incidentDate:"2026-08-28",incidentTime:"14:30",incidentTimePrecision:"approximate",incidentLocation:{placeId:"place-1",latitude:-25.86,longitude:28.19}});clearDraft(clientId)});
});
