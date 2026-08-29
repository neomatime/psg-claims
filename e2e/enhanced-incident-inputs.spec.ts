import {expect,test,type Page} from "@playwright/test";

async function signIn(page:Page,role:"client"|"advisor"){
  await page.goto("/sign-in");
  if(role==="advisor")await page.getByRole("button",{name:"Advisor",exact:true}).click();
  await page.getByLabel("Email address").fill(`${role}@example.test`);
  await page.getByLabel("Password").fill("test-password");
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await expect(page).toHaveURL(new RegExp(`/${role}/home$`));
}

test("enhanced incident inputs persist for Client and Adviser journeys",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await signIn(page,"client");
  await page.evaluate(()=>localStorage.removeItem("psg-claims.registration.client-neo"));
  await page.goto("/client/claims/register/policy");
  await page.getByRole("group",{name:"Claim category"}).getByRole("radio",{name:/^All Risk/}).check();
  await page.getByRole("group",{name:"Select the insured item or policy"}).getByRole("radio",{name:/All Risk/}).check();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
  await page.getByRole("group",{name:"All Risk incident"}).getByRole("radio",{name:/^Lost/}).check();
  await page.getByRole("button",{name:"Continue",exact:true}).click();

  await page.getByRole("button",{name:"When did it happen?"}).click();
  await page.getByRole("button",{name:"Today"}).click();
  await page.getByRole("button",{name:"Confirm"}).click();
  await page.getByRole("button",{name:"Approximately what time?"}).click();
  await page.getByRole("button",{name:"I’m not sure"}).click();
  await page.getByRole("button",{name:"Confirm"}).click();
  await page.getByRole("combobox",{name:"Where did it happen?"}).fill("Centurion Gauteng");
  await page.getByRole("button",{name:/Enter it manually/}).click();
  await page.getByLabel("Suburb or town").fill("Centurion");
  await page.getByLabel("Province or region").fill("Gauteng");
  await page.getByRole("button",{name:"Use this location"}).click();
  await page.getByRole("button",{name:"Save and continue later"}).click();

  await page.goto("/client/claims/register/people");
  await expect(page.getByRole("button",{name:"When did it happen?"})).toContainText(new Intl.DateTimeFormat("en-ZA",{day:"numeric",month:"long",year:"numeric"}).format(new Date()));
  await expect(page.getByRole("button",{name:"Approximately what time?"})).toContainText("Time unknown");
  await expect(page.getByText(/Centurion Gauteng, Centurion, Gauteng/)).toBeVisible();

  await signIn(page,"advisor");
  await page.goto("/advisor/clients/client-neo/claims/register/people");
  await expect(page.getByRole("button",{name:"Approximately what time?"})).toContainText("Time unknown");
  await expect(page.getByText("Manually entered location")).toBeVisible();
});
