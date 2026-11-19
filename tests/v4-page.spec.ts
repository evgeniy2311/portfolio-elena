import { test, expect } from "@playwright/test";
import { telegramHref, intentMessages } from "../lib/site";
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
for (const theme of ["night"]) {
  test(`${theme}: структура и контакты`, async ({ page }) => {
    const errors: string[] = []; page.on("pageerror", error => errors.push(error.message)); page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto((theme === 'night' ? '/' : '/')); await expect(page.locator("h1")).toHaveCount(1);
    for (const id of ["funnel", "works", "check", "prices", "steps", "about", "faq", "contact"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
    const write=page.locator('main > header a').filter({hasText:'Написать'}); await expect(write).toHaveCount(1); if((page.viewportSize()?.width ?? 0)<1024) await expect(write).toBeHidden(); else await expect(write).toBeVisible(); expect(await write.getAttribute('href')).toBe(telegramHref('project') ?? '#contact');
    for (const [text, intent, count] of [['Получить 2 кадра бесплатно', 'trial', 3], ['Заказать главные фото', 'pack-cover', 1], ['Заказать воронку', 'pack-10', 1], ['Заказать воронку на 20 кадров', 'pack-20', 1]] as const) { await expect(page.getByRole('link', { name: text, exact: true })).toHaveCount(count); for (const link of await page.getByRole('link', { name: text, exact: true }).all()) expect(await link.getAttribute('href')).toBe(telegramHref(intent) ?? '#contact'); }
    for (const width of [375, 1440]) { await page.setViewportSize({ width, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy(); }
    expect(errors).toEqual([]);
  });
}
test('сообщения пакетов кодируются в адрес Telegram', () => { for (const intent of ['pack-cover', 'pack-10', 'pack-20'] as const) expect(telegramHref(intent, 'https://t.me/test_user')).toContain('text='); });
for (const theme of ["night"]) {
  test(`${theme}: акценты и порядок на телефоне`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto((theme === 'night' ? '/' : '/'));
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
for (const theme of ['night']) {
 test(`${theme}: навигация и полный сценарий страницы`, async ({page}) => {
  const errors: string[]=[]; page.on('pageerror', e=>errors.push(e.message)); page.on('console', m=>{if(m.type()==='error') errors.push(m.text())});
  await page.goto((theme === 'night' ? '/' : '/')); await expect(page.locator('h1')).toHaveCount(1);
  const ids=['funnel','works','check','prices','steps','about','faq','contact'];
  expect(await page.locator('section[id]').evaluateAll((els, ids)=>els.map(e=>e.id).filter(id=>ids.includes(id)),ids)).toEqual(ids);
  for(const width of [375,768,1024,1440,1920]) {await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
  for(const width of [390,1440]) {await page.setViewportSize({width,height:900});for(const id of ['works','prices','faq']) {await page.locator('header nav').getByRole('link',{name: id==='works'?'Работы':id==='prices'?'Услуги и цены':'Вопросы'}).click();await page.waitForTimeout(1300); const box=await page.locator(`#${id} h2`).boundingBox();const header=await page.locator('main > header').boundingBox();expect(box!.y).toBeGreaterThanOrEqual(header!.height-1);expect(box!.y).toBeLessThan(900)}}
  await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'})); const mobile=page.locator('[data-v4-bottom-bar]');
  await expect(mobile).toHaveCount(0);await page.locator('#steps').scrollIntoViewIfNeeded();await expect(mobile).toBeVisible();await page.locator('#contact').scrollIntoViewIfNeeded();await expect(mobile).toHaveCount(0);
  expect(errors).toEqual([]);
 });
 test(`${theme}: уменьшенное движение`, async ({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await page.goto((theme === 'night' ? '/' : '/'));for(const id of ['funnel','works','check','prices','steps','about','faq','contact']) await expect(page.locator(`#${id} h2`).first()).toBeVisible(); const hidden = await page.locator('#funnel img, #works img, #check img, #about img').evaluateAll(images => images.filter(image => { for(let el: Element | null = image; el && el.tagName !== 'SECTION'; el = el.parentElement) { const style = getComputedStyle(el); if(style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return true; } return false; }).length); expect(hidden).toBe(0);});
}
for (const theme of ['night']) test(`${theme}: слои имени и затухание`, async ({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');const z=await page.locator('h1').evaluate(e=>({name:Number(getComputedStyle(e).zIndex),frame:Number(getComputedStyle(e.parentElement!.querySelector('canvas')!.parentElement!).zIndex)}));expect(z.name).toBeGreaterThan(z.frame);
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>{const track=document.querySelector('h1')!.closest('section')!;scrollTo({top:(track.offsetHeight-innerHeight)*.1,behavior:'instant'})});await expect.poll(()=>page.locator('h1 > span').first().evaluate(e=>Number(getComputedStyle(e).opacity))).toBe(0);
});
for (const theme of ['night']) {
 test(`${theme}: подписи завершают переход`, async ({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');const track=page.locator('h1').locator('xpath=ancestor::section');for(const [p,expected] of [[.205,0],[.255,-1],[.32,1],[.625,-1],[.68,2]] as const){await track.evaluate((el,p)=>scrollTo({top:(el as HTMLElement).offsetHeight-innerHeight?((el as HTMLElement).offsetHeight-innerHeight)*p:0,behavior:'instant'}),p);await page.waitForTimeout(1200);const values=await page.locator('[class*="__left"] > [class*="__block"]').evaluateAll(els=>els.map(e=>Number(getComputedStyle(e).opacity)));expect(values).toEqual([0,1,2].map(i=>i===expected?1:0));}});
 test(`${theme}: постер без canvas`, async ({page})=>{await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext = (()=>null) as typeof HTMLCanvasElement.prototype.getContext});await page.goto('/');await expect(page.locator('[data-film-failed]')).toHaveCount(1);await expect(page.locator('section img').first()).toBeVisible();});
 test(`${theme}: без JavaScript`, async ({browser})=>{const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto(`${baseURL}/`);for(const id of ['funnel','works','check','prices','steps','about','faq','contact']) await expect(page.locator(`#${id} h2`).first()).toBeVisible(); await expect(page.locator('h1')).toHaveCSS('opacity','1'); await expect(page.locator("#about img")).toBeVisible(); await expect(page.getByRole("link", {name:"Заказать главные фото"})).toBeVisible(); await expect(page.locator("#faq details").first().locator("summary")).toBeVisible(); await context.close();});
 test(`${theme}: экран и ссылки`,async ({page})=>{await page.goto('/');await expect(page.locator('main#main')).toHaveCount(1);for(const [name,hash] of [['Работы','#works'],['Услуги и цены','#prices'],['Вопросы','#faq']] as const) await expect(page.getByRole('link',{name,exact:true})).toHaveAttribute('href',hash);await expect(page.getByRole('link',{name:'Получить 2 кадра бесплатно'}).first()).toHaveAttribute('href',telegramHref('trial')!);});
}
test('точные сообщения Telegram для всех кнопок',()=>{const messages={trial:'Здравствуйте! Хочу попробовать 2 бесплатных кадра. Пришлю фото вещи.',project:'Здравствуйте! Хочу обсудить проект. Расскажу про вещи и площадку.','pack-cover':'Здравствуйте! Хочу заказать 4 главных фото за 2 000 ₽. Пришлю фото вещи.','pack-10':'Здравствуйте! Хочу заказать воронку из 10 кадров за 3 500 ₽. Пришлю фото вещи.','pack-20':'Здравствуйте! Хочу заказать воронку из 20 кадров за 4 500 ₽. Пришлю фото вещи.'} as const;for(const [intent,message] of Object.entries(messages)) expect(new URL(telegramHref(intent as keyof typeof messages,'https://t.me/test_user')!).searchParams.get('text')).toBe(message)});
test('типограф сохраняет текст и связывает слова и числа', async () => {
 const { typography } = await import('../components/v4/ui/typography');
 const raw='В доме и на улице, для вас: 2 000 ₽, 2 кадра, 10 кадров, 5+ лет, 3:4 для Ozon. Иногда или не так.';
 const expected='В\u00a0доме и\u00a0на\u00a0улице, для\u00a0вас: 2\u00a0000\u00a0₽, 2\u00a0кадра, 10\u00a0кадров, 5+\u00a0лет, 3:4 для\u00a0Ozon. Иногда или не\u00a0так.';
 expect(typography(raw)).toBe(expected); expect(typography(expected)).toBe(expected);
});
for (const theme of ['night']) test(`${theme}: неразрывные пробелы в тексте`,async({page})=>{await page.goto((theme === 'night' ? '/' : '/'));const violations=await page.locator('main#main').evaluate(main=>{const result:string[]=[];const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);const rule=/(?<!\p{L})(в|во|к|ко|с|со|у|о|об|и|а|но|на|по|за|из|от|до|не|ни|для|при|без|над|под|про) (?=\S)/iu;while(walker.nextNode()){const text=walker.currentNode.textContent??'';if(rule.test(text))result.push(text.trim())}return result});expect(violations).toEqual([])});
test('типограф покрывает все служебные слова и сохраняет формат', async () => {const {typography}=await import('../components/v4/ui/typography');for(const word of ['в','во','к','ко','с','со','у','о','об','и','а','но','на','по','за','из','от','до','не','ни','для','при','без','над','под','про']){expect(typography(`${word} слову`)).toBe(`${word}\u00a0слову`)}for(const value of ['3:4 для','внутри окна','25:30 далее','3:4','', '20\u00a0000\u00a0₽']) expect(typography(typography(value))).toBe(typography(value));expect(typography('3:4 для Ozon')).toBe('3:4 для\u00a0Ozon');});
for (const theme of ['night']) test(`${theme}: сетка, портрет и контакт`,async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});await page.goto((theme === 'night' ? '/' : '/'));for(const width of [390,1024,1440,1920]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(w=>innerWidth===w && matchMedia('(min-width:1024px)').matches===(w>=1024) && matchMedia('(min-width:1280px)').matches===(w>=1280),width)).toBe(true);await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));await page.evaluate(()=>document.fonts.ready);const result=await page.evaluate(()=>{const r=(s:string)=>document.querySelector(s)!.getBoundingClientRect();const about=r('#about h2'),faq=r('#faq details'),portrait=r('#about img'),number=[...document.querySelectorAll('#about p')].find(e=>e.textContent==='1000+')!.getBoundingClientRect(),fact=[...document.querySelectorAll('#about p')].find(e=>e.textContent==='только fashion')!.getBoundingClientRect(),text=r('#contact [class*="__contact"] > p'),name=r('#contact [data-footer-name]'),img=document.querySelector('#contact img') as HTMLElement;return{about:about.x,faq:faq.x,ratio:portrait.width/portrait.height,bottom:fact.bottom-number.bottom,gap:name.top-text.bottom,image:getComputedStyle(img).display,imageBottom:img.getBoundingClientRect().bottom,textBottom:text.bottom,padding:getComputedStyle(document.querySelector('#about')!).paddingBottom,overflow:document.documentElement.scrollWidth>innerWidth}});expect(result.overflow).toBe(false);expect(result.ratio).toBeCloseTo(.75,2);expect(result.gap).toBeCloseTo(96,0);if(width>=1024){expect(result.about).toBeCloseTo(result.faq,0);expect(result.bottom).toBeCloseTo(0,0);expect(result.imageBottom).toBeCloseTo(result.textBottom,0)}else expect(result.padding).toBe('96px')}});
for(const theme of ['night']) {
 test(`${theme}: canvas без контекста или с исключением`,async({browser})=>{for(const mode of ['null','throw']){const context=await browser.newContext();await context.addInitScript(mode=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,...args:Parameters<typeof old>){if(args[0]==='2d' && (mode==='null'||this.closest('[data-v4-hero]'))){if(mode==='throw')throw new Error('canvas недоступен');return null}return old.apply(this,args)} as typeof old},mode);const page=await context.newPage();await page.goto(`${baseURL}/`);const track=page.locator('[data-v4-hero] section').first();await expect(track).toHaveAttribute('data-film-fallback','');await expect(page.locator('[data-v4-hero] [class*="__fallback"]')).toBeVisible();expect(await track.evaluate(e=>getComputedStyle(e.firstElementChild!).position)).not.toBe('sticky'); expect(await track.evaluate(e=>(e as HTMLElement).offsetHeight-(e.firstElementChild as HTMLElement).offsetHeight)).toBe(0); await expect(page.getByText('Поза. Ракурс. Свет.',{exact:true}).last()).toBeVisible(); await context.close()}});
 test(`${theme}: кадры 404 оставляют запасное изображение темы`,async({page})=>{await page.route(/\/v4\/.*\/\d{4}\.webp/,r=>r.fulfill({status:404,body:''}));await page.goto((theme === 'night' ? '/' : '/'));const frame=page.locator('[data-v4-hero] canvas').locator('..');await expect(page.locator('[data-v4-hero] img').first()).toBeHidden();const bg=await frame.evaluate(e=>({image:getComputedStyle(e).backgroundImage,color:getComputedStyle(e).backgroundColor}));expect(bg.image.startsWith('url("data:image/')).toBe(true);expect(bg.color).not.toBe('rgb(236, 229, 219)')});
}
for(const theme of ['night']) test(`${theme}: смена подписей без одновременной видимости`,async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto((theme === 'night' ? '/' : '/'));const track=page.locator('[data-v4-hero] section').first();for(const [from,to] of [[.24,.27],[.61,.64],[.64,.61],[.27,.24]]){await track.evaluate((el,p)=>scrollTo({top:((el as HTMLElement).offsetHeight-innerHeight)*p,behavior:'instant'}),from);await page.waitForTimeout(1300);await track.evaluate((el,p)=>scrollTo({top:((el as HTMLElement).offsetHeight-innerHeight)*p,behavior:'instant'}),to);const result=await page.evaluate(()=>new Promise<number>(resolve=>{const start=performance.now();let max=0;const loop=()=>{const items=[...document.querySelectorAll('[data-v4-hero] [class*="__left"] > [class*="__block"]')];max=Math.max(max,items.filter(e=>Number(getComputedStyle(e).opacity)>.001).length);if(performance.now()-start<1300)requestAnimationFrame(loop);else resolve(max)};requestAnimationFrame(loop)}));expect(result).toBeLessThanOrEqual(1)}});
test('частичный отказ кадров не останавливает фильм',async({page})=>{await page.route(/\/v4\/.*\/0001\.webp/,r=>r.fulfill({status:404,body:''}));await page.goto('/');const track=page.locator('[data-v4-hero] section').first();await expect(track).not.toHaveAttribute('data-film-fallback','');await expect(track.locator('[data-film-ready]')).toBeAttached({timeout:30000});});
test('контактный кадр выбирает подходящий файл при DPR 1',async({browser})=>{for(const width of [1024,1440,1920]){const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1});const page=await context.newPage();await page.goto(`${baseURL}/`);const image=page.locator('#contact img');await image.scrollIntoViewIfNeeded();await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBeTruthy();expect(await image.evaluate((el:HTMLImageElement)=>el.currentSrc)).toMatch(/frame-03-480\.(?:avif|webp)/);await context.close()}});
test('колонки не зависят от высоты и имя сохраняет зазоры при смене размеров',async({page})=>{await page.setViewportSize({width:1024,height:600});await page.goto('/');await page.evaluate(()=>document.fonts.ready);const widths=[];for(const height of [600,768]){await page.setViewportSize({width:1024,height});widths.push(await page.locator('[data-v4-hero] [class*="__left"]').evaluate(e=>e.getBoundingClientRect().width));const button=page.locator('[data-v4-hero] a[class*="__button"]');expect(await button.evaluate(e=>({wrap:getComputedStyle(e).whiteSpace,clip:e.scrollWidth>e.clientWidth}))).toEqual({wrap:'nowrap',clip:false})}expect(widths[0]).toBeCloseTo(widths[1],1);await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo({top:800,behavior:'instant'}));await page.setViewportSize({width:844,height:390});await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await expect.poll(()=>page.locator('[data-v4-hero] h1').evaluate(e=>{const f=e.parentElement!.querySelector('canvas')!.parentElement!;return f.getBoundingClientRect().top-e.getBoundingClientRect().bottom})).toBeGreaterThanOrEqual(24);});
test('быстрые смены направления не показывают две подписи',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await page.waitForTimeout(1200);const max=await page.evaluate(()=>new Promise<number>(resolve=>{const track=document.querySelector('[data-v4-hero] section') as HTMLElement,blocks=[...document.querySelectorAll('[data-v4-hero] [class*="__left"] > [class*="__block"]')];const start=performance.now();let peak=0,last=-1;const tick=(now:number)=>{const elapsed=now-start,step=Math.floor(elapsed/80);if(step<8&&step!==last){last=step;const p=step%2?.68:.32;scrollTo({top:(track.offsetHeight-innerHeight)*p,behavior:'instant'})}peak=Math.max(peak,blocks.filter(e=>Number(getComputedStyle(e).opacity)>.001).length);if(elapsed<2200)requestAnimationFrame(tick);else resolve(peak)};requestAnimationFrame(tick)}));expect(max).toBeLessThanOrEqual(1)});
for(const theme of ['night']) test(`${theme}: самостоятельный экран при исключении canvas`,async({page})=>{await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=(()=>{throw new Error('canvas denied')}) as typeof HTMLCanvasElement.prototype.getContext});await page.goto('/');await expect(page.locator('[data-film-fallback]')).toHaveCount(1);await expect(page.locator('[class*="__fallback"]')).toBeVisible()});
for(const theme of ['night']) test(`${theme}: имя не прыгает при поздней загрузке шрифта`,async({browser})=>{
 test.setTimeout(300000);
 for(const delay of [2900,3000,3150,3400,5000]) for(const width of [1440,390]){
  const context=await browser.newContext({viewport:{width,height:width===390?844:900}});
  const page=await context.newPage();
  await page.route(/\.woff2(?:\?|$)/,async route=>{await new Promise(r=>setTimeout(r,delay));await route.continue().catch(()=>{})});
  await page.addInitScript(()=>{type Sample={time:number;opacity:number;fallback:boolean;boxes:number[][]};const win=window as unknown as Window & {nameFrames:Sample[]};win.nameFrames=[];const sample=(time:number)=>{const h=document.querySelector('h1');if(h){const opacity=Number(getComputedStyle(h).opacity);win.nameFrames.push({time,opacity,fallback:!!h.closest('[data-name-fallback]'),boxes:[...h.children].slice(0,2).map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})})}requestAnimationFrame(sample)};requestAnimationFrame(sample)});
  await page.goto(`${baseURL}/`,{waitUntil:'domcontentloaded'});
  const name=page.locator('h1'),root=name.locator('xpath=ancestor::div[@data-theme]').first();
  await expect(root).not.toHaveAttribute('data-name-fallback','',{timeout:delay+9000});
  await page.waitForTimeout(delay+1800);
  await expect(root).not.toHaveAttribute('data-name-fallback','');await expect(name).toHaveCSS('opacity','1');
  const samples=await page.evaluate(()=>(window as unknown as Window & {nameFrames:{time:number;opacity:number;fallback:boolean;boxes:number[][]}[]}).nameFrames);
  const visible=samples.filter(s=>s.opacity>0.001),states=[false,true].map(fallback=>visible.find(s=>s.fallback===fallback)).filter(Boolean);
  expect(visible.length).toBeGreaterThan(0);
  if(delay===5000) expect(visible.some(sample=>sample.fallback)).toBe(true);
  let maxShift=0;
  for(const sample of visible){const state=states.find(s=>s!.fallback===sample.fallback)!;for(let i=0;i<sample.boxes.length;i++)for(let j=0;j<sample.boxes[i].length;j++)maxShift=Math.max(maxShift,Math.abs(sample.boxes[i][j]-state!.boxes[i][j]))}
  expect(maxShift,`${theme} ${width} ${delay}: смещение`).toBeLessThanOrEqual(1);
  let maxDrop=0, slowFrames=0;for(let i=1;i<samples.length;i++){const previous=samples[i-1],current=samples[i];if(current.time-previous.time<=20)maxDrop=Math.max(maxDrop,previous.opacity-current.opacity);else slowFrames++}
  expect(maxDrop,`${theme} ${width} ${delay}: перепад`).toBeLessThanOrEqual(.25);
  console.log(`${theme} ${width} ${delay}мс: ${samples.length} кадров, медленных ${slowFrames}, спад ≤ ${maxDrop.toFixed(3)}`);
  expect(await name.evaluate(h=>document.fonts.check(`${getComputedStyle(h).fontWeight} 32px ${getComputedStyle(h).fontFamily}`, 'Елена Бадьина'))).toBe(true);
  await context.close();
 }
});
for(const theme of ['night']) test(`${theme}: имя при уменьшенном движении меняет шрифт без скачка`,async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const page=await context.newPage();
 await page.route(/\.woff2(?:\?|$)/,async route=>{await new Promise(r=>setTimeout(r,5000));await route.continue().catch(()=>{})});
 await page.goto(`${baseURL}/`,{waitUntil:'domcontentloaded'});const name=page.locator('h1');const root=name.locator('xpath=ancestor::div[@data-theme]').first();
 await expect(root).toHaveAttribute('data-name-fallback','',{timeout:4500});await expect(name).toHaveCSS('opacity','1');await expect(root).not.toHaveAttribute('data-name-fallback','',{timeout:6000});await expect(name).toHaveCSS('opacity','1');
 const result=await name.evaluate(h=>{const r=h.getBoundingClientRect();return {x:r.x,right:r.right,loaded:document.fonts.check(`${getComputedStyle(h).fontWeight} 32px ${getComputedStyle(h).fontFamily}`,'Елена Бадьина')}});expect(result.x).toBeGreaterThanOrEqual(15);expect(result.right).toBeLessThanOrEqual(375);expect(result.loaded).toBe(true);await context.close();
});
for(const theme of ['night']) test(`${theme}: имя видно при сбое шрифта и измерения`,async({page})=>{
 await page.addInitScript(()=>{FontFaceSet.prototype.load=()=>Promise.reject(new Error('font error'));Range.prototype.getBoundingClientRect=()=>{throw new Error('fit error')}});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
 await expect(page.locator('[data-name-ready]')).toHaveCount(1,{timeout:1500});expect(errors).toEqual([]);
});
test('контактный кадр не повторяется в других разделах',async({page})=>{await page.goto('/');const image=page.locator('#contact img');await expect(image).toHaveAttribute('alt','То же пальто в интерьере, кадр из серии');const all=await page.locator('main img').evaluateAll(images=>images.map(i=>(i as HTMLImageElement).src).filter(src=>src.includes('/burgundy-coat-interior/frame-03-')));expect(all).toHaveLength(1)});

test('фильм выбирает набор по плотности и меняет его при повороте',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3});
 const page=await context.newPage();const requests:string[]=[];
 page.on('request',request=>{if(/\/v4\/hero-night-v3\/[md]\/\d+\.webp/.test(request.url()))requests.push(request.url())});
 await page.goto(`${baseURL}/`);
 const canvas=page.locator('canvas').first();
 await expect.poll(()=>canvas.evaluate(el=>(el as HTMLCanvasElement).width)).toBeGreaterThanOrEqual(1080);
 await expect.poll(()=>requests.some(url=>url.includes('/d/'))).toBe(true);
 await page.evaluate(()=>scrollTo(0,900));await page.setViewportSize({width:844,height:390});await page.waitForTimeout(500);
 await page.setViewportSize({width:390,height:844});await expect(page.locator('[data-film-ready]')).toHaveCount(1);
 await context.close();
});

test('фильм экономит трафик при saveData',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3});
 await context.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true},configurable:true}));
 const page=await context.newPage();const requests:string[]=[];
 page.on('request',request=>{if(/\/v4\/hero-night-v3\/[md]\/\d+\.webp/.test(request.url()))requests.push(request.url())});
 await page.goto(`${baseURL}/`);await expect.poll(()=>requests.some(url=>url.includes('/m/'))).toBe(true);
 // Постер может отдельно запросить первый большой кадр через srcset.
 await page.waitForTimeout(1000);expect(requests.filter(url=>url.includes('/d/')&&!url.endsWith('/0001.webp'))).toHaveLength(0);await context.close();
});

test('поворот переключает набор без пустого кадра при частичном отказе',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
 const page=await context.newPage();const requested:string[]=[];
 await page.route(/\/v4\/hero-night-v3\/d\/\d+\.webp/,route=>route.request().url().endsWith('/0001.webp')?route.continue():route.abort());
 page.on('request',request=>{if(/\/v4\/hero-night-v3\/[md]\/\d+\.webp/.test(request.url()))requested.push(request.url())});
 await page.goto(`${baseURL}/`);await expect(page.locator('[data-film-ready]')).toHaveCount(1);
 await page.evaluate(()=>scrollTo(0,900));await page.waitForTimeout(500);
 const progress=await page.locator('section').first().evaluate(e=>parseFloat((e as HTMLElement).style.getPropertyValue('--p')));
 await page.setViewportSize({width:844,height:390});
 await expect.poll(async()=>Math.abs((await page.locator('section').first().evaluate(e=>parseFloat((e as HTMLElement).style.getPropertyValue('--p'))))-progress)).toBeLessThan(0.03);
 await expect.poll(()=>requested.some(url=>url.includes('/d/'))).toBe(true);
 await expect(page.locator('[data-film-ready]')).toHaveCount(1);
 const pixel=await page.locator('canvas').first().evaluate(c=>Array.from((c as HTMLCanvasElement).getContext('2d')!.getImageData(0,0,1,1).data));expect(pixel[0]+pixel[1]+pixel[2]).toBeGreaterThan(10);
 await page.setViewportSize({width:390,height:844});await expect(page.locator('[data-film-ready]')).toHaveCount(1);await context.close();
});

test('имя доступно без document.fonts',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(document,'fonts',{value:undefined,configurable:true}));
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
 await expect(page.locator('[data-name-ready]')).toHaveCount(1,{timeout:1500});expect(errors).toEqual([]);
});

for(const theme of ['night']) test(`${theme}: навигация и изменение высоты не возвращают к фильму`,async({page},info)=>{
 test.skip(!['tablet-768','mobile-375'].includes(info.project.name));test.setTimeout(60000);
 await page.goto((theme === 'night' ? '/' : '/'));await page.waitForTimeout(400);
 await page.evaluate(()=>{const old=window.scrollTo.bind(window);(window as unknown as Window & {r10Calls:number}).r10Calls=0;window.scrollTo=((...args:unknown[])=>{(window as unknown as Window & {r10Calls:number}).r10Calls++;(old as (...args:unknown[])=>void)(...args)}) as typeof scrollTo});
 for(const id of ['works','prices','faq','steps','contact']){
  if(['works','prices','faq'].includes(id))await page.locator(`header nav a[href="#${id}"]`).click();
  else await page.evaluate(id=>{location.hash=id},id);
  await page.waitForTimeout(1500);
  const position=await page.locator(`#${id}`).evaluate(el=>({top:el.getBoundingClientRect().top,header:document.querySelector('main > header')!.getBoundingClientRect().bottom,y:scrollY}));
  expect(Math.abs(position.top-position.header)).toBeLessThanOrEqual(2);
  const calls=await page.evaluate(()=>(window as unknown as Window & {r10Calls:number}).r10Calls);
  const viewport=page.viewportSize()!;await page.setViewportSize({width:viewport.width,height:viewport.height-50});await page.waitForTimeout(500);
  const after=await page.locator(`#${id}`).evaluate(el=>el.getBoundingClientRect().top);expect(Math.abs(after-position.top)).toBeLessThanOrEqual(52);
  expect(await page.evaluate(()=>(window as unknown as Window & {r10Calls:number}).r10Calls)).toBe(calls);
 }
});
for(const theme of ['night']) test(`${theme}: поворот в сцене и после неё`,async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844}});const page=await context.newPage();await page.goto(`${baseURL}/`);
 const scene=page.locator('[data-v4-hero] section').first();await scene.evaluate(el=>scrollTo({top:((el as HTMLElement).offsetHeight-innerHeight)*.5,behavior:'instant'}));await page.waitForTimeout(600);
 const p=()=>scene.evaluate(el=>(scrollY-(el.getBoundingClientRect().top+scrollY))/((el as HTMLElement).offsetHeight-(el.firstElementChild as HTMLElement).offsetHeight));const before=await p();
 for(const viewport of [{width:844,height:390},{width:390,height:844}]){await page.setViewportSize(viewport);await page.waitForTimeout(500);expect(Math.abs((await p())-before)).toBeLessThan(.02)}
 await scene.evaluate(el=>scrollTo({top:(el as HTMLElement).offsetHeight+400,behavior:'instant'}));await page.waitForTimeout(600);const y=await page.evaluate(()=>scrollY);await page.setViewportSize({width:844,height:390});await page.waitForTimeout(500);expect(await page.evaluate(()=>scrollY)).toBeGreaterThanOrEqual(y-2);await context.close();
});
test('фон загруженного портрета использует токен ночной темы',async({page})=>{
 await page.goto('/');const image=page.locator('#about img');await image.scrollIntoViewIfNeeded();
 await expect(image).toHaveCSS('background-color','rgb(23, 23, 28)');expect(await image.evaluate(el=>getComputedStyle(el).getPropertyValue('--bg-2').trim())).toBe('#17171c');
});
for(const theme of ['night']) test(`${theme}: портрет при ошибке использует цвет темы`,async({page})=>{
 await page.route(/\/.*(?:elena|portrait|about).*\.(?:avif|webp|jpg|png)(?:\?.*)?$/i,route=>route.abort());await page.goto((theme === 'night' ? '/' : '/'));const img=page.locator('#about img');await img.scrollIntoViewIfNeeded();
 await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth===0)).toBe(true);const result=await img.evaluate(el=>({bg:getComputedStyle(el).backgroundColor,token:getComputedStyle(el).getPropertyValue('--bg-2').trim(),picture:getComputedStyle(el.parentElement!).display}));expect(result.bg).toBe(theme==='night'?'rgb(23, 23, 28)':'rgb(230, 228, 222)');expect(result.picture).toBe('contents');
});

test('программная плавная прокрутка не прерывается изменением ширины',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 await page.evaluate(()=>scrollTo({top:700,behavior:'instant'}));await page.waitForTimeout(600);
 await page.evaluate(()=>{const original=window.scrollTo.bind(window);(window as unknown as Window & {r10Calls:number}).r10Calls=0;window.scrollTo=((...args:unknown[])=>{(window as unknown as Window & {r10Calls:number}).r10Calls++;(original as (...args:unknown[])=>void)(...args)}) as typeof scrollTo});
 await page.evaluate(()=>scrollTo({top:1200,behavior:'smooth'}));await page.waitForTimeout(100);await page.setViewportSize({width:844,height:390});await page.waitForTimeout(200);
 expect(await page.evaluate(()=>(window as unknown as Window & {r10Calls:number}).r10Calls)).toBe(1);
});

test('главная: метаданные, Telegram и отсутствие кадров журнала',async({page,request})=>{
 const html=await(await request.get('/')).text();
 const attributes=await page.evaluate(markup=>{const doc=new DOMParser().parseFromString(markup,'text/html');return {lang:doc.documentElement.getAttribute('lang'),shell:doc.documentElement.getAttribute('data-shell'),bodyTag:doc.body.tagName,bodyShell:doc.body.getAttribute('data-shell'),main:doc.querySelector('main')?.getAttribute('data-theme')}},html);
 expect(attributes).toEqual({lang:'ru',shell:'night',bodyTag:'BODY',bodyShell:null,main:'night'});
 const urls:string[]=[],errors:string[]=[];page.on('request',r=>urls.push(r.url()));page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('/');await expect(page.locator('h1')).toHaveCount(1);await expect(page.locator('main')).toHaveAttribute('data-theme','night');
 const title='Елена Бадьина: fashion-визуал для Wildberries и Ozon';
 const description='Главные фото для теста CTR, воронки карточек и нейросъёмка одежды на модели.';
 await expect(page).toHaveTitle(title);await expect(page.locator('meta[name="description"]')).toHaveAttribute('content',description);
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://elena-badyina.example');
 for(const [property,value] of Object.entries({'og:title':title,'og:description':description,'og:type':'website','og:locale':'ru_RU','og:url':'https://elena-badyina.example'}))await expect(page.locator(`meta[property="${property}"]`)).toHaveAttribute('content',value);
 const imageUrl=await page.locator('meta[property="og:image"]').getAttribute('content');expect(imageUrl).toBeTruthy();
 const image=await request.get(new URL(imageUrl!).pathname+new URL(imageUrl!).search);expect(image.status()).toBe(200);expect(image.headers()['content-type']).toContain('image/png');const png=await image.body();expect(png.subarray(0,8)).toEqual(Buffer.from([137,80,78,71,13,10,26,10]));expect(png.readUInt32BE(16)).toBe(1200);expect(png.readUInt32BE(20)).toBe(630);
 await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content','summary_large_image');
 await expect(page.locator('#contact')).toContainText('@badileni');
 for(const [text,intent,count] of [['Получить 2 кадра бесплатно','trial',3],['Заказать главные фото','pack-cover',1],['Заказать воронку','pack-10',1],['Заказать воронку на 20 кадров','pack-20',1],['Написать','project',1]] as const){const links=text==='Написать'?page.locator('main > header a').filter({hasText:text}):page.getByRole('link',{name:text,exact:true});await expect(links).toHaveCount(count);for(const link of await links.all()){await expect(link).toHaveAttribute('href',telegramHref(intent)!);await expect(link).toHaveAttribute('target','_blank');await expect(link).toHaveAttribute('rel','noopener noreferrer');const href=(await link.getAttribute('href'))!;expect(new URL(href).searchParams.get('text')).toBe(intentMessages[intent]);expect(href.length).toBeLessThan(2000)}}
 expect(urls.filter(url=>url.includes('hero-journal'))).toEqual([]);expect(errors).toEqual([]);
 const skip=page.locator('.skip-link');await skip.focus();expect(await skip.evaluate(e=>({color:getComputedStyle(e).outlineColor,width:getComputedStyle(e).outlineWidth}))).toEqual({color:'rgb(212, 255, 58)',width:'2px'});
 const xml=await(await request.get('/sitemap.xml')).text();expect(xml).toContain('/works');expect(xml).not.toContain('/lab');
 for(const route of ['/lab/v4-night','/lab/hero-night','/lab/film']){await page.goto(route);await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/)}
});

 test('светлая лаборатория открывается без кадров фильма',async({page})=>{const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&!/\/v4\/hero-journal-v3\//.test(r.url()))errors.push(`${r.status()} ${r.url()}`)});page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())&&!(/hydrat/i.test(m.text())&&m.text().includes('/v4/hero-journal-v3/')))errors.push(m.text())});const response=await page.goto('/lab/v4-journal');expect(response?.status()).toBe(200);await expect(page.locator('h1')).toHaveCount(1);await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);expect(errors).toEqual([])});
