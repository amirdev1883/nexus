import { test, expect } from "@playwright/test";
test("offline practice after reviewing a version", async ({ page }) => {
  await page.goto("http://127.0.0.1:18947/#Revision");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  await page.getByRole("button", { name: "Review summary" }).first().click();
  await page.getByRole("button", { name: "Write a practice question" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Question").fill("One plus one?");
  await dialog.getByLabel("Accepted answer").fill("two");
  await dialog.getByLabel("Explanation").fill("Count twice.");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("One plus one?")).toBeVisible();
  await page.getByRole("textbox", { name: "Answer" }).fill(" TWO ");
  await page.getByText("Submit answer", { exact: true }).click();
  await expect(page.getByText("Results · 100%")).toBeVisible();
  await expect(
    page.getByText("Practice · No XP or mastery change"),
  ).toBeVisible();
  await expect(page.getByText("Count twice.")).toBeVisible();
});
