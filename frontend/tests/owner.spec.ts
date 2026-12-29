import { test, expect } from "@playwright/test";
test("private owner session", async ({ page }) => {
  await page.goto("http://127.0.0.1:18947/");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.screenshot({ path: "/tmp/nexus-qa/login.png" });
  await page.getByText("Sign in", { exact: true }).click();
  await page.goto("http://127.0.0.1:18947/#Settings");
  await page.getByLabel("Daily reset").fill("05:15");
  await page.getByLabel(/Available study minutes/).fill("25");
  await page.getByText("Save preferences").click();
  await expect(page.getByText("Preferences saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel(/Available study minutes/)).toHaveValue("25");
  await expect(page.getByLabel("Daily reset")).toHaveValue("05:15");
  await page.screenshot({ path: "/tmp/nexus-qa/settings.png" });
  await page.getByTitle("Sign out").click();
  await expect(page.getByLabel("Username")).toBeVisible();
});
