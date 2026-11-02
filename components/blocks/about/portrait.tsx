"use client";

import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { about } from "@/lib/site";
import styles from "./about.module.css";

/**
 * Портрет Елены. Блок ниже первого экрана, а ленивая загрузка Chrome взяла бы кадр сразу
 * (порог 1250–3000 px), поэтому файл запрашивается, только когда портрет за полэкрана от окна
 * (бюджет первого экрана, tests/performance.spec.ts). Без JS виден обычный кадр из <noscript>.
 * Оригинал 883 px: на компьютере портрет не шире 440 px, чтобы при DPR 2 оставаться резким.
 */
export function AboutPortrait({ caption }: { caption: string }) {
  const figure = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = figure.current;
    if (!element || near) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setNear(true);
    }, { rootMargin: "50% 0px" });
    // Смотрим на обёртку: у фигуры clip-path раскрытия, и до него её видимая доля нулевая.
    observer.observe(element.parentElement ?? element);
    return () => observer.disconnect();
  }, [near]);

  return (
    <figure ref={figure} className={styles.portrait} data-portrait>
      <span className={styles.portraitFrame}>
        <Photo image={about.photo} alt="Елена Бадьина" sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 60vw, 440px" defer={!near} />
      </span>
      <figcaption className={styles.portraitCaption}>{caption}</figcaption>
    </figure>
  );
}
