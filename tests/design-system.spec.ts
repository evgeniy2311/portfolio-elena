import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { go } from "./helpers/navigation";

/*
 * Наследуемые токены и типографика действующей ночной темы по вычисленным стилям.
 */

const tokens: Record<string, string> = {
  "--canvas": "#f6f2ec",
  "--surface": "#ece5db",
  "--paper": "#fffdfa",
  "--blush": "#eadfdb",
  "--ink": "#1c1714",
  "--muted": "#5e5550",
  "--line": "#ddd3c7",
  "--wine": "#6b1f2c",
  "--wine-deep": "#5a1824",
  "--noir": "#1a1817",
  "--on-dark": "#f4eee6",
  "--on-dark-muted": "#b9b0a6",
  "--champagne": "#d9b892",
  "--on-wine-accent": "#e3c9a8",
  "--on-wine-muted": "#d8c3bf",
  "--tint-mustard": "#efe3c4",
  "--tint-rose": "#eadbdb",
  "--tint-mint": "#dce6e0",
  "--tint-stone": "#e6e1da",
  "--tint-blush": "#efe2e2",
  "--radius": "12px",
  "--radius-small": "4px",
};

const durations: Record<string, number> = { "--dur-1": 160, "--dur-2": 240, "--dur-3": 480, "--dur-4": 800, "--dur-5": 1100 };
/** Сборщик CSS может записать 160ms как .16s. */
const toMs = (value: string) => (value.endsWith("ms") ? parseFloat(value) : parseFloat(value) * 1000);

type Rgb = [number, number, number, number];
function parseColor(value: string): Rgb {
  const parts = value.match(/[\d.]+/g)?.map(Number) ?? [];
  return [parts[0], parts[1], parts[2], parts[3] ?? 1];
}
function luminance([r, g, b]: Rgb) {
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
function contrast(a: string, b: string) {
  const [l1, l2] = [luminance(parseColor(a)), luminance(parseColor(b))].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

test("цвета, скругления и длительности совпадают с брифом", async ({ page }) => {
  await go(page, "/works");
  const values = await page.evaluate((names) => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim().toLowerCase()]));
  }, [...Object.keys(tokens), ...Object.keys(durations)]);
  for (const name of Object.keys(durations)) {
    expect(toMs(values[name]), name).toBeCloseTo(durations[name], 3);
    delete values[name];
  }
  expect(values).toEqual(tokens);
});

test("типографика страниц работ использует шрифты ночной темы", async ({ page }) => {
  await go(page, "/works"); await page.evaluate(() => document.fonts.ready);
  const heading = page.locator('main h1'); const title = page.locator('#contact h2'); const label = page.locator('[data-v4-hero] p').first();
  const expectedSize = page.viewportSize()!.width >= 1280 ? '56px' : '32px';
  for (const element of [heading,title]) { await expect(element).toHaveCSS('font-size',expectedSize); await expect(element).toHaveCSS('font-weight','500'); expect(await element.evaluate(e=>getComputedStyle(e).fontFamily)).toContain('golos_cyrillic'); }
  await expect(label).toHaveCSS('font-size','12px'); expect(await label.evaluate(e=>getComputedStyle(e).fontFamily)).toContain('ibm_cyrillic');
});

test("старые коричневые токены удалены из кода и стилей", async ({ page }) => {
  const root = path.resolve(__dirname, "..");
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(file);
      else if (/\.(css|tsx?)$/.test(entry.name) && /--(cocoa|cocoa-soft|camel)\b/.test(fs.readFileSync(file, "utf8"))) offenders.push(path.relative(root, file));
    }
  };
  for (const dir of ["app", "components", "lib"]) walk(path.join(root, dir));
  expect(offenders).toEqual([]);
  await go(page, "/works");
  expect(await page.evaluate(() => ["--cocoa", "--cocoa-soft", "--camel"].map((name) => getComputedStyle(document.documentElement).getPropertyValue(name)))).toEqual(["", "", ""]);
});

test("кнопка связи: ночная тема, размер, фокус и контраст", async ({ page }) => {
  await go(page, "/works");
  const button = page.locator("main").getByRole("link", { name: "Получить 2 кадра бесплатно", exact: true }).first();
  const style = await button.evaluate(el => { const cs = getComputedStyle(el); return { color:cs.color, background:cs.backgroundColor, radius:cs.borderRadius, height:el.getBoundingClientRect().height }; });
  expect(style.radius).toBe("2px");
  expect(style.height).toBeGreaterThanOrEqual(44);
  expect(contrast(style.color,style.background)).toBeGreaterThanOrEqual(4.5);
  await button.focus();
  expect(await button.evaluate(el=>getComputedStyle(el).outlineWidth)).toBe("2px");
});

test("локальные шрифты содержат нужные начертания и ось ширины", async ({ page }) => {
  await go(page, "/works"); await page.evaluate(() => document.fonts.ready);
  const faces = await page.evaluate(() => Array.from(document.fonts, face => ({family:face.family.replaceAll(/["']/g, ''),weight:face.weight,style:face.style,stretch:face.stretch})));
  for(const family of ['golos_cyrillic','golos_latin','ibm_cyrillic','ibm_latin']) for(const weight of family.startsWith('ibm')?['400']:['400','500']) expect(faces.some(face=>face.family===family && (face.weight===weight || face.weight==='400 500') && face.style==='normal'),`${family} ${weight}`).toBe(true);
  expect(faces.some(face=>face.family==='science_cyrillic' && face.weight==='100 900' && face.stretch==='50% 200%')).toBe(true);
  expect(faces.some(face=>/Cormorant|Manrope/i.test(face.family))).toBe(false);
});

test("375 px и масштаб 200 %: нет горизонтальной прокрутки", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-375" && testInfo.project.name !== "desktop-1440", "Две крайние ширины");
  // Масштаб 200 % на экране 1280×720 даёт ту же раскладку, что окно 640×360 CSS-пикселей (WCAG 1.4.10).
  const size = testInfo.project.name === "mobile-375" ? { width: 375, height: 812 } : { width: 640, height: 360 };
  await page.setViewportSize(size);
  for (const route of ["/works", "/works/burgundy-coat-city"]) {
    await go(page, route);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, route).toBeLessThanOrEqual(0);
  }
});

test.describe("шапка и подвал страниц работ", () => {
  for (const route of ["/works", "/works/burgundy-coat-city"]) {
    test(`${route}: навигация и ночная тема`, async ({ page }) => {
      await go(page, route);
      const header = page.locator("main > header");
      await expect(header.getByRole("link", { name: "Работы" })).toHaveAttribute("href", "/works");
      await expect(header.getByRole("link", { name: "Услуги и цены" })).toHaveAttribute("href", "/#prices");
      await expect(header.getByRole("link", { name: "Вопросы" })).toHaveAttribute("href", "/#faq");
      const color = await header.evaluate(el => getComputedStyle(el).backgroundColor);
      expect(color).toBe("rgb(13, 13, 16)");
      const footer = page.locator("#contact footer");
      await expect(footer).toContainText("Елена Бадьина");
      await expect(footer).not.toContainText("Фильм");
    });
  }
});
