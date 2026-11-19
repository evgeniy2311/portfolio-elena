import { expect, test } from '@playwright/test';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('файл предзагрузки имени совпадает с используемым шрифтом',()=>{
 const fonts=path.join(process.cwd(),'app/fonts');
 expect(fs.readFileSync(path.join(fonts,'science_cyrillic.woff2'))).toEqual(fs.readFileSync(path.join(fonts,'science-cyrillic.woff2')));
});

test('резервные шрифты вычислены из текущих файлов и устаревают при их замене',()=>{
 const root=process.cwd(),script=path.join(root,'scripts/generate-inline-fallbacks.mjs');
 expect(execFileSync(process.execPath,[script,'--check'],{encoding:'utf8'})).toContain('соответствуют файлам');
 const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'elena-fonts-'));
 try{
  fs.mkdirSync(path.join(fixture,'app/fonts'),{recursive:true});fs.mkdirSync(path.join(fixture,'app/lab'),{recursive:true});
  for(const file of ['golos-cyrillic.woff2','golos-latin.woff2','golos-arrows.woff2','ibm-cyrillic-400.woff2','ibm-latin-400.woff2','science-cyrillic.woff2','science_cyrillic.woff2'])fs.copyFileSync(path.join(root,'app/fonts',file),path.join(fixture,'app/fonts',file));
  for(const file of ['font-exact-sources.json','font-exact.generated.css'])fs.copyFileSync(path.join(root,'app/lab',file),path.join(fixture,'app/lab',file));
  fs.copyFileSync(path.join(fixture,'app/fonts/golos-latin.woff2'),path.join(fixture,'app/fonts/golos-cyrillic.woff2'));
  const check=spawnSync(process.execPath,[script,'--check','--root',fixture],{encoding:'utf8'});expect(check.status).toBe(1);expect(check.stderr).toContain('устарели');
  fs.copyFileSync(path.join(root,'app/fonts/golos-cyrillic.woff2'),path.join(fixture,'app/fonts/golos-cyrillic.woff2'));
  fs.copyFileSync(path.join(fixture,'app/fonts/golos-latin.woff2'),path.join(fixture,'app/fonts/golos-arrows.woff2'));
  const arrows=spawnSync(process.execPath,[script,'--check','--root',fixture],{encoding:'utf8'});expect(arrows.status).not.toBe(0);expect(arrows.stderr).toContain('стрелок');
 }finally{fs.rmSync(fixture,{recursive:true,force:true});}
});
