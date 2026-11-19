import { expect, test } from '@playwright/test';

test('кнопка шапки скрыта на телефоне и спокойная на компьютере',async({browser},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const width of [390,768,1024,1440]) for(const path of ['/','/works','/works/burgundy-coat-city','/missing-header-test']){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});const page=await context.newPage();await page.goto(path);const button=page.locator('header a').filter({hasText:'Написать'});await expect(button).toHaveCount(1);
  if(width<1024)await expect(button,`${path} ${width}`).toBeHidden();else{await expect(button,`${path} ${width}`).toBeVisible();await expect(button).toHaveCSS('background-color','rgb(240, 235, 225)');await expect(button).toHaveCSS('height','44px');await expect(button).toHaveCSS('font-size','14px');}
  await context.close();
 }
});
