import { test, expect } from "@playwright/test";
import { telegramHref } from "../lib/site";
for (const theme of ["journal", "night"]) {
  test(`${theme}: структура и контакты`, async ({ page }) => {
    const errors: string[] = []; page.on("pageerror", error => errors.push(error.message)); page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto(`/lab/v4-${theme}`); await expect(page.locator("h1")).toHaveCount(1);
    for (const id of ["funnel", "works", "check", "prices", "steps", "about", "faq", "contact"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
    for (const [text, intent] of [['Получить 2 кадра бесплатно', 'trial'], ['Заказать главные фото', 'pack-cover'], ['Заказать воронку', 'pack-10'], ['Заказать воронку на 20 кадров', 'pack-20']] as const) { for (const link of await page.getByRole('link', { name: text, exact: true }).all()) expect(await link.getAttribute('href')).toBe(telegramHref(intent) ?? '#contact'); }
    for (const width of [375, 1440]) { await page.setViewportSize({ width, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy(); }
    expect(errors).toEqual([]);
  });
}
test('сообщения пакетов кодируются в адрес Telegram', () => { for (const intent of ['pack-cover', 'pack-10', 'pack-20'] as const) expect(telegramHref(intent, 'https://t.me/test_user')).toContain('text='); });
