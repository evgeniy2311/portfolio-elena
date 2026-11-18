"use client";

import { useEffect, useRef } from "react";
import styles from "./hero.module.css";

/*
 * Начальный масштаб окна фильма на телефоне и планшете:
 * s0 = 1 - (высота блока имени + GAP + 16 - OVERLAP) / высота окна, в пределах 0,2...0,9.
 * Зазор 32 px сохраняет минимум 24 px с учётом округления при масштабировании между именем и окном. На коротких телефонах имя идёт в одну строку.
 * Размеры читаются только при загрузке и при смене размеров (ResizeObserver), не при прокрутке.
 * Результат пишется в CSS-переменную --s0 корня; без скрипта работает значение по умолчанию 0,78.
 */
const MIN = 0.2;
const MAX = 0.9;
const GAP = 32;
const OVERLAP = 0;

export function HeroFit({ footer = false }: { footer?: boolean } = {}) {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (footer) {
      const root = marker.current?.closest<HTMLElement>("[data-footer-name]");
      const name = root?.querySelector<HTMLElement>("[data-footer-name-lines]");
      const lines = name?.querySelectorAll<HTMLElement>("[data-footer-name-line]");
      if (!root || !name || !lines?.length) return;
      const compute = () => {
        lines.forEach(line => line.style.removeProperty("font-size"));
        const widths = Array.from(lines, line => line.getBoundingClientRect().width);
        const needed = matchMedia("(max-width: 599px)").matches ? Math.max(...widths) : widths.reduce((a, b) => a + b, 0);
        const ratio = Math.min(1, name.clientWidth / needed);
        if (ratio < 1) lines.forEach(line => { line.style.fontSize = `${parseFloat(getComputedStyle(line).fontSize) * ratio}px`; });
      };
      compute();
      // Подгоняем только при смене ширины: изменение высоты от шрифта не должно запускать цикл пересчёта.
      let previousWidth = root.clientWidth;
      const observer = new ResizeObserver(() => { const width = root.clientWidth; if (width !== previousWidth) { previousWidth = width; compute(); } });
      observer.observe(root);
      document.fonts?.ready.then(compute); return () => observer.disconnect();
    }
    const root = marker.current?.closest<HTMLElement>(`.${styles.root}`);
    const name = root?.querySelector<HTMLElement>("h1");
    const frame = root?.querySelector<HTMLElement>(`.${styles.frame}`);
    if (!root || !name || !frame) return;

    function compute() {
      if (!root || !name || !frame) return;
      const windowHeight = frame.offsetHeight;
      if (windowHeight <= 0) return;
      const s0 = 1 - (name.offsetHeight + GAP + 16 - OVERLAP) / windowHeight;
      root.style.setProperty("--s0", Math.min(MAX, Math.max(MIN, s0)).toFixed(4));
    }

    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(root);
    observer.observe(name);
    observer.observe(frame);
    // Шрифт имени подгружается позже: высота строки меняется, пересчитываем.
    document.fonts?.ready.then(compute);
    return () => observer.disconnect();
  }, [footer]);

  return <span ref={marker} hidden />;
}
