import type { Metadata } from "next";
import { Hero } from "@/components/v4/hero/hero";
import { uiFontClass } from "../fonts-v4";
import { monoFontClass } from "../fonts-v4-mono";
import { nightFontClass } from "../fonts-v4-night";

// Показ для выбора стиля: тёмная «Ночь». Не индексируется, как /lab/film.
export const metadata: Metadata = { title: "Первый экран: Ночь", robots: { index: false, follow: false } };

export default function Page() {
  return <main id="main"><Hero theme="night" fontClassName={`${uiFontClass} ${monoFontClass} ${nightFontClass}`} /></main>;
}
