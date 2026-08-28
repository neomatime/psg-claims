import {expect,test,type Page} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function signIn(page:Page,role:"client"|"advisor"){
  await page.goto("/sign-in");
  if(role==="advisor")await page.getByRole("button",{name:"Advisor",exact:true}).click();
  await page.getByLabel("Email address").fill(`${role}@example.test`);
  await page.getByLabel("Password").fill("test-password");
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await expect(page).toHaveURL(new RegExp(`/${role}/home$`));
}

test("concierge offers role-aware navigation actions",async({page})=>{
  await signIn(page,"client");
  await page.getByRole("button",{name:"Open PSG Claims Concierge"}).click();
  let dialog=page.getByRole("dialog",{name:"PSG Claims Concierge"});
  await expect(dialog.getByText("Hi Neo, I’m your Claims Concierge.")).toBeVisible();
  await expect(dialog.getByRole("button",{name:"Register a new claim"})).toBeVisible();
  await dialog.getByRole("button",{name:"Continue a claim"}).click();
  await expect(page).toHaveURL(/\/client\/claims\/drafts$/);

  await signIn(page,"advisor");
  await page.getByRole("button",{name:"Open PSG Claims Concierge"}).click();
  dialog=page.getByRole("dialog",{name:"PSG Claims Concierge"});
  await expect(dialog.getByText("Hi Lerato, I’m your Claims Concierge.")).toBeVisible();
  await expect(dialog.getByRole("button",{name:"Find a client"})).toBeVisible();
  await expect(dialog.getByRole("button",{name:"Message a client"})).toBeVisible();
});

test("conversation survives navigation and marks a reply unread after minimizing",async({page})=>{
  await signIn(page,"client");
  await page.getByRole("button",{name:"Open PSG Claims Concierge"}).click();
  let dialog=page.getByRole("dialog",{name:"PSG Claims Concierge"});
  const composer=dialog.getByPlaceholder("Ask about your claim…");
  await composer.fill("What documents do I need?");
  await composer.press("Enter");
  await dialog.getByRole("button",{name:"Minimize Claims Concierge"}).click();
  await expect(page.getByLabel("New concierge message")).toBeVisible();
  await page.goto("/client/claims");
  await page.getByRole("button",{name:"Open PSG Claims Concierge"}).click();
  dialog=page.getByRole("dialog",{name:"PSG Claims Concierge"});
  await expect(dialog.getByText(/Evidence section shows/)).toBeVisible();
  await expect(page.getByLabel("New concierge message")).toHaveCount(0);
});

test("composer supports multiline input and concierge dialog has no axe violations",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await signIn(page,"client");
  await page.getByRole("button",{name:"Open PSG Claims Concierge"}).click();
  const dialog=page.getByRole("dialog",{name:"PSG Claims Concierge"});
  const composer=dialog.getByPlaceholder("Ask about your claim…");
  await composer.fill("First line\nSecond line");
  await expect(composer).toHaveValue("First line\nSecond line");
  const results=await new AxeBuilder({page}).analyze();
  expect(results.violations,results.violations.map(item=>item.id).join(", ")).toEqual([]);
});
