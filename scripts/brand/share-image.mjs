/**
 * Photographs share-image.html with an installed Chrome or Edge and saves
 * public/share-card.jpg. Run `node scripts/brand/share-image.mjs`. See README.md.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const browser = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((path) => path && existsSync(path));
if (!browser) throw new Error("Set CHROME_PATH to a Chrome or Edge program.");

const folder = mkdtempSync(join(tmpdir(), "share-image-"));
const shot = join(folder, "shot.png");
try {
  // Its own profile, so an open browser window is left alone. Drawn at double size, then reduced.
  execFileSync(browser, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", `--user-data-dir=${join(folder, "profile")}`, "--window-size=1200,630", "--force-device-scale-factor=2", "--virtual-time-budget=8000", `--screenshot=${shot}`, new URL("./share-image.html", import.meta.url).href], { stdio: "ignore", timeout: 60_000 });
  // JPEG: WhatsApp skips previews with heavy images
  const { width, height, size } = await sharp(shot).resize(1200, 630).jpeg({ quality: 90, chromaSubsampling: "4:4:4", mozjpeg: true }).toFile(fileURLToPath(new URL("../../public/share-card.jpg", import.meta.url)));
  console.log(`public/share-card.jpg  ${width}x${height}  ${size} bytes`);
} finally {
  rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
