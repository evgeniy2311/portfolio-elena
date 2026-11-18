import { test, expect } from '@playwright/test';
import { ribbonItems } from '../components/v4/page/data/showcase';
for (const theme of ['journal', 'night']) {
  test(`${theme}: разделы и лента`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/lab/v4-${theme}`);
    for (const id of ['funnel', 'works', 'check']) await expect(page.locator(`#${id}`)).toHaveCount(1);
    await expect(page.locator('#funnel [data-filled="true"]')).toHaveCount(5);
    await expect(page.locator('#funnel img')).toHaveCount(5);
    for (const text of ['Главный кадр: цвет и силуэт видны в выдаче сразу', 'В полный рост на ходу: длина и посадка', 'Сбоку: спина и длина в профиль', 'Крупно: пояс, пуговица, плотность шерсти', 'Как носить: с серыми брюками и белой сумкой']) await expect(page.getByText(text)).toBeVisible();
    const strip = page.locator('#works [tabindex="0"]');
    expect(await strip.locator('a').count()).toBe(ribbonItems.length);
    expect(ribbonItems.length).toBeGreaterThan(6);
    await strip.scrollIntoViewIfNeeded();
    await strip.evaluate(el => { el.scrollLeft = el.scrollWidth; });
    await expect(strip.locator('a').last()).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    expect(errors).toEqual([]);
  });
}
test('воронка заполняет три места на середине сцены', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await page.goto('/lab/v4-journal');
  const funnel = page.locator('#funnel');
  await expect(funnel).toHaveAttribute('data-enabled', 'true');
  await funnel.evaluate(el => { const top = el.getBoundingClientRect().top + scrollY; window.scrollTo({ top: top + (el.clientHeight - el.firstElementChild!.clientHeight) * .55, behavior: 'instant' }); });
  await expect(funnel.locator('[data-filled="true"]')).toHaveCount(3);
});
