"use client";

import { useEffect, useRef } from "react";
import styles from "./hero.module.css";

/*
 * Начальный масштаб окна фильма на телефоне и планшете (brief-heroes.md, п. 10):
 * s0 = 1 - (высота блока имени + GAP - OVERLAP) / высота окна, в пределах 0,6...0,9.
 * Отступление от задания (там GAP 8, OVERLAP 14): рамка не должна закрывать «ножки» буквы Д под строкой,
 * иначе «БАДЬИНА» читается как «БАЛЬИНА». Берём зазор 16 px без перекрытия.
 * Размеры читаются только при загрузке и при смене размеров (ResizeObserver), не при прокрутке.
 * Результат пишется в CSS-переменную --s0 корня; без скрипта работает значение по умолчанию 0,78.
 */
const MIN = 0.6;
const MAX = 0.9;
const GAP = 16;
const OVERLAP = 0;
const LINE_GAP = 8; // зазор между строками имени, как в hero.module.css
const MIN_K = 0.5;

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
      compute(); const observer = new ResizeObserver(compute); observer.observe(root);
      document.fonts?.ready.then(compute); return () => observer.disconnect();
    }
    const root = marker.current?.closest<HTMLElement>(`.${styles.root}`);
    const name = root?.querySelector<HTMLElement>("h1");
    const frame = root?.querySelector<HTMLElement>(`.${styles.frame}`);
    if (!root || !name || !frame) return;

    const narrow = window.matchMedia("(max-width: 599px)");

    function compute() {
      if (!root || !name || !frame) return;
      const windowHeight = frame.offsetHeight;
      if (windowHeight <= 0) return;
      // Короткий экран (например 375x667): окно мало, и при s0 не ниже MIN оно закрыло бы низ имени.
      // Тогда имя уменьшается (--name-k): его высота + зазор должны помещаться в (1 - MIN) окна.
      const known = parseFloat(root.style.getPropertyValue("--name-k")) || 1;
      let k = 1;
      if (narrow.matches) {
        const natural = (name.offsetHeight - LINE_GAP) / known;
        k = Math.min(1, Math.max(MIN_K, ((1 - MIN) * windowHeight - GAP - LINE_GAP) / natural));
      }
      if (Math.abs(k - known) > 0.002) root.style.setProperty("--name-k", k.toFixed(4));
      const s0 = 1 - (name.offsetHeight + GAP - OVERLAP) / windowHeight;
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
