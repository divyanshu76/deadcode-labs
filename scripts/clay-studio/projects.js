import * as THREE from "three";
import { plate, roundedBox, roundedRect } from "/src/components/three/clay.ts";
import { PALETTE } from "@/lib/design-tokens";
import { builder } from "./icons.js";

/**
 * Portfolio images: the real, unedited screens of each live site (screens/)
 * shown in a clay browser and phone, with one small prop for its subject.
 */

const loader = new THREE.TextureLoader();

async function screen(file, width, height, radius) {
  const map = await loader.loadAsync(`/scripts/clay-studio/screens/${file}.webp`);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  // Cover the screen from the top, as a browser would
  const visible = map.image.width / map.image.height / (width / height);
  if (visible < 1) {
    map.repeat.set(1, visible);
    map.offset.set(0, 1 - visible);
  } else map.repeat.set(1 / visible, 1);

  const geometry = new THREE.ShapeGeometry(roundedRect(width, height, radius), 16);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);

  // Unlit, so the site keeps its own colours; a second layer catches shadows
  const group = new THREE.Group();
  const shade = new THREE.Mesh(geometry, new THREE.ShadowMaterial({ color: "#2A1D24", opacity: 0.16 }));
  shade.position.z = 0.004;
  shade.receiveShadow = true;
  group.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map })), shade);
  return group;
}

export const PROPS = {
  house({ add, rod }) {
    add(roundedBox(0.92, 0.78, 0.8, 0.1, 6), "ivory", [0, 0.4, 0]);
    add(new THREE.CylinderGeometry(0.06, 0.78, 0.56, 4, 1).rotateY(Math.PI / 4), "plum", [0, 1.05, 0]);
    add(roundedBox(0.24, 0.42, 0.1, 0.05, 4), "rose", [0, 0.24, 0.4]);
    add(rod(0.34, 0.075), "mauve", [0.27, 1.2, 0]);
  },
  flower({ group, add, ball, rod }) {
    add(new THREE.CylinderGeometry(0.42, 0.3, 0.6, 56), "plum", [0, 0.3, 0]);
    add(new THREE.TorusGeometry(0.42, 0.07, 20, 64).rotateX(Math.PI / 2), "plum", [0, 0.6, 0]);
    [[-0.22, 1.18, 0.02, "rose", 0.24], [0.26, 1.42, -0.06, "ivory", -0.22]].forEach(([x, y, z, color, lean]) => {
      add(rod(y - 0.35, 0.045), "mauve", [x * 0.6, (y + 0.45) / 2, z], [0, 0, lean * 0.8]);
      const head = new THREE.Group();
      head.position.set(x, y, z + 0.08);
      head.rotation.y = 0.2;
      group.add(head);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        add(ball(0.15), color, [Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0], [0, 0, 0], head);
      }
      add(ball(0.125), "peach", [0, 0, 0.11], [0, 0, 0], head);
    });
  },
  chart({ add, ball }) {
    [[0.5, "dusty"], [0.82, "peach"], [1.25, "rose"]].forEach(([h, color], i) => add(roundedBox(0.34, h, 0.4, 0.09, 6), color, [-0.42 + i * 0.42, h / 2, 0]));
    add(ball(0.13), "ivory", [0.42, 1.4, 0]);
  },
  gift({ add }) {
    add(roundedBox(1.0, 0.74, 0.9, 0.1, 6), "rose", [0, 0.37, 0]);
    add(roundedBox(1.12, 0.26, 1.02, 0.09, 6), "ivory", [0, 0.8, 0]);
    add(roundedBox(0.2, 0.96, 1.06, 0.05, 4), "plum", [0, 0.475, 0]);
    for (const side of [-1, 1]) add(new THREE.TorusGeometry(0.17, 0.062, 18, 48), "plum", [side * 0.19, 1.06, 0], [0, 0.3 * side, side * 0.5]);
  },
};

export const PROJECTS = {
  luxe: { backdrop: "rose", frame: "ivory", plinth: "dusty", phone: "ivory", prop: "house" },
  cozycraft: { screens: "cozy", backdrop: "dusty", frame: "ivory", plinth: "peach", phone: "plum", prop: "flower" },
  finflow: { backdrop: "plum", frame: "ivory", plinth: "rose", phone: "peach", prop: "chart" },
  "ashirwad-hampers": { screens: "ashirwad", backdrop: "peach", frame: "ivory", plinth: "dusty", phone: "plum", prop: "gift" },
};

/** A seamless sweep: floor curving up into the wall. */
export function sweep(color) {
  const profile = new THREE.Path();
  profile.moveTo(14, 0);
  profile.lineTo(-3, 0);
  profile.absarc(-3, 5, 5, -Math.PI / 2, -Math.PI, true);
  profile.lineTo(-8, 18);
  const points = profile.getSpacedPoints(160);
  const vertices = [];
  const index = [];
  points.forEach((p, i) => {
    vertices.push(-24, p.y, p.x, 24, p.y, p.x);
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: PALETTE[color], roughness: 1, side: THREE.DoubleSide }));
  mesh.receiveShadow = true;
  return mesh;
}

export async function createProject(name) {
  const { screens = name, backdrop, frame, plinth, phone, prop } = PROJECTS[name];
  const { group, add, ball } = builder();
  group.add(sweep(backdrop));

  // Browser and phone stand side by side, so neither hides the other's screen
  add(roundedBox(6.9, 0.3, 1.5, 0.14, 8), plinth, [-1.02, 0.15, -0.1]);
  const browser = new THREE.Group();
  browser.position.set(-1.02, 2.93, -0.1);
  browser.rotation.set(-0.02, 0.045, 0);
  group.add(browser);
  add(plate(6.72, 5.24, 0.42, 0.36, 0.14, 8), frame, [0, 0, 0], [0, 0, 0], browser);
  ["rose", "dusty", "plum"].forEach((c, i) => add(ball(0.085), c, [-3.02 + i * 0.26, 2.32, 0.2], [0, 0, 0], browser));
  add(plate(3.3, 0.26, 0.08, 0.13, 0.03), "peach", [0, 2.32, 0.2], [0, 0, 0], browser);
  const page = await screen(`${screens}-desktop`, 6.3, 4.375, 0.17);
  page.position.set(0, -0.23, 0.216);
  browser.add(page);

  const mobile = new THREE.Group();
  mobile.position.set(3.42, 1.68, 0.7);
  mobile.rotation.set(-0.03, -0.1, 0);
  group.add(mobile);
  add(plate(1.62, 3.34, 0.3, 0.3, 0.12, 8), phone, [0, 0, 0], [0, 0, 0], mobile);
  const app = await screen(`${screens}-phone`, 1.44, 3.116, 0.2);
  app.position.z = 0.156;
  mobile.add(app);

  // The prop stands on a block behind the phone
  add(roundedBox(1.5, 3.62, 1.1, 0.16, 8), plinth, [3.5, 1.81, -0.75]);
  const small = builder();
  PROPS[prop](small);
  small.group.scale.setScalar(0.98);
  small.group.position.set(3.5, 3.62, -0.62);
  small.group.rotation.y = -0.3;
  group.add(small.group);
  return group;
}
