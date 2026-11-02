import { ContactLink } from "@/components/ui/contact-link";
import styles from "./about.module.css";
import { aboutCopy, aboutFacts } from "./data";
import { AboutPortrait } from "./portrait";

/*
 * 3. Обо мне. Портрет Елены ровно, без поворотов; рядом главная мысль «только fashion», почему это
 * сложно и как я с этим работаю, короткий рассказ, три цифры, площадки и один следующий шаг.
 * Портрет открывается снизу вверх («Portrait Unveil»), текст проявляется после; без JS и при
 * reduced motion блок сразу в финальном виде.
 */
export function About() {
  return (
    <section className={styles.about} id="about" data-ground="paper" aria-labelledby="about-title">
      <div className={`shell ${styles.grid}`}>
        <div className={styles.head}>
          <p className="eyebrow">{aboutCopy.eyebrow}</p>
          <h2 id="about-title" className={styles.title}>
            {aboutCopy.titleLead} <em>{aboutCopy.titleAccent}</em> {aboutCopy.titleTail}
          </h2>
        </div>

        <div className={styles.unveil} data-reveal="unveil">
          <AboutPortrait caption={aboutCopy.caption} />
        </div>

        <div className={styles.body} data-reveal="body">
          <p className={styles.point}>{aboutCopy.point}</p>
          <p className={`lede ${styles.story}`}>{aboutCopy.story}</p>

          <dl className={styles.facts}>
            {aboutFacts.map((fact) => (
              <div key={fact.value}>
                <dt>{fact.value}</dt>
                <dd>{fact.text}</dd>
              </div>
            ))}
          </dl>

          <p className={styles.platforms}>{aboutCopy.platforms}</p>

          <div className={styles.next}>
            <p>{aboutCopy.nextStep}</p>
            <ContactLink intent="trial" className="button button-ghost">
              {aboutCopy.trial}
            </ContactLink>
          </div>
        </div>
      </div>
    </section>
  );
}
