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
