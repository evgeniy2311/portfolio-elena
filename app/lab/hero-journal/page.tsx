import type { Metadata } from "next";
import { Hero } from "@/components/v4/hero/hero";
import { uiFontClass } from "../fonts-v4";
import { monoFontClass } from "../fonts-v4-mono";
import { journalFontClass } from "../fonts-v4-journal";

// Показ для выбора стиля: светлый «Журнал». Не индексируется, как /lab/film.
export const metadata: Metadata = { title: "Первый экран: Журнал", robots: { index: false, follow: false } };

export default function Page() {
  return <main id="main"><Hero theme="journal" fontClassName={`${uiFontClass} ${monoFontClass} ${journalFontClass}`} /></main>;
}
