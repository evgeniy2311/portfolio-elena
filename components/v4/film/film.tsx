"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { frameUrl, mountFilm } from "./film-engine";
import type { FilmState, FrameSet } from "./film-engine";
import styles from "./film.module.css";

type Props = {
  /** Наборы кадров от узкого к широкому. */
  sets: FrameSet[];
  /** Крошечная копия первого кадра (data URI): видна сразу, из неё «собирается» картинка. */
  lqip: string;
  /** Длина прокрутки сцены в высотах экрана. */
  length?: number;
  focus?: { x: number; y: number };
  intro?: boolean;
  /** Описание кадра для тех, кто не видит картинку. Пустая строка: кадр декоративный. */
  alt?: string;
  className?: string;
  stageClassName?: string;
  frameClassName?: string;
  /** Содержимое сцены поверх и рядом с кадром; получает --p (0..1) от прокрутки. */
  children?: ReactNode;
  onState?: (state: FilmState) => void;
};

/**
 * Сцена фильма: высокая дорожка, внутри «липкий» экран. Кадр (.frame) занимает место, которое
 * ему даёт frameClassName; его размер в раскладке постоянный, увеличение делается transform в CSS.
 * Без JavaScript и при уменьшенном движении дорожка схлопывается в обычный экран с картинкой.
 */
export function Film({ sets, lqip, length = 4, focus, intro, alt = "", className, stageClassName, frameClassName, children, onState }: Props) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(onState);
  useEffect(() => {
    stateRef.current = onState;
  });

  useEffect(() => {
    if (!track.current || !stage.current || !canvas.current) return;
    const film = mountFilm({
      track: track.current,
      stage: stage.current,
      canvas: canvas.current,
      sets,
      focus,
      intro,
      onState: (state) => stateRef.current?.(state),
    });
    return () => film.destroy();
    // Наборы кадров и точка кадрирования задаются один раз при сборке страницы.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const largest = sets[sets.length - 1];
  const smallest = sets[0];
  const srcSet = sets.map((set) => `${frameUrl(set, 0)} ${set.width}w`).join(", ");

  return (
    <section ref={track} className={[styles.track, className].filter(Boolean).join(" ")} style={{ "--film-length": length } as CSSProperties}>
      <div ref={stage} className={[styles.stage, stageClassName].filter(Boolean).join(" ")}>
        <div
          className={[styles.frame, frameClassName].filter(Boolean).join(" ")}
          style={{ backgroundImage: lqip ? `url("${lqip}")` : undefined, backgroundPosition: focus ? `${focus.x * 100}% ${focus.y * 100}%` : undefined }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- кадры фильма лежат готовыми файлами, оптимизатор Next не нужен */}
          <img
            className={styles.poster}
            src={frameUrl(smallest, 0)}
            srcSet={srcSet}
            sizes="(max-width: 720px) 100vw, 50vw"
            width={largest.width}
            height={largest.height}
            alt={alt}
            decoding="async"
            fetchPriority="high"
            style={focus ? { objectPosition: `${focus.x * 100}% ${focus.y * 100}%` } : undefined}
          />
          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        </div>
        {children}
      </div>
    </section>
  );
}
