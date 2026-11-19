'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Label } from '@/components/v4/ui/label';
import { SectionHeader } from '@/components/v4/ui/section-header';
import { PixelReveal } from '@/components/v4/ui/pixel-reveal';
import { filledSlots, funnelFrames } from '../data/showcase';
import { typography } from '@/components/v4/ui/typography';
import styles from './funnel.module.css';
import grid from '@/components/v4/theme/grid.module.css';
import funnelGrid from '@/components/v4/ui/funnel-grid.module.css';

export function Funnel() {
  const track = useRef<HTMLElement>(null); const stage = useRef<HTMLDivElement>(null); const [step, setStep] = useState(0); const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function' || !window.matchMedia('(scripting: enabled)').matches) return;
    const media = matchMedia('(scripting: enabled) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    let raf = 0, top = 0, travel = 1;
    const measure = () => { if (!track.current || !stage.current) return; top = track.current.getBoundingClientRect().top + scrollY; travel = Math.max(1, track.current.offsetHeight - stage.current.offsetHeight); };
    const update = () => { raf = 0; setStep(filledSlots((scrollY - top) / travel)); };
    const scroll = () => { if (media.matches && !raf) raf = requestAnimationFrame(update); };
    const mode = () => { if (raf) cancelAnimationFrame(raf); raf = 0; setEnabled(media.matches); if (media.matches) { measure(); scroll(); } };
    const observer = 'ResizeObserver' in window ? new ResizeObserver(() => { if (media.matches) { measure(); scroll(); } }) : null;
    if (track.current) observer?.observe(track.current);
    if (stage.current) observer?.observe(stage.current);
    mode(); window.addEventListener('scroll', scroll, { passive: true }); window.addEventListener('resize', mode); window.addEventListener('pageshow', mode); media.addEventListener('change', mode);
    return () => { observer?.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('scroll', scroll); window.removeEventListener('resize', mode); window.removeEventListener('pageshow', mode); media.removeEventListener('change', mode); };
  }, []);
  return <section ref={track} id="funnel" className={styles.track} data-enabled={enabled || undefined}><div ref={stage} className={styles.stage}>
    <div className={`${styles.header} ${grid.grid}`}><div className={grid.sectionHeading}><SectionHeader label={typography("ВОРОНКА КАРТОЧКИ")} title={typography("Одна вещь и пять кадров, у каждого своя задача")} /></div><div className={styles.intro}><p>{typography("Покупательница листает карточку и ищет ответы. Какой цвет, как сидит, какая ткань, с чем носить. Поэтому в воронке каждый кадр отвечает на свой вопрос. Вот пять кадров из серии длинного бордового пальто.")}</p><div className={styles.quote}><Label>{typography("ЗАПРОС КЛИЕНТА")}</Label><p>{typography("«Пальто вместо 42 размера сделать 48–50 размера на худой девушке, оверсайз стиль.»")}</p></div></div></div>
    <div className={`${styles.grid} ${funnelGrid.aligned}`} style={{"--funnel-max":`${Math.min(478,(funnelFrames[0]?.image.width ?? 956)/2)}px`} as CSSProperties}>{funnelFrames.map((item, i) => <div className={styles.slot} key={item.alt} data-filled={!enabled || i < step}><div className={styles.placeholder}><div className={styles.content}><PixelReveal image={item.image} alt={typography(item.alt)} sizes={i === 0 ? "(max-width: 599px) min(477px, calc(100vw - 33px)), (max-width: 1023px) 477px, (max-width: 1279px) min(34.5svh, calc(18.64vw - 12px)), (max-width: 1882px) min(34.5svh, calc(18.64vw - 19px)), (max-width: 1919px) min(34.5svh, calc(20vw - 44px)), min(34.5svh, 338px)" : "(max-width: 599px) calc(50vw - 21px), (max-width: 1023px) 271px, (max-width: 1279px) min(34.5svh, calc(18.64vw - 12px)), (max-width: 1882px) min(34.5svh, calc(18.64vw - 19px)), (max-width: 1919px) min(34.5svh, calc(20vw - 44px)), min(34.5svh, 338px)"} active={enabled ? i < step : undefined} /></div></div><Label>{typography(`КАДР ${i + 1}`)}</Label><p className={styles.caption}>{typography(item.caption)}</p></div>)}</div>
  </div></section>;
}
