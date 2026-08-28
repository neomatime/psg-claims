import {render,screen} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {describe,expect,it} from "vitest";
import {AuthProvider} from "../../features/authentication";
import {AuthGuard} from "./guards";
describe("AuthGuard",()=>{it("does not render protected content for signed-out users",()=>{render(<MemoryRouter><AuthProvider><AuthGuard><p>protected</p></AuthGuard></AuthProvider></MemoryRouter>);expect(screen.queryByText("protected")).not.toBeInTheDocument()})});
