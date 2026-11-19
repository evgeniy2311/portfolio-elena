'use client';
import { useEffect, useRef } from 'react';
import { Photo } from '@/components/ui/photo';
import type { WorkImage } from '@/lib/works';
import { pixelStep } from './pixel-reveal-engine';
import styles from './pixel-reveal.module.css';

export function PixelReveal({ image, alt, sizes, active, delay = 0, startAt, className = '', priority = false, eager = false }: { image: WorkImage; alt: string; sizes: string; active?: boolean; delay?: number; startAt?: number; className?: string; priority?: boolean; eager?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const img = node.querySelector('img')!;
    let canvas: HTMLCanvasElement | null = null, ctx: CanvasRenderingContext2D | null = null;
    let timer = 0, endTimer = 0, raf = 0, started = false, cancelled = false, failed = false;
    let observer: IntersectionObserver | undefined;
    const clear = () => { clearTimeout(timer); clearTimeout(endTimer); cancelAnimationFrame(raf); if (canvas) canvas.style.opacity = '0'; };
    const fail = () => { failed = true; observer?.disconnect(); img.removeEventListener('load', draw); clear(); canvas?.remove(); canvas = null; ctx = null; };
    const draw = () => {
      if (started || cancelled || failed || motion.matches || img.hasAttribute('data-failed') || !img.complete || !img.naturalWidth || !canvas || !ctx) return;
      started = true;
      const origin = startAt ?? performance.now();
      const remaining = origin + delay + 1000 - performance.now();
      if (remaining <= 0) return;
      if (startAt !== undefined) endTimer = window.setTimeout(clear, remaining);
      timer = window.setTimeout(() => {
        if (cancelled || motion.matches) return;
        const begin = startAt === undefined ? performance.now() : origin + delay;
        const tick = (now: number) => {
          if (cancelled || motion.matches || !canvas || !ctx) { clear(); return; }
          const cells = pixelStep(now - begin);
          if (cells === null) { clear(); return; }
          try {
            canvas.width = cells; canvas.height = Math.round(cells * 4 / 3);
            const width = Math.min(img.naturalWidth, img.naturalHeight * 3 / 4);
            const height = width * 4 / 3;
            ctx.drawImage(img, (img.naturalWidth - width) / 2, (img.naturalHeight - height) / 2, width, height, 0, 0, canvas.width, canvas.height);
            canvas.style.opacity = '1'; raf = requestAnimationFrame(tick);
          } catch { fail(); }
        };
        raf = requestAnimationFrame(tick);
      }, Math.max(0, origin + delay - performance.now()));
    };
    const enter = () => { if (motion.matches) return; if (img.complete) draw(); else img.addEventListener('load', draw, { once: true }); };
    const arm = () => {
      if (motion.matches || started || cancelled || failed) return;
      if (img.hasAttribute('data-failed')) { fail(); return; }
      try {
        canvas = document.createElement('canvas'); canvas.className = styles.canvas; canvas.setAttribute('aria-hidden','true');
        ctx = canvas.getContext('2d'); if (!ctx) { fail(); return; }
        node.appendChild(canvas);
      } catch { fail(); return; }
      if (active === undefined) { observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { enter(); observer?.disconnect(); } }); observer.observe(node); }
      else if (active) enter();
    };
    const changeMotion = () => {
      if (!motion.matches) { arm(); return; }
      observer?.disconnect(); img.removeEventListener('load', draw); clear(); canvas?.remove(); canvas = null; ctx = null;
    };
    img.addEventListener('error', fail); motion.addEventListener('change', changeMotion); arm();
    return () => { cancelled = true; img.removeEventListener('error', fail); motion.removeEventListener('change', changeMotion); observer?.disconnect(); img.removeEventListener('load', draw); clear(); canvas?.remove(); };
  }, [active, delay, image, startAt]);
  return <div ref={root} className={`${styles.frame} ${className}`}><Photo image={image} alt={alt} sizes={sizes} className={styles.image} priority={priority} eager={eager} /></div>;
}
