import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
export const dynamic = 'force-static';
export async function GET() {
  const file = await readFile(join(process.cwd(), 'public/works/longsleeve-colors/frame-04.webp'));
  const metadata = await sharp(file).metadata();
  const width = Math.floor(metadata.width! / 1.6);
  const height = Math.floor(metadata.height! / 1.6);
  const image = await sharp(file).extract({left:Math.floor((metadata.width! - width)/2),top:0,width,height}).jpeg().toBuffer();
  return new Response(new Uint8Array(image), {headers:{'Content-Type':'image/jpeg'}});
}
