import { test, expect } from "@playwright/test";
test("reading, private excerpts, and disabled AI preserve the current page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1190, height: 760 });
  await page.goto("http://127.0.0.1:18947/#Revision");
  await page.getByLabel("Username").fill("demo");
  await page.getByLabel("Password").fill("fixture");
  await page.getByText("Sign in", { exact: true }).click();
  await page.getByRole("button", { name: "Review summary" }).first().click();
  await page.getByRole("button", { name: "Discuss with mentor" }).click();
  await page.getByLabel("Included excerpt").fill("An example");
  await page.getByLabel("Follow-up question").fill("What does this mean?");
  await page.getByRole("button", { name: "Send to mentor" }).click();
  await expect(page.getByRole("alert")).toContainText("Sharing disabled");
  await expect(page.getByLabel("Follow-up question")).toHaveValue(
    "What does this mean?",
  );
  await page.getByRole("button", { name: "Close discussion" }).click();
  await page
    .getByRole("button", { name: "Finish review and generate quiz" })
    .click();
  await page.getByRole("dialog").getByText("Save", { exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "Sharing disabled for quiz",
  );
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("heading", { name: "Revision", exact: true }),
  ).toBeVisible();
});
