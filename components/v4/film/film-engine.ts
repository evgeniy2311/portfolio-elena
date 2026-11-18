/*
 * Фильм на прокрутке: кадры WebP рисуются на <canvas>, номер кадра задаёт положение страницы.
 *
 * Почему кадры, а не <video>: перемотка видео идёт асинхронно и рывками (ключевые кадры, разные
 * браузеры), а готовый кадр рисуется за доли миллисекунды и одинаково на компьютере и телефоне.
 *
 * Правила движка:
 *   - прокрутка остаётся обычной, движок её не перехватывает;
 *   - показанное положение плавно догоняет настоящее (одинаково на 60 и 120 Гц), в покое цикл стоит;
 *   - на дорожку пишется CSS-переменная --p (0..1): подписи и рамки двигаются в CSS;
 *   - кадры грузятся проходами (каждый 16-й, 8-й, ... каждый), поэтому весь фильм можно прокрутить
 *     почти сразу, а недостающий кадр заменяется ближайшим готовым;
 *   - первый кадр «собирается из пикселей»: крупные блоки мельчают до резкой картинки;
 *   - при prefers-reduced-motion движок не рисует и не слушает прокрутку: остаётся обычная картинка.
 */

export type FrameSet = {
  /** Папка с кадрами: <dir>/0001.webp ... */
  dir: string;
  count: number;
  width: number;
  height: number;
};

export type FilmState = { progress: number; frame: number; drawn: number; loaded: number; total: number; set: string };

export type FilmOptions = {
  /** Высокая секция: её прокрутка даёт 0..1. Получает --p. */
  track: HTMLElement;
  /** «Липкий» слой внутри дорожки. */
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  /** Наборы кадров от узкого к широкому. Берётся самый узкий, которого хватает экрану. */
  sets: FrameSet[];
  /** Доля пути за кадр при 60 Гц. */
  smoothing?: number;
  /** Точка кадрирования при обрезке под рамку (0..1). */
  focus?: { x: number; y: number };
  /** Собирать первый кадр из пикселей. */
  intro?: boolean;
  onState?: (state: FilmState) => void;
};

const REDUCED = "(prefers-reduced-motion: reduce)";
const STRIDES = [16, 8, 4, 2, 1];
const PARALLEL = 6;
// Сборка из пикселей: сколько блоков помещается по ширине кадра на каждом шаге. Первый шаг совпадает
// с крошечной копией кадра (LQIP_CELLS блоков), поэтому мозаика только мельчает, без скачка назад.
export const LQIP_CELLS = 18;
const INTRO_CELLS = [LQIP_CELLS, 28, 44, 72, 120, 220];
const INTRO_STEP_MS = 140;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function frameUrl(set: FrameSet, index: number) {
  return `${set.dir}/${String(index + 1).padStart(4, "0")}.webp`;
}

export function mountFilm(options: FilmOptions) {
  const { track, stage, canvas, sets } = options;
  const smoothing = options.smoothing ?? 0.14;
  const focus = options.focus ?? { x: 0.5, y: 0.5 };
  let context: CanvasRenderingContext2D | null = null;
  try { context = canvas.getContext("2d", { alpha: false }); } catch { /* Canvas недоступен: используем обычный экран. */ }
  const reduced = window.matchMedia(REDUCED);
  if (!context || sets.length === 0) {
    stage.setAttribute("data-film-failed", "");
    track.setAttribute("data-film-fallback", "");
    return { destroy() { stage.removeAttribute("data-film-failed"); track.removeAttribute("data-film-fallback"); } };
  }
  const ctx = context;

  let destroyed = false;
  let armed = false;
  let set: FrameSet | null = null;
  let images: (HTMLImageElement | null)[] = [];
  let ready: boolean[] = [];
  let loadedCount = 0;
  let queue: number[][] = [];
  let inFlight = 0;
  let generation = 0;
  let previous: { set: FrameSet; images: (HTMLImageElement | null)[]; ready: boolean[] } | null = null;

  let top = 0;
  let travel = 1;
  let target = 0;
  let shown = 0;
  let raf = 0;
  let lastTick = 0;
  let onScreen = true;
  let lastP = "";
  let measuredWidth = window.innerWidth;
  let lastScrollY = window.scrollY;
  let lastScrollAt = 0;
  let lastHashAt = 0;
  let pointerDown = false;
  let captionTimer = 0;
  let captionRaf = 0;
  let desiredCaption = "";
  let drawnIndex = -1;
  let drawnBlock = -1;
  // Размер блока в CSS px; 1 и меньше значит резкий кадр.
  let block = options.intro === false ? 1 : 9999;
  let introTimer = 0;
  let introStarted = false;
  let firstFailed = false;

  const scratch = document.createElement("canvas");
  let scratchCtx: CanvasRenderingContext2D | null = null;
  try { scratchCtx = scratch.getContext("2d", { alpha: false }); } catch { /* Рисуем без пиксельного вступления. */ }

  function chooseSet() {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "")) return sets[0];
    const need = canvas.width * 0.95;
    return sets.find(candidate => candidate.width >= need) ?? sets[sets.length - 1];
  }

  function sizeCanvas() {
    const cssWidth = canvas.clientWidth;
    const density = Math.min(window.devicePixelRatio || 1, Math.max(...sets.map(item => item.width)) / Math.max(1, cssWidth));
    const width = Math.max(1, Math.round(cssWidth * density));
    const height = Math.max(1, Math.round(canvas.clientHeight * density));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      drawnIndex = -1;
    }
  }

  function measure() {
    const rect = track.getBoundingClientRect();
    top = rect.top + window.scrollY;
    travel = Math.max(1, track.offsetHeight - stage.offsetHeight);
  }

  function progressNow() {
    return clamp((window.scrollY - top) / travel, 0, 1);
  }

  function nearestReady(index: number, available: boolean[], count: number) {
    if (available[index]) return index;
    for (let step = 1; step < count; step += 1) {
      const before = index - step, after = index + step;
      if (before >= 0 && available[before]) return before;
      if (after < count && available[after]) return after;
    }
    return -1;
  }

  function draw(force = false) {
    if (!set) return;
    const wanted = Math.round(shown * (set.count - 1));
    const exact = ready[wanted];
    const oldIndex = previous ? nearestReady(Math.round(shown * (previous.set.count - 1)), previous.ready, previous.set.count) : -1;
    const useOld = !exact && oldIndex >= 0;
    const index = useOld ? oldIndex : nearestReady(wanted, ready, set.count);
    if (index < 0) return;
    if (!force && !useOld && index === drawnIndex && block === drawnBlock) return;
    const image = useOld ? previous?.images[index] : images[index];
    if (!image) return;
    const cw = canvas.width;
    const ch = canvas.height;
    const scale = Math.max(cw / image.naturalWidth, ch / image.naturalHeight);
    const dw = image.naturalWidth * scale;
    const dh = image.naturalHeight * scale;
    const dx = (cw - dw) * focus.x;
    const dy = (ch - dh) * focus.y;
    const size = block * Math.min(window.devicePixelRatio || 1, 2);
    if (size <= 1.5 || !scratchCtx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, dx, dy, dw, dh);
    } else {
      const sw = Math.max(1, Math.round(cw / size));
      const sh = Math.max(1, Math.round(ch / size));
      if (scratch.width !== sw || scratch.height !== sh) {
        scratch.width = sw;
        scratch.height = sh;
      }
      scratchCtx.imageSmoothingEnabled = true;
      scratchCtx.imageSmoothingQuality = "high";
      scratchCtx.drawImage(image, (dx / cw) * sw, (dy / ch) * sh, (dw / cw) * sw, (dh / ch) * sh);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(scratch, 0, 0, sw, sh, 0, 0, cw, ch);
    }
    drawnIndex = useOld ? -1 : index;
    drawnBlock = block;
    if (!stage.hasAttribute("data-film-ready")) stage.setAttribute("data-film-ready", "");
  }

  function report() {
    if (!options.onState || !set) return;
    options.onState({ progress: shown, frame: Math.round(shown * (set.count - 1)), drawn: drawnIndex, loaded: loadedCount, total: set.count, set: set.dir });
  }

  function setCaption() {
    const caption = target <= 0.25 ? "1" : target >= 0.26 && target <= 0.62 ? "2" : target >= 0.63 ? "3" : "none";
    if (caption === desiredCaption) return;
    desiredCaption = caption;
    window.clearTimeout(captionTimer);
    cancelAnimationFrame(captionRaf);
    // Сначала гасим прежнюю подпись; новая включается только после завершения её ухода.
    if (!track.dataset.caption && caption === "1") { track.dataset.caption = caption; return; }
    track.dataset.caption = "none";
    if (caption !== "none") captionRaf = requestAnimationFrame(() => {
      captionTimer = window.setTimeout(() => { if (!destroyed && desiredCaption === caption) track.dataset.caption = caption; }, 192);
    });
  }

  function apply() {
    const value = shown.toFixed(4);
    if (value !== lastP) {
      lastP = value;
      track.style.setProperty("--p", value);
    }
    // Положение выбирает подпись; прозрачность меняется по времени в CSS.
    setCaption();
    draw();
    report();
  }

  function tick(now: number) {
    const dt = Math.min(100, now - (lastTick || now));
    lastTick = now;
    shown += (target - shown) * (1 - Math.pow(1 - smoothing, dt / 16.667));
    if (Math.abs(target - shown) < 0.0004) {
      shown = target;
      raf = 0;
      lastTick = 0;
    } else {
      raf = requestAnimationFrame(tick);
    }
    apply();
  }

  function wake() {
    if (!raf && onScreen && armed) raf = requestAnimationFrame(tick);
  }

  function onScroll() {
    lastScrollY = window.scrollY;
    lastScrollAt = performance.now();
    target = progressNow();
    setCaption();
    wake();
  }

  function runIntro() {
    if (introStarted) return;
    introStarted = true;
    if (options.intro === false) {
      block = 1;
      draw(true);
      return;
    }
    let step = 0;
    const advance = () => {
      if (destroyed) return;
      block = step < INTRO_CELLS.length ? canvas.clientWidth / INTRO_CELLS[step] : 1;
      draw(true);
      step += 1;
      if (step <= INTRO_CELLS.length) introTimer = window.setTimeout(advance, INTRO_STEP_MS);
    };
    advance();
  }

  function pump() {
    if (!set || destroyed) return;
    while (inFlight < PARALLEL) {
      const pass = queue.find((items) => items.length > 0);
      if (!pass) return;
      // Внутри прохода первым идёт кадр, ближайший к текущему положению.
      const wanted = Math.round(shown * (set.count - 1));
      let best = 0;
      for (let i = 1; i < pass.length; i += 1) {
        if (Math.abs(pass[i] - wanted) < Math.abs(pass[best] - wanted)) best = i;
      }
      const index = pass.splice(best, 1)[0];
      load(index);
    }
  }

  function load(index: number) {
    if (!set) return;
    const current = set;
    const currentGeneration = generation;
    inFlight += 1;
    const image = new Image();
    image.decoding = "async";
    const done = (ok: boolean) => {
      if (destroyed || currentGeneration !== generation) return;
      inFlight -= 1;
      if (ok) {
        images[index] = image;
        ready[index] = true;
        loadedCount += 1;
        if (index === 0 || (firstFailed && !introStarted)) runIntro();
        else if (introStarted) draw();
        report();
      } else if (index === 0) {
        // Первый кадр не пришёл: возвращаем обычную картинку (см. film.module.css).
        firstFailed = true;
        stage.setAttribute("data-film-failed", "");
        if (loadedCount > 0 && !introStarted) runIntro();
      }
      pump();
    };
    image.onload = () => {
      // decode() заранее раскодирует кадр, чтобы первый показ не задерживал прокрутку.
      image.decode().then(() => done(true), () => done(false));
    };
    image.onerror = () => done(false);
    image.src = frameUrl(current, index);
  }

  function startLoading() {
    const next = chooseSet();
    if (set === next) return;
    if (set && ready.some(Boolean)) previous = { set, images, ready };
    generation += 1;
    inFlight = 0;
    set = next;
    drawnIndex = -1;
    const count = set.count;
    images = new Array(count).fill(null);
    ready = new Array(count).fill(false);
    loadedCount = 0;
    const taken = new Set<number>([0, count - 1]);
    const currentIndex = Math.round(shown * (count - 1));
    taken.add(currentIndex);
    queue = [[currentIndex], ...(currentIndex === 0 ? [] : [[0]]), ...(currentIndex === count - 1 ? [] : [[count - 1]])];
    for (const stride of STRIDES) {
      const pass: number[] = [];
      for (let i = 0; i < count; i += stride) {
        if (!taken.has(i)) {
          taken.add(i);
          pass.push(i);
        }
      }
      queue.push(pass);
    }
    pump();
  }

  const resizeObserver = new ResizeObserver(() => {
    if (!armed) return;
    const widthChanged = measuredWidth !== window.innerWidth;
    measuredWidth = window.innerWidth;
    // Берём реальную последнюю позицию, а не запаздывающий ход анимации.
    const previousProgress = (lastScrollY - top) / travel;
    const now = performance.now();
    const mayRestore = widthChanged && onScreen && previousProgress > 0 && previousProgress < 1
      && !pointerDown && Math.abs(window.scrollY - lastScrollY) < 1 && now - lastScrollAt >= 300 && now - lastHashAt >= 300;
    sizeCanvas();
    measure();
    if (mayRestore && Math.abs(progressNow() - previousProgress) > 0.001) {
      window.scrollTo({ top: top + previousProgress * travel, behavior: "instant" });
    }
    target = progressNow();
    startLoading();
    draw(true);
    wake();
  });
  const onHashChange = () => { lastHashAt = performance.now(); };
  const onPointerDown = () => { pointerDown = true; };
  const onPointerUp = () => { pointerDown = false; };

  const viewObserver = new IntersectionObserver(
    (entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      if (onScreen) onScroll();
    },
    { rootMargin: "25% 0px" },
  );

  function arm() {
    if (armed || destroyed) return;
    armed = true;
    stage.setAttribute("data-film", "on");
    sizeCanvas();
    measure();
    measuredWidth = window.innerWidth;
    lastScrollY = window.scrollY;
    target = progressNow();
    shown = target;
    if (!set) startLoading();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("blur", onPointerUp);
    resizeObserver.observe(canvas);
    resizeObserver.observe(track);
    resizeObserver.observe(document.body);
    viewObserver.observe(track);
    apply();
  }

  function disarm() {
    if (!armed) return;
    armed = false;
    stage.removeAttribute("data-film");
    stage.removeAttribute("data-film-ready");
    stage.removeAttribute("data-film-failed");
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("hashchange", onHashChange);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
    window.removeEventListener("blur", onPointerUp);
    pointerDown = false;
    resizeObserver.disconnect();
    viewObserver.disconnect();
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    lastTick = 0;
    lastP = "";
    window.clearTimeout(captionTimer);
    cancelAnimationFrame(captionRaf);
    desiredCaption = "";
    track.style.removeProperty("--p");
    delete track.dataset.caption;
  }

  function applyMode() {
    if (reduced.matches) disarm();
    else arm();
  }

  reduced.addEventListener("change", applyMode);
  applyMode();

  return {
    destroy() {
      destroyed = true;
      window.clearTimeout(introTimer);
      reduced.removeEventListener("change", applyMode);
      disarm();
      queue = [];
    },
  };
}
