import type { Metadata } from "next";
import { Hero } from "@/components/v4/hero/hero";
import { heroFontClass } from "../fonts-v4";

// Показ для выбора стиля: светлый «Журнал». Не индексируется, как /lab/film.
export const metadata: Metadata = { title: "Первый экран: Журнал", robots: { index: false, follow: false } };

export default function Page() {
  return <main id="main"><Hero theme="journal" fontClassName={heroFontClass.journal} /></main>;
}
