import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const source = "client/backgrounds-src";
const target = "client/public/backgrounds";

await mkdir(target, { recursive: true });

const files = (await readdir(source)).filter((file) =>
  /\.(jpe?g|png|webp)$/i.test(file),
);

if (files.length === 0) {
  console.error(`No images found in ${source}`);
  process.exit(1);
}

for (const file of files) {
  const name = path
    .parse(file)
    .name.toLowerCase()
    .replace(/[^a-z0-9-]/g, "-");
  const input = path.join(source, file);

  await sharp(input)
    .rotate()
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 72 })
    .toFile(path.join(target, `${name}.webp`));

  await sharp(input)
    .rotate()
    .resize({ width: 480, height: 300, fit: "cover" })
    .webp({ quality: 70 })
    .toFile(path.join(target, `${name}-thumb.webp`));

  console.log("processed", name);
}
