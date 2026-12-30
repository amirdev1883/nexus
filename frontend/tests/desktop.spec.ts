import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("calendar deep link, reversible archive and compact dialog", async ({
  page,
}) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 640, height: 360 });
  await page.goto("http://127.0.0.1:18947/#Calendar");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("button", { name: "Add event" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill("Archive rehearsal");
  await dialog.getByLabel("Date").fill("2028-03-29");
  await dialog.getByLabel("Repeat").selectOption("Weekly");
  const bounds = await dialog.boundingBox();
  expect(bounds!.height).toBeLessThan(360);
  expect(bounds!.width).toBeLessThan(640);
  const scan = await new AxeBuilder({ page })
    .include("dialog[open]")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(scan.violations.map((v) => v.id)).toEqual([]);
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toHaveCount(0);
  await page.keyboard.press("Control+k");
  await dialog.getByLabel("Find").fill("Archive rehearsal");
  await dialog.getByRole("link", { name: /Archive rehearsal/ }).click();
  const located = page.locator(".located");
  await expect(located).toContainText("Archive rehearsal");
  await located.getByRole("button", { name: "Edit", exact: true }).click();
  await dialog.getByLabel("Archive").check();
  await dialog.getByRole("button", { name: "Save" }).click();
  await page.getByText(/Archived events/).click();
  await page.getByRole("button", { name: "Restore" }).first().click();
  await expect(
    page
      .locator(".line")
      .filter({ hasText: "Archive rehearsal" })
      .getByRole("button", { name: "Edit", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(located).toContainText("Archive rehearsal");
  expect(errors).toEqual([]);
});

test("progress rings, heatmap and knowledge map lead to evidence", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:18947/");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator(".ringLink")).toHaveCount(3);
  await expect(page.locator(".celebrate")).toHaveCount(0);
  await page.locator(".briefing a").filter({ hasText: "logged today" }).click();
  await page.locator(".tiles button").first().click();
  await page.getByLabel("Measure").selectOption("xp");
  await expect(page.locator(".bars [aria-pressed=true]")).toHaveCount(1);
  await page
    .locator(".knowledgeMap")
    .getByRole("button", { name: /Halves/ })
    .click();
  await page.getByRole("link", { name: "Review part →" }).click();
  await expect(page.getByRole("article").first()).toContainText(
    "A half is one of two",
  );
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Knowledge map" }),
  ).toBeVisible();
});
