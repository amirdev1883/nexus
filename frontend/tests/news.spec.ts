import { test, expect } from "@playwright/test";

test("browse a saved brief without provider access", async ({ page }) => {
  await page.goto("http://127.0.0.1:18947/#News");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  await expect(page.getByText("Observatory opens")).toBeVisible();
  await expect(
    page.getByRole("link", { name: /A new telescope ·/ }),
  ).toHaveAttribute("href", "https://example.org/observatory");
  await page
    .getByRole("button", { name: "Prioritize and group coverage" })
    .click();
  await expect(page.getByRole("alert")).toContainText("Sharing disabled");
  await page.getByRole("button", { name: "Save article" }).click();
  await expect(page.getByRole("button", { name: "Unsave" })).toBeVisible();
  await page.reload();
  await page.getByLabel("Article filter").selectOption("Saved");
  await page.getByPlaceholder("Filter interests").fill("other, telescope");
  await expect(page.getByRole("button", { name: "Unsave" })).toBeVisible();
  await page.getByRole("button", { name: "Mark read" }).click();
  await expect(page.getByRole("button", { name: "Mark unread" })).toBeVisible();
  await page.getByLabel("Article filter").selectOption("Unread");
  await expect(page.getByText(/No matching articles/)).toBeVisible();
});
