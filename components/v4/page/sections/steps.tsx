import gridStyles from "../../theme/grid.module.css";
import { typography } from "@/components/v4/ui/typography";
import type React from "react";
import { Reveal } from "../../ui/reveal";
import { SectionHeader } from "../../ui/section-header";
import { Label } from "../../ui/label";
import styles from "./prices.module.css";
const steps = [ ["Вы присылаете фото вещи", "2 или 3 фото: спереди, сзади и детали крупно. Напишите, для какой площадки вещь и кто её покупает."], ["Я делаю 2 кадра бесплатно", "Вы видите результат на своей вещи до оплаты. Не подойдёт: ничего не должны."], ["Собираю серию и сверяю", "Вместе выбираем сцены, образы и число кадров. Каждый кадр я сверяю с оригиналом и отдаю файлы 3:4 для Wildberries и Ozon."] ];
export function Steps() { return <section id="steps" className={`${styles.section} ${styles.alt}`}><Reveal stagger><div className={styles.inner}><SectionHeader label="КАК РАБОТАЮ" title="От фото вещи до готовой воронки" /><div className={`${styles.steps} ${gridStyles.grid}`}>{steps.map(([title, body], i) => <div data-v4-reveal style={{"--reveal-delay": `${240 + i * 80}ms`} as React.CSSProperties} key={title}><Label>{typography("ШАГ ")}{i + 1}</Label><h3>{typography(title)}</h3><p>{typography(body)}</p></div>)}</div></div></Reveal></section>; }
