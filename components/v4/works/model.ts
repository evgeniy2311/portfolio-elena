import type { Work, WorkCategory } from '../../../lib/works';
export function worksInCategory(items: Work[], category: WorkCategory | null) {
  return category ? items.filter(work => work.category === category) : items;
}
