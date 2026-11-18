import { Button } from "../ui/button";
import styles from "./header.module.css";
export function Header() { return <header className={styles.header}><span className={styles.name}>Елена Бадьина</span><nav aria-label="Основная"><a href="#works">Работы</a><a href="#prices">Услуги и цены</a><a href="#faq">Вопросы</a></nav><Button intent="project" className={styles.button}>Написать</Button></header>; }
