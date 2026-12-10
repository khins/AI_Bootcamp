import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => { await page.goto("/"); });

test("shows one five-column board with sample cards and no page overflow", async ({ page }, testInfo) => {
  await expect(page.getByRole("heading", { name: "Good things take shape." })).toBeVisible();
  await expect(page.locator(".column")).toHaveCount(5);
  await expect(page.locator("article.card")).toHaveCount(8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.screenshot({ path: `test-results/board-${testInfo.project.name}.png`, fullPage: true });
});

test("renames with Enter, cancels with Escape, rejects blank names", async ({ page }) => {
  await page.getByRole("button", { name: "Rename Ideas", exact: true }).click();
  await page.getByRole("textbox", { name: "Column name" }).fill("Backlog");
  await page.getByRole("textbox", { name: "Column name" }).press("Enter");
  await expect(page.getByRole("button", { name: "Rename Backlog", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Rename Backlog", exact: true }).click();
  await page.getByRole("textbox", { name: "Column name" }).fill("Cancelled");
  await page.getByRole("textbox", { name: "Column name" }).press("Escape");
  await expect(page.getByRole("button", { name: "Rename Backlog", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Rename Backlog", exact: true }).click();
  await page.getByRole("textbox", { name: "Column name" }).fill("   ");
  await page.getByRole("textbox", { name: "Column name" }).press("Enter");
  await expect(page.getByRole("button", { name: "Rename Backlog", exact: true })).toBeVisible();
});

test("adds a card to a specific column and deletes it", async ({ page }) => {
  await page.getByRole("button", { name: "Add card to In review", exact: true }).click();
  await page.getByLabel("Title", { exact: true }).fill("Ship the prototype");
  await page.getByLabel("Details (optional)").fill("Review every interaction.");
  await page.getByRole("dialog").getByRole("button", { name: "Add card", exact: true }).click();
  const column = page.getByTestId("column-review");
  await expect(column.getByRole("heading", { name: "Ship the prototype" })).toBeVisible();
  await expect(column.getByText("Review every interaction.")).toBeVisible();
  await column.getByRole("button", { name: "Delete Ship the prototype", exact: true }).focus();
  await column.getByRole("button", { name: "Delete Ship the prototype", exact: true }).click();
  await expect(column.getByRole("heading", { name: "Ship the prototype" })).toHaveCount(0);
});

test("validates title and supports a title-only card", async ({ page }) => {
  await page.getByRole("button", { name: "New card", exact: true }).click();
  const submit = page.getByRole("dialog").getByRole("button", { name: "Add card", exact: true });
  await expect(submit).toBeDisabled();
  await page.getByLabel("Title", { exact: true }).fill("   ");
  await expect(submit).toBeDisabled();
  await page.getByLabel("Title", { exact: true }).fill("Just a title");
  await submit.click();
  await expect(page.getByTestId("column-ideas").getByRole("heading", { name: "Just a title" })).toBeVisible();
});

test("cancel and Escape close the dialog without adding cards", async ({ page }) => {
  await page.getByRole("button", { name: "New card", exact: true }).click();
  await page.getByLabel("Title", { exact: true }).fill("Do not add");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "New card", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("article.card")).toHaveCount(8);
});

test("reload resets changes", async ({ page }) => {
  await page.getByRole("button", { name: "Delete Start with the bigger picture", exact: true }).focus();
  await page.getByRole("button", { name: "Delete Start with the bigger picture", exact: true }).click();
  await expect(page.locator("article.card")).toHaveCount(7);
  await page.reload();
  await expect(page.locator("article.card")).toHaveCount(8);
});

test("moves cards with pointer drag into an empty column", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "Desktop pointer test; mobile uses keyboard test and touch coverage separately.");
  const target = page.getByTestId("column-done");
  await target.getByRole("button", { name: "Delete Make a little space for good work", exact: true }).focus();
  await target.getByRole("button", { name: "Delete Make a little space for good work", exact: true }).click();
  await expect(target.getByText("Room for your next idea.")).toBeVisible();
  const handle = await page.getByRole("button", { name: "Move Start with the bigger picture", exact: true }).boundingBox();
  const drop = await target.boundingBox();
  if (!handle || !drop) throw new Error("Missing drag targets");
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + 15, handle.y + 10, { steps: 5 });
  await page.mouse.move(drop.x + drop.width / 2, drop.y + 150, { steps: 25 });
  await page.mouse.up();
  await expect(target.getByRole("heading", { name: "Start with the bigger picture" })).toBeVisible();
  await expect(page.getByTestId("column-ideas").getByRole("heading", { name: "Start with the bigger picture" })).toHaveCount(0);
});

test("supports keyboard drag and cancellation", async ({ page }) => {
  const handle = page.getByRole("button", { name: "Move Start with the bigger picture", exact: true });
  await handle.focus(); await page.keyboard.press("Space");
  for (let i = 0; i < 11; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(page.getByTestId("column-planned").getByRole("heading", { name: "Start with the bigger picture" })).toBeVisible();
  await page.getByRole("button", { name: "Move Start with the bigger picture", exact: true }).focus();
  await page.keyboard.press("Space"); await page.keyboard.press("ArrowRight"); await page.keyboard.press("Escape");
  await expect(page.getByTestId("column-planned").getByRole("heading", { name: "Start with the bigger picture" })).toBeVisible();
});

test("has no browser errors during basic interactions", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  await page.reload();
  await page.getByRole("button", { name: "New card", exact: true }).click();
  await page.getByRole("button", { name: "Close dialog", exact: true }).click();
  expect(errors).toEqual([]);
});

test("moves a card with touch input", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Touch emulation is exercised in the mobile project.");
  const handle = await page.getByRole("button", { name: "Move Start with the bigger picture", exact: true }).boundingBox();
  const target = await page.getByTestId("column-planned").boundingBox();
  if (!handle || !target) throw new Error("Missing touch targets");
  const session = await context.newCDPSession(page);
  const x = handle.x + handle.width / 2;
  const y = handle.y + handle.height / 2;
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let step = 1; step <= 12; step++) {
    await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + (Math.min(target.x + 70, 390) - x) * step / 12, y }] });
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(page.getByTestId("column-planned").getByRole("heading", { name: "Start with the bigger picture" })).toBeAttached();
});
