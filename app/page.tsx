import { preload } from "react-dom";
// Имя файла совпадает с именем next/font, чтобы preload и CSS запрашивали один URL.
import scienceUrl from "./fonts/science_cyrillic.woff2";
import { nightFontClass } from "./lab/fonts-v4-night";
import type { Metadata } from "next";
import { Site } from "@/components/v4/page/site";

const title = "Елена Бадьина: fashion-визуал для Wildberries и Ozon";
const description = "Главные фото для теста CTR, воронки карточек и нейросъёмка одежды на модели.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, type: "website", locale: "ru_RU", url: "/" },
  twitter: { card: "summary_large_image", title, description },
};

export default function Home() { preload(scienceUrl, { as: "font", type: "font/woff2", crossOrigin: "anonymous" }); return <Site theme="night" nameFontClass={nightFontClass} />; }
