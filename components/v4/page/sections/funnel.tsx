'use client';
import { useEffect, useRef, useState } from 'react';
import { Label } from '@/components/v4/ui/label';
import { SectionHeader } from '@/components/v4/ui/section-header';
import { PixelReveal } from '@/components/v4/ui/pixel-reveal';
import { filledSlots, funnelFrames } from '../data/showcase';
import styles from './funnel.module.css';

export function Funnel() {
  const track = useRef<HTMLElement>(null); const stage = useRef<HTMLDivElement>(null); const [step, setStep] = useState(0); const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const media = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    let raf = 0, top = 0, travel = 1;
    const measure = () => { if (!track.current || !stage.current) return; top = track.current.getBoundingClientRect().top + scrollY; travel = Math.max(1, track.current.offsetHeight - stage.current.offsetHeight); };
    const update = () => { raf = 0; setStep(filledSlots((scrollY - top) / travel)); };
    const scroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const mode = () => { setEnabled(media.matches); measure(); scroll(); };
    const observer = new ResizeObserver(() => { measure(); scroll(); });
    if (track.current) observer.observe(track.current);
    if (stage.current) observer.observe(stage.current);
    mode(); window.addEventListener('scroll', scroll, { passive: true }); window.addEventListener('resize', mode); media.addEventListener('change', mode);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('scroll', scroll); window.removeEventListener('resize', mode); media.removeEventListener('change', mode); };
  }, []);
  return <section ref={track} id="funnel" className={styles.track} data-enabled={enabled || undefined}><div ref={stage} className={styles.stage}>
    <div className={styles.header}><SectionHeader label="ВОРОНКА КАРТОЧКИ" title="Одна вещь и пять кадров, у каждого своя задача" /><div className={styles.intro}><p>Покупательница листает карточку и ищет ответы. Какой цвет, как сидит, какая ткань, с чем носить. Поэтому в воронке каждый кадр отвечает на свой вопрос. Вот пять кадров из серии длинного бордового пальто.</p><div className={styles.quote}><Label>ЗАПРОС КЛИЕНТА</Label><p>«Пальто вместо 42 размера сделать 48–50 размера на худой девушке, оверсайз стиль.»</p></div></div></div>
    <div className={styles.grid}>{funnelFrames.map((item, i) => <div className={styles.slot} key={item.alt} data-filled={!enabled || i < step}><div className={styles.placeholder}><div className={styles.content}><PixelReveal image={item.image} alt={item.alt} sizes="(max-width: 600px) 48vw, 20vw" active={enabled ? i < step : undefined} /></div></div><Label>КАДР {i + 1}</Label><p className={styles.caption}>{item.caption}</p></div>)}</div>
  </div></section>;
}
