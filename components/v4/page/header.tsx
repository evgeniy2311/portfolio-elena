import { typography } from "@/components/v4/ui/typography";
import { Button } from "../ui/button";
import styles from "./header.module.css";
export function Header() { return <header className={styles.header}><span className={styles.name}>{typography("Елена Бадьина")}</span><nav aria-label="Основная"><a href="#works">{typography("Работы")}</a><a href="#prices">{typography("Услуги и цены")}</a><a href="#faq">{typography("Вопросы")}</a></nav><Button intent="project" className={styles.button}>{typography("Написать")}</Button></header>; }
