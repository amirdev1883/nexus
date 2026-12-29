import { test, expect } from "@playwright/test";
test("plan and correct", async ({ page }) => {
  await page.goto("http://127.0.0.1:18947/");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  const name = "Practice " + Date.now();
  await page.getByRole("button", { name: "Add task" }).click();
  const form = page.getByRole("dialog");
  await form.getByLabel("Title").fill(name);
  await form.getByText("Save", { exact: true }).click();
  await page.getByLabel("Complete " + name).click();
  await expect(page.getByLabel("Undo " + name)).toBeVisible();
  await page.screenshot({ path: "/tmp/nexus-qa/dashboard.png" });
  await page.getByLabel("Undo " + name).click();
  await expect(page.getByLabel("Complete " + name)).toBeVisible();
});
