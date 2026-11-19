import { monoFontClass } from "@/app/lab/fonts-v4-mono";
import type { Metadata } from "next";
import { metadataBase } from "@/lib/metadata-base";
import Link from "next/link";
import { uiFontClass } from "./lab/fonts-v4";
import { Header } from "@/components/v4/page/header";
import { Label } from "@/components/v4/ui/label";
import { typography } from "@/components/v4/ui/typography";
import theme from "@/components/v4/theme/theme.module.css";
import page from "@/components/v4/page/site.module.css";
import styles from "@/components/v4/works/works.module.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase,
  title: "Работа не найдена | Елена Бадьина",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="ru" data-shell="night" className={`${uiFontClass} ${monoFontClass}`} style={{backgroundColor:"#0d0d10",color:"#f0ebe1"}}>
      <body style={{backgroundColor:"#0d0d10",color:"#f0ebe1"}}>
        <a className="skip-link" href="#main" style={{padding:"12px 16px",borderRadius:2,background:"#f0ebe1",color:"#0d0d10",outline:"2px solid #d4ff3a",outlineOffset:3,font:"500 14px var(--font-v4-ui),sans-serif"}}>К основному содержанию</a>
        <main id="main" tabIndex={-1} data-theme="night" className={`${theme.root} ${page.page} ${uiFontClass} ${monoFontClass}`}>
          <Header worksPage prefetch={false} />
          <section className={styles.hero}><div className={styles.inner}>
            <Label>404</Label><h1>{typography("Такой работы нет")}</h1>
            <p>{typography("Вернитесь к списку работ и выберите любую.")}</p>
            <Link href="/works" prefetch={false} style={{display:"inline-flex",alignItems:"center",minHeight:44,color:"var(--ink)"}}>{typography("Все работы")}</Link>
          </div></section>
        </main>
      </body>
    </html>
  );
}
