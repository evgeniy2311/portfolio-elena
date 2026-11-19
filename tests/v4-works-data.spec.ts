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
