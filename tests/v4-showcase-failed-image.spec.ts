import { test, expect } from '@playwright/test';

const files = ['source-1','frame-12','frame-15','frame-12','frame-15','frame-11'];
for (const theme of ['journal','night']) for (let index=0;index<6;index++) {
  test(`${theme}: ошибка кадра шага ${index+1} сохраняет место`, async ({page}) => {
    await page.setViewportSize({width:1440,height:900});
    let release!:()=>void; const gate=new Promise<void>(resolve=>{release=resolve;});
    await page.route(`**/works/_r/beige-windbreaker/${files[index]}-*`, async route=>{await gate;await route.fulfill({status:404,body:''});});
    await page.goto(`/lab/v4-${theme}`,{waitUntil:'domcontentloaded'}); await expect(page.locator('#funnel')).toHaveAttribute('data-enabled','true');
    const image=page.locator('#steps [data-step-slot] img').nth(index); const slot=image.locator('xpath=ancestor::*[@data-step-slot]');
    const before=await slot.boundingBox(); await image.scrollIntoViewIfNeeded(); await expect(page.locator('#steps')).toHaveAttribute('data-steps-entered','true'); release(); await expect(image).toHaveAttribute('data-failed','');
    await expect(slot.locator('canvas')).toHaveCount(0);
    const after=await slot.boundingBox(); expect(after!.width).toBeCloseTo(before!.width,1); expect(after!.height).toBeCloseTo(before!.height,1);
    const state=await image.evaluate(el=>{const slot=el.closest('[data-step-slot]')!; const s=getComputedStyle(slot), img=getComputedStyle(el);return {background:s.backgroundColor,image:img.backgroundColor,border:s.borderTopWidth,outline:getComputedStyle(slot.firstElementChild!).outlineStyle};});
    expect(state.image).toBe(state.background); expect(state.border).toBe('1px'); expect(state.outline).toBe('none'); expect(state.background).toBe(theme==='night'?'rgb(13, 13, 16)':'rgb(241, 240, 236)');
  });
}
test('ошибка до повторного запуска эффекта не создаёт canvas',async({page})=>{
  await page.setViewportSize({width:1440,height:900}); let release!:()=>void; const gate=new Promise<void>(resolve=>{release=resolve;});
  const hydrationErrors:string[]=[]; page.on('console',m=>{if(/hydrat/i.test(m.text()))hydrationErrors.push(m.text());});
  await page.route('**/works/_r/beige-windbreaker/frame-12-*',async route=>{await gate;await route.fulfill({status:404,body:''});});
  await page.goto('/lab/v4-night',{waitUntil:'domcontentloaded'}); await expect(page.locator('#funnel')).toHaveAttribute('data-enabled','true');
  const steps=page.locator('#steps'); await steps.evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY-innerHeight-200,behavior:'instant'}));
  const image=steps.locator('[data-step-slot] img').nth(1); release(); await expect(image).toHaveAttribute('data-failed','');
  await expect(steps).not.toHaveAttribute('data-steps-entered','true'); await steps.scrollIntoViewIfNeeded(); await expect(steps).toHaveAttribute('data-steps-entered','true');
  await expect(image.locator('xpath=ancestor::*[@data-step-slot]').locator('canvas')).toHaveCount(0); expect(hydrationErrors).toEqual([]);
});

for(const theme of ['journal','night']) test(`${theme}: ошибки изображений других разделов используют цвет темы`,async({page})=>{
  test.setTimeout(90000); await page.setViewportSize({width:1440,height:900});
  await page.route('**/works/_r/**',route=>route.fulfill({status:404,body:''}));
  await page.goto(`/lab/v4-${theme}`,{waitUntil:'domcontentloaded'}); await expect(page.locator('#funnel')).toHaveAttribute('data-enabled','true');
  const selectors=['#funnel img','#works article img','#check img','#check img[alt=""]','#works [tabindex="0"] img','#contact img'];
  for(const selector of selectors) {
    const image=page.locator(selector).first(); await image.scrollIntoViewIfNeeded(); await expect(image).toHaveAttribute('data-failed','');
    expect(await image.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(theme==='night'?'rgb(13, 13, 16)':'rgb(241, 240, 236)');
  }
  const result=page.locator('#works article').first().locator('img').nth(1); await result.scrollIntoViewIfNeeded(); await expect(result).toHaveAttribute('data-failed','');
  expect(await result.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(theme==='night'?'rgb(13, 13, 16)':'rgb(241, 240, 236)');
});

test('ошибка во время сборки удаляет уже видимый canvas',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.addInitScript(()=>{
    const w=window as unknown as {stepFailure:{fired:boolean; visible:boolean}}; w.stepFailure={fired:false,visible:false};
    const original=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(this:CanvasRenderingContext2D,...args:Parameters<typeof original>){
      const result=original.apply(this,args), canvas=this.canvas, slot=canvas.closest('[data-step-slot]');
      if(slot && slot===document.querySelector('#steps [data-step-slot]') && !w.stepFailure.fired){
        w.stepFailure.fired=true; queueMicrotask(()=>{w.stepFailure.visible=canvas.isConnected && getComputedStyle(canvas).opacity==='1';slot.querySelector('img')?.dispatchEvent(new Event('error'));});
      }
      return result;
    } as typeof original;
  });
  await page.goto('/lab/v4-night',{waitUntil:'networkidle'}); await expect(page.locator('#funnel')).toHaveAttribute('data-enabled','true');
  const steps=page.locator('#steps'); const frame=steps.locator('[data-step-slot]').first(); const image=frame.locator('img'); const before=await frame.boundingBox();
  await steps.scrollIntoViewIfNeeded(); await expect(steps).toHaveAttribute('data-steps-entered','true');
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {stepFailure:{fired:boolean}}).stepFailure.fired)).toBeTruthy();
  await expect(image).toHaveAttribute('data-failed',''); await expect(frame.locator('canvas')).toHaveCount(0);
  const state=await frame.evaluate(el=>({visible:(window as unknown as {stepFailure:{visible:boolean}}).stepFailure.visible,background:getComputedStyle(el).backgroundColor,image:getComputedStyle(el.querySelector('img')!).backgroundColor,border:getComputedStyle(el).borderTopWidth}));
  expect(state).toEqual({visible:true,background:'rgb(13, 13, 16)',image:'rgb(13, 13, 16)',border:'1px'});
  const after=await frame.boundingBox(); expect(after!.width).toBeCloseTo(before!.width,1); expect(after!.height).toBeCloseTo(before!.height,1);
});
