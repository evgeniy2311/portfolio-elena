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

    let fitWidth = -1, fitHeight = -1;
    function compute() {
      if (!root || !name || !frame) return;
      if (root.hasAttribute("data-name-fallback") && (root.clientWidth !== fitWidth || innerHeight !== fitHeight)) {
        fitWidth = root.clientWidth; fitHeight = innerHeight;
        const lines = Array.from(name.querySelectorAll<HTMLElement>(` :scope > .${styles.nameL}, :scope > .${styles.nameR}`));
        lines.forEach(line => line.style.removeProperty("font-size"));
        const widths = lines.map(line => { const range = document.createRange(); range.selectNodeContents(line); return range.getBoundingClientRect().width; });
        const available = name.clientWidth;
        const twoLines = getComputedStyle(name).flexDirection === "column";
        const total = widths.reduce((sum, width) => sum + width, 0);
        const sizes = lines.map(line => parseFloat(getComputedStyle(line).fontSize));
        lines.forEach((line, i) => { const needed = twoLines ? widths[i] : total; const target = twoLines ? available : Math.max(0, available - 24); const ratio = needed > 0 ? target / needed : 1; if (Math.abs(ratio - 1) > 0.001) line.style.fontSize = `${sizes[i] * ratio}px`; });
      }
      const windowHeight = frame.offsetHeight;
      if (windowHeight <= 0) return;
      const s0 = 1 - (name.offsetHeight + GAP + 16 - OVERLAP) / windowHeight;
      root.style.setProperty("--s0", Math.min(MAX, Math.max(MIN, s0)).toFixed(4));
    }

    let finished = false;
    let disposed = false;
    let revealFrame = 0;
    const finish = (fallback: boolean) => {
      if (finished || disposed) return;
      finished = true;
      window.clearTimeout(deadline);
      // Если шрифт не пришёл вовремя, оставляем запасной шрифт до конца показа, чтобы поздняя загрузка не сдвинула имя.
      if (fallback) root.setAttribute("data-name-fallback", "");
      compute();
      revealFrame = requestAnimationFrame(() => { if (!disposed) root.setAttribute("data-name-ready", ""); });
    };
    // Считаем от начала загрузки страницы: медленная гидратация не должна добавлять ещё 1,5 секунды.
    const deadline = window.setTimeout(() => finish(true), Math.max(0, 1500 - performance.now()));
    const style = getComputedStyle(name);
    document.fonts?.load(`${style.fontWeight} 32px ${style.fontFamily}`, "Елена Бадьина").then(faces => { if (faces.length) finish(false); }, () => {});
    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(root);
    observer.observe(name);
    observer.observe(frame);
    return () => { disposed = true; window.clearTimeout(deadline); cancelAnimationFrame(revealFrame); observer.disconnect(); root.removeAttribute("data-name-ready"); root.removeAttribute("data-name-fallback"); name.querySelectorAll<HTMLElement>(` :scope > .${styles.nameL}, :scope > .${styles.nameR}`).forEach(line => line.style.removeProperty("font-size")); };
  }, [footer]);

  return <span ref={marker} hidden />;
}
