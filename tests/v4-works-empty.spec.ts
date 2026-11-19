import { expect, test } from '@playwright/test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { works } from '../lib/works';
import Module from 'module';
import path from 'path';

test('пустой каталог на сервере: заголовок, контакт и отсутствие фильтра и OG',async()=>{
 const resolver=Module as unknown as {_resolveFilename:(request:string,...args:unknown[])=>string};const originalResolve=resolver._resolveFilename;resolver._resolveFilename=function(request,...args){return originalResolve.call(this,request.startsWith('@/')?path.join(process.cwd(),request.slice(2)):request,...args)};
 const css=require.extensions['.css'];require.extensions['.css']=(module)=>{module.exports=new Proxy({}, {get:(_target,key)=>String(key)});};
 const fontPath=require.resolve('../app/lab/fonts-v4');const previous=require.cache[fontPath];require.cache[fontPath]={id:fontPath,filename:fontPath,loaded:true,exports:{heroFontClass:{night:'night',journal:'journal'}},children:[],paths:[]} as NodeModule;
 await import('../components/v4/page/data/showcase');
 const saved=works.splice(0);
 try {
  const page=await import('../app/works/page');
  const html=renderToStaticMarkup(createElement(page.default));
  expect(html).toContain('>Работы</h1>');expect(html).toContain('id="contact"');expect(html).not.toContain('aria-label="Список работ"');
  expect(page.metadata.openGraph).not.toHaveProperty('images');
 } finally {resolver._resolveFilename=originalResolve;works.push(...saved);require.extensions['.css']=css;if(previous)require.cache[fontPath]=previous;else delete require.cache[fontPath];}
});
