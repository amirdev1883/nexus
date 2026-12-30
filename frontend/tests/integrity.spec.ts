import { expect, test, type Page } from "@playwright/test";

async function enter(page: Page, route: string) {
  await page.goto("http://127.0.0.1:18947/#" + route);
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  await expect(page.getByRole("navigation")).toBeVisible();
}

test("settings cannot silently overwrite a newer tab", async ({
  page,
  context,
}) => {
  await enter(page, "Settings");
  const second = await context.newPage();
  await second.goto("http://127.0.0.1:18947/#Settings");
  await second.getByLabel("Display name").fill("Stale");
  await page.getByText("Background activity", { exact: true }).click();
  await page.getByLabel("Pause subscribed news").check();
  await page.getByText("Private profile").click();
  await page.getByLabel("Background and commitments").fill("Synthetic profile");
  await page.getByLabel("Encrypted backup interval").selectOption("12");
  await page.getByLabel("Allow local plaintext").uncheck();
  await page.getByText("Save preferences").click();
  await expect(page.getByText("Preferences saved.")).toBeVisible();
  await second.getByText("Save preferences").click();
  await expect(second.getByRole("alert")).toContainText("changed");
  await second.reload();
  await expect(second.getByLabel("Display name")).not.toHaveValue("Stale");
  await second.getByText("Background activity", { exact: true }).click();
  await expect(second.getByLabel("Pause subscribed news")).toBeChecked();
  await second.getByText("Private profile").click();
  await expect(second.getByLabel("Background and commitments")).toHaveValue(
    "Synthetic profile",
  );
  await expect(second.getByLabel("Encrypted backup interval")).toHaveValue(
    "12",
  );
  await expect(second.getByLabel("Allow local plaintext")).not.toBeChecked();
});

test("archive and restore a task and keep a timer across navigation", async ({
  page,
}) => {
  await enter(page, "Daily%20Planner");
  await page.getByRole("button", { name: "Add task" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill("Lab notes");
  await dialog.getByText("Save", { exact: true }).click();
  const row = page
    .locator(".line")
    .filter({ has: page.getByRole("heading", { name: "Lab notes" }) });
  await row.getByText("Options").click();
  await row.getByText("Archive", { exact: true }).click();
  await page.getByText("Archived tasks and routines").click();
  await page.getByRole("button", { name: "Restore" }).first().click();
  await expect(page.getByLabel("Complete Lab notes")).toBeVisible();
  await page.getByRole("link", { name: "Dashboard" }).click();
  await expect(page.getByText("Last seven days")).toBeVisible();
  await page.getByLabel("Focus minutes").fill("20");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Reset", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
});
