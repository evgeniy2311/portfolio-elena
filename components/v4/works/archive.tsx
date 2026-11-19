'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Photo } from '@/components/ui/photo';
import { PixelReveal } from '@/components/v4/ui/pixel-reveal';
import { Reveal } from '@/components/v4/ui/reveal';
import { typography } from '@/components/v4/ui/typography';
import { categoryLabels, visibleFrames, coverFor, type Work, type WorkCategory } from '@/lib/works';
import styles from './works.module.css';
import { frameCount, worksInCategory } from './model';
export function Archive({ items }: { items: Work[] }) {
  const [category, setCategory] = useState<WorkCategory | null>(null);
  const [changed, setChanged] = useState(false);
  const [columns, setColumns] = useState(4);
  useEffect(() => {
    const update = () => setColumns(window.innerWidth < 600 ? 2 : window.innerWidth < 1280 ? 3 : 4);
    update(); window.addEventListener('resize', update); return () => window.removeEventListener('resize', update);
  }, []);
  if (!items.length) return null;
  const visible = worksInCategory(items, category);
  return <section className={styles.archive} aria-label="Список работ"><div className={styles.inner}>
    <div className={styles.filters}>{([null, ...Object.keys(categoryLabels).filter(c => items.some(w => w.category === c))] as (WorkCategory | null)[]).map(c => <button key={c ?? 'all'} type="button" aria-pressed={category === c} onClick={() => { setCategory(c); setChanged(true); }}>{typography(c ? categoryLabels[c] : 'Все')} <span>{c ? items.filter(w => w.category === c).length : items.length}</span></button>)}</div>
    <p className={styles.count} aria-live="polite">{typography(`Показано работ: ${visible.length}`)}</p>
    <ul className={styles.cards}>{visible.map((work, i) => { const image = coverFor(work); if (!image) return null; const sizes = work.crop ? '(max-width:599px) calc(80vw - 32px), (max-width:1279px) calc(54vw - 32px), 40vw' : '(max-width:599px) calc(50vw - 20px), (max-width:1279px) calc(34vw - 20px), 25vw'; return <li key={work.slug}><Link href={`/works/${work.slug}`}><div className={`${styles.cardFrame} ${work.crop ? styles.waist : ''}`} style={{maxWidth:Math.min(478,image.width/(work.crop ? 1.6 : 1))}}>{changed ? <Photo image={image} alt="" sizes={sizes}/> : <PixelReveal image={image} alt="" sizes={sizes} delay={(i % columns)*120} />}</div><Reveal><h2>{typography(work.title)}</h2><p>{typography(`${frameCount(visibleFrames(work).length)} · ${work.scenes.slice(0,2).join(', ')}`)}</p></Reveal></Link></li>; })}</ul>
  </div></section>;
}
