import { test, expect, type Page } from '@playwright/test';
async function waitReady(page:Page) { await page.waitForFunction(()=>{const main=document.querySelector('main');return !!main && Object.keys(main).some(k=>k.startsWith('__reactFiber$'))});await page.evaluate(()=>document.fonts.ready); }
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
 test.setTimeout(90000);
 await page.route(/\/_next\/static\/.*\.(?:js|woff2?)(?:\?.*)?$/, async route=>{ await new Promise(resolve=>setTimeout(resolve,3000)); await route.continue(); });
 for (const route of ['/works','/works/burgundy-coat-city']) { await page.goto(route,{waitUntil:'domcontentloaded'}); const measure=()=>page.evaluate(()=>({height:document.documentElement.scrollHeight, sections:Array.from(document.querySelectorAll('main > section')).map(x=>({top:x.getBoundingClientRect().top+scrollY,height:x.getBoundingClientRect().height}))})); const before=await measure(); await waitReady(page); await page.waitForTimeout(2000); const after=await measure(); console.log("ГЕОМЕТРИЯ",route,JSON.stringify({before,after})); expect(Math.abs(before.height-after.height),route).toBeLessThanOrEqual(1); expect(after.sections.length).toBe(before.sections.length); for(let i=0;i<before.sections.length;i++){expect(Math.abs(before.sections[i].top-after.sections[i].top),route).toBeLessThanOrEqual(1);expect(Math.abs(before.sections[i].height-after.sections[i].height),route).toBeLessThanOrEqual(1)} }
});
test('у каждой работы свои заголовок и Open Graph',async ({page},testInfo)=>{test.skip(testInfo.project.name!=='desktop-1440');for(const work of works){const response=await page.goto(`/works/${work.slug}`);expect(response?.status(),work.slug).toBe(200);await expect(page).toHaveTitle(`${work.title} | Елена Бадьина`);const image=await page.locator('meta[property="og:image"]').getAttribute('content');expect(image,work.slug).toBeTruthy();expect(new URL(image!).pathname,work.slug).toBe(work.crop?'/works/_og/longsleeve-colors.jpg':coverFor(work).src);}});
test('фильтр работает с клавиатуры и сохраняет фокус',async ({page})=>{await page.goto('/works');const button=page.getByRole('button',{name:/Пальто и тренчи/});await button.focus();await page.keyboard.press('Enter');await expect(button).toBeFocused();await expect(button).toHaveAttribute('aria-pressed','true');await expect(page.locator('[aria-live="polite"]')).toContainText(String(works.filter(w=>w.category==='coats').length));const all=page.getByRole('button',{name:/^Все /});await all.focus();await page.keyboard.press('Space');await expect(all).toBeFocused();await expect(page.locator('section[aria-label="Список работ"] li')).toHaveCount(works.length)});
test('на страницах работ нет ошибок браузера и 404',async ({page},testInfo)=>{test.setTimeout(90000);test.skip(!['mobile-375','desktop-1440'].includes(testInfo.project.name));const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});page.on('response',response=>{if(response.status()===404)errors.push(response.url())});for(const slug of ['','burgundy-coat-city','longsleeve-colors','long-sheepskin','grey-longsleeve']){await page.goto(`/works${slug?`/${slug}`:''}`,{waitUntil:'domcontentloaded'});await waitReady(page);await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=innerHeight){scrollTo(0,y);await new Promise(r=>setTimeout(r,50))}});await page.waitForTimeout(300)}expect(errors).toEqual([])});
test('кадры видны при отключённом JavaScript',async ({browser},testInfo)=>{test.skip(!['mobile-375','desktop-1440'].includes(testInfo.project.name));const context=await browser.newContext({javaScriptEnabled:false,viewport:testInfo.project.use.viewport});const page=await context.newPage();await page.goto('/works/longsleeve-colors');const images=page.locator('#series img');await expect(images).toHaveCount(10);for(const image of await images.all()){await image.scrollIntoViewIfNeeded();await expect(image).toBeVisible()}await expect(page.locator('canvas')).toHaveCount(0);await context.close()});
test('поздний шрифт сохраняет геометрию каталога и сверки',async({page},info)=>{test.setTimeout(90000);test.skip(!['mobile-375','desktop-1440'].includes(info.project.name));await page.setViewportSize(info.project.name==='mobile-375'?{width:390,height:844}:{width:1440,height:900});await page.route(/\/_next\/static\/.*\.(?:js|woff2?)(?:\?.*)?$/,async route=>{await new Promise(r=>setTimeout(r,3000));await route.continue()});for(const slug of ['','burgundy-coat-city','long-sheepskin']){await page.goto(`/works${slug?`/${slug}`:''}`,{waitUntil:'domcontentloaded'});const measure=()=>page.evaluate(()=>({height:document.documentElement.scrollHeight,sections:[...document.querySelectorAll('main section')].map(e=>{const r=e.getBoundingClientRect();return [r.top+scrollY,r.height]})}));const before=await measure();await waitReady(page);await page.waitForTimeout(2000);const after=await measure();expect(Math.abs(before.height-after.height),slug).toBeLessThanOrEqual(1);expect(after.sections.length).toBe(before.sections.length);before.sections.forEach((row,i)=>row.forEach((value,j)=>expect(Math.abs(value-after.sections[i][j]),slug).toBeLessThanOrEqual(1)))}});

test('все виды недоступных изображений работ остаются в ночных цветах',async ({page})=>{
 await page.route('**/works/_r/**',route=>route.abort());
 for(const [path,selectors] of [['/works',['section[aria-label="Список работ"] img']],['/works/burgundy-coat-city',['[data-v4-hero] img','#series img','nav[aria-label="Работы"] img','main section:nth-of-type(2) img']]] as const){
  await page.goto(path);await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await page.waitForTimeout(500);
  for(const selector of selectors){const images=page.locator(selector);expect(await images.count(),selector).toBeGreaterThan(0);for(const image of await images.all()){const color=await image.evaluate(e=>getComputedStyle(e).backgroundColor);expect(color,selector).not.toBe('rgb(236, 229, 219)')}}
 }
});

test('скрытые кадры отсутствуют и в исходном HTML всех страниц',async({request},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 const paths=['/','/works',...works.map(work=>`/works/${work.slug}`)];
 for(const path of paths){const response=await request.get(path);expect(response.status(),path).toBe(200);const html=await response.text();for(const work of works)for(const number of work.hiddenFrames??[]){const stem=`${work.slug}/frame-${String(number).padStart(2,'0')}`;expect(html,`${path}: ${stem}`).not.toContain(stem)}}
});

test('первые обложки и кадр первого экрана загружаются сразу',async({page},info)=>{
 test.skip(info.project.name!=='desktop-1440');await page.goto('/works');const covers=page.locator('section[aria-label="Список работ"] li img');expect(await covers.count()).toBeGreaterThan(4);for(let i=0;i<4;i++)await expect(covers.nth(i)).toHaveAttribute('loading','eager');await expect(covers.nth(4)).toHaveAttribute('loading','lazy');
 await page.goto('/works/longsleeve-colors');const hero=page.locator('[data-v4-hero] img:visible').first();await expect(hero).toHaveAttribute('loading','eager');await expect(hero).toHaveAttribute('fetchpriority','high');await expect(page.locator('[data-v4-hero] canvas').first()).toHaveCount(1);
});
