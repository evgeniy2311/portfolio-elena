"use client";

import { useState } from "react";
import { Film } from "@/components/v4/film/film";
import type { FilmState } from "@/components/v4/film/film-engine";
import { withBase } from "@/lib/media-path";
import { probeLqip } from "./lqip";
import styles from "./stand.module.css";

const sets = [
  { dir: withBase("/v4/probe/m"), count: 96, width: 540, height: 730 },
  { dir: withBase("/v4/probe/d"), count: 96, width: 816, height: 1104 },
];

export function Stand() {
  const [state, setState] = useState<FilmState | null>(null);
  return (
    <main className={styles.page}>
      <Film sets={sets} lqip={probeLqip} length={5} stageClassName={styles.stage} frameClassName={styles.frame} onState={setState}>
        <p className={styles.hud} data-hud="">
          {state ? `p ${state.progress.toFixed(3)} · кадр ${state.frame} · показан ${state.drawn} · загружено ${state.loaded}/${state.total} · ${state.set}` : "ждём кадры"}
        </p>
        <p className={`${styles.band} ${styles.one}`}>Первая подпись</p>
        <p className={`${styles.band} ${styles.two}`}>Вторая подпись</p>
        <p className={`${styles.band} ${styles.three}`}>Третья подпись</p>
      </Film>
      <section className={styles.after}>
        <h2>Дальше обычная страница</h2>
        <p>Проверка, что сцена отпускает прокрутку без скачка.</p>
      </section>
    </main>
  );
}
