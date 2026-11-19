import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

test('шрифты маршрутов не зависят от загрузчика Google',()=>{
 const files=['app/lab/fonts-v4.ts','app/layout.tsx','app/global-not-found.tsx'];
 expect(fs.readFileSync(path.join(process.cwd(),'app/layout.tsx'),'utf8')).not.toContain('from "./fonts"');
 for(const file of files)expect(fs.readFileSync(path.join(process.cwd(),file),'utf8'),file).not.toContain('next/font/google');
});
test('HTML и CSS страниц не ссылаются на серверы шрифтов Google',async({request},info)=>{
 test.skip(info.project.name!=='desktop-1440');const styles=new Set<string>();
 for(const route of ['/','/works','/works/burgundy-coat-city','/missing-font-test','/lab/hero-night','/lab/hero-journal','/lab/v4-night','/lab/v4-journal','/lab/film']){
  const response=await request.get(route);expect(response.status(),route).toBe(route==='/missing-font-test'?404:200);const html=await response.text();expect(html,route).not.toMatch(/fonts\.(?:googleapis|gstatic)\.com/i);
  for(const match of html.matchAll(/<link[^>]+href="([^"]+\.css(?:\?[^"]*)?)"/g))styles.add(match[1]);
 }
 for(const url of styles){const response=await request.get(url);expect(response.status(),url).toBe(200);expect(await response.text(),url).not.toMatch(/fonts\.(?:googleapis|gstatic)\.com/i)}
});
