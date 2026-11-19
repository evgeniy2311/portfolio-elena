import { test, expect } from '@playwright/test';
import { works, categoryLabels, visibleFrames, coverFor } from '../lib/works';
import { telegramHref } from '../lib/site';

test('каталог показывает все работы и фильтрует категории', async ({page}) => {
 await page.goto('/works'); const list=page.locator('section[aria-label="Список работ"]'); await expect(list.locator('li')).toHaveCount(works.length);
 for(const [category,label] of Object.entries(categoryLabels)) { await page.getByRole('button',{name:new RegExp(label)}).click(); await expect(list.locator('li')).toHaveCount(works.filter(w=>w.category===category).length); await expect(page.getByText(`Показано работ: ${works.filter(w=>w.category===category).length}`)).toBeVisible(); }
 await page.getByRole('button',{name:/^Все /}).click(); await expect(list.locator('li')).toHaveCount(works.length);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
for (const slug of ['burgundy-coat-city','longsleeve-colors','mint-windbreaker','long-sheepskin','grey-longsleeve']) test(`серия ${slug}: видимые кадры и контакт`, async ({page})=>{
 const work=works.find(w=>w.slug===slug)!; await page.goto(`/works/${slug}`); await expect(page.locator('#series img')).toHaveCount(visibleFrames(work).length);
 const sources=await page.locator('#series img').evaluateAll(images=>images.map(image=>image.getAttribute('src')??'')); for(const hidden of work.hiddenFrames??[]) expect(sources.some(src=>src.includes(`frame-${String(hidden).padStart(2,'0')}-`))).toBeFalsy();
 expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toContain(work.crop ? '/works/_og/longsleeve-colors.jpg' : coverFor(work).src); for(const a of await page.getByRole('link',{name:'Получить 2 кадра бесплатно',exact:true}).all()) await expect(a).toHaveAttribute('href',telegramHref('trial')!);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
test('контент доступен без JavaScript',async ({browser})=>{ const context=await browser.newContext({javaScriptEnabled:false}); const page=await context.newPage(); await page.goto('/works/mint-windbreaker'); await expect(page.locator('#series img')).toHaveCount(3); await page.goto('/works'); await expect(page.locator('section[aria-label="Список работ"] li')).toHaveCount(works.length); await expect(page.getByRole('button',{name:/^Все /})).toBeHidden(); await context.close(); });

test('ошибка изображения оставляет место цвета темы', async ({page})=>{
 await page.route('**/works/_r/mint-windbreaker/frame-01-*', route=>route.abort());
 await page.goto('/works/mint-windbreaker'); const image=page.locator('#series img').first(); await image.scrollIntoViewIfNeeded(); await expect(image).toHaveAttribute('data-failed','');
 const result=await image.evaluate(img=>{const r=img.closest("div")!.getBoundingClientRect();return {width:r.width,height:r.height,bg:getComputedStyle(img).backgroundColor}}); expect(result.width).toBeGreaterThan(0);expect(result.height).toBeGreaterThan(0);expect(result.bg).toBe('rgb(13, 13, 16)');
});
test('уменьшенное движение показывает серию без canvas',async ({browser})=>{const context=await browser.newContext({reducedMotion:'reduce'});const page=await context.newPage();await page.goto('/works/mint-windbreaker');await expect(page.locator('#series img')).toHaveCount(3);await expect(page.locator('canvas')).toHaveCount(0);await context.close()});
test('геометрия страниц не меняется при гидрации', async ({page})=>{
 await page.route(/\/_next\/static\/.*\.js(?:\?.*)?$/, async route=>{ await new Promise(resolve=>setTimeout(resolve,3000)); await route.continue(); });
 for (const route of ['/works','/works/burgundy-coat-city']) { await page.goto(route,{waitUntil:'domcontentloaded'}); const measure=()=>page.evaluate(()=>({height:document.documentElement.scrollHeight, sections:Array.from(document.querySelectorAll('main > section')).map(x=>({top:x.getBoundingClientRect().top+scrollY,height:x.getBoundingClientRect().height}))})); const before=await measure(); await page.waitForLoadState('networkidle'); await page.waitForTimeout(2000); const after=await measure(); console.log("ГЕОМЕТРИЯ",route,JSON.stringify({before,after})); expect(Math.abs(before.height-after.height),route).toBeLessThanOrEqual(1); expect(after.sections.length).toBe(before.sections.length); for(let i=0;i<before.sections.length;i++){expect(Math.abs(before.sections[i].top-after.sections[i].top),route).toBeLessThanOrEqual(1);expect(Math.abs(before.sections[i].height-after.sections[i].height),route).toBeLessThanOrEqual(1)} }
});
test('у каждой работы свои заголовок и Open Graph',async ({request},testInfo)=>{test.skip(testInfo.project.name!=='desktop-1440');for(const work of works){const response=await request.get(`/works/${work.slug}`);expect(response.status(),work.slug).toBe(200);const html=await response.text();expect(html).toContain(`<title>${work.title} | Елена Бадьина</title>`);expect(html).toContain(work.crop?'/works/_og/longsleeve-colors.jpg':coverFor(work).src);expect(html).toContain('property="og:image"');}});
