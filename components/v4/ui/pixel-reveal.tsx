'use client';
import { useEffect, useRef } from 'react';
import { Photo } from '@/components/ui/photo';
import type { WorkImage } from '@/lib/works';
import { pixelStep } from './pixel-reveal-engine';
import styles from './pixel-reveal.module.css';

export function PixelReveal({ image, alt, sizes, active, delay = 0, className = '' }: { image: WorkImage; alt: string; sizes: string; active?: boolean; delay?: number; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = node.querySelector('canvas')!;
    const img = node.querySelector('img')!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let timer = 0, raf = 0, started = false, cancelled = false;
    const draw = () => {
      if (started || cancelled || motion.matches || !img.complete || !img.naturalWidth) return;
      started = true;
      timer = window.setTimeout(() => {
        if (cancelled || motion.matches) return;
        const begin = performance.now();
        const tick = (now: number) => {
          if (cancelled || motion.matches) { canvas.style.opacity = '0'; return; }
          const cells = pixelStep(now - begin);
          if (cells === null) { canvas.style.opacity = '0'; return; }
          canvas.width = cells; canvas.height = Math.round(cells * 4 / 3);
          const ratio = 3 / 4;
          const width = Math.min(img.naturalWidth, img.naturalHeight * ratio);
          const height = width / ratio;
          ctx.drawImage(img, (img.naturalWidth - width) / 2, (img.naturalHeight - height) / 2, width, height, 0, 0, canvas.width, canvas.height);
          canvas.style.opacity = '1'; raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, delay);
    };
    let observer: IntersectionObserver | undefined;
    const enter = () => { if (motion.matches) return; if (img.complete) draw(); else img.addEventListener('load', draw, { once: true }); };
    const arm = () => {
      if (motion.matches || started || cancelled) return;
      if (active === undefined) { observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { enter(); observer?.disconnect(); } }); observer.observe(node); }
      else if (active) enter();
    };
    const changeMotion = () => {
      if (!motion.matches) { arm(); return; }
      observer?.disconnect(); img.removeEventListener('load', draw);
      clearTimeout(timer); cancelAnimationFrame(raf); canvas.style.opacity = '0';
    };
    motion.addEventListener('change', changeMotion); arm();
    return () => { cancelled = true; motion.removeEventListener('change', changeMotion); observer?.disconnect(); img.removeEventListener('load', draw); clearTimeout(timer); cancelAnimationFrame(raf); canvas.style.opacity = '0'; };
  }, [active, delay, image]);
  return <div ref={root} className={`${styles.frame} ${className}`}><Photo image={image} alt={alt} sizes={sizes} className={styles.image} /><canvas className={styles.canvas} aria-hidden="true" /></div>;
}
