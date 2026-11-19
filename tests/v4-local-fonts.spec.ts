import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { works } from '../lib/works';

test('шрифты маршрутов не зависят от загрузчика Google',()=>{
 const files=['app/lab/fonts-v4.ts','app/layout.tsx','app/global-not-found.tsx'];
 expect(fs.readFileSync(path.join(process.cwd(),'app/layout.tsx'),'utf8')).not.toContain('from "./fonts"');
 for(const file of files)expect(fs.readFileSync(path.join(process.cwd(),file),'utf8'),file).not.toContain('next/font/google');
});
test('HTML и CSS страниц не ссылаются на серверы шрифтов Google',async({request},info)=>{
 test.skip(info.project.name!=='desktop-1440');const styles=new Set<string>();
 for(const route of ['/','/works',...works.map(work=>`/works/${work.slug}`),'/works/not-a-real-work','/missing-font-test','/lab/hero-night','/lab/hero-journal','/lab/v4-night','/lab/v4-journal','/lab/film']){
  const response=await request.get(route);expect(response.status(),route).toBe(route==='/missing-font-test'||route==='/works/not-a-real-work'?404:200);const html=await response.text();expect(html,route).not.toMatch(/fonts\.(?:googleapis|gstatic)\.com/i);
  for(const match of html.matchAll(/<link[^>]+href="([^"]+\.css(?:\?[^"]*)?)"/g))styles.add(match[1]);
 }
 expect(styles.size).toBeGreaterThan(0);
 for(const url of styles){const response=await request.get(url);expect(response.status(),url).toBe(200);expect(await response.text(),url).not.toMatch(/fonts\.(?:googleapis|gstatic)\.com/i)}
});

test('ссылка пропуска использует шрифт интерфейса',async({page},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const route of ['/','/works','/works/black-coat-evening','/missing-font-test','/lab/film','/lab/hero-journal','/lab/v4-journal']){await page.goto(route);await page.evaluate(()=>document.fonts.ready);await page.keyboard.press('Tab');const link=page.locator('a.skip-link');await expect(link,route).toBeFocused();const family=await link.evaluate(e=>getComputedStyle(e).fontFamily);expect(family,route).toContain('golos_cyrillic');}
});

test('встроенные шрифты не загружаются повторно отдельными файлами',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 const hash=(buffer:Buffer)=>createHash('sha256').update(buffer).digest('hex');
 const embedded=new Set(['golos-cyrillic.woff2','golos-latin.woff2','ibm-cyrillic-400.woff2','ibm-latin-400.woff2'].map(file=>hash(fs.readFileSync(path.join(process.cwd(),'app/fonts',file)))));
 for(const route of ['/','/works','/works/burgundy-coat-city','/missing-font-test']){
  const context=await browser.newContext({viewport:{width:390,height:844}});const page=await context.newPage();const responses:Promise<Buffer>[]=[];
  page.on('response',response=>{if(/\.woff2(?:\?|$)/.test(response.url()))responses.push(response.body())});
  await page.addInitScript(()=>{new PerformanceObserver(list=>{for(const entry of list.getEntries())if(entry.name==='first-contentful-paint'){const checks:boolean[]=[];for(const node of document.querySelectorAll('body *')){const rect=node.getBoundingClientRect(),style=getComputedStyle(node);if(rect.bottom<=0||rect.top>=innerHeight||style.visibility==='hidden'||Number(style.opacity)===0)continue;const text=[...node.childNodes].filter(child=>child.nodeType===Node.TEXT_NODE).map(child=>child.textContent).join('');const prefix=style.fontFamily.includes('golos_cyrillic')?'golos':style.fontFamily.includes('ibm_cyrillic')?'ibm':null;if(!prefix)continue;for(const [suffix,char] of [['cyrillic',text.match(/[\u0400-\u045f]/)?.[0]],['latin',text.match(/[A-Za-z0-9]/)?.[0]]])if(char)checks.push(document.fonts.check(`${style.fontWeight} ${style.fontSize} "${prefix}_${suffix}"`,char));}(window as typeof window & {uiAtFirstPaint:boolean}).uiAtFirstPaint=checks.length>0&&checks.every(Boolean)}}).observe({type:'paint',buffered:true})});
  await page.goto(route,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300);await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300);
  expect((await Promise.all(responses)).map(hash).filter(value=>embedded.has(value)),route).toEqual([]);
  expect(await page.evaluate(()=>(window as typeof window & {uiAtFirstPaint:boolean}).uiAtFirstPaint),route).toBe(true);await context.close();
 }
});

test('кириллица имени предзагружается только для главной',async({browser,request},info)=>{
 test.skip(info.project.name!=='desktop-1440');const hash=(buffer:Buffer)=>createHash('sha256').update(buffer).digest('hex');const science=hash(fs.readFileSync(path.join(process.cwd(),'app/fonts/science-cyrillic.woff2')));
 for(const route of ['/','/works','/works/burgundy-coat-city','/missing-font-test']){
  const context=await browser.newContext();const page=await context.newPage();await page.goto(route);const links=await page.locator('link[rel="preload"][as="font"]').evaluateAll(nodes=>nodes.map(node=>(node as HTMLLinkElement).href));const hashes=await Promise.all(links.map(async url=>hash(await (await request.get(url)).body())));
  expect(hashes.filter(value=>value===science).length,route).toBe(route==='/'?1:0);
  await context.close();
 }
});

test('знаки вне диапазона сохраняют метрики резервного шрифта',async({page},info)=>{
 test.skip(info.project.name!=='desktop-1440');await page.goto('/works');await page.evaluate(()=>document.fonts.ready);
 const result=await page.evaluate(()=>{const faces=[...document.styleSheets].flatMap(sheet=>{try{return [...sheet.cssRules]}catch{return []}}).filter((rule):rule is CSSFontFaceRule=>rule instanceof CSSFontFaceRule);const face=faces.find(rule=>rule.style.fontFamily.replaceAll('"','')==='golos-auto-fallback');const adjusted=parseFloat(face?.style.getPropertyValue('size-adjust')||'0')/100;const walker=document.createTreeWalker(document.querySelector('main')!,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const node=walker.currentNode,index=node.textContent?.indexOf('→')??-1;if(index<0)continue;const parent=node.parentElement!,css=getComputedStyle(parent),range=document.createRange();range.setStart(node,index);range.setEnd(node,index+1);const canvas=document.createElement('canvas').getContext('2d')!;canvas.font=`${css.fontWeight} ${css.fontSize} Arial`;return {width:range.getBoundingClientRect().width,expected:canvas.measureText('→').width*adjusted,adjusted}}return null});
 expect(result).not.toBeNull();expect(result!.adjusted).toBeGreaterThan(1);expect(Math.abs(result!.width-result!.expected)).toBeLessThan(.2);
});

test('каждый предзагруженный шрифт используется на странице',async({page},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const route of ['/','/works',...works.map(work=>`/works/${work.slug}`),'/missing-font-test','/works/not-a-real-work','/lab/film','/lab/hero-night','/lab/hero-journal','/lab/v4-night','/lab/v4-journal']){
  await page.goto(route);await page.evaluate(()=>document.fonts.ready);
  const unused=await page.evaluate(()=>{const faces=[...document.fonts];const rules=[...document.styleSheets].flatMap(sheet=>{try{return [...sheet.cssRules]}catch{return []}}).filter((rule):rule is CSSFontFaceRule=>rule instanceof CSSFontFaceRule);return [...document.querySelectorAll<HTMLLinkElement>('link[rel="preload"][as="font"]')].filter(link=>{const file=new URL(link.href).pathname.split('/').pop();return !rules.some(rule=>{const src=rule.style.getPropertyValue('src');if(!file||!src.includes(file))return false;const family=rule.style.getPropertyValue('font-family').replaceAll(/["']/g,'');const weight=rule.style.getPropertyValue('font-weight');return faces.some(face=>face.family.replaceAll(/["']/g,'')===family&&face.weight===weight&&face.status==='loaded')})}).map(link=>link.href)});
  expect(unused,route).toEqual([]);
 }
});


test('на 404 нет предупреждений о неиспользованной предзагрузке',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');test.setTimeout(45000);
 for(const width of [390,1440])for(const route of ['/missing-font-test','/works/not-a-real-work']){const context=await browser.newContext({viewport:{width,height:900}});const page=await context.newPage();const warnings:string[]=[];page.on('console',message=>{if(message.type()==='warning'&&/preloaded.*not used/i.test(message.text()))warnings.push(message.text())});await page.goto(route);await page.waitForTimeout(4500);expect(warnings,`${route} ${width}`).toEqual([]);await context.close();}
});
