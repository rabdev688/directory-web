import sharp from "sharp";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const markPath = path.join(root, "public", "brand", "icon-mark.png");
const mark = readFileSync(markPath);

const BG = "#fbf8f4";

async function markOnBackground(size, markFraction) {
  const markSize = Math.round(size * markFraction);
  const trimmedMark = await sharp(mark)
    .trim()
    .resize(markSize, markSize, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  const { width, height } = await sharp(trimmedMark).metadata();
  return sharp({ create: { width: size, height: size, channels: 4, background: BG } })
    .composite([{ input: trimmedMark, left: Math.round((size - width) / 2), top: Math.round((size - height) / 2) }])
    .png()
    .toBuffer();
}

async function main() {
  // Browser tab favicon: small, on brand background.
  await sharp(await markOnBackground(48, 0.62)).toFile(path.join(root, "public/favicon.png"));

  // Standard icons (purpose "any") — mark on solid brand background.
  await sharp(await markOnBackground(192, 0.62)).toFile(path.join(root, "public/icons/icon-192.png"));
  await sharp(await markOnBackground(512, 0.62)).toFile(path.join(root, "public/icons/icon-512.png"));

  // Maskable 512: mark kept inside the ~80% safe zone (sized well under it for margin).
  await sharp(await markOnBackground(512, 0.5)).toFile(path.join(root, "public/icons/icon-512-maskable.png"));

  // Apple touch icon: no transparency, solid background, flattened.
  const apple = await markOnBackground(180, 0.62);
  await sharp(apple).flatten({ background: BG }).png().toFile(path.join(root, "public/icons/apple-touch-icon.png"));

  console.log("Icons generated.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
