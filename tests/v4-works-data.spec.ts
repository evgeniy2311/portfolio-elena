import { test, expect } from '@playwright/test';
import { works, visibleFrames, coverFor } from '../lib/works';

test('скрытые кадры исключаются по номеру файла, обложка видима', () => {
  for (const work of works) {
    const visible = visibleFrames(work);
    for (const number of work.hiddenFrames ?? []) expect(visible.some(image => image.src.endsWith(`frame-${String(number).padStart(2, '0')}.webp`))).toBeFalsy();
    expect(visible).toContainEqual(coverFor(work));
  }
  expect(visibleFrames(works.find(work => work.slug === 'burgundy-coat-city')!)).toHaveLength(18);
});

test('серии любой длины сохраняют все видимые кадры', () => {
  const work = works[0];
  const frames = Array.from({length:60}, (_, i) => ({src:`/frame-${String(i + 1).padStart(2,'0')}.webp`,width:955,height:1280}));
  expect(visibleFrames({...work,frames,hiddenFrames:[2,59]})).toHaveLength(58);
});

test('сто работ и фильтр не теряют элементы', async () => {
  const { worksInCategory } = await import('../components/v4/works/model');
  const items = Array.from({length:100}, (_,i)=>({...works[i % works.length],slug:`test-${i}` as typeof works[number]['slug']}));
  expect(worksInCategory(items, null)).toHaveLength(100);
  expect(worksInCategory(items, 'coats')).toHaveLength(items.filter(work => work.category === 'coats').length);
});

test('пустые исходники и один оставшийся кадр', async () => {
  const { verifiedStoryFor } = await import('../lib/work-stories');
  const work = {...works[0], source:[], frames:works[0].frames.slice(0,2), hiddenFrames:[1]};
  expect(visibleFrames(work)).toHaveLength(1);
  expect(coverFor(work)).toEqual(work.frames[1]);
  expect(verifiedStoryFor({slug:'missing' as typeof work.slug})).toBeUndefined();
});

test('количество кадров склоняется для малых и больших серий', async () => {
  const {frameCount} = await import('../components/v4/works/model');
  expect([1,2,5,11,21,60].map(frameCount)).toEqual(['1 кадр','2 кадра','5 кадров','11 кадров','21 кадр','60 кадров']);
});

test('подписи главной воронки берутся из данных работы', async () => {
  const { funnelFrames } = await import('../components/v4/page/data/showcase');
  const work = works.find(item => item.slug === 'burgundy-coat-city')!;
  expect(funnelFrames).toHaveLength(5);
  expect(funnelFrames.map(({caption,alt,image}) => ({caption,alt,src:image.src}))).toEqual(work.funnel!.map(({caption,alt,frame}) => ({caption,alt,src:work.frames[frame-1].src})));
});

test('в серии лонгслива скрыт кадр с нижним бельём', () => {
  const work = works.find(item => item.slug === 'longsleeve-colors')!;
  expect(work.hiddenFrames).toContain(8);
  expect(visibleFrames(work)).toHaveLength(9);
  expect(visibleFrames(work).some(image => image.src.endsWith('/frame-08.webp'))).toBe(false);
});

test('заголовок серии показывает полное число при скрытых кадрах', async () => {
  const {seriesCount} = await import('../components/v4/works/model');
  expect(seriesCount(7,9)).toBe('7 из 9 кадров');
  expect(seriesCount(9,10)).toBe('9 из 10 кадров');
  expect(seriesCount(1,1)).toBe('1 кадр');
  expect(seriesCount(2,2)).toBe('2 кадра');
  expect(seriesCount(20,21)).toBe('20 из 21 кадра');
  expect(seriesCount(10,11)).toBe('10 из 11 кадров');
});
