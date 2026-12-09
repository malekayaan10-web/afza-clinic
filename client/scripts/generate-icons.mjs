import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const out = resolve(root, '../public/icons');
mkdirSync(out, { recursive: true });

const jobs = [
  ['app-icon.svg', 'icon-192.png', 192],
  ['app-icon.svg', 'icon-512.png', 512],
  ['icon-maskable.svg', 'icon-maskable-512.png', 512],
];

for (const [source, name, size] of jobs) {
  await sharp(resolve(root, source)).resize(size, size).png().toFile(resolve(out, name));
  console.log(`✔ wrote ${name}`);
}
