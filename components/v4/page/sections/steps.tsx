'use client';
import gridStyles from '../../theme/grid.module.css';
import { typography } from '@/components/v4/ui/typography';
import { PixelReveal } from '@/components/v4/ui/pixel-reveal';
import { frame, source } from '@/lib/works';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Reveal } from '../../ui/reveal';
import { SectionHeader } from '../../ui/section-header';
import { Label } from '../../ui/label';
import styles from './prices.module.css';
import scene from './steps.module.css';
const steps = [ ['Вы присылаете фото вещи', '2 или 3 фото: спереди, сзади и детали крупно. Напишите, для какой площадки вещь и кто её покупает.'], ['Я делаю 2 кадра бесплатно', 'Вы видите результат на своей вещи до оплаты. Не подойдёт: ничего не должны.'], ['Собираю серию и сверяю', 'Вместе выбираем сцены, образы и число кадров. Каждый кадр я сверяю с оригиналом и отдаю файлы 3:4 для Wildberries и Ozon.'] ];
const images = [[source('beige-windbreaker',0), null, null], [frame('beige-windbreaker',11), frame('beige-windbreaker',14), null], [frame('beige-windbreaker',11), frame('beige-windbreaker',14), frame('beige-windbreaker',10)]];
const offsets = [[0,0,0],[1,2,0],[3,4,5]];
const sizes = '(max-width: 391px) calc(33.34vw - 15px), (max-width: 599px) 115px, (max-width: 1023px) 110px, (max-width: 1279px) calc(10.36vw - 14px), (max-width: 1699px) calc(10.36vw - 16px), 160px';
export function Steps() {
  const section = useRef<HTMLElement>(null); const [entered, setEntered] = useState<number | null>(null);
  useEffect(() => { const el=section.current; if (!el || !('IntersectionObserver' in window)) return; const observer=new IntersectionObserver(entries=>{ if(entries.some(entry=>entry.isIntersecting)) { setEntered(performance.now()); observer.disconnect(); } }); observer.observe(el); const anchor = requestAnimationFrame(() => { if (window.location.hash === '#steps') el.scrollIntoView({block:'start',behavior:'instant'}); }); return ()=>{ cancelAnimationFrame(anchor); observer.disconnect(); }; }, []);
  return <section ref={section} id="steps" data-steps-entered={entered === null ? undefined : "true"} className={`${styles.section} ${styles.alt}`}><Reveal stagger><div className={styles.inner}><SectionHeader label="КАК РАБОТАЮ" title="От фото вещи до готовой воронки" /><div className={`${styles.steps} ${gridStyles.grid}`}>{steps.map(([title,body],i)=><div data-v4-reveal style={{'--reveal-delay':`${240+i*80}ms`} as CSSProperties} key={title}><div className={scene.story}>{images[i].map((image,j)=><div className={scene.slot} data-step-slot key={j}>{image ? <PixelReveal image={image} alt={typography(i===0 ? 'Фото ветровки, которое прислал клиент' : 'Бежевая ветровка, кадр из серии')} sizes={sizes} active={entered !== null} startAt={entered ?? undefined} delay={900+offsets[i][j]*120} /> : <span data-empty aria-hidden="true" />}</div>)}</div><Label>{typography(`ШАГ ${i+1}`)}</Label><h3>{typography(title)}</h3><p>{typography(body)}</p></div>)}</div></div></Reveal></section>;
}
