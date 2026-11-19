#!/usr/bin/env node
/*
 * Точные резервные лица из тех же WOFF2. Метрики и байты пересчитываются при каждой сборке;
 * --check не пишет файлы и сообщает, если сохранённый CSS устарел.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootArg = process.argv.indexOf('--root');
if (rootArg >= 0 && !process.argv[rootArg + 1]) throw new Error('После --root нужен путь');
const root = rootArg < 0 ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..') : path.resolve(process.argv[rootArg + 1]);
// Предзагрузка и next/font должны указывать на байт-в-байт один файл.
if (!fs.readFileSync(path.join(root, 'app/fonts/science-cyrillic.woff2')).equals(fs.readFileSync(path.join(root, 'app/fonts/science_cyrillic.woff2')))) throw new Error('Файл предзагрузки Science Gothic устарел');
const fontFromBuffer = createRequire(import.meta.url)('next/dist/compiled/@next/font/dist/fontkit').default;
const { getFallbackMetricsFromFontFile } = createRequire(import.meta.url)('next/dist/compiled/@next/font/dist/local/get-fallback-metrics-from-font-file');
const specs = JSON.parse(fs.readFileSync(path.join(root, 'app/lab/font-exact-sources.json'), 'utf8'));
const percent = value => `${(value * 100).toFixed(2)}%`;
let result = '/* Создано scripts/generate-inline-fallbacks.mjs из локальных файлов шрифтов. */\n';
for (const { family, range, files, preserveAdvance } of specs) {
  if (!family || !range || !files?.length) throw new Error('Не найдены семейство, файлы или unicode-range');
  const byPath = new Map();
  for (const { path: relative, weight } of files) {
    const file = path.resolve(root, 'app/lab', relative);
    if (!file.startsWith(`${path.join(root, 'app/fonts')}${path.sep}`)) throw new Error(`Путь вне папки шрифтов: ${relative}`);
    const weights = byPath.get(file) ?? [];
    weights.push(weight);
    byPath.set(file, weights);
  }
  for (const [file, weights] of byPath) {
    const data = fs.readFileSync(file);
    const font = fontFromBuffer(data);
    const em = font.unitsPerEm;
    if (!(em > 0) || ![font.ascent, font.descent, font.lineGap].every(Number.isFinite)) throw new Error(`Нет метрик шрифта: ${file}`);
    if (weights.length > 1 && !font.variationAxes?.wght) throw new Error(`Несколько весов требуют переменного файла: ${file}`);
    // У стрелок сохраняем место прежнего знака: один em Arial с поправкой next/font.
    const arrows = preserveAdvance ? [0x2190, 0x2192].map(code => font.glyphForCodePoint(code).advanceWidth) : [];
    const fallback = preserveAdvance ? getFallbackMetricsFromFontFile(fontFromBuffer(fs.readFileSync(path.join(root, 'app/fonts/golos-latin.woff2'))), 'sans-serif') : null;
    if (fallback && ([0x2190, 0x2192].some(code => !font.hasGlyphForCodePoint(code)) || !arrows[0] || arrows[0] !== arrows[1])) throw new Error(`Нет обеих стрелок одинаковой ширины: ${file}`);
    const scale = fallback ? parseFloat(fallback.sizeAdjust) / 100 * em / arrows[0] : 1;
    const weight = [...weights].sort((a, b) => Number(a) - Number(b)).join(' ');
    result += `@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${data.toString('base64')}) format("woff2");font-weight:${weight};font-style:normal;font-display:swap;unicode-range:${range};size-adjust:${percent(scale)};ascent-override:${percent(font.ascent / (em * scale))};descent-override:${percent(-font.descent / (em * scale))};line-gap-override:${percent(font.lineGap / (em * scale))}}\n`;
  }
}
// Знаки вне встроенных диапазонов получают те же метрики Arial, что и раньше через next/font.
for (const [family, file] of [['golos-auto-fallback','golos-latin.woff2'],['ibm-auto-fallback','ibm-latin-400.woff2']]) {
  const metrics = getFallbackMetricsFromFontFile(fontFromBuffer(fs.readFileSync(path.join(root, 'app/fonts', file))), 'sans-serif');
  result += `@font-face{font-family:"${family}";src:local("${metrics.fallbackFont}");ascent-override:${metrics.ascentOverride};descent-override:${metrics.descentOverride};line-gap-override:${metrics.lineGapOverride};size-adjust:${metrics.sizeAdjust}}\n`;
}
const output = path.join(root, 'app/lab/font-exact.generated.css');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== result) {
    console.error('Резервные шрифты устарели');
    process.exitCode = 1;
  } else console.log('Резервные шрифты соответствуют файлам');
} else if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== result) {
  const temp = `${output}.${process.pid}.tmp`;
  try { fs.writeFileSync(temp, result, { flag: 'wx' }); fs.renameSync(temp, output); }
  finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
  console.log('Резервные шрифты обновлены');
} else console.log('Резервные шрифты актуальны');
