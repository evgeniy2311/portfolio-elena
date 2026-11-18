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
for (const theme of ['journal', 'night']) {
 test(`${theme}: навигация и полный сценарий страницы`, async ({page}) => {
  const errors: string[]=[]; page.on('pageerror', e=>errors.push(e.message)); page.on('console', m=>{if(m.type()==='error') errors.push(m.text())});
  await page.goto(`/lab/v4-${theme}`); await expect(page.locator('h1')).toHaveCount(1);
  const ids=['funnel','works','check','prices','steps','about','faq','contact'];
  expect(await page.locator('section[id]').evaluateAll((els, ids)=>els.map(e=>e.id).filter(id=>ids.includes(id)),ids)).toEqual(ids);
  for(const width of [375,768,1024,1440,1920]) {await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
  for(const width of [390,1440]) {await page.setViewportSize({width,height:900});for(const id of ['works','prices','faq']) {await page.locator('header nav').getByRole('link',{name: id==='works'?'Работы':id==='prices'?'Услуги и цены':'Вопросы'}).click();await page.waitForTimeout(1300); const box=await page.locator(`#${id} h2`).boundingBox();const header=await page.locator('main > header').boundingBox();expect(box!.y).toBeGreaterThanOrEqual(header!.height-1);expect(box!.y).toBeLessThan(900)}}
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'})); const mobile=page.locator('[data-v4-bottom-bar]');
  await expect(mobile).toHaveCount(0);await page.locator('#steps').scrollIntoViewIfNeeded();await expect(mobile).toBeVisible();await page.locator('#contact').scrollIntoViewIfNeeded();await expect(mobile).toHaveCount(0);
  expect(errors).toEqual([]);
 });
 test(`${theme}: уменьшенное движение`, async ({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await page.goto(`/lab/v4-${theme}`);for(const id of ['funnel','works','check','prices','steps','about','faq','contact']) await expect(page.locator(`#${id} h2`).first()).toBeVisible(); const hidden = await page.locator('#funnel img, #works img, #check img, #about img').evaluateAll(images => images.filter(image => { for(let el: Element | null = image; el && el.tagName !== 'SECTION'; el = el.parentElement) { const style = getComputedStyle(el); if(style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return true; } return false; }).length); expect(hidden).toBe(0);});
}
for (const theme of ['journal', 'night']) test(`${theme}: слои имени и затухание`, async ({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(`/lab/hero-${theme}`);const z=await page.locator('h1').evaluate(e=>({name:Number(getComputedStyle(e).zIndex),frame:Number(getComputedStyle(e.parentElement!.querySelector('canvas')!.parentElement!).zIndex)}));expect(z.name).toBeGreaterThan(z.frame);
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{const track=document.querySelector('h1')!.closest('section')!;scrollTo({top:(track.offsetHeight-innerHeight)*.1,behavior:'instant'})});await expect.poll(()=>page.locator('h1 > span').first().evaluate(e=>Number(getComputedStyle(e).opacity))).toBe(0);
});
