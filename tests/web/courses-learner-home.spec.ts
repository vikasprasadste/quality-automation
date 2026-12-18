import { expect, test } from "@playwright/test";

// Signed-in learner home of the course portal (WEB_BASE_URL/courses). Needs a synthetic learner
// account: COURSES_LEARNER_PHONE and COURSES_LEARNER_PASSWORD. Skips when either is missing.
const phone = process.env.COURSES_LEARNER_PHONE;
const password = process.env.COURSES_LEARNER_PASSWORD;

test("learner home loads and the category chips filter the picks", async ({ page, baseURL }) => {
  test.skip(!baseURL || !phone || !password, "WEB_BASE_URL, COURSES_LEARNER_PHONE or COURSES_LEARNER_PASSWORD is not configured");
  await page.goto("/courses/login");
  await page.getByLabel("Mobile number").fill(phone!);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: /log in/i }).click();
  await page.waitForURL(/\/courses\/?(\?.*)?$/);

  await expect(page.getByRole("heading", { level: 1, name: /^Welcome back/ })).toBeVisible();
  await expect(page.locator(".lhContinue")).toBeVisible();

  const chips = page.getByRole("group", { name: "Filter by category" }).getByRole("button");
  await expect(chips.first()).toBeVisible({ timeout: 15_000 });
  test.skip((await chips.count()) < 2, "The catalogue has no categorised items");
  await expect(chips.first()).toHaveAttribute("aria-pressed", "true");

  const chip = chips.nth(1);
  const label = (await chip.textContent())!.replace(/\s*\d+\s*$/, "").trim();
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/[?&]cat=/);
  const eyebrows = page.locator(".lhPickCat");
  await expect(eyebrows.first()).toBeVisible();
  for (const text of await eyebrows.allTextContents()) expect(text.trim().toLowerCase()).toBe(label.toLowerCase());

  await page.reload();
  await expect(page.getByRole("group", { name: "Filter by category" }).getByRole("button", { pressed: true })).toContainText(label);
});
