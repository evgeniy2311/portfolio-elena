import { test, expect } from '@playwright/test';

for (const theme of ['journal', 'night']) for (const failure of ['throw', 'null'] as const) {
  test(`${theme}: запасной режим canvas ${failure}`, async ({ page }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.setViewportSize({width:1440,height:900});
    await page.addInitScript(mode => {
      HTMLCanvasElement.prototype.getContext = function () { if (mode === 'throw') throw new Error('canvas unavailable'); return null; } as typeof HTMLCanvasElement.prototype.getContext;
    }, failure);
    await page.goto(`/lab/v4-${theme}`, {waitUntil:'networkidle'});
    await expect(page.locator('#funnel')).toHaveAttribute('data-enabled', 'true');
    for (const selector of ['#funnel', '#works', '#steps', '#check', '#contact']) {
      const section = page.locator(selector); await section.scrollIntoViewIfNeeded();
      if (selector === '#funnel') { await section.evaluate(el => window.scrollTo({top:el.getBoundingClientRect().top+scrollY+(el.clientHeight-el.firstElementChild!.clientHeight)*.99,behavior:'instant'})); await expect(section.locator('[data-filled="true"]')).toHaveCount(5); }
      const images = section.locator('img'); expect(await images.count()).toBeGreaterThan(0);
      for (const image of await images.all()) {
        await image.scrollIntoViewIfNeeded();
        await expect(image).toBeVisible();
        await expect.poll(() => image.evaluate(el=>{let p:Element|null=el;while(p){const s=getComputedStyle(p);if(s.visibility==='hidden'||s.display==='none'||Number(s.opacity)===0)return false;p=p.parentElement;}return true;})).toBeTruthy();
        await expect.poll(() => image.evaluate((el:HTMLImageElement)=>el.complete && el.naturalWidth > 0 && !el.hasAttribute('data-failed') && !el.currentSrc.startsWith('data:'))).toBeTruthy();
      }
    }
    await page.waitForTimeout(1200);
    await expect(page.locator('#funnel canvas, #works canvas, #steps canvas, #check canvas, #contact canvas')).toHaveCount(0);
    expect(await page.locator('canvas').evaluateAll(cs=>cs.filter(c=>{let e:Element|null=c;while(e){const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||s.opacity==='0')return false;e=e.parentElement;}return true;}).length)).toBe(0);
    expect(errors).toEqual([]);
  });
}
test('ошибка drawImage удаляет canvas и оставляет кадры', async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  const errors:string[]=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.addInitScript(() => { const original=CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage=function(this:CanvasRenderingContext2D,...args:Parameters<typeof original>){if(this.canvas.closest('#steps')) throw new Error('draw unavailable'); return original.apply(this,args);} as typeof original; });
  await page.goto('/lab/v4-journal',{waitUntil:'networkidle'}); await expect(page.locator('#funnel')).toHaveAttribute('data-enabled','true');
  const section=page.locator('#steps'); await section.scrollIntoViewIfNeeded(); await expect(section).toHaveAttribute('data-steps-entered','true');
  await expect.poll(()=>section.locator('img').evaluateAll(els=>els.every(e=>(e as HTMLImageElement).complete&&(e as HTMLImageElement).naturalWidth>0))).toBeTruthy();
  await page.waitForTimeout(2600); await expect(section.locator('canvas')).toHaveCount(0); for(const img of await section.locator('img').all()) await expect(img).toBeVisible(); expect(errors).toEqual([]);
});
test('кадры не зависят от getImageData и image.decode', async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  const errors:string[]=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.addInitScript(() => {
    const decode=HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode=function(){if(this.closest('#steps')) throw new Error('decode unavailable');return decode.call(this);};
    const pixels=CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData=function(this:CanvasRenderingContext2D,...args:Parameters<typeof pixels>){if(this.canvas.closest('#steps'))throw new Error('pixels unavailable');return pixels.apply(this,args);};
  });
  await page.goto('/lab/v4-journal',{waitUntil:'networkidle'}); await expect(page.locator('#funnel')).toHaveAttribute('data-enabled','true');
  const section=page.locator('#steps'); await section.scrollIntoViewIfNeeded(); await expect(section).toHaveAttribute('data-steps-entered','true'); await page.waitForTimeout(2600);
  const imgs=section.locator('img'); await expect(imgs).toHaveCount(6); await expect.poll(()=>imgs.evaluateAll(es=>es.every(e=>(e as HTMLImageElement).naturalWidth>0))).toBeTruthy();
  for(const image of await imgs.all()) await expect(image).toBeVisible(); expect(errors).toEqual([]);
});
