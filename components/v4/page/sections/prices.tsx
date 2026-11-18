import gridStyles from "../../theme/grid.module.css";
import { typography } from "@/components/v4/ui/typography";
import type React from "react";
import { Reveal } from "../../ui/reveal";
import { SectionHeader } from "../../ui/section-header";
import { Button } from "../../ui/button";
import styles from "./prices.module.css";
const packs = [
  { title: "4 главных фото", price: "2 000 ₽", lines: ["4 варианта главного фото одной вещи", "Можно ставить в А/Б-тест главного фото", "Формат 3:4 для Wildberries и Ozon", "Каждую деталь сверяю с вашим фото"], button: "Заказать главные фото", intent: "pack-cover" as const },
  { title: "Воронка 10 кадров", price: "3 500 ₽", lines: ["10 кадров одной вещи", "Главный кадр, посадка, вид сзади, детали", "Образы: как носить", "Формат 3:4 для Wildberries и Ozon"], button: "Заказать воронку", intent: "pack-10" as const },
  { title: "Воронка 20 кадров", price: "4 500 ₽", lines: ["20 кадров одной вещи", "Больше видов, деталей и образов", "Город, интерьер или студия", "Формат 3:4 для Wildberries и Ozon"], button: "Заказать воронку на 20 кадров", intent: "pack-20" as const },
];
export function Prices() { return <section id="prices" className={styles.section}><Reveal stagger><div className={styles.inner}><SectionHeader label="УСЛУГИ И ЦЕНЫ" title="Сколько стоят главные фото и воронка" intro="Студия, модель и стилист не нужны, поэтому в цене их нет. Не знаете, что выбрать, начните с двух бесплатных кадров." /><div className={`${styles.packs} ${gridStyles.grid}`}>{packs.map((p, i) => <div data-v4-reveal style={{"--reveal-delay": `${240 + i * 80}ms`} as React.CSSProperties} className={styles.pack} key={p.intent}><h3>{typography(p.title)}</h3><p className={styles.number}>{typography(p.price)}</p><ul>{p.lines.map(line => <li key={line}>{typography(line)}</li>)}</ul><Button intent={p.intent} variant={i === 1 ? "primary" : "outline"}>{typography(p.button)}</Button></div>)}</div><div data-v4-reveal className={styles.offer}><p>{typography("Первые 2 кадра сделаю бесплатно по фото вашей вещи. Не подойдёт: ничего не должны.")}</p><Button intent="trial">{typography("Получить 2 кадра бесплатно")}</Button></div></div></Reveal></section>; }
