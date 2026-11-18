import { Reveal } from "../../ui/reveal";
import { SectionHeader } from "../../ui/section-header";
import { Button } from "../../ui/button";
import styles from "./prices.module.css";
export function Contact() { return <section id="contact" className={styles.section}><Reveal><div className={styles.inner}><div className={styles.contact}><SectionHeader label="ТОЛЬКО TELEGRAM" title="Пришлите фото вещи, а первые 2 кадра я сделаю бесплатно" /><Button intent="trial">Получить 2 кадра бесплатно</Button><p>Можно сразу с фото вещи. Не подойдёт: ничего не должны.</p></div><footer className={styles.footer}><span>Елена Бадьина</span><span>{new Date().getFullYear()}</span><span>Фильм на первом экране создан нейросетью. В разделе «Работы» кадры, которые я сделала для клиентов.</span></footer></div></Reveal></section>; }
