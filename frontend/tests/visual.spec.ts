import { test, expect } from "@playwright/test";
test("keyboard palette and optional effects", async ({ page }) => {
  await page.goto("http://127.0.0.1:18947/#Settings");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  await page.getByLabel("Optional 3D effects").check();
  await page.getByLabel("Animation quality").selectOption("Eco");
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(page.getByText("Preferences saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Animation quality")).toHaveValue("Eco");
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Find").fill("Mentor");
  await dialog.getByText("AI Mentor").click();
  await expect(page.getByText("Study conversation")).toBeVisible();
  if (
    await page.evaluate(
      () => !!document.createElement("canvas").getContext("webgl2"),
    )
  ) {
    await expect(page.locator("canvas")).toBeVisible();
    await page.screenshot({ path: "/tmp/nexus-qa/orb.png" });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.getByLabel("Message")).toBeVisible();
});
