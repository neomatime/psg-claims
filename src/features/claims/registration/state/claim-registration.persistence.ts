import type {RegistrationDraft} from "../../../../entities/claim";
const prefix="psg-claims.registration";
export const draftKey=(clientId:string)=>`${prefix}.${clientId}`;
export function loadDraft(clientId:string):RegistrationDraft|null{try{const value=localStorage.getItem(draftKey(clientId));return value?JSON.parse(value) as RegistrationDraft:null}catch{return null}}
export function saveDraft(clientId:string,draft:RegistrationDraft){localStorage.setItem(draftKey(clientId),JSON.stringify(draft))}
export function clearDraft(clientId:string){localStorage.removeItem(draftKey(clientId))}
