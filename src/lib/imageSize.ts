import { join } from "node:path";
import sharp from "sharp";

type Dims = { width: number; height: number };
const cache = new Map<string, Promise<Dims | undefined>>();

/**
 * Natural size of an image served from /public (e.g. "/images/foo.avif"), read
 * at build time so <img> tags can carry width/height that match the file's real
 * aspect ratio (no layout shift, no distorted-ratio warnings). Remote URLs and
 * unreadable files return undefined and the tag simply renders without them.
 */
export function imgDims(src?: string | null): Promise<Dims | undefined> {
  if (!src || !src.startsWith("/")) return Promise.resolve(undefined);
  let hit = cache.get(src);
  if (!hit) {
    hit = sharp(join(process.cwd(), "public", src.split("?")[0]))
      .metadata()
      .then((m) => (m.width && m.height ? { width: m.width, height: m.height } : undefined))
      .catch(() => undefined);
    cache.set(src, hit);
  }
  return hit;
}

const VARIANT_WIDTHS = [160, 240, 320, 400, 480, 640, 720, 960, 1280];

/**
 * srcset for a /public image that has pre-generated width variants named
 * "<name>-<w>.avif" next to it (e.g. banner-640.avif). The original file is
 * always included as the largest candidate. Returns undefined when no variants
 * exist, so callers can fall back to a plain src.
 */
export async function imgSrcSet(src?: string | null): Promise<string | undefined> {
  const full = await imgDims(src);
  if (!src || !full || !/\.avif$/.test(src)) return undefined;
  const base = src.replace(/\.avif$/, "");
  const found: string[] = [];
  for (const w of VARIANT_WIDTHS) {
    if (w >= full.width) continue;
    if (await imgDims(`${base}-${w}.avif`)) found.push(`${base}-${w}.avif ${w}w`);
  }
  if (found.length === 0) return undefined;
  return [...found, `${src} ${full.width}w`].join(", ");
}
