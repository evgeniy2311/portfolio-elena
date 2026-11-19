import Link from "next/link";
import { withBase } from "@/lib/media-path";
import { typography } from "@/components/v4/ui/typography";
import { Button } from "../ui/button";
import styles from "./header.module.css";
export function Header({ worksPage = false, prefetch = true }: { worksPage?: boolean; prefetch?: boolean }) { return <header className={styles.header}>{worksPage ? <Link className={styles.name} href="/" prefetch={prefetch} style={{ minHeight:44, alignContent:"center", color:"inherit", textDecoration:"none" }}>{typography("Елена Бадьина")}</Link> : <span className={styles.name}>{typography("Елена Бадьина")}</span>}<nav aria-label="Основная"><a href={worksPage ? withBase("/works") : "#works"} aria-current={worksPage ? "page" : undefined}>{typography("Работы")}</a><a href={worksPage ? withBase("/#prices") : "#prices"}>{typography("Услуги и цены")}</a><a href={worksPage ? withBase("/#faq") : "#faq"}>{typography("Вопросы")}</a></nav><Button intent={worksPage ? "trial" : "project"} className={styles.button}>{typography("Написать")}</Button></header>; }
