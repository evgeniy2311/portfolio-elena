import { expect, test, type Page } from "@playwright/test";
import { go } from "./helpers/navigation";

/*
 * Политика CTA: отдельной секции пробы нет; липкая панель «2 кадра бесплатно» уже 1024 px
 * появляется после блока услуг (на архиве и кейсе — после первого экрана) и скрыта, пока виден
 * первый экран или контакты. Скрытая панель недоступна для Tab.
 */

const bar = (page: Page) => page.locator("[data-mobile-cta]");
const narrow = (page: Page) => (page.viewportSize()?.width ?? 0) < 1024;

async function scrollTo(page: Page, y: number) {
  await settleScroll(page);
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  const landed = await page.evaluate(() => ({ y: window.scrollY, max: document.documentElement.scrollHeight - window.innerHeight }));
  expect(Math.abs(landed.y - Math.min(Math.max(y, 0), landed.max))).toBeLessThanOrEqual(1);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

/** Ждёт, пока плавная прокрутка (html scroll-behavior: smooth, например от фокуса при Tab) закончится. */
async function settleScroll(page: Page) {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  let previous = -1;
  await expect
    .poll(async () => {
      const y = await page.evaluate(() => window.scrollY);
      const stable = y === previous;
      previous = y;
      return stable;
    }, { intervals: [120] })
    .toBe(true);
}

async function expectHidden(page: Page) {
  await expect(bar(page)).toBeHidden();
  await expect.poll(() => bar(page).evaluate((element) => getComputedStyle(element).visibility === "hidden" || getComputedStyle(element).display === "none")).toBe(true);
}

for (const route of ["/works", "/works/burgundy-coat-city"]) {
  test(`${route}: панель после первого экрана, скрыта при контактах`, async ({ page }) => {
    await go(page, route);
    await expect(page.locator("html")).toHaveAttribute("data-cta", /show|hide/);
    if (!narrow(page)) {
      await expect(bar(page)).toBeHidden();
      return;
    }
    await expectHidden(page);
    const firstBottom = await page.locator("[data-first-screen]").evaluate((element) => element.getBoundingClientRect().bottom + window.scrollY);
    await scrollTo(page, firstBottom + 20);
    await expect(bar(page)).toBeVisible();
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expectHidden(page);
  });
}

