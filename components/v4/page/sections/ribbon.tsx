'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { Photo } from '@/components/ui/photo';
import { ribbonItems } from '../data/showcase';
import styles from './ribbon.module.css';
export function Ribbon({ items = ribbonItems }: { items?: typeof ribbonItems }) {
  const strip = useRef<HTMLDivElement>(null);
  const move = (direction: number) => strip.current?.scrollBy({ left: direction * strip.current.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  return <div className={styles.root}><div className={styles.top}><h3>Ещё работы</h3><div className={styles.controls}><button type="button" aria-label="Назад" onClick={() => move(-1)}>←</button><button type="button" aria-label="Вперёд" onClick={() => move(1)}>→</button></div></div><div ref={strip} className={styles.strip} tabIndex={0} onKeyDown={(event) => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1); } }}>{items.map((item, i) => <Link key={`${item.slug}-${i}`} href={`/works/${item.slug}`} className={styles.item}><Photo image={item.image} alt={item.title} sizes="270px" /></Link>)}</div><Link href="/works" className={styles.all}>Все работы</Link></div>;
}
