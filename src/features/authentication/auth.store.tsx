import {createContext,useContext,useState,type ReactNode} from "react";
import type {AuthUser,UserRole} from "../../entities/user";
type AuthValue={user:AuthUser|null;signIn:(role:UserRole)=>void;signOut:()=>void};
const AuthContext=createContext<AuthValue|null>(null);
export function AuthProvider({children}:{children:ReactNode}){const [user,setUser]=useState<AuthUser|null>(()=>{try{const value=sessionStorage.getItem("psg-claims.user");return value?JSON.parse(value) as AuthUser:null}catch{return null}});const signIn=(role:UserRole)=>{const next={id:role==="client"?"client-neo":"advisor-ln",name:role==="client"?"Neo M.":"Lerato N.",role} satisfies AuthUser;setUser(next);sessionStorage.setItem("psg-claims.user",JSON.stringify(next))};const signOut=()=>{setUser(null);sessionStorage.removeItem("psg-claims.user")};return <AuthContext.Provider value={{user,signIn,signOut}}>{children}</AuthContext.Provider>}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error("useAuth must be used within AuthProvider");return value}
