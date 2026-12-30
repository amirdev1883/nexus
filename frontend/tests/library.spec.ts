import { test, expect } from "@playwright/test";
test("versioned material", async ({ page }) => {
  await page.goto("http://127.0.0.1:18947/#Subjects");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  const form = page.getByRole("dialog");
  const add = async (button: string, value: string) => {
    await page.getByRole("button", { name: button }).last().click();
    await form.getByLabel("Title").fill(value);
    await form.getByText("Save", { exact: true }).click();
    await expect(form).toHaveCount(0);
  };
  const title = "Fractions " + Date.now();
  await add("Add subject", "Mathematics");
  await add("Add part", title);
  await page.getByRole("button", { name: title }).click();
  await page.getByRole("button", { name: "Add material" }).click();
  await form.getByLabel("Title").fill("Example");
  await form
    .getByLabel("Text or transcript")
    .fill("Half equals one of two equal portions.");
  await form
    .getByLabel("Optional HTTPS source")
    .fill("https://example.org/halves");
  await form.getByText("Save", { exact: true }).click();
  await expect(page.getByText("Example · ready")).toBeVisible();
  await page.getByRole("button", { name: "Write summary" }).click();
  await form
    .getByLabel("Summary")
    .fill("Two equal parts\n\n|Fraction|Decimal|\n|---|---|\n|1/2|0.5|");
  await form.getByLabel("Diagram").fill("Whole -> Half\nWhole -> Other half");
  await form.getByText("Save", { exact: true }).click();
  await expect(
    page.getByRole("article").filter({ hasText: "Two equal parts" }),
  ).toBeVisible();
  await page.getByText("Material 1 · Example").click();
  await expect(
    page.getByText("Half equals one of two equal portions."),
  ).toBeVisible();
  await page.getByText("Material 1 · Example").click();
  await page.getByText("Example · ready").click();
  await expect(page.getByRole("link", { name: /Open source/ })).toHaveAttribute(
    "href",
    "https://example.org/halves",
  );
  await expect(
    page.getByText("Half equals one of two equal portions."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Edit summary" }).click();
  await form.getByLabel("Summary").fill("A second version");
  await form.getByText("Save", { exact: true }).click();
  await expect(
    page.getByRole("article").filter({ hasText: "A second version" }),
  ).toBeVisible();
  await page.getByText("Summary v1").click();
  await expect(
    page.getByRole("article").filter({ hasText: "Two equal parts" }),
  ).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByText("Other half", { exact: true })).toHaveCount(2);
  await page.screenshot({ path: "/tmp/nexus-qa/library.png" });
  await page.getByRole("button", { name: "Edit part" }).click();
  await form.getByLabel("Archive").check();
  await form.getByText("Save", { exact: true }).click();
  await expect(page.getByRole("button", { name: title })).toHaveCount(0);
  await page.getByLabel("Include archived").check();
  await page.getByRole("button", { name: title }).click();
  await expect(page.getByText(/Archived. Restore/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Add material" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Edit part" }).click();
  await form.getByLabel("Archive").uncheck();
  await form.getByText("Save", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Add material" }),
  ).toBeVisible();
});
