import { frame, type WorkImage } from "@/lib/works";

/**
 * Плитка ленты «С чем работаю». Подпись (label) видна на плитке, поэтому кадры работ декоративные (alt пустой).
 * alt задаётся только кадру, который не является работой Елены и должен быть назван честно.
 */
export type CategoryTile = { label: string; image: WorkImage; alt?: string };

export const categoriesCopy = {
  eyebrow: "С чем работаю",
  sub: "Только fashion. Самый сложный сегмент для визуала: лацканы, швы и пуговицы должны остаться на своих местах в каждом кадре.",
  label: "Категории вещей, лента",
};

// Девять плиток из copy.md [2]. Кадры — мои работы, кроме обуви (см. ниже).
export const categories: CategoryTile[] = [
  { label: "Пальто", image: frame("burgundy-coat-interior", 0) },
  { label: "Тренчи", image: frame("yellow-trench", 2) },
  { label: "Куртки", image: frame("puffer-jacket", 1) },
  { label: "Дублёнки", image: frame("long-sheepskin", 0) },
  { label: "Ветровки", image: frame("mint-windbreaker", 0) },
  { label: "Полупальто", image: frame("brown-pea-coat", 0) },
  { label: "Блузки", image: frame("white-wrap-blouse", 9) },
  { label: "Лонгсливы", image: frame("grey-longsleeve", 0) },
  // Обувь: сгенерированная иллюстрация (GPT), выбрана владельцем 02.11.2026, не работа Елены и не кейс.
  // Настоящий кадр Елены заменит её позже (docs/content/CONTENT_INVENTORY.md).
  { label: "Обувь", image: frame("shoes-illustration", 0), alt: "Серебряные кроссовки с оранжевыми шнурками" },
];
