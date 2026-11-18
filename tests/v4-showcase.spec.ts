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
test('сцена по центру и подписи не длиннее двух строк', async ({ page }) => {
  for (const [width,height] of [[1024,600],[1280,900],[1440,900],[1920,1080]]) {
    await page.setViewportSize({width,height}); await page.goto('/lab/v4-journal');
    const funnel = page.locator('#funnel'); await expect(funnel).toHaveAttribute('data-enabled','true');
    await funnel.evaluate(el => window.scrollTo({top:el.getBoundingClientRect().top + scrollY + (el.clientHeight - el.firstElementChild!.clientHeight) * .9, behavior:'instant'}));
    const metrics = await funnel.evaluate(el => { const stage=el.firstElementChild!, header=stage.firstElementChild!, grid=stage.lastElementChild!; const h=header.getBoundingClientRect(), g=grid.getBoundingClientRect(); return { top:h.top-64,bottom:innerHeight-g.bottom, lines:[...grid.querySelectorAll('[data-filled] > p:last-child')].map(p => { const e=p as HTMLElement, cs=getComputedStyle(e); return Math.round(e.getBoundingClientRect().height/parseFloat(cs.lineHeight)); }) }; });
    expect(Math.abs(metrics.top-metrics.bottom)).toBeLessThanOrEqual(8); expect(Math.max(...metrics.lines)).toBeLessThanOrEqual(2);
  }
});
test('лента управляется клавиатурой', async ({ page }) => {
  await page.setViewportSize({width:1440,height:900}); await page.goto('/lab/v4-journal');
  const strip = page.locator('#works [tabindex="0"]'); const back = page.getByRole('button',{name:'Назад'}), forward = page.getByRole('button',{name:'Вперёд'});
  await back.focus(); await expect(back).toBeFocused(); await page.keyboard.press('Tab'); await expect(forward).toBeFocused(); await page.keyboard.press('Tab'); await expect(strip).toBeFocused();
  expect(await strip.evaluate(el => getComputedStyle(el).outlineWidth)).toBe('2px');
  const before = await strip.evaluate(el => el.scrollLeft); await page.keyboard.press('ArrowRight'); await expect.poll(() => strip.evaluate(el => el.scrollLeft)).toBeGreaterThan(before);
  await page.keyboard.press('Tab'); await expect(strip.locator('a').first()).toBeFocused();
});
test('кадр воронки на планшете не шире 478 пикселей', async ({page}) => {
  await page.setViewportSize({width:768,height:1024}); await page.emulateMedia({reducedMotion:'reduce'}); await page.goto('/lab/v4-journal');
  expect(await page.locator('#funnel img').first().evaluate(el => el.getBoundingClientRect().width)).toBeLessThanOrEqual(478);
});
