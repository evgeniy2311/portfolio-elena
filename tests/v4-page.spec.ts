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
for (const theme of ["journal", "night"]) {
  test(`${theme}: акценты и порядок на телефоне`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/lab/v4-${theme}`);
    const about = page.locator('#about');
    const heading = await about.locator('h2').boundingBox();
    const portrait = await about.locator('img').boundingBox();
    const text = await about.getByText('Больше пяти лет', { exact: false }).boundingBox();
    expect(heading!.y).toBeLessThan(portrait!.y);
    expect(portrait!.y).toBeLessThan(text!.y);
    await expect(page.locator('[data-footer-name]')).toHaveAttribute('aria-hidden', 'true');
    expect(await about.getByText('5+', { exact: true }).evaluate(el => getComputedStyle(el).fontSize)).toBe('56px');
  });
}
