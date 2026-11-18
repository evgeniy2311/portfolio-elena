import { frame, source, getWork } from '@/lib/works';
import { storyFor } from '@/lib/work-stories';

export const filledSlots = (progress: number) => Math.min(5, Math.max(0, Math.floor(progress * 6)));
export function cropPosition(x: number, y: number, scale: number, aspect = 1) {
  const offset = (value: number, factor: number) => Math.max(100 - factor * 100, Math.min(0, 50 - value * factor * 100));
  return { x: offset(x, scale), y: offset(y, scale * aspect) };
}
export const funnelFrames = [0, 11, 7, 3, 5].map((index, i) => ({ image: frame('burgundy-coat-city', index), caption: ['Главный кадр: цвет и силуэт видны в выдаче сразу', 'В полный рост на ходу: длина и посадка', 'Сбоку: спина и длина в профиль', 'Крупно: пояс, пуговица, плотность шерсти', 'Как носить: с серыми брюками и белой сумкой'][i], alt: ['Длинное бордовое пальто на модели в городе, главный кадр', 'Пальто в полный рост, модель идёт по улице', 'Пальто сбоку, вид в профиль', 'Крупный план пояса и пуговицы пальто', 'Пальто с серыми брюками и белой сумкой'][i] }));
export const cases = ([['longsleeve-colors', [3, 9, 1]], ['black-coat-evening', [11, 7, 2]], ['beige-windbreaker', [11, 14, 10]]] as const).map(([slug, indices]) => { const work = getWork(slug)!; return { work, story: storyFor(work), source: source(slug, 0), frames: indices.map((i) => frame(slug, i)), crop: slug === 'longsleeve-colors' ? 'waist' : undefined }; });
export const checkImages = [source('long-sheepskin', 0), frame('long-sheepskin', 5)];
export const details = [
  { title: 'Меховая опушка', text: 'Смотрю длину и цвет меха у горла.', points: [[.31,.2],[.34,.27]] },
  { title: 'Молния и кант', text: 'Бегунок стоит там же, кант идёт вдоль молнии.', points: [[.58,.27],[.56,.31]] },
  { title: 'Шов по талии', text: 'Горизонтальный шов с кантом на той же высоте.', points: [[.5,.4],[.48,.46]] },
  { title: 'Карман', text: 'Прорезной карман с кантом той же формы.', points: [[.34,.47],[.38,.55]] },
];
export const ribbonItems = (['white-wrap-blouse','black-coat-evening','grey-shearling','burgundy-coat-interior','puffer-jacket','grey-longsleeve','reversible-sheepskin','yellow-trench','brown-longsleeve','brown-coat-three-looks','long-sheepskin','brown-pea-coat'] as const).map((slug, i) => ({ slug, image: frame(slug, [0,6,0,7,7,4,3,6,0,4,7,0][i]), title: getWork(slug)!.title }));
