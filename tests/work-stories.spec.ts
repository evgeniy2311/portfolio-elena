import { expect, test } from '@playwright/test';
import { storyFor, quoteOf, verifiedStoryFor } from '../lib/work-stories';
import { works } from '../lib/works';

function framesClaimed(text:string):number|null {
 const series=text.match(/(Две|Три) серии по (\d+) кадр/);
 if(series)return (series[1]==='Две'?2:3)*Number(series[2]);
 const plain=text.match(/(\d+) кадр/);return plain?Number(plain[1]):null;
}
test('истории: число кадров соответствует реальным сериям',()=>{
 for(const work of works){const story=storyFor(work);expect(story.task.trim(),work.slug).not.toBe('');expect(story.result.trim(),work.slug).not.toBe('');const n=framesClaimed(story.result);if(n!==null)expect(n,work.slug).toBe(work.frames.length)}
});
test('истории: цитата совпадает с дословным запросом',()=>{
 for(const work of works){const quote=quoteOf(storyFor(work));if(quote!==null){expect(work.request,work.slug).toBeTruthy();expect(quote,work.slug).toBe(work.request)}}
});
test('без истории используются подтверждённые поля самой работы',()=>{
 const base=works.find(work=>!work.request)!;const story=storyFor({...base,slug:'no-such-story' as typeof base.slug});expect(story).toEqual({task:base.task,result:base.result});expect(quoteOf(story)).toBeNull();
 const withRequest=works.find(work=>work.request)!;expect(quoteOf(storyFor({...withRequest,slug:'no-such-story' as typeof withRequest.slug}))).toBe(withRequest.request);
});

test('подтверждённые истории имеют исходники и описание работы',()=>{
 const confirmed=works.filter(work=>verifiedStoryFor(work));expect(confirmed.length).toBeGreaterThan(0);
 for(const work of confirmed){expect(work.source.length,work.slug).toBeGreaterThan(0);expect(verifiedStoryFor(work)?.did?.trim(),work.slug).toBeTruthy()}
});

test('полное число кадров в заголовке совпадает с текстом на странице',async({page},info)=>{
 test.skip(info.project.name!=='desktop-1440');
 for(const slug of ['yellow-trench','brown-pea-coat','pink-longsleeve']){
  const work=works.find(item=>item.slug===slug)!;await page.goto(`/works/${slug}`);const text=await page.locator('main > section').nth(1).innerText();const named=framesClaimed(text.replace(/\u00a0/g,' '));expect(named,slug).toBe(work.frames.length);
  const title=await page.locator('#series h2').innerText();const match=title.match(/(\d+)\s+из\s+(\d+)\s+кадр/);expect(match,slug).not.toBeNull();expect(Number(match![2]),slug).toBe(named);expect(Number(match![1]),slug).toBe(work.frames.length-(work.hiddenFrames?.length??0));
 }
});
