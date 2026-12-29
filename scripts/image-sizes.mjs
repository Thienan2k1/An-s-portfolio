// Records the size of every static/img/*.webp in src/image-sizes.json. Run after adding pictures.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const size = (b) => {
  const t = b.toString('latin1', 12, 16);
  if (t === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (t === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};
const out = {};
for (const f of readdirSync('static/img').filter((x) => x.endsWith('.webp')).sort()) out[f.slice(0, -5)] = size(readFileSync(`static/img/${f}`));
writeFileSync('src/image-sizes.json', JSON.stringify(out, null, 1) + '\n');
console.log(`${Object.keys(out).length} images`);
