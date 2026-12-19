import { expect, test } from "@playwright/test";

test("shows the five-column board and dummy cards", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Product Launch" })).toBeVisible();
  await expect(page.locator(".column")).toHaveCount(5);
  await expect(page.getByText("Landing page refresh")).toBeVisible();
});

test("renames a column", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Backlog" }).click();
  const input = page.getByLabel("Column title");
  await input.fill("Ideas");
  await input.press("Enter");
  await expect(page.getByRole("button", { name: "Ideas" })).toBeVisible();
});

test("adds and deletes a card", async ({ page }) => {
  await page.goto("/");
  await page.locator(".column").first().getByRole("button", { name: "Add card" }).click();
  await page.getByLabel("Title").fill("New project task");
  await page.getByLabel("Details").fill("A useful task description");
  await page.getByRole("button", { name: "Add card" }).last().click();
  await expect(page.getByText("New project task")).toBeVisible();

  await page.getByText("New project task").hover();
  await page.getByRole("button", { name: "Delete New project task", exact: true }).click();
  await expect(page.getByText("New project task")).not.toBeVisible();
});

test("drags a card to another column", async ({ page }) => {
  await page.goto("/");
  const source = page.getByText("Landing page refresh");
  const target = page.locator(".column").nth(1);
  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) throw new Error("Drag elements are not visible");
  await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(sourceBox.x + 20, sourceBox.y + 30, { steps: 5 });
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + 150, { steps: 12 });
  await page.mouse.up();
  await expect(target.getByText("Landing page refresh")).toBeVisible();
});
