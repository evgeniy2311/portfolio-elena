import { test, expect } from "@playwright/test";
import { telegramHref } from "../lib/site";
for (const theme of ["journal", "night"]) {
  test(`${theme}: структура и контакты`, async ({ page }) => {
    const errors: string[] = []; page.on("pageerror", error => errors.push(error.message)); page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto(`/lab/v4-${theme}`); await expect(page.locator("h1")).toHaveCount(1);
    for (const id of ["funnel", "works", "check", "prices", "steps", "about", "faq", "contact"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
    for (const [text, intent, count] of [['Получить 2 кадра бесплатно', 'trial', 3], ['Написать', 'project', 1], ['Заказать главные фото', 'pack-cover', 1], ['Заказать воронку', 'pack-10', 1], ['Заказать воронку на 20 кадров', 'pack-20', 1]] as const) { await expect(page.getByRole('link', { name: text, exact: true })).toHaveCount(count); for (const link of await page.getByRole('link', { name: text, exact: true }).all()) expect(await link.getAttribute('href')).toBe(telegramHref(intent) ?? '#contact'); }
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
for (const theme of ['journal','night']) {
 test(`${theme}: подписи завершают переход`, async ({page})=>{await page.setViewportSize({width:390,height:844});await page.goto(`/lab/hero-${theme}`);const track=page.locator('h1').locator('xpath=ancestor::section');for(const [p,expected] of [[.205,0],[.26,-1],[.32,1],[.59,-1],[.68,2]] as const){await track.evaluate((el,p)=>scrollTo({top:(el as HTMLElement).offsetHeight-innerHeight?((el as HTMLElement).offsetHeight-innerHeight)*p:0,behavior:'instant'}),p);await page.waitForTimeout(1200);const values=await page.locator('[class*="__left"] > [class*="__block"]').evaluateAll(els=>els.map(e=>Number(getComputedStyle(e).opacity)));expect(values).toEqual([0,1,2].map(i=>i===expected?1:0));}});
 test(`${theme}: постер без canvas`, async ({page})=>{await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext = (()=>null) as typeof HTMLCanvasElement.prototype.getContext});await page.goto(`/lab/hero-${theme}`);await expect(page.locator('[data-film-failed]')).toHaveCount(1);await expect(page.locator('section img').first()).toBeVisible();});
 test(`${theme}: без JavaScript`, async ({browser})=>{const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto(`http://localhost:3111/lab/v4-${theme}`);for(const id of ['funnel','works','check','prices','steps','about','faq','contact']) await expect(page.locator(`#${id} h2`).first()).toBeVisible(); await expect(page.locator("#about img")).toBeVisible(); await expect(page.getByRole("link", {name:"Заказать главные фото"})).toBeVisible(); await expect(page.locator("#faq details").first().locator("summary")).toBeVisible(); await context.close();});
 test(`${theme}: самостоятельный экран и ссылки`,async ({page})=>{await page.goto(`/lab/hero-${theme}`);await expect(page.locator('main#main')).toHaveCount(1);for(const [name,hash] of [['Работы','#works'],['Услуги и цены','#prices'],['Вопросы','#faq']] as const) await expect(page.getByRole('link',{name,exact:true})).toHaveAttribute('href',`/lab/v4-${theme}${hash}`);await expect(page.getByRole('link',{name:'Получить 2 кадра бесплатно'})).toHaveAttribute('href',`/lab/v4-${theme}#contact`);});
}
test('точные сообщения Telegram для всех кнопок',()=>{const messages={trial:'Здравствуйте! Хочу попробовать 2 бесплатных кадра. Пришлю фото вещи.',project:'Здравствуйте! Хочу обсудить проект. Расскажу про вещи и площадку.','pack-cover':'Здравствуйте! Хочу заказать 4 главных фото за 2 000 ₽. Пришлю фото вещи.','pack-10':'Здравствуйте! Хочу заказать воронку из 10 кадров за 3 500 ₽. Пришлю фото вещи.','pack-20':'Здравствуйте! Хочу заказать воронку из 20 кадров за 4 500 ₽. Пришлю фото вещи.'} as const;for(const [intent,message] of Object.entries(messages)) expect(new URL(telegramHref(intent as keyof typeof messages,'https://t.me/test_user')!).searchParams.get('text')).toBe(message)});
test('типограф сохраняет текст и связывает слова и числа', async () => {
 const { typography } = await import('../components/v4/ui/typography');
 const raw='В доме и на улице, для вас: 2 000 ₽, 2 кадра, 10 кадров, 5+ лет, 3:4 для Ozon. Иногда или не так.';
 const expected='В\u00a0доме и\u00a0на\u00a0улице, для\u00a0вас: 2\u00a0000\u00a0₽, 2\u00a0кадра, 10\u00a0кадров, 5+\u00a0лет, 3:4 для\u00a0Ozon. Иногда или не\u00a0так.';
 expect(typography(raw)).toBe(expected); expect(typography(expected)).toBe(expected);
});
for (const theme of ['journal','night']) test(`${theme}: неразрывные пробелы в тексте`,async({page})=>{await page.goto(`/lab/v4-${theme}`);const violations=await page.locator('main#main').evaluate(main=>{const result:string[]=[];const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);const rule=/(?<!\p{L})(в|во|к|ко|с|со|у|о|об|и|а|но|на|по|за|из|от|до|не|ни|для|при|без|над|под|про) (?=\S)/iu;while(walker.nextNode()){const text=walker.currentNode.textContent??'';if(rule.test(text))result.push(text.trim())}return result});expect(violations).toEqual([])});
test('типограф покрывает все служебные слова и сохраняет формат', async () => {const {typography}=await import('../components/v4/ui/typography');for(const word of ['в','во','к','ко','с','со','у','о','об','и','а','но','на','по','за','из','от','до','не','ни','для','при','без','над','под','про']){expect(typography(`${word} слову`)).toBe(`${word}\u00a0слову`)}for(const value of ['3:4 для','внутри окна','25:30 далее','3:4','', '20\u00a0000\u00a0₽']) expect(typography(typography(value))).toBe(typography(value));expect(typography('3:4 для Ozon')).toBe('3:4 для\u00a0Ozon');});
for (const theme of ['journal','night']) test(`${theme}: сетка, портрет и контакт`,async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await page.goto(`/lab/v4-${theme}`);for(const width of [390,1024,1440,1920]){await page.setViewportSize({width,height:900});await page.evaluate(()=>document.fonts.ready);const result=await page.evaluate(()=>{const r=(s:string)=>document.querySelector(s)!.getBoundingClientRect();const about=r('#about h2'),faq=r('#faq details'),portrait=r('#about img'),number=[...document.querySelectorAll('#about p')].find(e=>e.textContent==='1000+')!.getBoundingClientRect(),fact=[...document.querySelectorAll('#about p')].find(e=>e.textContent==='только fashion')!.getBoundingClientRect(),text=r('#contact [class*="__contact"] > p'),name=r('#contact [data-footer-name]'),img=document.querySelector('#contact img') as HTMLElement;return{about:about.x,faq:faq.x,ratio:portrait.width/portrait.height,bottom:fact.bottom-number.bottom,gap:name.top-text.bottom,image:getComputedStyle(img).display,imageBottom:img.getBoundingClientRect().bottom,textBottom:text.bottom,padding:getComputedStyle(document.querySelector('#about')!).paddingBottom,overflow:document.documentElement.scrollWidth>innerWidth}});expect(result.overflow).toBe(false);expect(result.ratio).toBeCloseTo(.75,2);expect(result.gap).toBeCloseTo(96,0);if(width>=1024){expect(result.about).toBeCloseTo(result.faq,0);expect(result.bottom).toBeCloseTo(0,0);expect(result.imageBottom).toBeCloseTo(result.textBottom,0)}else expect(result.padding).toBe('96px')}});
