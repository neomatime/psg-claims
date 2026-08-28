import type {ReactNode} from "react";
import {AuthProvider} from "../../features/authentication";
import {PrototypeDataProvider} from "./PrototypeDataProvider";
export function AppProviders({children}:{children:ReactNode}){return <AuthProvider><PrototypeDataProvider>{children}</PrototypeDataProvider></AuthProvider>}
