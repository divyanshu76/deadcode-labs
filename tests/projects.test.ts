import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { PROJECT_IMAGE, caseStudy, projects } from "@/data/projects";

const PUBLIC = new URL("../public", import.meta.url);

test("each project has its own picture, in the format and shape its frame expects", () => {
  for (const p of projects) {
    assert.ok(p.image?.includes(p.title.split(" ")[0].toLowerCase()), `${p.title} shows ${p.image}`);
    const file = readFileSync(new URL(`${PUBLIC}${p.image}`));
    assert.equal(file.toString("latin1", 0, 4) + file.toString("latin1", 8, 12), "RIFFWEBP", p.image);
    assert.ok(file.length < 300_000, `${p.image} is ${file.length} bytes`);
    // Lossy WebP keeps its size in the first frame's header, after the "VP8 " tag
    const frame = file.indexOf("VP8 ", 12, "latin1") + 14;
    assert.deepEqual({ width: file.readUInt16LE(frame) & 0x3fff, height: file.readUInt16LE(frame + 2) & 0x3fff }, PROJECT_IMAGE, p.image);
    assert.ok(p.imageAlt?.includes(p.title), p.title);
  }
  assert.equal(readdirSync(new URL(`${PUBLIC}/projects`)).length, projects.length, "unused pictures in public/projects");
});

test("DukaanX has a full case study and links to its Google Play listing", () => {
  const app = projects.find((p) => p.slug === "dukaanx");
  assert.ok(app);
  assert.equal(app.liveUrl, "https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx");
  assert.ok(app.onGooglePlay);
  assert.deepEqual(caseStudy(app).map((s) => s.title), [
    "Project Overview", "The Problem", "Our Solution", "Key Features", "How DukaanX Works", "Target Users",
    "Product Experience and UI/UX", "Technology Stack", "Development Approach", "Challenges and Implementation", "Final Outcome",
  ]);
  assert.ok(caseStudy(app).every((s) => s.lead || s.text || s.points?.length));
});

test("the other case studies keep their three parts, and FinFlow is gone", () => {
  for (const p of projects.filter((p) => p.slug !== "dukaanx")) assert.deepEqual(caseStudy(p).map((s) => s.title), ["The Challenge", "The Approach", "Key Features"]);
  assert.deepEqual(projects.map((p) => p.slug), ["luxe-real-estate", "cozycraft", "dukaanx", "ashirwad-hampers"]);
  assert.ok(!existsSync(new URL(`${PUBLIC}/projects/finflow.webp`)));
});
