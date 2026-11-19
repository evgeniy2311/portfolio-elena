import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

test('пустой каталог на сервере: заголовок, контакт и отсутствие фильтра и OG',()=>{
 const output=execFileSync(process.execPath,[path.join(process.cwd(),'tests/fixtures/empty-catalogue-ssr.cjs')],{encoding:'utf8'});
 const result=JSON.parse(output) as {html:string;openGraph:Record<string,unknown>};
 expect(result.html).toContain('>Работы</h1>');expect(result.html).toContain('id="contact"');expect(result.html).not.toContain('aria-label="Список работ"');
 expect(result.openGraph).not.toHaveProperty('images');
});
