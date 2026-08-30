import {expect,test,type Page} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function signIn(page:Page){
  await page.goto("/sign-in");
  await page.getByLabel("Email address").fill("client@example.test");
  await page.getByLabel("Password").fill("test-password");
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await expect(page).toHaveURL(/\/client\/home$/);
}

async function openAllRiskDetails(page:Page){
  await page.evaluate(()=>localStorage.removeItem("psg-claims.registration.client-neo"));
  await page.goto("/client/claims/register/policy");
  await page.getByRole("group",{name:"Claim category"}).getByRole("radio",{name:/^All Risk/}).check();
  await page.getByRole("group",{name:"Select the insured item or policy"}).getByRole("radio",{name:/All Risk/}).check();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.getByRole("group",{name:"All Risk incident"}).getByRole("radio",{name:/^Lost/}).check();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Tell us the essentials"})).toBeVisible();
}

test("mobile details guide focus, offer a searchable item picker, and keep concierge clear of content",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await signIn(page);
  await openAllRiskDetails(page);

  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await expect(page.getByRole("alert").filter({hasText:"Check these details"})).toBeVisible();
  await expect(page.getByRole("button",{name:"When did it happen?"})).toBeFocused();

  const itemTrigger=page.getByRole("button",{name:/What item is affected/});
  await itemTrigger.click();
  const search=page.getByPlaceholder("Search items");
  await expect(search).toBeFocused();
  await search.fill("mobile phone");
  await expect(page.getByText("1 item",{exact:true})).toBeVisible();
  await search.press("ArrowDown");
  await expect(page.getByRole("option",{name:"Mobile phone"})).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(itemTrigger).toContainText("Mobile phone");
  await expect(itemTrigger).toBeFocused();
  await expect(page.getByLabel("IMEI number (if available)")).toBeVisible();

  const accessibility=await new AxeBuilder({page}).analyze();
  expect(accessibility.violations,accessibility.violations.map(item=>`${item.id}: ${item.help}`).join(", ")).toEqual([]);

  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  const footer=page.locator(".security-footer");
  const concierge=page.getByRole("button",{name:"Open PSG Claims Concierge"});
  const [footerBox,conciergeBox]=await Promise.all([footer.boundingBox(),concierge.boundingBox()]);
  expect(footerBox).not.toBeNull();
  expect(conciergeBox).not.toBeNull();
  expect((footerBox?.y??0)+(footerBox?.height??0)+8).toBeLessThanOrEqual(conciergeBox?.y??0);
});

test("searchable item dialog has screen-reader semantics and no contrast violations",async({page})=>{
  await page.setViewportSize({width:320,height:720});
  await signIn(page);
  await openAllRiskDetails(page);
  await page.getByRole("button",{name:/What item is affected/}).click();
  const dialog=page.getByRole("dialog",{name:"Choose what item is affected?"});
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button",{name:"Open PSG Claims Concierge"})).toBeHidden();
  await expect(dialog.getByRole("listbox",{name:"What item is affected?"})).toBeVisible();
  await expect(dialog.getByRole("option")).toHaveCount(19);
  const accessibility=await new AxeBuilder({page}).analyze();
  expect(accessibility.violations,accessibility.violations.map(item=>`${item.id}: ${item.help}`).join(", ")).toEqual([]);
  const widths=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
  expect(widths.scroll).toBeLessThanOrEqual(widths.client);
});

test("date and time selector actions stay inside a short phone viewport",async({page})=>{
  await page.setViewportSize({width:390,height:740});
  await signIn(page);
  await openAllRiskDetails(page);

  for(const selector of ["When did it happen?","Approximately what time?"]){
    await page.getByRole("button",{name:selector}).click();
    const dialog=page.getByRole("dialog",{name:selector==="When did it happen?"?"Select incident date":"Select approximate time"});
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button",{name:"Cancel"})).toBeVisible();
    await expect(dialog.getByRole("button",{name:"Confirm"})).toBeVisible();
    await expect.poll(()=>dialog.evaluate(element=>Math.ceil(element.getBoundingClientRect().bottom))).toBeLessThanOrEqual(741);
    const geometry=await dialog.evaluate(element=>{const rect=element.getBoundingClientRect();return{top:rect.top,bottom:rect.bottom,viewport:window.innerHeight}});
    expect(geometry.top).toBeGreaterThanOrEqual(0);
    expect(geometry.bottom).toBeLessThanOrEqual(geometry.viewport+1);
    await dialog.getByRole("button",{name:new RegExp(`^Close ${selector==="When did it happen?"?"Select incident date":"Select approximate time"}$`)}).click();
  }
});
