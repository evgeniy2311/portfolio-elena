import { expect, test } from "@playwright/test";
import { about } from "../lib/site";
import { aboutCopy, aboutFacts } from "../components/blocks/about/data";
import { go } from "./helpers/navigation";

/*
 * «Обо мне» (v3.1): настоящий портрет Елены вместо коллажа, позиционирование «только fashion»,
 * факты только со слов Елены, без смены слов и кнопки паузы, без длинного тире, один шаг.
 */

const section = "#about";
const portrait = `${section} [data-portrait] img`;

test("портрет Елены: один кадр, грузится только у окна, адаптивный AVIF", async ({ page }) => {
  expect(about.photo.src).toMatch(/\/works\/elena\/portrait\.webp$/);
  await go(page, "/");
  await expect(page.locator(section).getByRole("img", { name: "Елена Бадьина" })).toHaveCount(1);
  // Других кадров в блоке нет: главное изображение здесь её портрет, а не работы клиентов.
  await expect(page.locator(`${section} img`)).toHaveCount(1);
  const image = page.locator(portrait);
  expect(await image.evaluate((element: HTMLImageElement) => element.currentSrc || element.src)).toMatch(/^data:image\/svg/);
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && /\/works\/_r\/elena\/portrait-\d+\.avif$/.test(element.currentSrc))).toBe(true);
});

test("портрет стоит ровно и на компьютере не шире 440 px (оригинал 883 px, резкость при DPR 2)", async ({ page }) => {
  await go(page, "/");
  const frame = page.locator(`${section} [data-portrait]`);
  await frame.scrollIntoViewIfNeeded();
  expect(await frame.evaluate((element) => getComputedStyle(element).transform)).toBe("none");
  const box = (await frame.boundingBox())!;
  const width = page.viewportSize()!.width;
  expect(box.width).toBeLessThanOrEqual(Math.min(441, width - 31));
});

test("тексты: fashion как главная мысль, факты Елены, площадки, без тире и служебных пометок", async ({ page }) => {
  await go(page, "/");
  const root = page.locator(section);
  await expect(root.locator("h2")).toHaveText("Я Елена Бадьина. Работаю только с fashion, самым сложным сегментом для визуала.");
  await expect(root.locator("h2 em")).toHaveText(aboutCopy.titleAccent);
  await expect(root).toContainText("каждый лацкан, шов и пуговица должны остаться на своих местах");
  await expect(root).toContainText("AI-визуалом и работой своей команды дизайнеров инфографики");
  await expect(root.locator("dt")).toHaveText(aboutFacts.map((fact) => fact.value));
  await expect(root.locator("dd")).toHaveText(aboutFacts.map((fact) => fact.text));
  await expect(root).toContainText(aboutCopy.platforms);
  const text = await root.innerText();
  expect(text).not.toContain("—");
  expect(text).not.toMatch(/подтвердить|старого сайта|TEMP|сюда/i);
  // Первый экран не повторяется дословно.
  expect(text).not.toContain("Присылаете фото вещи, я делаю из него серию");
});

test("один шаг: вторичная кнопка, оффер «2 кадра бесплатно» кнопкой здесь не повторяется", async ({ page }) => {
  await go(page, "/");
  const root = page.locator(section);
  await expect(root.locator("a.button")).toHaveCount(1);
  await expect(root.locator("a.button.button-ghost")).toHaveText(/Прислать фото вещи/);
  await expect(root.getByText("2 кадра бесплатно")).toHaveCount(0);
  await expect(root).toContainText("Первые два кадра сделаю бесплатно");
  // Ни смены слов, ни кнопки паузы.
  await expect(root.locator("button")).toHaveCount(0);
  await expect(root.locator("[data-slot], [data-loop-pause], [data-collage]")).toHaveCount(0);
});

test("reduced motion: портрет и текст сразу в финальном виде", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await go(page, "/");
  await expect(page.locator("html")).toHaveAttribute("data-cta", /show|hide/, { timeout: 30_000 });
  await page.locator(`${section} [data-portrait]`).scrollIntoViewIfNeeded();
  const frame = page.locator(`${section} [data-portrait] > span`);
  expect(await frame.evaluate((element) => getComputedStyle(element).clipPath)).toBe("none");
  expect(await page.locator(`${section} [data-reveal="body"]`).evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
});

test("при появлении портрет раскрывается до конца", async ({ page }) => {
  await go(page, "/");
  await expect(page.locator("html")).toHaveAttribute("data-fx", "on", { timeout: 30_000 });
  const frame = page.locator(`${section} [data-portrait] > span`);
  await frame.scrollIntoViewIfNeeded();
  await expect.poll(() => frame.evaluate((element) => getComputedStyle(element).clipPath), { timeout: 5000 }).toMatch(/^(none|inset\(0px\))$/);
});

test("без JavaScript: портрет и тексты видны", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await go(page, "/");
  await expect(page.locator(section).getByRole("img", { name: "Елена Бадьина" }).last()).toBeVisible();
  await expect(page.locator(section).getByText(aboutCopy.point)).toBeVisible();
  await context.close();
});

test("на широком экране портрет стоит вровень с eyebrow", async ({ page }) => {
  await go(page, "/");
  test.skip(page.viewportSize()!.width < 1024, "в одну колонку");
  const image = (await page.locator(`${section} [data-portrait]`).boundingBox())!;
  const eyebrow = (await page.locator(`${section} .eyebrow`).boundingBox())!;
  expect(Math.abs(image.y - eyebrow.y)).toBeLessThanOrEqual(8);
});
