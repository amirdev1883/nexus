import { test, expect } from "@playwright/test";
test("goals, commitments, challenge log and private memory", async ({
  page,
}) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:18947/#Main%20Goal");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  const form = page.getByRole("dialog");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const add = async (name: string, fields: Record<string, string>) => {
    await button(name).first().click();
    for (const [label, text] of Object.entries(fields)) {
      const input = form.getByLabel(label);
      if (label === "Study subject") await input.selectOption({ label: text });
      else if (label === "Assistance") await input.selectOption(text);
      else await input.fill(text);
    }
    await form.getByText("Save", { exact: true }).click();
    await expect(form).toHaveCount(0);
  };
  const visit = (pageName: string) =>
    page.getByRole("link", { name: pageName, exact: true }).first().click();
  await add("Add goal", { Title: "Study systems" });
  await add("Add step", { Title: "Read the guide" });
  if (
    await page.evaluate(
      () => !!document.createElement("canvas").getContext("webgl2"),
    )
  ) {
    await visit("Settings");
    await page.getByLabel("Optional 3D effects").check();
    await page.getByLabel("Reduce motion").uncheck();
    await button("Save preferences").click();
    await expect(page.getByText("Preferences saved.")).toBeVisible();
    await visit("Main Goal");
    await page.locator(".visual").first().scrollIntoViewIfNeeded();
    await page
      .getByLabel("Inspect milestone")
      .first()
      .selectOption({ label: "Read the guide" });
    await button("Show open step").click();
    await expect(button("Complete Read the guide").first()).toBeFocused();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("canvas")).toHaveCount(0);
  }
  await button("Complete Read the guide").first().press("Enter");
  await expect(button("Undo Read the guide").first()).toBeVisible();
  await add("Quick report", {
    "Activity or lesson": "Read chapter one",
    Minutes: "30",
    "Study subject": "Arithmetic",
  });
  await visit("Analytics");
  await page.getByText("Arithmetic · 30 min").click();
  await expect(
    page.getByText("Read chapter one · 30 min · Arithmetic"),
  ).toBeVisible();
  await visit("Side Goals");
  await add("Add goal", { Title: "Learn a language" });
  await button("Promote").last().click();
  await visit("Daily Planner");
  await add("Add routine", { Title: "Study day" });
  await visit("Calendar");
  await add("Add event", { Title: "Study group" });
  await expect(page.getByText(/Study group/).first()).toBeVisible();
  await visit("CTF Progress");
  await add("Add challenge", {
    Title: "Log review",
    Category: "Defensive",
    Difficulty: "Easy",
    Platform: "Practice",
    Assistance: "Independent",
    Minutes: "15",
  });
  await expect(page.getByText("Log review")).toBeVisible();
  await visit("AI Mentor");
  await button("Memory").click();
  await add("Add memory", { Remember: "Prefer worked examples" });
  await expect(
    page.locator(".line").filter({ hasText: "Prefer worked examples" }).first(),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("dashboard layout and compact laptop view persist", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 780 });
  await page.goto("http://127.0.0.1:18947/#Settings");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  await page.getByText("Arrange dashboard widgets").click();
  await page.getByLabel("Timer width").selectOption("Hidden");
  await page.getByLabel("Plan width").selectOption("Full row");
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.getByText("Preferences saved.")).toBeVisible();
  await page.reload();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Dashboard" })
    .click();
  await expect(page.getByText("Today's plan")).toBeVisible();
  await expect(page.getByText("Focus timer")).toHaveCount(0);
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBeTruthy();
});
