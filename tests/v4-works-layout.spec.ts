import { test, expect } from '@playwright/test';
import { works } from '../lib/works';

test('геометрия всех работ зарезервирована до шрифтов и гидрации',async ({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440'); test.setTimeout(240000);
 for(const width of [375,1024,1440]) for(const work of works){
  const context=await browser.newContext({viewport:{width,height:900}});let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve});
  await context.route(/\/_next\/static\/.*\.(?:js|woff2?)(?:\?.*)?$/,async route=>{await gate;await route.continue().catch(()=>{});});
  const page=await context.newPage();await page.goto(`/works/${work.slug}`,{waitUntil:'commit'});await page.locator('#series').waitFor();
  const measure=()=>page.evaluate(()=>({height:document.documentElement.scrollHeight,sections:[...document.querySelectorAll('main > section,main > nav,main > div')].map(element=>{const rect=element.getBoundingClientRect();return [rect.top+scrollY,rect.height]})}));
  const before=await measure();release();await page.waitForFunction(()=>{const main=document.querySelector('main');return main&&Object.keys(main).some(key=>key.startsWith('__reactFiber$'))});await page.evaluate(()=>document.fonts.ready);const after=await measure();
  expect(Math.abs(before.height-after.height),`${work.slug} ${width}: высота`).toBeLessThanOrEqual(1);expect(after.sections.length).toBe(before.sections.length);
  for(let i=0;i<before.sections.length;i++)for(let j=0;j<2;j++)expect(Math.abs(before.sections[i][j]-after.sections[i][j]),`${work.slug} ${width}: раздел ${i}, ${j}`).toBeLessThanOrEqual(1);
  await context.close();
 }
});
