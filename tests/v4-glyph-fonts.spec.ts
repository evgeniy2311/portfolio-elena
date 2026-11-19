import { test, expect } from '@playwright/test';
import { works } from '../lib/works';

// Проверяем реальные шрифты, которыми Chromium нарисовал видимые текстовые узлы.
test('видимый текст всех страниц рисуется только собственными шрифтами',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');test.setTimeout(360000);
 const routes=['/','/works',...works.map(work=>`/works/${work.slug}`),'/missing-font-test'];
 const failures:{route:string;width:number;mode:string;text:string;font:string}[]=[];let checked=0;
 for(const mode of ['normal','no-js','reduced'] as const)for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:900},javaScriptEnabled:mode!=='no-js',reducedMotion:mode==='reduced'?'reduce':'no-preference'});const page=await context.newPage(),cdp=await context.newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');
  for(const route of routes){
   await page.goto(route,{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
   await page.addStyleTag({content:'[data-v4-reveal] { opacity: 1 !important; transform: none !important; }'});
   await page.evaluate(()=>{let index=0;for(const element of document.querySelectorAll<HTMLElement>('body *')){if(['SCRIPT','STYLE','NOSCRIPT'].includes(element.tagName))continue;const text=[...element.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent||'').join('').trim();if(!text)continue;let node:HTMLElement|null=element,visible=true;while(node){const style=getComputedStyle(node),box=node.getBoundingClientRect();if(style.display==='none'||style.visibility==='hidden'||Number(style.opacity)===0||box.width===0||box.height===0||style.clip==='rect(0px, 0px, 0px, 0px)'||style.clipPath==='inset(50%)'){visible=false;break}node=node.parentElement}if(visible)element.dataset.fontAudit=String(index++);}});
   const root=await cdp.send('DOM.getDocument',{depth:0}),found=await cdp.send('DOM.querySelectorAll',{nodeId:root.root.nodeId,selector:'[data-font-audit]'});
   for(let offset=0;offset<found.nodeIds.length;offset+=32){const ids=found.nodeIds.slice(offset,offset+32);const values=await Promise.all(ids.map(nodeId=>cdp.send('CSS.getPlatformFontsForNode',{nodeId})));for(let i=0;i<ids.length;i++){checked++;for(const font of values[i].fonts)if(!font.isCustomFont){const desc=await cdp.send('DOM.describeNode',{nodeId:ids[i],depth:1});const text=desc.node.children?.filter(child=>child.nodeName==='#text').map(child=>child.nodeValue).join('').trim().slice(0,100)||'';failures.push({route,width,mode,text,font:font.familyName});}}}
  }
  await context.close();
 }
 console.log('ПРОВЕРЕНО УЗЛОВ',checked,'СИСТЕМНЫЕ ШРИФТЫ',JSON.stringify(failures));expect(checked).toBeGreaterThan(1000);expect(failures).toEqual([]);
});
