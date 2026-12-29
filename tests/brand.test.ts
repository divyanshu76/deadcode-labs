import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import sharp from "sharp";
import manifest from "@/app/manifest";
import { SHARE_IMAGE, SITE_URL, pageMetadata, siteGraph } from "@/lib/seo";

const size = async (path: string) => {
  const { width, height } = await sharp(`public${path}`).metadata();
  return `${width}x${height}`;
};

test("every icon exists at the size its name and the manifest promise", async () => {
  for (const [path, expected] of [["/favicon-16x16.png", "16x16"], ["/favicon-32x32.png", "32x32"], ["/apple-touch-icon.png", "180x180"], ["/email/mark.png", "112x112"]]) assert.equal(await size(path), expected, path);
  for (const icon of manifest().icons ?? []) assert.equal(await size(icon.src), icon.sizes, icon.src);
  const ico = readFileSync("public/favicon.ico");
  assert.deepEqual([ico.readUInt16LE(2), ...[0, 1, 2].map((i) => ico.readUInt8(6 + 16 * i))], [1, 16, 32, 48]);
});

test("the share image is 1200 by 630 and light enough for WhatsApp", async () => {
  assert.equal(SHARE_IMAGE.url, `${SITE_URL}/share-card.jpg`);
  assert.equal(await size("/share-card.jpg"), `${SHARE_IMAGE.width}x${SHARE_IMAGE.height}`);
  assert.ok(readFileSync("public/share-card.jpg").length < 300_000);
  const page = pageMetadata({ path: "/work", title: "Work", description: "Work" });
  assert.deepEqual([page.openGraph?.images, page.twitter?.images], [[SHARE_IMAGE], [SHARE_IMAGE]]);
});

test("the old red logo is gone", () => {
  assert.ok(JSON.stringify(siteGraph).includes("/icon-512x512.png"));
  // Next.js would add tags for these files beside the ones in layout.tsx
  for (const file of readdirSync("src/app")) assert.doesNotMatch(file, /^(icon|apple-icon|favicon|opengraph-image|twitter-image)\d*\./);
  assert.ok(!existsSync("public/icon.svg"));
  assert.doesNotMatch(readFileSync("public/favicon.svg", "utf8"), /#E10600|#3B2A21/i);
});
