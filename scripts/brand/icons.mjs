/**
 * Draws the brand mark, a clay D cut by a code prompt, and writes every icon the
 * site uses. Run `node scripts/brand/icons.mjs` after changing it. See README.md.
 *
 * The mark sits on a 16-unit grid, so its edges land on whole pixels in a 16 px tab.
 */
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const C = { mauve: "#3C2F3A", plum: "#6E4E58", rose: "#A87A7C", dusty: "#D3A79E", peach: "#EFCFC1", ivory: "#FBF0E9" };

const D = "M4.5 3H8a5 5 0 0 1 0 10H4.5A1.5 1.5 0 0 1 3 11.5V4.5A1.5 1.5 0 0 1 4.5 3Z";
const PROMPT = "M6.25 5.5 8.75 8 6.25 10.5";

/**
 * `soft` adds the clay light and shadow, which only blur a 16 or 32 px icon.
 * `radius` 0 fills the square, for systems that cut their own corners.
 * `scale` shrinks the letter inside the tile.
 */
function mark({ soft = true, radius = 4, scale = 1, stroke = 1.65 } = {}) {
  const tile = `<rect width="16" height="16" rx="${radius}" fill="url(#tile)"/>`;
  const prompt = (extra) => `<path d="${PROMPT}" fill="none" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const letter = soft
    ? `<path d="${D}" fill="${C.mauve}" opacity=".5" filter="url(#drop)" transform="translate(.4 .6)"/>
    <path d="${D}" fill="url(#body)"/>
    <g clip-path="url(#d)">
      <path d="${D}" fill="none" stroke="${C.dusty}" stroke-width=".7" opacity=".55" filter="url(#glow)" transform="translate(.2 .26)"/>
      <path d="${D}" fill="none" stroke="#241B23" stroke-width="1" opacity=".6" filter="url(#glow)" transform="translate(-.26 -.34)"/>
    </g>
    ${prompt(`stroke="#1D151C" opacity=".6" filter="url(#edge)" transform="translate(.16 .26)"`)}
    ${prompt(`stroke="url(#prompt)"`)}`
    : `<path d="${D}" fill="${C.mauve}"/>${prompt(`stroke="${C.ivory}"`)}`;
  const rim = soft && radius
    ? `<g clip-path="url(#t)">
    <rect width="16" height="16" rx="${radius}" fill="none" stroke="${C.ivory}" stroke-width=".7" opacity=".85" filter="url(#glow)" transform="translate(.2 .24)"/>
    <rect width="16" height="16" rx="${radius}" fill="none" stroke="${C.plum}" stroke-width=".8" opacity=".42" filter="url(#glow)" transform="translate(-.22 -.28)"/>
  </g>`
    : "";
  const defs = [
    `<linearGradient id="tile" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#E8C2B6"/><stop offset=".55" stop-color="${C.dusty}"/><stop offset="1" stop-color="#C6978F"/></linearGradient>`,
    soft && `<linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#544250"/><stop offset=".6" stop-color="${C.mauve}"/></linearGradient>`,
    soft && `<linearGradient id="prompt" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${C.ivory}"/><stop offset="1" stop-color="${C.peach}"/></linearGradient>`,
    soft && `<filter id="drop" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation=".55"/></filter>`,
    soft && `<filter id="edge" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".2"/></filter>`,
    soft && `<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".34"/></filter>`,
    soft && `<clipPath id="d"><path d="${D}"/></clipPath>`,
    rim && `<clipPath id="t"><rect width="16" height="16" rx="${radius}"/></clipPath>`,
  ].filter(Boolean);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="512" height="512">
  <title>DEADCODE LABS</title>
  <defs>
    ${defs.join("\n    ")}
  </defs>
  ${[tile, rim].filter(Boolean).join("\n  ")}
  <g${scale === 1 ? "" : ` transform="translate(8 8) scale(${scale}) translate(-8 -8)"`}>
    ${letter}
  </g>
</svg>
`;
}

/** Drawn large, then reduced, so curves stay smooth. */
async function png(svg, size, opaque = false) {
  const image = sharp(Buffer.from(svg)).resize(size, size, { kernel: "lanczos3" });
  return (opaque ? image.flatten({ background: C.dusty }) : image).png({ compressionLevel: 9 }).toBuffer();
}

/** An .ico holds one PNG per size after a short directory. */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(size, at);
    header.writeUInt8(size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(data.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

const out = (name) => new URL(`../../public/${name}`, import.meta.url);

const small = mark({ soft: false });
const full = mark();
// iPhones and Android cut their own shape, so these fill the square
const square = mark({ radius: 0 });
const maskable = mark({ radius: 0, scale: 0.86 });

const [p16, p32, p48] = await Promise.all([png(small, 16), png(small, 32), png(full, 48)]);
const files = {
  "favicon.svg": small,
  "favicon.ico": ico([{ size: 16, data: p16 }, { size: 32, data: p32 }, { size: 48, data: p48 }]),
  "favicon-16x16.png": p16,
  "favicon-32x32.png": p32,
  "apple-touch-icon.png": await png(square, 180, true),
  "icon-192x192.png": await png(full, 192),
  "icon-512x512.png": await png(full, 512),
  "icon-maskable-512x512.png": await png(maskable, 512, true),
  // Shown at 40 px in the header of every email
  "email/mark.png": await png(full, 112),
};
for (const [name, data] of Object.entries(files)) {
  writeFileSync(out(name), data);
  console.log(`public/${name}  ${data.length} bytes`);
}
