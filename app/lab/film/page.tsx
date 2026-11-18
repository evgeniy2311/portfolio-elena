import type { Metadata } from "next";
import { Stand } from "./stand";

// Технический стенд движка фильма (не дизайн): пробный ролик, счётчики кадров.
export const metadata: Metadata = { title: "Стенд: фильм на прокрутке", robots: { index: false, follow: false } };

export default function Page() {
  return <Stand />;
}
