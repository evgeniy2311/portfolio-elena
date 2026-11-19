import localFont from "next/font/local";

// Подмножества шрифта хранят исходные диапазоны символов.
const ibm_cyrillic_ext = localFont({ src: [{ path: "../fonts/ibm-cyrillic-ext-400.woff2", weight: "400", style: "normal" }], variable: "--v4-ibm-cyrillic-ext", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F" }] });
const ibm_symbols2 = localFont({ src: [{ path: "../fonts/ibm-symbols2-400.woff2", weight: "400", style: "normal" }], variable: "--v4-ibm-symbols2", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+2000-2001, U+2004-2008, U+200A, U+23B8-23BD, U+2500-259F" }] });
const ibm_vietnamese = localFont({ src: [{ path: "../fonts/ibm-vietnamese-400.woff2", weight: "400", style: "normal" }], variable: "--v4-ibm-vietnamese", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB" }] });
const ibm_latin_ext = localFont({ src: [{ path: "../fonts/ibm-latin-ext-400.woff2", weight: "400", style: "normal" }], variable: "--v4-ibm-latin-ext", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF" }] });

export const monoFontClass = [ibm_cyrillic_ext.variable, ibm_symbols2.variable, ibm_vietnamese.variable, ibm_latin_ext.variable].join(" ");

