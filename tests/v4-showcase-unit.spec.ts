import { test, expect } from '@playwright/test';
import { pixelStep } from '../components/v4/ui/pixel-reveal-engine';
import { filledSlots, cropPosition } from '../components/v4/page/data/showcase';

test('шаги сборки и границы сцены', () => {
  expect([0, 249, 250, 500, 750, 1000].map(pixelStep)).toEqual([8, 8, 16, 32, 64, null]);
  expect([-1, 0, 1/6, 0.5, 5/6, 1, 2].map(filledSlots)).toEqual([0, 0, 1, 3, 5, 5, 5]);
});
test('координаты увеличенной вырезки', () => {
  expect(cropPosition(0.5, 0.17, 4)).toEqual({ x: -150, y: -18 });
  expect(cropPosition(0, 1, 4)).toEqual({ x: 0, y: -300 });
});
