import { Hero, type HeroTheme } from "@/components/v4/hero/hero";
import { heroFontClass } from "@/app/lab/fonts-v4";
import { Funnel } from "./sections/funnel";
import { Works } from "./sections/works";
import { Check } from "./sections/check";
import themeStyles from "../theme/theme.module.css";
import styles from "./site.module.css";
export function Site({ theme }: { theme: HeroTheme }) { return <main id="main" data-theme={theme} className={`${themeStyles.root} ${styles.page} ${heroFontClass[theme]}`}><Hero theme={theme} /><Funnel /><Works /><Check /></main>; }
