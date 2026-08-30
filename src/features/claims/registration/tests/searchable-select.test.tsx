import {cleanup,fireEvent,render,screen,waitFor} from "@testing-library/react";
import {afterEach,describe,expect,it,vi} from "vitest";
import {SearchableSelectField} from "../components/inputs/SearchableSelectField";

const options=[{value:"mobile-phone",label:"Mobile phone"},{value:"laptop",label:"Laptop or notebook"},{value:"jewellery",label:"Jewellery"}];
afterEach(cleanup);

describe("SearchableSelectField",()=>{
  it("filters options, supports arrow-key focus, and selects an item",async()=>{
    const onChange=vi.fn();
    render(<SearchableSelectField label="What item is affected?" value="" options={options} onChange={onChange}/>);
    fireEvent.click(screen.getByRole("button",{name:/What item is affected/i}));
    const search=screen.getByPlaceholderText("Search items");
    await waitFor(()=>expect(search).toHaveFocus());
    fireEvent.change(search,{target:{value:"mobile"}});
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.keyDown(search,{key:"ArrowDown"});
    const option=screen.getByRole("option",{name:"Mobile phone"});
    expect(option).toHaveFocus();
    fireEvent.click(option);
    expect(onChange).toHaveBeenCalledWith("mobile-phone");
  });

  it("exposes validation through the trigger and an announced message",()=>{
    render(<SearchableSelectField label="What item is affected?" value="" options={options} error="Complete this field to continue." onChange={()=>undefined}/>);
    expect(screen.getByRole("button",{name:/What item is affected/i})).toHaveAttribute("aria-invalid","true");
    expect(screen.getByRole("alert")).toHaveTextContent("Complete this field to continue.");
  });
});
