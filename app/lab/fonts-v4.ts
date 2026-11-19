import localFont from "next/font/local";
import composite from "./fonts-v4.module.css";
// Подмножества шрифта хранят исходные диапазоны символов.
const golos_cyrillic_ext = localFont({ src: [{ path: "../fonts/golos-cyrillic-ext.woff2", weight: "400", style: "normal" }, { path: "../fonts/golos-cyrillic-ext.woff2", weight: "500", style: "normal" }], variable: "--v4-golos-cyrillic-ext", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F" }] });
const golos_latin_ext = localFont({ src: [{ path: "../fonts/golos-latin-ext.woff2", weight: "400", style: "normal" }, { path: "../fonts/golos-latin-ext.woff2", weight: "500", style: "normal" }], variable: "--v4-golos-latin-ext", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }] });

export const uiFontClass = [composite.fonts, golos_cyrillic_ext.variable, golos_latin_ext.variable].join(" ");

