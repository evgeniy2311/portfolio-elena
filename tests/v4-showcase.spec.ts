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
    const lines = await page.locator('#check h3').evaluateAll(headings => headings.map(h => { const css = getComputedStyle(h.parentElement!.parentElement!, '::before'); return [css.height, css.transform]; }));
    expect(lines).toEqual(Array(4).fill(['1px', 'none']));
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
  await page.waitForTimeout(1300);
  expect(await funnel.locator('canvas').evaluateAll(cs => cs.every(c => getComputedStyle(c).opacity === '0'))).toBeTruthy();
  await funnel.evaluate(el => window.scrollTo({top:el.getBoundingClientRect().top + scrollY, behavior:'instant'}));
  await expect(funnel.locator('[data-filled="true"]')).toHaveCount(0);
  await page.waitForTimeout(1300);
  expect(await funnel.locator('canvas').evaluateAll(cs => cs.every(c => getComputedStyle(c).opacity === '0'))).toBeTruthy();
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
test('PixelReveal останавливается при смене reduced motion во время сборки', async ({page}) => {
  await page.setViewportSize({width:1024,height:600});
  await page.exposeBinding('reduceFromDraw', async ({page: current}) => { await current.emulateMedia({reducedMotion:'reduce'}); });
  await page.addInitScript(() => {
    type Probe = {requested:boolean; visible:boolean; afterReduced:number};
    const w=window as unknown as {motionProbe:Probe; reduceFromDraw:()=>Promise<void>}; w.motionProbe={requested:false,visible:false,afterReduced:0};
    const original=CanvasRenderingContext2D.prototype.drawImage, media=matchMedia('(prefers-reduced-motion: reduce)');
    CanvasRenderingContext2D.prototype.drawImage=function(this:CanvasRenderingContext2D,...args:Parameters<typeof original>){
      const result=original.apply(this,args), canvas=this.canvas;
      if(canvas.closest('#funnel')) {
        if(media.matches) w.motionProbe.afterReduced++;
        if(!w.motionProbe.requested){w.motionProbe.requested=true;queueMicrotask(()=>{w.motionProbe.visible=canvas.isConnected && getComputedStyle(canvas).opacity==='1';void w.reduceFromDraw();});}
      }
      return result;
    } as typeof original;
  });
  await page.goto('/lab/v4-journal'); const funnel=page.locator('#funnel'); await expect(funnel).toHaveAttribute('data-enabled','true');
  await funnel.evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY+(el.clientHeight-el.firstElementChild!.clientHeight)*.55,behavior:'instant'}));
  await expect.poll(()=>page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)).toBeTruthy();
  await page.waitForTimeout(1200);
  const probe=await page.evaluate(()=>(window as unknown as {motionProbe:{requested:boolean;visible:boolean;afterReduced:number}}).motionProbe);
  expect(probe).toEqual({requested:true,visible:true,afterReduced:0}); await expect(funnel.locator('canvas')).toHaveCount(0);
});

test('PixelReveal не запускается после включения reduced motion вне экрана', async ({page}) => {
  await page.addInitScript(() => { const original = CanvasRenderingContext2D.prototype.drawImage; (window as unknown as {workDraws:number}).workDraws = 0; CanvasRenderingContext2D.prototype.drawImage = function (this: CanvasRenderingContext2D, ...args: Parameters<typeof original>) { if (this.canvas.closest('#works')) (window as unknown as {workDraws:number}).workDraws++; return original.apply(this, args); } as typeof original; });
  await page.goto('/lab/v4-journal'); await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#works article').first().scrollIntoViewIfNeeded(); await page.waitForTimeout(1300);
  expect(await page.evaluate(() => (window as unknown as {workDraws:number}).workDraws)).toBe(0);
  expect(await page.locator('#works canvas').evaluateAll(cs=>cs.every(c=>getComputedStyle(c).opacity==='0'||getComputedStyle(c).display==='none'))).toBeTruthy();
});
test('зоны ссылок работ не меньше 44 px', async ({page}) => {
  for(const width of [375,1440]) { await page.setViewportSize({width,height:900}); await page.goto('/lab/v4-journal');
    for(const link of await page.getByRole('link',{name:/^(Смотреть серию|Все работы)$/}).all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});
test('разделы доступны без JavaScript', async ({browser}) => {
  const context=await browser.newContext({baseURL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000', javaScriptEnabled:false,viewport:{width:375,height:667}}); const page=await context.newPage();
  await page.goto('/lab/v4-journal'); for(const id of ['funnel','works','check']) await expect(page.locator(`#${id}`)).toBeVisible();
  await expect(page.locator('#funnel [data-filled="true"]')).toHaveCount(5); await expect(page.locator('#works article')).toHaveCount(3);
  await expect(page.locator('#check h3')).toHaveCount(4); await expect(page.locator('#steps [data-step-slot] img')).toHaveCount(6);
  await expect(page.locator('#steps canvas')).toHaveCount(0);
  const lines = await page.locator('#check h3').evaluateAll(headings => headings.map(h => { const css=getComputedStyle(h.parentElement!.parentElement!, '::before'); return [css.height, css.transform]; }));
  expect(lines).toEqual(Array(4).fill(['1px','none'])); await context.close();
});
test('линии сверки рисуются слева направо', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'}); await page.goto('/lab/v4-journal');
  await page.locator('#steps').scrollIntoViewIfNeeded(); await expect(page.locator('#steps')).toHaveAttribute('data-steps-entered','true');
  const row = page.locator('#check h3').first().locator('../..'); await row.scrollIntoViewIfNeeded(); await page.waitForTimeout(1000);
  const values = await row.evaluate(async el => {
    const parent = el.parentElement!; const state = () => new DOMMatrixReadOnly(getComputedStyle(el, '::before').transform).a;
    parent.setAttribute('data-v4-pending','true'); await new Promise(r => setTimeout(r,1000)); const start = state();
    parent.removeAttribute('data-v4-pending'); await new Promise(r => setTimeout(r,1000)); return [start,state(),getComputedStyle(el, '::before').height] as const;
  });
  expect(values[0]).toBeLessThan(.01); expect(values[1]).toBeGreaterThan(.99); expect(values[2]).toBe('1px');
});
test('общая сетка и типографика разделов', async ({page}) => {
  await page.setViewportSize({width:1440,height:900}); await page.emulateMedia({reducedMotion:'reduce'}); await page.goto('/lab/v4-journal');
  const m=await page.evaluate(()=>{const f=document.querySelector('#funnel')!, h=f.querySelector('h2')!, header=h.parentElement!.parentElement!, a=document.querySelector('#works article')!, check=document.querySelector('#check h3')!, layout=check.parentElement!.parentElement!.parentElement!.parentElement!; const grid=header.getBoundingClientRect(), unit=(grid.width-11*24)/12; return {head:header.getBoundingClientRect().height, right:header.lastElementChild!.getBoundingClientRect().left, work:a.children[1].getBoundingClientRect().left, check:layout.lastElementChild!.getBoundingClientRect().left, origin:grid.left, unit, nbsp:document.querySelector('#works')!.textContent!.includes('\u00a0')}; });
  expect(m.head).toBeLessThanOrEqual(200); expect(m.right).toBeCloseTo(m.origin+7*(m.unit+24),0); expect(m.work).toBeCloseTo(m.origin+3*(m.unit+24),0); expect(m.check).toBeCloseTo(m.right,0); expect(m.nbsp).toBeTruthy();
});
test('первый кадр на планшете и три кадра кейса без растяжения', async ({page}) => {
  await page.setViewportSize({width:768,height:1024}); await page.emulateMedia({reducedMotion:'reduce'}); await page.goto('/lab/v4-journal');
  const result=page.locator('#works article').first().locator('img'); await expect(result).toHaveCount(4);
  const boxes=(await result.evaluateAll(cs=>cs.map(c=>c.getBoundingClientRect()))).slice(1); expect(Math.max(...boxes.map(b=>b.top))-Math.min(...boxes.map(b=>b.top))).toBeLessThan(2);
  const image=page.locator('#funnel img').first(); await image.scrollIntoViewIfNeeded(); await image.evaluate((el:HTMLImageElement)=>el.decode());
  const info=await image.evaluate(async (el:HTMLImageElement)=>{const bitmap=await createImageBitmap(await (await fetch(el.currentSrc)).blob()); return {file:bitmap.width,shown:el.getBoundingClientRect().width};}); expect(info.file).toBeGreaterThanOrEqual(info.shown);
});
test('файлы кадров лонгслива учитывают увеличение', async ({page}) => {
  for (const width of [390,1920]) {
    await page.setViewportSize({width,height:900}); await page.emulateMedia({reducedMotion:'reduce'}); await page.goto('/lab/v4-journal');
    const article=page.locator('#works article').first(); await article.scrollIntoViewIfNeeded();
    const images=article.locator('img'); await expect(images).toHaveCount(4);
    for(const image of (await images.all()).slice(1)) {
      await image.scrollIntoViewIfNeeded(); await image.evaluate((el:HTMLImageElement)=>el.decode());
      const info=await image.evaluate(async (el:HTMLImageElement)=>{const bitmap=await createImageBitmap(await (await fetch(el.currentSrc)).blob()); return {file:bitmap.width, shown:el.getBoundingClientRect().width};});
      expect(info.file).toBeGreaterThanOrEqual(info.shown);
    }
  }
});
for (const theme of ['journal','night']) {
  test(`${theme}: три шага и шесть кадров`, async ({page}) => {
    await page.setViewportSize({width:1440,height:900}); await page.goto(`/lab/v4-${theme}`);
    const section=page.locator('#steps'); const slots=section.locator('[data-step-slot]'); await expect(slots).toHaveCount(9); await expect(slots.locator('img')).toHaveCount(6); await expect(slots.locator('[aria-hidden="true"][data-empty]')).toHaveCount(3);
    await section.scrollIntoViewIfNeeded(); await expect(section).toHaveAttribute('data-steps-entered','true'); await page.waitForTimeout(2500);
    expect(await slots.locator('canvas').evaluateAll(cs=>cs.every(c=>getComputedStyle(c).opacity==='0'||getComputedStyle(c).display==='none'))).toBeTruthy();
    await expect.poll(()=>slots.locator('img').evaluateAll(ims=>ims.every(im=>(im as HTMLImageElement).complete&&(im as HTMLImageElement).naturalWidth>0))).toBeTruthy();
    const tops=await section.getByText(/^ШАГ\s*\d$/).evaluateAll(els=>els.map(e=>e.getBoundingClientRect().top)); expect(Math.max(...tops)-Math.min(...tops)).toBeLessThan(2);
    await page.emulateMedia({reducedMotion:'reduce'}); await page.goto(`/lab/v4-${theme}`); const reduced=page.locator('#steps [data-step-slot]');
    await expect(reduced.locator('img')).toHaveCount(6); for(const img of await reduced.locator('img').all()) await expect(img).toBeVisible();
    await expect(reduced.locator('canvas')).toHaveCount(0);
    await page.setViewportSize({width:390,height:844}); expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBe(0);
  });
}
test('названия деталей на телефоне в одну строку',async({page})=>{await page.setViewportSize({width:375,height:667});await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/lab/v4-journal');const lines=await page.locator('#check h3').evaluateAll(els=>els.map(e=>{const r=document.createRange();r.selectNodeContents(e);return new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size}));expect(lines).toEqual([1,1,1,1]);});

test('ошибка изображения шага не скрывает рамку и не запускает canvas', async ({page}) => {
  await page.route('**/works/_r/beige-windbreaker/frame-12-*', route=>route.abort());
  await page.goto('/lab/v4-journal'); const image=page.locator('#steps [data-step-slot] img').nth(1); await image.scrollIntoViewIfNeeded();
  await expect(image).toHaveAttribute('data-failed',''); await page.waitForTimeout(1800);
  await expect(image.locator('..').locator('..').locator('canvas')).toHaveCount(0);
});
test('переход по якорю запускает сцену шагов', async ({page})=>{
  await page.goto('/lab/v4-journal#steps'); const section=page.locator('#steps'); await expect(section).toHaveAttribute('data-steps-entered','true'); await page.waitForTimeout(2500);
  expect(await section.locator('canvas').evaluateAll(cs=>cs.every(c=>getComputedStyle(c).opacity==='0'))).toBeTruthy();
});
test('медленная загрузка кадра не задерживает линию шага', async ({page})=>{
  await page.route('**/works/_r/beige-windbreaker/source-1-*', async route => { await new Promise(r=>setTimeout(r,3500)); await route.continue().catch(()=>{}); });
  await page.goto('/lab/v4-journal',{waitUntil:'domcontentloaded'}); const section=page.locator('#steps'); await section.scrollIntoViewIfNeeded(); await expect(section).toHaveAttribute('data-steps-entered','true'); await page.waitForTimeout(1300);
  const value=await section.locator('[data-step-slot]').first().evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el.parentElement!.parentElement!, '::before').transform).a); expect(value).toBeGreaterThan(.99);
});
