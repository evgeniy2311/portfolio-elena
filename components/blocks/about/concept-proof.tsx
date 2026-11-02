import Link from "next/link";
import { ArrowIcon } from "@/components/arrow-icon";
import { ContactLink } from "@/components/ui/contact-link";
import { Photo } from "@/components/ui/photo";
import styles from "./about.module.css";
import { aboutCommon, aboutGains, proof } from "./data";

/*
 * Концепция 1 «Было и стало». Слева одна настоящая работа: исходное студийное фото рядом с готовым
 * кадром и полоса кадров той же серии. Справа: кто я, что вы получаете, площадки статичной строкой
 * и один следующий шаг. Смены слов нет.
 */
export function ConceptProof() {
  const rest = proof.frameCount - 1 - proof.strip.length;
  return (
    <section className={`${styles.about} ${styles.proof}`} id="about" data-ground="paper" aria-labelledby="about-title" data-about-concept="1">
      <div className={`shell ${styles.proofGrid}`}>
        <figure className={styles.plate}>
          <div className={styles.pair}>
            <div className={styles.before}>
              <Photo image={proof.before} alt={`${proof.title}: исходное студийное фото`} sizes="(max-width: 1023px) 38vw, 18vw" />
              <p className={styles.tag}>
                <span className="num">01</span> Прислали
              </p>
            </div>
            <div className={styles.after}>
              <Photo image={proof.after} alt={`${proof.title}: готовый кадр на городской улице`} sizes="(max-width: 1023px) 56vw, 30vw" />
              <p className={styles.tag}>
                <span className="num">02</span> Получили
              </p>
            </div>
          </div>
          <ul className={styles.strip} aria-label="Ещё кадры этой серии">
            {proof.strip.map((image, index) => (
              <li key={image.src}>
                <Photo image={image} alt={`${proof.title}: кадр ${index + 2} из серии`} sizes="(max-width: 1023px) 16vw, 7vw" />
              </li>
            ))}
            <li className={styles.more} aria-hidden="true">
              +{rest}
            </li>
          </ul>
          <figcaption className={styles.plateCaption}>
            <span>
              {proof.title}. {proof.sourceCount} фото на входе, {proof.frameCount} кадров в серии.
            </span>
            <Link className="text-link" href={`/works/${proof.slug}`}>
              Вся серия <ArrowIcon />
            </Link>
          </figcaption>
        </figure>

        <div className={styles.proofHead}>
          <p className="eyebrow">{aboutCommon.eyebrow}</p>
          <h2 id="about-title" className={styles.proofTitle}>
            {aboutCommon.name} <em>Из трёх фото пальто</em> собрала серию из {proof.frameCount} кадров.
          </h2>
          <p className={`lede ${styles.proofLede}`}>
            Так я работаю с каждой вещью: беру ваши фото и показываю вещь на модели, в городе, в интерьере или в новом цвете. Только одежда и обувь.
          </p>
        </div>

        <div className={styles.proofText}>
          <ol className={styles.gains} aria-label="Что вы получаете">
            {aboutGains.map((gain, index) => (
              <li key={gain.title}>
                <span className={`num ${styles.gainNum}`}>0{index + 1}</span>
                <div>
                  <h3>{gain.title}</h3>
                  <p>{gain.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className={styles.platforms}>
            <span className={styles.platformsLabel}>Площадки</span>
            <span className={styles.platformsList}>
              {aboutCommon.platforms.map((platform) => (
                <span key={platform}>{platform}</span>
              ))}
            </span>
          </p>

          <div className={styles.next}>
            <p>{aboutCommon.nextStep}</p>
            <ContactLink intent="trial">{aboutCommon.trial}</ContactLink>
          </div>
        </div>
      </div>
    </section>
  );
}
