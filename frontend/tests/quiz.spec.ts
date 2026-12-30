import { test, expect } from "@playwright/test";
test("persist answer, re-open and save", async ({ page }) => {
  await page.goto("http://127.0.0.1:18947/#Quizzes");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  await expect(page.getByText("Half of ten.")).toBeVisible();
  await page.getByLabel("5", { exact: true }).check();
  await page.getByLabel("Help used").selectOption("Independent");
  await page.getByRole("button", { name: "Submit answer" }).click();
  await expect(page.getByText("Correct", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Save question" }).click();
  await expect(page.getByText("Remove bookmark")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Results · 100%")).toBeVisible();
  await expect(page.getByText("Self-reported · Independent")).toBeVisible();
  await expect(
    page.getByText(/At submission · 100% · 1 of 1 graded/),
  ).toBeVisible();
  await page.getByText("Review original summary and sources").click();
  await expect(page.getByRole("article").first()).toBeVisible();
  await expect(page.getByText(/15 XP earned/)).toBeVisible();
  await page.screenshot({ path: "/tmp/nexus-qa/quiz.png" });
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Achievements" })
    .click();
  const badge = (name: string) =>
    page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name, exact: true }) });
  await badge("Trailblazer")
    .getByText(/View evidence/)
    .click();
  await badge("Trailblazer").getByRole("link").first().click();
  await expect(page.getByLabel("Measure")).toHaveValue("xp");
  await expect(page.getByText("review · 15 XP")).toBeVisible();
  await page.goBack();
  await badge("Scholar")
    .getByText(/View evidence/)
    .click();
  await badge("Scholar").getByRole("link").first().click();
  await expect(page.getByText("Half of ten.")).toBeVisible();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Analytics" })
    .click();
  await page.getByText(/1 graded assessment/).click();
  await page.getByRole("link", { name: "Open assessment →" }).click();
  await expect(page.getByText("Half of ten.")).toBeVisible();
  await expect(page.getByText("Results · 100%")).toBeVisible();
  await page
    .getByRole("link", { name: "Saved Questions", exact: true })
    .click();
  await expect(page.getByText("Half of ten.").first()).toBeVisible();
});
