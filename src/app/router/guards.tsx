import type {ReactNode} from "react";
import {Navigate} from "react-router-dom";
import type {UserRole} from "../../entities/user";
import {useAuth} from "../../features/authentication";
export function AuthGuard({children}:{children:ReactNode}){return useAuth().user?children:<Navigate to="/sign-in" replace/>}
export function RoleGuard({role,children}:{role:UserRole;children:ReactNode}){const {user}=useAuth();return user?.role===role?children:<Navigate to={user?`/${user.role}/home`:"/sign-in"} replace/>}
