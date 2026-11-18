import { typography } from "@/components/v4/ui/typography";
import { Film } from "@/components/v4/film/film";
import { ContactLink } from "@/components/ui/contact-link";
import media from "@/lib/v4/hero-media.json";
import { withBase } from "@/lib/media-path";
import { telegramHref, type ContactIntent } from "@/lib/site";
import type { ReactNode } from "react";
import { HeroFit } from "./hero-fit";
import styles from "./hero.module.css";
import themeStyles from "../theme/theme.module.css";

export type HeroTheme = "journal" | "night";


function HeroContact({ embedded, theme, intent, className, children }: { embedded: boolean; theme: HeroTheme; intent: ContactIntent; className: string; children: ReactNode }) {
  if (embedded) return <ContactLink intent={intent} className={className} arrow={false}>{children}</ContactLink>;
  const href = telegramHref(intent);
  return <a className={className} href={href ?? withBase(`/lab/v4-${theme}#contact`)} {...(href ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
}

type Props = {
  theme: HeroTheme;
  /** Классы с переменными шрифтов (app/lab/fonts-v4.ts). */
  fontClassName?: string;
  /** Общая шапка и следующие разделы уже принадлежат странице. */
  embedded?: boolean;
};

/*
 * Первый экран версии 4 (brief-heroes.md): один монтаж, два мира. Раскладка, тексты и движение общие,
 * тема (data-theme) меняет только токены и шрифт имени. Все размеры берутся из общих токенов темы.
 */
export function Hero({ theme, fontClassName, embedded = false }: Props) {
  const set = media[theme];
  const sets = set.sets.map((item) => ({ dir: withBase(item.dir), count: set.count, width: item.width, height: item.height }));

  return (
    <div className={[styles.root, themeStyles.root, fontClassName].filter(Boolean).join(" ")} data-theme={theme}>
      <Film
        sets={sets}
        lqip={set.lqip}
        intro
        focus={{ x: 0.5, y: 0.42 }}
        alt=""
        className={styles.track}
        stageClassName={styles.stage}
        frameClassName={styles.frame}
      >
        {!embedded && <header className={styles.header}>
          <span className={styles.wordmark}>{typography("Елена Бадьина")}</span>
          <nav className={styles.nav} aria-label="Основная">
            <a href={embedded ? "#works" : withBase(`/lab/v4-${theme}#works`)}>{typography("Работы")}</a>
            <a href={embedded ? "#prices" : withBase(`/lab/v4-${theme}#prices`)}>{typography("Услуги и цены")}</a>
            <a href={embedded ? "#faq" : withBase(`/lab/v4-${theme}#faq`)}>{typography("Вопросы")}</a>
          </nav>
          <HeroContact embedded={embedded} theme={theme} intent="project" className={styles.headerButton}>
            {typography("Написать")}</HeroContact>
        </header>}

        <h1 className={styles.name}>
          <span className={styles.nameL}>{typography("Елена")}</span> <span className={styles.nameR}>{typography("Бадьина")}</span>
          {/* Полный заголовок для программ чтения: метка ниже на экране дублирует его часть. */}
          <span className={styles.sr}>{typography(": fashion-визуал для карточек Wildberries и Ozon")}</span>
        </h1>

        <HeroFit />

        <div className={styles.dock}>
          <div className={styles.left}>
            <div className={`${styles.block} ${styles.rest}`}>
              <p className={styles.label} aria-hidden="true">
                {typography("Fashion-визуал для Wildberries и Ozon")}</p>
              <p className={styles.offer}>{typography("Главные фото для теста CTR, воронки карточек и нейросъёмка одежды на модели.")}</p>
              <ul className={styles.facts}>
                <li>{typography("только fashion")}</li>
                <li>{typography("5+ лет")}</li>
                <li>{typography("1000+ воронок")}</li>
              </ul>
              {/* Телефон: строка про фильм последняя в первой подписи; на компьютере она стоит у рамки (.note ниже). */}
              <p className={styles.noteIn}>{typography("Фильм создан нейросетью. Так же я делаю кадры для ваших карточек.")}</p>
            </div>
            <div className={`${styles.block} ${styles.cap} ${styles.cap2}`}>
              <p className={styles.capBig}>{typography("Поза. Ракурс. Свет.")}</p>
              <p className={styles.capSmall}>{typography("Слежу за модой каждый день и знаю, как показать вещь, чтобы её захотели примерить.")}</p>
            </div>
            <div className={`${styles.block} ${styles.cap} ${styles.cap3}`}>
              <p className={styles.capBig}>
                <span className={styles.line}>{typography("Каждая деталь")}</span> <span className={styles.line}>{typography("на месте.")}</span>
              </p>
              <p className={styles.capSmall}>{typography("Пуговицы, швы, длина, фактура. Нейросеть ошибается, я сверяю каждый кадр с вашей вещью.")}</p>
            </div>
          </div>

          <div className={styles.right}>
            <HeroContact embedded={embedded} theme={theme} intent="trial" className={styles.button}>
              {typography("Получить 2 кадра бесплатно")}</HeroContact>
            <p className={styles.small}>{typography("Пришлите фото вещи в Telegram. Не подойдёт: ничего не должны.")}</p>
          </div>

          <p className={`${styles.note} ${styles.rest}`} aria-hidden="true">{typography("Фильм создан нейросетью. Так же я делаю кадры для ваших карточек.")}</p>
        </div>
      </Film>

      {/* Без движения и без JavaScript подписи 2 и 3 идут обычными абзацами (внутри сцены они скрыты). */}
      <div className={styles.fallback}>
        <div>
          <p className={styles.capBig}>{typography("Поза. Ракурс. Свет.")}</p>
          <p className={styles.capSmall}>{typography("Слежу за модой каждый день и знаю, как показать вещь, чтобы её захотели примерить.")}</p>
        </div>
        <div>
          <p className={styles.capBig}>
            <span className={styles.line}>{typography("Каждая деталь")}</span> <span className={styles.line}>{typography("на месте.")}</span>
          </p>
          <p className={styles.capSmall}>{typography("Пуговицы, швы, длина, фактура. Нейросеть ошибается, я сверяю каждый кадр с вашей вещью.")}</p>
        </div>
      </div>

      {!embedded && <section className={styles.next} id="works">
        <p className={styles.nextText}>{typography("Дальше: работы")}</p>
      </section>}
    </div>
  );
}
