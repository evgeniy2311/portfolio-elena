import { Hero, type HeroTheme } from "@/components/v4/hero/hero";
import { uiFontClass } from "@/app/lab/fonts-v4";
import { monoFontClass } from "@/app/lab/fonts-v4-mono";
import { Funnel } from "./sections/funnel";
import { Works } from "./sections/works";
import { Check } from "./sections/check";
import { Header } from "./header";
import { BottomBar } from "./bottom-bar";
import { Prices } from "./sections/prices";
import { Steps } from "./sections/steps";
import { About } from "./sections/about";
import { Faq } from "./sections/faq";
import { Reveal } from "../ui/reveal";
import { Contact } from "./sections/contact";
import themeStyles from "../theme/theme.module.css";
import styles from "./site.module.css";
export function Site({ theme, nameFontClass }: { theme: HeroTheme; nameFontClass: string }) { return <main id="main" data-theme={theme} className={`${themeStyles.root} ${styles.page} ${uiFontClass} ${monoFontClass} ${nameFontClass}`}><Header /><div data-v4-hero><Hero theme={theme} embedded /></div><Funnel /><Works /><Reveal stagger><Check /></Reveal><Prices /><Steps /><About /><Faq /><Contact theme={theme} /><BottomBar /></main>; }
