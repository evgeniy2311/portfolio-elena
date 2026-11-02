"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowIcon } from "@/components/arrow-icon";
import { ContactLink } from "@/components/ui/contact-link";
import { Photo } from "@/components/ui/photo";
import styles from "./about.module.css";
import { aboutCommon, scenes } from "./data";

/*
 * Концепция 3 «Сцена откликается». Вместо слов, которые сменяются сами, посетитель сам выбирает
 * сцену, и большой кадр слева сразу меняется на настоящую работу в этой сцене. Автосмены и паузы
 * нет. Площадки стоят статичной строкой. Без JS виден первый кадр, кнопки не нужны для смысла.
 */
export function ConceptScenes() {
  const [active, setActive] = useState(0);
  const scene = scenes[active];

  return (
    <section className={`${styles.about} ${styles.scenes}`} id="about" data-ground="paper" aria-labelledby="about-title" data-about-concept="3">
      <div className={`shell ${styles.scenesGrid}`}>
        <div className={styles.scenesHead}>
          <p className="eyebrow">{aboutCommon.eyebrow}</p>
          <h2 id="about-title" className={styles.scenesTitle}>
            {aboutCommon.name} <em>Покажу вашу вещь</em> в той сцене, которая нужна карточке.
          </h2>
        </div>

        <figure className={styles.stage}>
          <div className={styles.stageFrame} id="about-stage">
            {scenes.map((item, index) => (
              <div key={item.id} className={styles.stageImage} data-active={index === active ? "" : undefined} aria-hidden={index === active ? undefined : true}>
                <Photo image={item.image} alt={index === active ? item.alt : ""} sizes="(max-width: 1023px) 92vw, 44vw" />
              </div>
            ))}
            <span className={styles.stageCount} aria-hidden="true">
              <span className="num">0{active + 1}</span> / 0{scenes.length}
            </span>
          </div>
          <p className={styles.pickLabel} id="about-pick">
            Выберите сцену
          </p>
          <div className={styles.picker} role="group" aria-labelledby="about-pick">
            {scenes.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={styles.pick}
                aria-pressed={index === active}
                aria-controls="about-stage"
                onClick={() => setActive(index)}
              >
                <span className="num">0{index + 1}</span>
                {item.label}
              </button>
            ))}
          </div>

          <figcaption className={styles.stageCaption} aria-live="polite">
            <span className={styles.stageWork}>{scene.title}</span>
            <span className={styles.stageNote}>{scene.note}</span>
            <Link className="text-link" href={`/works/${scene.slug}`}>
              Вся серия <ArrowIcon />
            </Link>
          </figcaption>
        </figure>

        <div className={styles.scenesBody}>
          <p className={`lede ${styles.scenesLede}`}>
            Беру ваши фото и собираю серию для карточки: обложка, посадка, вид сзади, детали крупно. Каждый кадр сверяю с оригиналом, чтобы вещь совпала до пуговицы. Только одежда и обувь.
          </p>
          <p className={styles.platformsQuiet}>{aboutCommon.platformsLine}</p>

          <div className={styles.next}>
            <p>{aboutCommon.nextStep}</p>
            <ContactLink intent="trial">{aboutCommon.trial}</ContactLink>
          </div>
        </div>
      </div>
    </section>
  );
}
