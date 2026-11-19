import { PixelReveal } from "../../ui/pixel-reveal";
import gridStyles from "../../theme/grid.module.css";
import { withBase } from "@/lib/media-path";
import { typography } from "@/components/v4/ui/typography";
import { Reveal } from "../../ui/reveal";
import { SectionHeader } from "../../ui/section-header";
import { Button } from "../../ui/button";
import styles from "./prices.module.css";
import heroStyles from "../../hero/hero.module.css";
import themeStyles from "../../theme/theme.module.css";
import { HeroFit } from "../../hero/hero-fit";
import type { HeroTheme } from "../../hero/hero";
export function Contact({ theme, hideFilm = false }: { theme: HeroTheme; hideFilm?: boolean }) { return <section id="contact" className={styles.section}><Reveal stagger><div className={styles.inner}><div className={`${gridStyles.grid} ${styles.contactGrid}`}><div className={styles.contact}><SectionHeader label="ТОЛЬКО TELEGRAM · @badileni" title="Пришлите фото вещи, а первые 2 кадра я сделаю бесплатно" /><Button intent="trial">{typography("Получить 2 кадра бесплатно")}</Button><p>{typography("Можно сразу с фото вещи. Не подойдёт: ничего не должны.")}</p></div><PixelReveal image={{src:withBase("/works/burgundy-coat-interior/frame-03.webp"),width:955,height:1280}} alt="То же пальто в интерьере, кадр из серии" sizes="(max-width: 1023px) 1px, (max-width: 1279px) min(478px, calc(38.8333vw - 9.333px)), 478px" className={styles.contactFrame} /></div><div data-footer-name aria-hidden="true" data-theme={theme} className={`${heroStyles.root} ${themeStyles.root} ${styles.footerName}`}><HeroFit footer /><div data-footer-name-lines className={heroStyles.name}><span data-footer-name-line className={heroStyles.nameL}>{typography("Елена")}</span><span data-footer-name-line className={heroStyles.nameR}>{typography("Бадьина")}</span></div></div><Reveal><footer className={styles.footer}><span>{typography("Елена Бадьина")}</span><span>{new Date().getFullYear()}</span>{!hideFilm && <span>{typography("Фильм на первом экране создан нейросетью. В разделе «Работы» кадры, которые я сделала для клиентов.")}</span>}</footer></Reveal></div></Reveal></section>; }
