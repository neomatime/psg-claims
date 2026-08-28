import {useParams} from "react-router-dom";
import type {UserRole} from "../../../entities/user";
import {useAuth} from "../../authentication";
import {ClaimRegistrationScreen} from "./ClaimRegistrationScreen";
import {ClaimRegistrationProvider} from "./state/claim-registration.store";
export function ClaimRegistrationRoute({actorRole}:{actorRole:UserRole}){const {clientId}=useParams();const {user}=useAuth();const resolvedClientId=actorRole==="client"?user!.id:(clientId??"client-neo");return <ClaimRegistrationProvider registrationContext={{actorRole,clientId:resolvedClientId,initiatedByUserId:user!.id}}><ClaimRegistrationScreen/></ClaimRegistrationProvider>}
