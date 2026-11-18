import { Golos_Text, IBM_Plex_Mono, Noto_Serif_Display, Science_Gothic } from "next/font/google";

/*
 * Шрифты первых экранов версии 4 (brief-heroes.md, п. 5). Лежат отдельно от app/fonts.ts и app/layout.tsx:
 * переменные вешаются на корень первого экрана, старая главная их не загружает.
 */
const ui = Golos_Text({ subsets: ["cyrillic", "latin"], weight: ["400", "500"], variable: "--font-v4-ui", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["cyrillic", "latin"], weight: ["400", "500"], style: ["normal"], variable: "--font-v4-mono", display: "swap" });
// Имя «Журнала»: тонкая антиква, только нормальное начертание (курсива на странице нет).
const nameJournal = Noto_Serif_Display({ subsets: ["cyrillic", "latin"], weight: ["300"], style: ["normal"], variable: "--font-v4-name-journal", display: "swap" });
// Имя «Ночи»: переменный шрифт с осью ширины wdth (значение задаёт CSS через font-variation-settings).
const nameNight = Science_Gothic({ subsets: ["cyrillic", "latin"], weight: "variable", style: ["normal"], axes: ["wdth"], adjustFontFallback: false, variable: "--font-v4-name-night", display: "swap" });

/** Классы с переменными шрифтов для корня первого экрана выбранной темы. */
export const heroFontClass = {
  journal: [ui.variable, mono.variable, nameJournal.variable].join(" "),
  night: [ui.variable, mono.variable, nameNight.variable].join(" "),
} as const;
