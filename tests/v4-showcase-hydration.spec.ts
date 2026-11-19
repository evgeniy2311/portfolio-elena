import { test, expect } from '@playwright/test';

for(const theme of ['night']) for(const id of ['works','prices','steps','contact','funnel']) {
  test(`${theme}: #${id} сохраняет положение при поздней гидратации`,async({page},info)=>{
    test.skip(info.project.name==='tablet-768','Проверяются телефон, 1024 и 1440');
    let release!:()=>void; const gate=new Promise<void>(resolve=>{release=resolve;});
    await page.route('**/*',async route=>{if(route.request().resourceType()==='script') await Promise.all([gate,new Promise(r=>setTimeout(r,3000))]); await route.continue();});
    await page.goto(`/#${id}`,{waitUntil:'commit'}); const section=page.locator(`#${id}`); await section.waitFor();
    await page.waitForFunction(()=>{const el=document.querySelector('#funnel'); return !!el && getComputedStyle(el).backgroundColor!=='rgba(0, 0, 0, 0)';});
    await page.waitForTimeout(500);
    const measure=()=>page.evaluate((key)=>{const section=document.getElementById(key)!,header=document.querySelector('header')!;const parts=[...document.querySelectorAll('#funnel, #works, #check, #steps, #works article, #works [tabindex] a, #works img, #check img, #steps [data-step-slot]')].map(el=>{const box=el.getBoundingClientRect();return [box.width,box.height];});return {relative:section.getBoundingClientRect().top-header.getBoundingClientRect().bottom,height:document.documentElement.scrollHeight,parts};},id);
    const before=await measure(); await page.waitForTimeout(3000); release();
    await page.waitForFunction(()=>{const el=document.querySelector('#funnel');return !!el && Object.keys(el).some(k=>k.startsWith('__reactFiber$'));}); await page.waitForTimeout(2000);
    const after=await measure(); expect(after.parts.length).toBe(before.parts.length); const partsDelta=Math.max(0,...before.parts.flatMap((box,i)=>box.map((v,j)=>Math.abs(v-after.parts[i][j])))); console.log(`ГЕОМЕТРИЯ ${info.project.name} ${theme} ${id} ${JSON.stringify({before:{relative:before.relative,height:before.height},after:{relative:after.relative,height:after.height},partsDelta})}`); expect(Math.abs(after.relative-before.relative),`${id}: ${JSON.stringify({before,after})}`).toBeLessThanOrEqual(1); expect(Math.abs(after.height-before.height),`${id}: ${JSON.stringify({before,after})}`).toBeLessThanOrEqual(1); expect(partsDelta).toBeLessThanOrEqual(1);
  });
}

for(const theme of ['night']) test(`${theme}: прямой якорь шагов показывает шесть кадров`,async({page},info)=>{
  test.skip(info.project.name==='tablet-768','Проверяются телефон, 1024 и 1440');
  await page.goto(`/#steps`); const section=page.locator('#steps'); await page.waitForTimeout(3000); expect(await section.getAttribute('data-steps-entered')).toBe('true');
  const images=section.locator('[data-step-slot] img'); expect(await images.count()).toBe(6);
  const visible=await images.evaluateAll(els=>els.map(el=>{const img=el as HTMLImageElement; if(!img.complete||img.naturalWidth===0)return false; for(let node:Element|null=img;node;node=node.parentElement){const css=getComputedStyle(node);if(css.display==='none'||css.visibility==='hidden'||Number(css.opacity)===0)return false;} return true;})); expect(visible).toEqual(Array(6).fill(true));
});
test('колесо проходит шесть состояний и возвращает пустые места',async({page},info)=>{
  test.skip(info.project.name!=='laptop-1024' && info.project.name!=='desktop-1440','Липкая сцена только на компьютере'); test.setTimeout(45000);
  await page.goto('/'); const section=page.locator('#funnel'); await expect(section).toHaveAttribute('data-enabled','true');
  const geometry=await section.evaluate(el=>({top:el.getBoundingClientRect().top+scrollY,travel:el.clientHeight-el.firstElementChild!.clientHeight}));
  await page.evaluate(top=>window.scrollTo({top,behavior:'instant'}),geometry.top); await expect(section.locator('[data-filled="true"]')).toHaveCount(0); await page.mouse.move(10,200);
  for(let step=1;step<=5;step++){const target=geometry.top+geometry.travel*(step+.2)/6; const current=await page.evaluate(()=>scrollY); await page.mouse.wheel(0,target-current); await expect(section.locator('[data-filled="true"]')).toHaveCount(step); await page.waitForTimeout(1300); expect(await section.locator('canvas').evaluateAll(cs=>cs.every(c=>getComputedStyle(c).opacity==='0'))).toBeTruthy();}
  await page.mouse.wheel(0,-(await page.evaluate(()=>scrollY))-10); await expect(section.locator('[data-filled="true"]')).toHaveCount(0);
});

test('переключение ширины и уменьшенного движения меняет только CSS-режим',async({page},info)=>{
  test.skip(info.project.name!=='desktop-1440','Достаточно одного десктопного браузера');
  test.setTimeout(90000);
  await page.addInitScript(()=>{const events:boolean[]=[];(window as typeof window & {motionEvents:boolean[]}).motionEvents=events;matchMedia('(scripting: enabled) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)').addEventListener('change',event=>events.push(event.matches));});
  const settle=()=>page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  await page.setViewportSize({width:1023,height:768}); await page.goto('/#funnel'); const section=page.locator('#funnel'),stage=section.locator(':scope > div').first();
  await expect(stage).toHaveCSS('position','static'); await expect(section).not.toHaveAttribute('data-enabled','true'); await expect(section.locator('[data-filled="true"]')).toHaveCount(5); await settle();
  await page.setViewportSize({width:1024,height:768}); await expect(stage).toHaveCSS('position','sticky'); await expect(section).toHaveAttribute('data-enabled','true'); await settle();
  const tall=await section.evaluate(el=>el.getBoundingClientRect().height); expect(tall).toBeGreaterThanOrEqual(2400);
  await section.evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY+(el.clientHeight-el.firstElementChild!.clientHeight)*.55,behavior:'instant'})); await expect(section.locator('[data-filled="true"]')).toHaveCount(3);
  await page.setViewportSize({width:1023,height:768}); await expect(stage).toHaveCSS('position','static'); await expect(section).not.toHaveAttribute('data-enabled','true'); await expect(section.locator('[data-filled="true"]')).toHaveCount(5); await settle();
  await page.setViewportSize({width:1024,height:768}); await expect(stage).toHaveCSS('position','sticky'); await expect(section).toHaveAttribute('data-enabled','true'); await settle();
  for(let i=0;i<20;i++){
    let count=await page.evaluate(()=>(window as typeof window & {motionEvents:boolean[]}).motionEvents.length);
    await page.emulateMedia({reducedMotion:'reduce'}); await expect.poll(()=>page.evaluate(n=>(window as typeof window & {motionEvents:boolean[]}).motionEvents.slice(n).includes(false),count)).toBe(true); await expect(stage).toHaveCSS('position','static'); await expect(section).not.toHaveAttribute('data-enabled','true'); await expect(section.locator('[data-filled="true"]')).toHaveCount(5); await settle();
    count=await page.evaluate(()=>(window as typeof window & {motionEvents:boolean[]}).motionEvents.length);
    await page.emulateMedia({reducedMotion:'no-preference'}); await expect.poll(()=>page.evaluate(n=>(window as typeof window & {motionEvents:boolean[]}).motionEvents.slice(n).includes(true),count)).toBe(true); await expect(stage).toHaveCSS('position','sticky'); await expect(section).toHaveAttribute('data-enabled','true'); await settle();
  }
  const events=await page.evaluate(()=>(window as typeof window & {motionEvents:boolean[]}).motionEvents);console.log('СОБЫТИЯ MATCHMEDIA',JSON.stringify(events));expect(events.slice(-40)).toEqual(Array.from({length:40},(_,i)=>i%2===1));
  await page.setViewportSize({width:1023,height:768}); await expect(stage).toHaveCSS('position','static'); await expect(section).not.toHaveAttribute('data-enabled','true'); await expect(section.locator('[data-filled="true"]')).toHaveCount(5);
});
test('pageshow повторно измеряет сцену после восстановления',async({page},info)=>{
  test.skip(info.project.name!=='desktop-1440','Достаточно одного десктопного браузера');
  await page.goto('/#funnel'); const section=page.locator('#funnel'); await expect(section).toHaveAttribute('data-enabled','true');
  await section.evaluate(el=>window.scrollTo({top:el.getBoundingClientRect().top+scrollY+(el.clientHeight-el.firstElementChild!.clientHeight)*.55,behavior:'instant'})); await expect(section.locator('[data-filled="true"]')).toHaveCount(3);
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))); await expect(section.locator('[data-filled="true"]')).toHaveCount(3);
});
test('раннее нажатие Работы не теряет позицию после гидратации',async({page},info)=>{
  test.skip(info.project.name==='tablet-768','Проверяются телефон, 1024 и 1440');
  let release!:()=>void; const gate=new Promise<void>(resolve=>{release=resolve;}); await page.route('**/*',async route=>{if(route.request().resourceType()==='script')await Promise.all([gate,new Promise(r=>setTimeout(r,3000))]);await route.continue();});
  await page.goto('/',{waitUntil:'commit'}); await page.locator('header a[href="#works"]').click(); await expect(page).toHaveURL(/#works$/); await page.waitForTimeout(600);
  const measure=()=>page.evaluate(()=>({top:document.querySelector('#works')!.getBoundingClientRect().top-document.querySelector('header')!.getBoundingClientRect().bottom,height:document.documentElement.scrollHeight}));
  const before=await measure(); await page.waitForTimeout(3000); release(); await page.waitForFunction(()=>{const el=document.querySelector('#funnel');return !!el && Object.keys(el).some(k=>k.startsWith('__reactFiber$'));}); await page.waitForTimeout(2000); const after=await measure();
  expect(Math.abs(after.top-before.top)).toBeLessThanOrEqual(1); expect(Math.abs(after.height-before.height)).toBeLessThanOrEqual(1);
});
test('без JavaScript воронка остаётся плоской и заполненной',async({browser},info)=>{
  test.skip(info.project.name!=='desktop-1440','Достаточно одной десктопной ширины'); const context=await browser.newContext({baseURL:process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000',javaScriptEnabled:false,viewport:{width:1440,height:900}}); const page=await context.newPage();
  await page.goto('/'); const section=page.locator('#funnel'); await expect(section.locator(':scope > div').first()).toHaveCSS('position','static'); await expect(section.locator('[data-filled="true"]')).toHaveCount(5); expect(await section.evaluate(el=>el.getBoundingClientRect().height)).toBeLessThan(2400); await context.close();
});
