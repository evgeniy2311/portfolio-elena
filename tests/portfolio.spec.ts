import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { works } from "../lib/works";
import { go, isPages, urlPattern } from "./helpers/navigation";

const longestWork = [...works].sort((a, b) => b.frames.length - a.frames.length)[0];
const routes = ["/", "/works", `/works/${longestWork.slug}`, "/works/white-wrap-blouse"];

async function expectNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
}

for (const path of routes) {
  test(`${path}: страница открывается, без горизонтальной прокрутки и ошибок доступности`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await go(page, path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expectNoOverflow(page);
    const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
    const serious = results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact ?? ""));
    expect(serious.map((violation) => violation.id)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("в текстах сайта нет длинного тире и DEMO-пометок", async ({ page }) => {
  for (const path of ["/", "/works", `/works/${longestWork.slug}`]) {
    await go(page, path);
    const text = await page.locator("body").innerText();
    expect(text).not.toContain("—");
    expect(text).not.toMatch(/DEMO|прототип/i);
  }
});

test("все изображения главной загружаются", async ({ page }) => {
  await go(page, "/");
  // Прокрутка до гидрации обгоняет ScrollFx: ленту «исходник → карточка» тогда никто не двигает.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  });
  // Кадры, которые на этой ширине не рисуются (display: none, например превью сцены услуг на телефоне), браузер
  // с loading="lazy" не грузит, и это правильно: проверяются только отрисованные.
  // Под нагрузкой быстрый проход обгоняет IntersectionObserver ленивых кадров: такой кадр так и не начал грузиться.
  // Каждый ещё не загруженный кадр подводится к окну и ждёт там; сломанный файл всё равно останется в счёте.
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const pending = Array.from(document.images).filter((image) => image.getClientRects().length > 0 && (!image.complete || image.naturalWidth === 0));
          pending[0]?.scrollIntoView({ block: "center", behavior: "instant" });
          return pending.length;
        }),
      { timeout: 30_000 },
    )
    .toBe(0);
});

test("неизвестная работа отдаёт 404", async ({ page }) => {
  const missing = await go(page, "/works/not-a-real-work");
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Такой работы нет" })).toBeVisible();
});

test("старые адреса перенаправляются (только сервер Next)", async ({ page }) => {
  test.skip(isPages, "Server redirects не существуют в статичной сборке Pages");
  await go(page, "/cases/storm");
  await expect(page).toHaveURL(urlPattern("/works"));
  await go(page, "/works/atelier-in-motion");
  await expect(page).toHaveURL(urlPattern("/works/burgundy-coat-city"));
});

test("архив показывает все работы и фильтрует по типу одежды", async ({ page }) => {
  await go(page, "/works");
  const cards = page.locator("main ul li a[href*='/works/']");
  await expect(cards).toHaveCount(works.length);

  const coats = works.filter((work) => work.category === "coats").length;
  const button = page.getByRole("button", { name: /Пальто и тренчи/ });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  await expect(cards).toHaveCount(coats);
  await expect(page.getByText(`Показано работ: ${coats}`)).toBeVisible();

  await page.getByRole("button", { name: /^Все/ }).click();
  await expect(cards).toHaveCount(works.length);
});

test("телефон с карточкой листается до последнего кадра кнопками и клавиатурой", async ({ page }) => {
  await go(page, `/works/${longestWork.slug}`);
  const total = longestWork.frames.length;
  const next = page.getByRole("button", { name: "Следующий кадр" });
  const previous = page.getByRole("button", { name: "Предыдущий кадр" });
  await expect(previous).toBeDisabled();

  for (let step = 2; step <= total; step += 1) {
    await next.click();
    await expect(page.getByText(`Кадр ${step} из ${total}`)).toBeVisible();
  }
  await expect(next).toBeDisabled();

  await page.getByRole("region", { name: /Воронка карточки/ }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText(`Кадр ${total - 1} из ${total}`)).toBeVisible();
});

test("вопросы раскрываются с клавиатуры", async ({ page }) => {
  await go(page, "/#faq");
  const first = page.locator("#faq summary").first();
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#faq details").first()).toHaveAttribute("open", "");
});
