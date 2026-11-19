import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const alt = "Елена Бадьина: fashion-визуал для Wildberries и Ozon";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await readFile(join(process.cwd(), "app/lab/og-font/ScienceGothic.ttf"));
  const poster = await sharp(join(process.cwd(), "public/v4/hero-night-v3/d/0001.webp")).png().toBuffer();
  const source = `data:image/png;base64,${poster.toString("base64")}`;
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#0d0d10", color: "#f0ebe1", position: "relative", overflow: "hidden" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 48, width: 790, zIndex: 1 }}>
        <div style={{ fontFamily: "Science Gothic", fontSize: 58, fontWeight: 700, whiteSpace: "nowrap" }}>ЕЛЕНА БАДЬИНА</div>
        <div style={{ display: "flex", marginTop: 32, fontFamily: "Science Gothic", fontSize: 23, whiteSpace: "nowrap" }}>Fashion-визуал для Wildberries и Ozon</div>
      </div>
      {/* Кадр фильма встроен в изображение на этапе генерации. */}
      <img alt="" src={source} width={420} height={560} style={{ position: "absolute", right: 0, bottom: 0, objectFit: "cover" }} />
    </div>,
    { ...size, fonts: [{ name: "Science Gothic", data: font, style: "normal", weight: 700 }] },
  );
}
