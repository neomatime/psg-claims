import {Link,Outlet} from "react-router-dom";
import type {UserRole} from "../../entities/user";
import {useAuth} from "../../features/authentication";
export function PortalLayout({role}:{role:UserRole}){const {user,signOut}=useAuth();return <><header><Link to={`/${role}`} className="brand">PSG <span>CLAIMS</span></Link><nav><span>{user?.name}</span><button className="link-button" onClick={signOut}>Sign out</button></nav></header><Outlet/></>}
