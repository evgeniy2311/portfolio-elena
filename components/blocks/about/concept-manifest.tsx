import Link from "next/link";
import { ArrowIcon } from "@/components/arrow-icon";
import { ContactLink } from "@/components/ui/contact-link";
import { Photo } from "@/components/ui/photo";
import styles from "./about.module.css";
import { aboutCommon, facts, sheet } from "./data";

/*
 * Концепция 2 «Журнальный разворот». Крупное заявление во всю ширину, под ним контактный лист из
 * четырёх разных работ с подписями сцен, затем три проверяемых факта о портфолио и один шаг.
 * Строки с площадками нет: смена слов убрана целиком.
 */
export function ConceptManifest() {
  return (
    <section className={`${styles.about} ${styles.manifest}`} id="about" data-ground="paper" aria-labelledby="about-title" data-about-concept="2">
      <div className="shell">
        <div className={styles.manifestHead}>
          <p className="eyebrow">{aboutCommon.eyebrow}</p>
          <h2 id="about-title" className={styles.manifestTitle}>
            {aboutCommon.name} Беру только одежду и&nbsp;обувь. <em>Знаю, с какого ракурса</em> показать вещь и&nbsp;какой образ на&nbsp;ней собрать.
          </h2>
        </div>

        <ul className={styles.sheet} aria-label="Четыре работы из портфолио">
          {sheet.map((item, index) => (
            <li key={item.slug}>
              <Link href={`/works/${item.slug}`} className={styles.sheetLink}>
                <span className={styles.sheetFrame}>
                  <Photo image={item.image} alt={`${item.title}: кадр из готовой серии`} sizes="(max-width: 767px) 46vw, 23vw" />
                </span>
                <span className={styles.sheetCaption}>
                  <span className="num">0{index + 1}</span>
                  <span>{item.scene}</span>
                  <span className={styles.sheetWork}>{item.title}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className={styles.manifestFoot}>
          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.value}>
                <dt>{fact.value}</dt>
                <dd>{fact.text}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.manifestNext}>
            <p>{aboutCommon.nextStep}</p>
            <div className={styles.actions}>
              <ContactLink intent="trial">{aboutCommon.trial}</ContactLink>
              <Link className="text-link" href="/works">
                {aboutCommon.works} <ArrowIcon />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
