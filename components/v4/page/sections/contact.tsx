import { Reveal } from "../../ui/reveal";
import { SectionHeader } from "../../ui/section-header";
import { Button } from "../../ui/button";
import styles from "./prices.module.css";
import heroStyles from "../../hero/hero.module.css";
import themeStyles from "../../theme/theme.module.css";
import { HeroFit } from "../../hero/hero-fit";
import type { HeroTheme } from "../../hero/hero";
export function Contact({ theme }: { theme: HeroTheme }) { return <section id="contact" className={styles.section}><Reveal stagger><div className={styles.inner}><div className={styles.contact}><SectionHeader label="ТОЛЬКО TELEGRAM" title="Пришлите фото вещи, а первые 2 кадра я сделаю бесплатно" /><Button intent="trial">Получить 2 кадра бесплатно</Button><p>Можно сразу с фото вещи. Не подойдёт: ничего не должны.</p></div><div data-footer-name aria-hidden="true" data-theme={theme} className={`${heroStyles.root} ${themeStyles.root} ${styles.footerName}`}><HeroFit footer /><div data-footer-name-lines className={heroStyles.name}><span data-footer-name-line className={heroStyles.nameL}>Елена</span><span data-footer-name-line className={heroStyles.nameR}>Бадьина</span></div></div><Reveal><footer className={styles.footer}><span>Елена Бадьина</span><span>{new Date().getFullYear()}</span><span>Фильм на первом экране создан нейросетью. В разделе «Работы» кадры, которые я сделала для клиентов.</span></footer></Reveal></div></Reveal></section>; }
