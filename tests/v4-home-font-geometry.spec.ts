import { expect, test } from '@playwright/test';

test('поздние шрифты не сдвигают разделы главной',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');test.setTimeout(90000);
 for(const width of [390,768,1440]){
  const context=await browser.newContext({viewport:{width,height:900}});let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve});await context.route(/\/_next\/static\/.*\.woff2(?:\?.*)?$/,async route=>{await gate;await route.continue().catch(()=>{})});const page=await context.newPage();await page.goto('/',{waitUntil:'domcontentloaded'});
  const measure=()=>page.evaluate(()=>[...document.querySelectorAll('main > section, main > div')].map(element=>{const r=element.getBoundingClientRect();return {id:element.id,top:r.top+scrollY,height:r.height}}));await page.waitForTimeout(3000);const before=await measure();release();await page.evaluate(()=>document.fonts.ready);const after=await measure();expect(after.length).toBe(before.length);for(let i=0;i<before.length;i++)for(const key of ['top','height'] as const)expect(Math.abs(before[i][key]-after[i][key]),`${width}: ${before[i].id} ${key}`).toBeLessThanOrEqual(2);await context.close();
 }
});
