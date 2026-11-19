import { test, expect } from '@playwright/test';
import { works } from '../lib/works';

test('заголовки воронок занимают одинаковые колонки и две строки',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const width of [1440,1920]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});const page=await context.newPage();const sizes=[];
  for(const path of ['/','/works/burgundy-coat-city']){
   await page.goto(path);await page.evaluate(()=>document.fonts.ready);
   const heading=path==='/'?page.locator('#funnel h2'):page.locator('section').filter({hasText:'ВОРОНКА КАРТОЧКИ'}).locator('h2');
   sizes.push(await heading.evaluate(element=>{const range=document.createRange();range.selectNodeContents(element);return {width:element.getBoundingClientRect().width,lines:range.getClientRects().length}}));
  }
  expect(sizes[0].lines,`${width}: главная`).toBe(2);expect(sizes[1].lines,`${width}: работа`).toBe(2);expect(Math.abs(sizes[0].width-sizes[1].width),`${width}: колонки`).toBeLessThanOrEqual(1);await context.close();
 }
});

test('геометрия главной и всех работ выдерживает задержку шрифтов',async ({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');test.setTimeout(240000);
 const routes=['/',...works.map(work=>`/works/${work.slug}`)];const jobs=[375,390,768,1024,1440].flatMap(width=>routes.map(route=>({width,route})));let cursor=0;const shifts:{width:number;route:string;section:number;property:string;value:number}[]=[];
 async function worker(){while(cursor<jobs.length){const {width,route}=jobs[cursor++];const context=await browser.newContext({viewport:{width,height:900}});let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve});try{await context.route(/\/_next\/static\/.*\.woff2(?:\?.*)?$/,async request=>{await gate;await request.continue().catch(()=>{})});const page=await context.newPage();await page.goto(route,{waitUntil:'domcontentloaded'});const measure=()=>page.evaluate(()=>[...document.querySelectorAll('main section,main > nav,main > div')].map(element=>{const rect=element.getBoundingClientRect();return [rect.top+scrollY,rect.height]}));await page.waitForTimeout(3000);const before=await measure();release();await page.evaluate(()=>document.fonts.ready);const after=await measure();expect(after.length,`${route} ${width}`).toBe(before.length);for(let i=0;i<before.length;i++)for(let j=0;j<2;j++)shifts.push({width,route,section:i,property:j?'height':'top',value:Math.abs(before[i][j]-after[i][j])});}finally{release();await context.close()}}}
 await Promise.all(Array.from({length:4},()=>worker()));expect(jobs.length).toBe((works.length+1)*5);const worst=shifts.reduce((a,b)=>a.value>b.value?a:b);console.log('ГЕОМЕТРИЯ 90 СТРАНИЦ',JSON.stringify(worst));expect(worst.value,JSON.stringify(worst)).toBeLessThanOrEqual(2);
});

test('крупные кадры с обрезкой выбирают файл не уже изображения',async ({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const width of [1350,1400,1420]){
  const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1});const page=await context.newPage();await page.goto('/works/longsleeve-colors');
  const image=page.locator('[data-v4-hero] img:visible').first();await image.waitFor();await expect.poll(()=>image.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
  const result=await image.evaluate((img:HTMLImageElement)=>({src:img.currentSrc,width:img.getBoundingClientRect().width,sizes:img.getAttribute('sizes')}));const slot=Number(result.src.match(/-(\d+)\.(?:avif|webp)/)?.[1]);
  expect(Math.min(slot,955),`${width}: ${result.src} против ${result.width}`).toBeGreaterThanOrEqual(result.width);
  expect(await page.locator('[data-v4-hero] link[rel="preload"]').getAttribute('imagesizes')).toBe(result.sizes);await context.close();
 }
});

test('одиночный кадр ограничен половиной файла, сетка сохраняет равные колонки',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const width of [375,768,1440,1920]){
  const context=await browser.newContext({viewport:{width,height:1000}});const page=await context.newPage();await page.goto('/works/brown-coat-three-looks');
  const cover=page.locator('[data-v4-hero] img:visible').first();const result=await cover.evaluate((img:HTMLImageElement)=>({width:img.getBoundingClientRect().width,file:Number(img.getAttribute('width'))}));
  expect(result.width,`${width}`).toBeLessThanOrEqual(Math.min(478,result.file/2)+.5);
  if(width===1920){const widths=await page.locator('#series img').evaluateAll(images=>images.slice(0,4).map(image=>image.getBoundingClientRect().width));expect(Math.max(...widths)-Math.min(...widths)).toBeLessThanOrEqual(1);expect(widths[0]).toBeGreaterThan(383)}
  await context.close();
 }
});

test('воронка на странице выровнена по полю и по правому краю до 1024',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const width of [375,390,600,768,1023,1024,1440]){
  const context=await browser.newContext({viewport:{width,height:1024}});const page=await context.newPage();await page.goto('/works/burgundy-coat-city');const section=page.locator('main > section').filter({hasText:'ВОРОНКА КАРТОЧКИ'});const heading=await section.locator('h2').boundingBox();const frames=section.locator('img');expect(await frames.count()).toBe(5);const first=await frames.nth(0).boundingBox();const third=await frames.nth(2).boundingBox();expect(Math.abs(first!.x-heading!.x),`${width}: левый край`).toBeLessThanOrEqual(1);
  if(width<768){expect(Math.abs(first!.x+first!.width-third!.x-third!.width),`${width}: правый край`).toBeLessThanOrEqual(1);expect(first!.width).toBeLessThanOrEqual(478)}
  await context.close();
 }
});

test('соседние разделы каждой работы чередуют фоны',async({page},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const work of works){await page.goto(`/works/${work.slug}`);const colors=await page.evaluate(()=>[...document.querySelectorAll('main > section:not(#contact), main > div > section#check')].map(element=>{let node:Element|null=element;while(node){const color=getComputedStyle(node).backgroundColor;if(color!=='rgba(0, 0, 0, 0)'&&color!=='transparent')return color;node=node.parentElement}return ''}));expect(colors.length,work.slug).toBeGreaterThanOrEqual(3);for(let i=1;i<colors.length;i++)expect(colors[i],`${work.slug}: ${i-1}/${i}`).not.toBe(colors[i-1]);const nav=page.locator('main > nav[aria-label="Работы"]');await expect(nav).toHaveCSS('border-top-width','1px');}
});

test('воронки главной и работы выровнены по полю и правому краю на планшете',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const width of [600,768,1023]) for(const path of ['/','/works/burgundy-coat-city']){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});const page=await context.newPage();await page.goto(path);
  const section=path==='/'?page.locator('#funnel'):page.locator('main > section').filter({hasText:'ВОРОНКА КАРТОЧКИ'});const heading=(await section.locator('h2').boundingBox())!;const frames=section.locator('img');await expect(frames).toHaveCount(5);
  const boxes=await Promise.all((await frames.all()).map(frame=>frame.boundingBox()));const first=boxes[0]!;expect(Math.abs(first.x-heading.x),`${path} ${width}: поле`).toBeLessThanOrEqual(1);for(let i=0;i<boxes.length;i++){const fileWidth=Number(await frames.nth(i).getAttribute('width'));expect(boxes[i]!.width,`${path} ${width}: кадр ${i+1}`).toBeLessThanOrEqual(Math.min(478,fileWidth))}
  if(width<768){for(const index of [2,4]){const box=boxes[index]!;expect(Math.abs(box.x+box.width-first.x-first.width),`${path} ${width}: ряд ${index}`).toBeLessThanOrEqual(1)}}else{for(const box of boxes)expect(Math.abs(box!.y-first.y),`${path} ${width}: верх ряда`).toBeLessThanOrEqual(1);const last=path==='/'?(await section.locator('[data-filled]').last().boundingBox())!:boxes[4]!;expect(Math.abs(last.x+last.width-(width-16)),`${path} ${width}: правое поле`).toBeLessThanOrEqual(1)}
  await context.close();
 }
});

test('планшетная воронка главной сохраняет геометрию до и после гидрации',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');test.setTimeout(90000);
 for(const width of [600,768,1023]){
  const context=await browser.newContext({viewport:{width,height:900}});let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve});await context.route(/\/_next\/static\/.*\.(?:js|woff2?)(?:\?.*)?$/,async route=>{await gate;await route.continue().catch(()=>{})});
  const page=await context.newPage();await page.goto('/',{waitUntil:'commit'});await page.locator('#funnel').waitFor();await page.waitForFunction(()=>getComputedStyle(document.querySelector('#funnel')!).backgroundColor!=='rgba(0, 0, 0, 0)');
  const measure=()=>page.evaluate(()=>{const funnel=document.querySelector('#funnel')!.getBoundingClientRect(),works=document.querySelector('#works')!.getBoundingClientRect();return [funnel.top+scrollY,funnel.height,works.top+scrollY]});const before=await measure();release();await page.waitForFunction(()=>{const funnel=document.querySelector('#funnel');return funnel&&Object.keys(funnel).some(key=>key.startsWith('__reactFiber$'))});await page.evaluate(()=>document.fonts.ready);const after=await measure();for(let i=0;i<before.length;i++)expect(Math.abs(before[i]-after[i]),`${width}: ${i}`).toBeLessThanOrEqual(1);await context.close();
 }
});


test('главный кадр узкого файла выровнен по правому краю',async({page},info)=>{
 test.skip(info.project.name!=='desktop-1440');await page.setViewportSize({width:1440,height:900});await page.goto('/works/brown-coat-three-looks');const img=(await page.locator('[data-v4-hero] img:visible').first().boundingBox())!;const button=(await page.locator('header').getByRole('link',{name:'Написать'}).boundingBox())!;expect(Math.abs(img.x+img.width-button.x-button.width)).toBeLessThanOrEqual(1);
});


test('крупный файл не смещается при ограничении высоты экрана',async({page},info)=>{
 test.skip(info.project.name!=='desktop-1440');await page.setViewportSize({width:1440,height:600});await page.goto('/works/burgundy-coat-interior');const img=(await page.locator('[data-v4-hero] img:visible').first().boundingBox())!;const cell=(await page.locator('[data-v4-hero] > div > div:last-child').boundingBox())!;expect(Math.abs(img.x-cell.x)).toBeLessThanOrEqual(1);
});

test('подписи планшетной воронки работы не сдвигаются при позднем шрифте',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const width of [768,1023]){const context=await browser.newContext({viewport:{width,height:900}});let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve});await context.route(/\/_next\/static\/.*\.woff2(?:\?.*)?$/,async route=>{await gate;await route.continue().catch(()=>{})});const page=await context.newPage();await page.goto('/works/burgundy-coat-city',{waitUntil:'domcontentloaded'});const section=page.locator('main > section').filter({hasText:'ВОРОНКА КАРТОЧКИ'});const before=(await section.boundingBox())!.height;release();await page.evaluate(()=>document.fonts.ready);const after=(await section.boundingBox())!.height;expect(Math.abs(before-after),`${width}`).toBeLessThanOrEqual(1);await context.close();}
});
