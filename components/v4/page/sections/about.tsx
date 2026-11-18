import gridStyles from "../../theme/grid.module.css";
import { typography } from "@/components/v4/ui/typography";
import { Reveal } from "../../ui/reveal";
import { Photo } from "@/components/ui/photo";
import { about } from "@/lib/site";
import { SectionHeader } from "../../ui/section-header";
import { Label } from "../../ui/label";
import styles from "./prices.module.css";
export function About() { return <section id="about" className={styles.section}><Reveal stagger><div className={`${styles.inner} ${gridStyles.grid} ${styles.about}`}><div className={styles.aboutHeading}><SectionHeader label="ОБО МНЕ" title="Я Елена Бадьина и работаю только с одеждой" /></div><div data-v4-reveal className={styles.portrait}><Photo image={about.photo} alt="Елена Бадьина" sizes="(max-width: 1023px) 100vw, 33vw" /></div><p data-v4-reveal className={styles.aboutText}>{typography("Больше пяти лет помогаю брендам и интернет-магазинам показывать одежду на маркетплейсах. Участвовала в подготовке съёмок с фотостудиями. Смотрю модные показы и подбираю позу, ракурс, свет и фон под вещь. Кадры делаю с нейросетью, каждую деталь сверяю с оригиналом сама.")}</p><div className={styles.facts}><div data-v4-reveal><p className={styles.factNumber}>{typography("5+")}</p><Label>{typography("ЛЕТ С ОДЕЖДОЙ")}</Label></div><div data-v4-reveal><p className={styles.factNumber}>{typography("1000+")}</p><Label>{typography("ВОРОНОК")}</Label></div><div data-v4-reveal><p className={styles.factText}>{typography("только fashion")}</p><Label>{typography("ОДЕЖДА, БЕЗ ДРУГИХ ТОВАРОВ")}</Label></div></div></div></Reveal></section>; }
