import type { Work, WorkCategory } from '../../../lib/works';
export function worksInCategory(items: Work[], category: WorkCategory | null) {
  return category ? items.filter(work => work.category === category) : items;
}
export function frameCount(n: number) {
  const last=n%10, two=n%100;
  return `${n} ${two>=11&&two<=14?'кадров':last===1?'кадр':last>=2&&last<=4?'кадра':'кадров'}`;
}

export function seriesCount(visible: number, total: number) {
  if (visible === total) return frameCount(total);
  const last=total%10, two=total%100;
  return `${visible} из ${total} ${two>=11&&two<=14?"кадров":last===1?"кадра":last>=2&&last<=4?"кадров":"кадров"}`;
}
