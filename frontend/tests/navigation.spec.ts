import { test, expect } from "@playwright/test";
test("workspace navigation and evidence", async ({ page }) => {
  test.setTimeout(45000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.setViewportSize({ width: 1480, height: 940 });
  await page.goto("http://127.0.0.1:18947/");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  await expect(page.getByRole("navigation")).toBeVisible();
  for (const link of await page.locator("nav a").all()) {
    const name = (await link.getAttribute("aria-label")) ?? "";
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(page.locator("h1").first()).toContainText(
      name === "Dashboard" ? "Welcome" : name,
    );
    if (name === "Analytics")
      await page.locator(".bars button").first().click();
    await page.screenshot({
      path: "/tmp/nexus-qa/" + name.replaceAll(" ", "-") + ".png",
    });
  }
  expect(errors).toEqual([]);
});
