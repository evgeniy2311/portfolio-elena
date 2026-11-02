import { frame, source, works, type WorkImage } from "@/lib/works";

/*
 * PROTOTYPE v3.1: три концепции блока «Обо мне» (?about=1|2|3, components/blocks/about/switch.tsx).
 * Все факты взяты из lib/works.ts и прежних текстов блока (copy.md [9]). Чего в репозитории нет
 * (опыт, число брендов, площадки по каждой работе), здесь не пишем.
 */

export const aboutCommon = {
  eyebrow: "Обо мне",
  name: "Я Елена Бадьина.",
  platforms: ["Ozon", "Wildberries", "Lamoda", "интернет-магазины", "сайты брендов"],
  platformsLine: "Кадры для Ozon, Wildberries, Lamoda, интернет-магазинов и сайтов брендов.",
  nextStep: "Пришлите фото вещи. Первые два кадра сделаю бесплатно, и вы увидите результат на своём товаре.",
  trial: "2 кадра бесплатно",
  works: "Смотреть все работы",
};

/** Что получает заказчик: пересказ прежних пунктов блока и пакета «Полная воронка». */
export const aboutGains = [
  { title: "Серию для карточки", text: "Обложка, посадка, вид сзади, детали крупно, образы и сцены. Без фотосессии." },
  { title: "Ту же самую вещь", text: "Каждый кадр сверяю с оригиналом и переделываю, если пуговица, шов или длина уехали." },
  { title: "Образ под вашу покупательницу", text: "Каждый день слежу за модой. Знаю, с какого ракурса показать вещь и какой образ на ней собрать." },
];

const burgundy = works.find((work) => work.slug === "burgundy-coat-city")!;

/** Концепция 1: «Было и стало» на одной реальной работе. */
export const proof = {
  slug: burgundy.slug,
  title: burgundy.title,
  sourceCount: burgundy.source.length,
  frameCount: burgundy.frames.length,
  before: source("burgundy-coat-city", 0),
  after: frame("burgundy-coat-city", 0),
  strip: [2, 3, 5, 7, 12].map((index) => frame("burgundy-coat-city", index)),
};

/** Концепция 2: контактный лист из четырёх разных работ. */
export const sheet: { slug: string; scene: string; title: string; image: WorkImage }[] = [
  { slug: "yellow-trench", scene: "Город", title: "Жёлтый тренч", image: frame("yellow-trench", 0) },
  { slug: "burgundy-coat-interior", scene: "Интерьер", title: "Бордовое пальто", image: frame("burgundy-coat-interior", 0) },
  { slug: "grey-shearling", scene: "Фактуры", title: "Дублёнка с каракулем", image: frame("grey-shearling", 0) },
  { slug: "white-wrap-blouse", scene: "Два образа", title: "Блузка на запах", image: frame("white-wrap-blouse", 9) },
];

export const facts = [
  { value: String(works.length), text: "работ в портфолио: пальто, куртки, дублёнки, ветровки, лонгсливы и блузки" },
  { value: `${burgundy.source.length}→${burgundy.frames.length}`, text: "студийных фото пальто на входе и кадров в готовой серии" },
  { value: "4", text: "цвета лонгслива в одной серии. Чёрного на исходных фото не было" },
];

/** Концепция 3: сцена меняет кадр. У каждой сцены своя реальная работа. */
export const scenes = [
  {
    id: "city",
    label: "Город",
    slug: "burgundy-coat-city",
    title: "Длинное бордовое пальто",
    note: "Три студийных фото на входе. На выходе 18 кадров: улица, детали, оверсайз-посадка.",
    image: frame("burgundy-coat-city", 0),
    alt: "Бордовое пальто на модели у городского фасада",
  },
  {
    id: "interior",
    label: "Интерьер",
    slug: "black-coat-evening",
    title: "Чёрное пальто, вечерний образ",
    note: "Тёплый интерьер с подсветкой: чёрная ткань не теряет фактуру, пояс и лацканы видны.",
    image: frame("black-coat-evening", 0),
    alt: "Чёрное пальто на модели в тёмном интерьере с тёплой подсветкой",
  },
  {
    id: "studio",
    label: "Студия",
    slug: "pink-longsleeve",
    title: "Розовый лонгслив",
    note: "Одно фото на сером фоне. Серия из 10 кадров в розовой студии: посадка, манжеты, ткань крупно.",
    image: frame("pink-longsleeve", 7),
    alt: "Розовый лонгслив на модели в розовой студии",
  },
  {
    id: "color",
    label: "Новый цвет",
    slug: "longsleeve-colors",
    title: "Лонгслив в четырёх цветах",
    note: "Чёрного цвета не было на фото. Сделала его в одной серии с тремя другими.",
    image: frame("longsleeve-colors", 4),
    alt: "Чёрный лонгслив на модели на сером фоне",
  },
] as const;
