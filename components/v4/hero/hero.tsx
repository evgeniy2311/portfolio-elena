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
          <span className={styles.wordmark}>Елена Бадьина</span>
          <nav className={styles.nav} aria-label="Основная">
            <a href={embedded ? "#works" : withBase(`/lab/v4-${theme}#works`)}>Работы</a>
            <a href={embedded ? "#prices" : withBase(`/lab/v4-${theme}#prices`)}>Услуги и&nbsp;цены</a>
            <a href={embedded ? "#faq" : withBase(`/lab/v4-${theme}#faq`)}>Вопросы</a>
          </nav>
          <HeroContact embedded={embedded} theme={theme} intent="project" className={styles.headerButton}>
            Написать
          </HeroContact>
        </header>}

        <h1 className={styles.name}>
          <span className={styles.nameL}>Елена</span> <span className={styles.nameR}>Бадьина</span>
          {/* Полный заголовок для программ чтения: метка ниже на экране дублирует его часть. */}
          <span className={styles.sr}>: fashion-визуал для&nbsp;карточек Wildberries и&nbsp;Ozon</span>
        </h1>

        <HeroFit />

        <div className={styles.dock}>
          <div className={styles.left}>
            <div className={`${styles.block} ${styles.rest}`}>
              <p className={styles.label} aria-hidden="true">
                Fashion-визуал для&nbsp;Wildberries и&nbsp;Ozon
              </p>
              <p className={styles.offer}>Главные фото для&nbsp;теста CTR, воронки карточек и&nbsp;нейросъёмка одежды на&nbsp;модели.</p>
              <ul className={styles.facts}>
                <li>только fashion</li>
                <li>5+&nbsp;лет</li>
                <li>1000+&nbsp;воронок</li>
              </ul>
              {/* Телефон: строка про фильм последняя в первой подписи; на компьютере она стоит у рамки (.note ниже). */}
              <p className={styles.noteIn}>Фильм создан нейросетью. Так&nbsp;же я&nbsp;делаю кадры для&nbsp;ваших карточек.</p>
            </div>
            <div className={`${styles.block} ${styles.cap} ${styles.cap2}`}>
              <p className={styles.capBig}>Поза. Ракурс. Свет.</p>
              <p className={styles.capSmall}>Слежу за&nbsp;модой каждый день и&nbsp;знаю, как показать вещь, чтобы её захотели примерить.</p>
            </div>
            <div className={`${styles.block} ${styles.cap} ${styles.cap3}`}>
              <p className={styles.capBig}>
                <span className={styles.line}>Каждая деталь</span> <span className={styles.line}>на&nbsp;месте.</span>
              </p>
              <p className={styles.capSmall}>Пуговицы, швы, длина, фактура. Нейросеть ошибается, я&nbsp;сверяю каждый кадр с&nbsp;вашей вещью.</p>
            </div>
          </div>

          <div className={styles.right}>
            <HeroContact embedded={embedded} theme={theme} intent="trial" className={styles.button}>
              Получить 2&nbsp;кадра бесплатно
            </HeroContact>
            <p className={styles.small}>Пришлите фото вещи в&nbsp;Telegram. Не&nbsp;подойдёт: ничего не&nbsp;должны.</p>
          </div>

          <p className={`${styles.note} ${styles.rest}`} aria-hidden="true">Фильм создан нейросетью. Так&nbsp;же я&nbsp;делаю кадры для&nbsp;ваших карточек.</p>
        </div>
      </Film>

      {/* Без движения и без JavaScript подписи 2 и 3 идут обычными абзацами (внутри сцены они скрыты). */}
      <div className={styles.fallback}>
        <div>
          <p className={styles.capBig}>Поза. Ракурс. Свет.</p>
          <p className={styles.capSmall}>Слежу за&nbsp;модой каждый день и&nbsp;знаю, как показать вещь, чтобы её захотели примерить.</p>
        </div>
        <div>
          <p className={styles.capBig}>
            <span className={styles.line}>Каждая деталь</span> <span className={styles.line}>на&nbsp;месте.</span>
          </p>
          <p className={styles.capSmall}>Пуговицы, швы, длина, фактура. Нейросеть ошибается, я&nbsp;сверяю каждый кадр с&nbsp;вашей вещью.</p>
        </div>
      </div>

      {!embedded && <section className={styles.next} id="works">
        <p className={styles.nextText}>Дальше: работы</p>
      </section>}
    </div>
  );
}
