import Link from "next/link";
import { typography } from "@/components/v4/ui/typography";
import { Button } from "../ui/button";
import styles from "./header.module.css";
export function Header({ worksPage = false }: { worksPage?: boolean }) { return <header className={styles.header}>{worksPage ? <Link className={styles.name} href="/">{typography("Елена Бадьина")}</Link> : <span className={styles.name}>{typography("Елена Бадьина")}</span>}<nav aria-label="Основная"><a href={worksPage ? "/works" : "#works"} aria-current={worksPage ? "page" : undefined}>{typography("Работы")}</a><a href={worksPage ? "/#prices" : "#prices"}>{typography("Услуги и цены")}</a><a href={worksPage ? "/#faq" : "#faq"}>{typography("Вопросы")}</a></nav><Button intent={worksPage ? "trial" : "project"} className={styles.button}>{typography("Написать")}</Button></header>; }
