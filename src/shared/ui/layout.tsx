import type {ReactNode} from "react";
import {Link,useLocation} from "react-router-dom";
import {useAuth} from "../../features/authentication/auth.store";
import {resolveNaturalBackPath} from "../navigation/naturalBack";
import {Icon} from "./Icon";
export function InitialsAvatar({initials}:{initials:string}){return <span className="avatar" aria-label={`${initials} profile`}>{initials}</span>}
export function AppHeader({title,back=true,backTo,backLabel="Go to parent screen",initials}:{title:string;back?:boolean;backTo?:string;backLabel?:string;initials?:string}){const {pathname}=useLocation();const {user}=useAuth();const resolved=initials??(user?.role==="advisor"?"LN":"NM");const profilePath=user?.role==="advisor"?"/advisor/profile":"/client/profile";const parentPath=backTo??resolveNaturalBackPath(pathname,user?.role);const backControl=back?<Link className="header-icon" to={parentPath} aria-label={backLabel}><Icon name="arrow-left"/></Link>:<span/>;return <header className="app-header">{backControl}<strong>{title}</strong><Link className="profile-link" to={profilePath} aria-label="Open profile and account"><InitialsAvatar initials={resolved}/></Link></header>}
export function PageBackground({children,className=""}:{children:ReactNode;className?:string}){return <main className={`page-background ${className}`}><div className="page-content">{children}</div></main>}
export function PublicHeader({onAsk}:{onAsk:()=>void}){return <header className="public-header"><img src="/psg-logo-white.png" width="2079" height="756" alt="PSG" decoding="async"/><button type="button" className="public-help-button" onClick={onAsk}>Ask PSG</button></header>}
export function ClientHomeHeader(){return <header className="client-home-header"><img src="/psg-logo-white.png" width="2079" height="756" alt="PSG" decoding="async"/><Link className="profile-link" to="/client/profile" aria-label="Open profile and account"><InitialsAvatar initials="NM"/></Link></header>}
export function SecurityFooter({advisor=false}:{advisor?:boolean}){return <footer className="security-footer"><Icon name="shield"/>{advisor?"Advisor access is securely protected.":"Your information is securely protected."}</footer>}
