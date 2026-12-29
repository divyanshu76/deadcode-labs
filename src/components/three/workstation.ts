import * as THREE from "three";
import { PALETTE } from "@/lib/design-tokens";
import { createClayMaterials, disc, disposeTree, plate, puff, roundedBox, roundedRect, tube } from "./clay";

/**
 * The studio's miniature workstation: an all-in-one computer, keyboard and
 * mouse on a floating clay island. Fully procedural, so there is no model file
 * to download. On screen, code typed on the left builds an interface on the
 * right, and the physical keys press along with it.
 */

const LOOP_S = 17;
const TYPE_S = 12.5;
const KEYS_PER_S = 6;
const SCREEN_W = 640;
const SCREEN_H = 432;

/** Each row: indent, then token widths, coloured by index. */
const CODE: { indent: number; tokens: [width: number, color: string][] }[] = [
  { indent: 0, tokens: [[44, PALETTE.dusty], [74, PALETTE.ivory]] },
  { indent: 1, tokens: [[58, PALETTE.rose], [36, PALETTE.peach], [52, PALETTE.ivory]] },
  { indent: 1, tokens: [[34, PALETTE.rose], [88, PALETTE.dusty]] },
  { indent: 2, tokens: [[70, PALETTE.ivory], [40, PALETTE.peach]] },
  { indent: 2, tokens: [[46, PALETTE.dusty], [62, PALETTE.ivory]] },
  { indent: 1, tokens: [[82, PALETTE.peach]] },
  { indent: 1, tokens: [[40, PALETTE.rose], [56, PALETTE.ivory], [30, PALETTE.dusty]] },
  { indent: 0, tokens: [[52, PALETTE.dusty]] },
];
const CODE_LENGTH = CODE.reduce((sum, row) => sum + row.tokens.reduce((s, [w]) => s + w, 0), 0);

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeOut = (n: number) => 1 - Math.pow(1 - clamp01(n), 3);

function drawScreen(ctx: CanvasRenderingContext2D, progress: number, cursorOn: boolean) {
  const pill = (x: number, y: number, w: number, h: number, r: number, color: string) => {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    ctx.fill();
  };

  const bg = ctx.createLinearGradient(0, 0, SCREEN_W, SCREEN_H);
  bg.addColorStop(0, "#4B3A47");
  bg.addColorStop(1, "#2C222B");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Title bar
  [PALETTE.rose, PALETTE.dusty, PALETTE.peach].forEach((c, i) => pill(52 + i * 24, 46, 14, 14, 7, c));
  pill(268, 47, 104, 12, 6, "#6E4E58");

  // Editor: rows are revealed as if typed
  let budget = progress * CODE_LENGTH;
  let caret: [number, number] = [52, 92];
  CODE.forEach((row, i) => {
    let x = 52 + row.indent * 24;
    const y = 92 + i * 36;
    for (const [w, color] of row.tokens) {
      const shown = Math.min(w, budget);
      if (shown <= 0) break;
      pill(x, y, shown, 15, 7, color);
      budget -= shown;
      caret = [x + shown + 6, y];
      x += w + 10;
    }
  });
  if (cursorOn) pill(caret[0], caret[1] - 4, 5, 23, 2, PALETTE.ivory);

  // Preview: the product the code describes, assembled block by block
  const at = (from: number, span = 0.12) => easeOut((progress - from) / span);
  const px = 336;
  pill(px, 84, 254, 300, 22, "#FBF0E9");
  const rise = (from: number, draw: (dy: number) => void) => {
    const k = at(from);
    if (k <= 0) return;
    ctx.globalAlpha = k;
    draw((1 - k) * 16);
    ctx.globalAlpha = 1;
  };
  rise(0.08, (d) => {
    pill(px + 20, 104 + d, 34, 12, 6, PALETTE.plum);
    pill(px + 190, 104 + d, 44, 12, 6, PALETTE.dusty);
  });
  rise(0.22, (d) => pill(px + 18, 130 + d, 218, 102, 16, PALETTE.dusty));
  rise(0.36, (d) => {
    pill(px + 36, 150 + d, 96, 15, 7, PALETTE.ivory);
    pill(px + 36, 173 + d, 66, 10, 5, PALETTE.peach);
    pill(px + 36, 196 + d, 50, 20, 10, PALETTE.mauve);
  });
  rise(0.48, (d) => {
    ctx.fillStyle = PALETTE.plum;
    ctx.beginPath();
    ctx.arc(px + 188, 181 + d, 28, 0, Math.PI * 2);
    ctx.fill();
  });
  [0.58, 0.68, 0.78].forEach((from, i) =>
    rise(from, (d) => {
      pill(px + 18 + i * 75, 248 + d, 68, 74, 14, [PALETTE.peach, PALETTE.rose, PALETTE.peach][i]);
      pill(px + 29 + i * 75, 296 + d, 40, 9, 4, [PALETTE.rose, PALETTE.ivory, PALETTE.rose][i]);
    })
  );
  rise(0.88, (d) => {
    pill(px + 18, 340 + d, 150, 11, 5, PALETTE.dusty);
    pill(px + 18, 357 + d, 96, 11, 5, PALETTE.peach);
  });
}

export interface Workstation {
  root: THREE.Group;
  /** Separately animated for the entrance assembly. */
  parts: { island: THREE.Group; body: THREE.Group; keyboard: THREE.Group; mouse: THREE.Group };
  /** Advances the typing loop. `still` shows a finished screen with no key movement. */
  setTime: (t: number, still?: boolean) => void;
  dispose: () => void;
}

export function createWorkstation({ detail = 5 }: { detail?: number } = {}): Workstation {
  const clay = createClayMaterials();
  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, position: [number, number, number] = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const root = new THREE.Group();
  const island = new THREE.Group();
  const body = new THREE.Group();
  const keyboard = new THREE.Group();
  const mouse = new THREE.Group();
  root.add(island, body, keyboard, mouse);

  // ── Island ──
  add(island, disc(2.72, 0.34, 0.16, 96), clay.ivory, [0, -0.34, 0.42]);
  add(island, disc(2.2, 0.3, 0.14, 96, 2.42), clay.peach, [0, -0.6, 0.42]);

  // ── Computer body ──
  body.position.set(-0.08, 0, -0.55);
  add(body, plate(2.05, 1.5, 0.2, 0.34, 0.08, detail).rotateX(-Math.PI / 2), clay.plum, [0, 0.1, -0.05]);
  add(body, roundedBox(2.86, 2.62, 1.9, 0.36, detail + 2), clay.dusty, [0, 1.5, 0]);
  add(body, roundedBox(2.16, 1.9, 1.0, 0.34, detail + 1), clay.rose, [0, 1.42, -0.98]);

  // Screen surround with a real opening, so the glass sits below the rim
  const surround = roundedRect(2.44, 1.7, 0.3) as THREE.Shape;
  surround.holes.push(roundedRect(2.06, 1.32, 0.2, new THREE.Path()));
  add(body, puff(surround, 0.3, 0.085, detail), clay.ivory, [0, 1.8, 0.98]);

  const canvas = document.createElement("canvas");
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  // Gently domed glass
  const glass = new THREE.PlaneGeometry(2.2, 1.48, 20, 14);
  const pos = glass.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setZ(i, 0.07 * (1 - (pos.getX(i) / 1.1) ** 2) * (1 - (pos.getY(i) / 0.74) ** 2));
  }
  glass.computeVertexNormals();
  const screen = add(
    body,
    glass,
    new THREE.MeshPhysicalMaterial({
      color: "#000000",
      emissive: "#ffffff",
      emissiveMap: texture,
      emissiveIntensity: 0.95,
      roughness: 0.35,
      clearcoat: 0.6,
      clearcoatRoughness: 0.25,
    }),
    [0, 1.8, 0.965]
  );
  screen.castShadow = false;
  screen.receiveShadow = false;

  // Chin: dial, two buttons, media slot and speaker slots
  const front = 0.95;
  add(body, disc(0.17, 0.05, 0.02, 40).rotateX(Math.PI / 2), clay.rose, [0.92, 0.6, front - 0.02]);
  const dial = add(body, disc(0.135, 0.17, 0.045, 40).rotateX(Math.PI / 2), clay.peach, [0.92, 0.6, front]);
  add(dial, roundedBox(0.03, 0.09, 0.02, 0.01, 2), clay.plum, [0.045, 0.045, 0.17]).rotation.z = -Math.PI / 4;
  add(body, roundedBox(0.2, 0.13, 0.12, 0.05, 3), clay.ivory, [0.54, 0.6, front + 0.01]);
  add(body, roundedBox(0.13, 0.13, 0.12, 0.05, 3), clay.plum, [0.33, 0.6, front + 0.01]);
  add(body, roundedBox(0.84, 0.075, 0.05, 0.024, 3), clay.mauve, [-0.7, 0.68, front - 0.008]);
  for (let i = 0; i < 7; i++) add(body, roundedBox(0.045, 0.13, 0.05, 0.02, 2), clay.plum, [-1.09 + i * 0.12, 0.49, front - 0.01]);

  // Side vents and carry handle
  for (let i = 0; i < 6; i++) add(body, roundedBox(0.05, 0.78, 0.06, 0.022, 2), clay.rose, [1.42, 1.7, -0.48 + i * 0.16]);
  add(body, tube([[-0.56, 2.72, -0.1], [-0.55, 2.94, -0.1], [-0.38, 3.07, -0.1], [0, 3.09, -0.1], [0.38, 3.07, -0.1], [0.55, 2.94, -0.1], [0.56, 2.72, -0.1]], 0.085, 60), clay.plum);

  // ── Keyboard ──
  keyboard.position.set(-0.12, 0.02, 1.62);
  keyboard.rotation.x = 0.07;
  add(keyboard, plate(2.62, 1.08, 0.2, 0.2, 0.075, detail).rotateX(-Math.PI / 2), clay.rose, [0, 0.12, 0]);
  const keys: { mesh: THREE.Mesh; rest: number }[] = [];
  const pitch = 0.222;
  const keyGeometry = roundedBox(0.19, 0.15, 0.19, 0.045, 3);
  const rows = [11, 11, 11];
  rows.forEach((count, r) => {
    for (let c = 0; c < count; c++) {
      const accent = (r === 0 && c === 0) || (r === 1 && c === 10) ? clay.plum : r === 2 && c === 0 ? clay.dusty : clay.ivory;
      const mesh = add(keyboard, keyGeometry, accent, [(c - (count - 1) / 2) * pitch, 0.27, -0.34 + r * pitch]);
      keys.push({ mesh, rest: 0.27 });
    }
  });
  const bottom: [number, number, THREE.Material][] = [
    [-1.0, 0.3, clay.dusty], [-0.72, 0.19, clay.peach], [0, 1.18, clay.peach], [0.72, 0.19, clay.peach], [1.0, 0.3, clay.mauve],
  ];
  for (const [x, w, material] of bottom) {
    const mesh = add(keyboard, roundedBox(w, 0.15, 0.19, 0.045, 3), material, [x, 0.27, -0.34 + 3 * pitch]);
    keys.push({ mesh, rest: 0.27 });
  }
  add(root, tube([[0.7, 0.1, 1.1], [0.74, 0.09, 0.86], [0.58, 0.08, 0.66], [0.52, 0.12, 0.3]], 0.042, 32), clay.plum).castShadow = true;

  // ── Mouse ──
  mouse.position.set(1.72, 0, 1.5);
  mouse.rotation.y = -0.18;
  const shell = add(mouse, new THREE.SphereGeometry(1, 40, 28), clay.peach, [0, 0.07, 0]);
  shell.scale.set(0.25, 0.19, 0.37);
  add(mouse, roundedBox(0.05, 0.05, 0.13, 0.024, 3), clay.plum, [0, 0.235, -0.14]).rotation.x = -0.22;

  let lastFrame = -1;
  const setTime = (t: number, still = false) => {
    const local = still ? TYPE_S : t % LOOP_S;
    const progress = clamp01(local / TYPE_S);
    // The screen repaints at 12 fps: plenty for typing, cheap to upload.
    const frame = still ? -2 : Math.floor(t * 12);
    if (ctx && frame !== lastFrame) {
      lastFrame = frame;
      drawScreen(ctx, progress, still || progress < 1 || Math.floor(t * 1.6) % 2 === 0);
      texture.needsUpdate = true;
    }
    const beat = local * KEYS_PER_S;
    const index = Math.floor(beat);
    const phase = beat - index;
    const typing = !still && progress < 1;
    const hash = (n: number) => Math.abs(Math.floor(Math.sin(n * 91.7) * 43758.5)) % keys.length;
    const active = hash(index);
    const previous = hash(index - 1);
    keys.forEach((key, i) => {
      const press = !typing ? 0 : i === active ? Math.min(1, phase * 3) : i === previous ? Math.max(0, 1 - phase * 2.4) : 0;
      key.mesh.position.y = key.rest - press * 0.055;
    });
  };
  setTime(0, true);

  return {
    root,
    parts: { island, body, keyboard, mouse },
    setTime,
    dispose: () => {
      texture.dispose();
      disposeTree(root);
      Object.values(clay).forEach((m) => m.dispose());
    },
  };
}
