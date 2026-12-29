import * as THREE from "three";
import { createClayMaterials, disc, plate, puff, roundedBox, tube } from "/src/components/three/clay.ts";

const clay = createClayMaterials();

export function builder() {
  const group = new THREE.Group();
  const add = (geometry, color, position = [0, 0, 0], rotation = [0, 0, 0], parent = group) => {
    const mesh = new THREE.Mesh(geometry, clay[color]);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const rod = (length, radius) => new THREE.CapsuleGeometry(radius, Math.max(length - radius * 2, 0.001), 10, 24);
  const ball = (r) => new THREE.SphereGeometry(r, 48, 32);
  return { group, add, rod, ball };
}

function shape(points) {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

export function gear(radius, teeth, depth, hole) {
  const s = new THREE.Shape();
  const n = teeth * 24;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const wave = THREE.MathUtils.clamp(Math.cos(a * teeth) * 2.2, -1, 1);
    const r = radius * (0.89 + 0.11 * wave);
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.moveTo(r, 0);
  }
  s.closePath();
  s.holes.push(new THREE.Path().absarc(0, 0, hole, 0, Math.PI * 2, true));
  return puff(s, depth, 0.08, 5);
}

function shield(scale) {
  const s = new THREE.Shape();
  s.moveTo(0, 1.2 * scale);
  s.bezierCurveTo(0.35 * scale, 0.98 * scale, 0.7 * scale, 0.9 * scale, 1.0 * scale, 0.88 * scale);
  s.bezierCurveTo(1.06 * scale, 0.0, 0.8 * scale, -0.82 * scale, 0, -1.25 * scale);
  s.bezierCurveTo(-0.8 * scale, -0.82 * scale, -1.06 * scale, 0.0, -1.0 * scale, 0.88 * scale);
  s.bezierCurveTo(-0.7 * scale, 0.9 * scale, -0.35 * scale, 0.98 * scale, 0, 1.2 * scale);
  return s;
}

/** Every icon is modelled inside a radius of roughly 1.4 around the origin. */
export const ICONS = {
  web() {
    const { group, add, rod, ball } = builder();
    add(plate(2.5, 1.9, 0.34, 0.3, 0.13), "ivory");
    add(plate(2.22, 0.36, 0.2, 0.16, 0.08), "rose", [0, 0.64, 0.17]);
    ["ivory", "peach", "plum"].forEach((c, i) => add(ball(0.066), c, [-0.88 + i * 0.2, 0.64, 0.28]));
    add(plate(1.06, 0.92, 0.2, 0.18, 0.08), "dusty", [-0.56, -0.19, 0.18]);
    add(ball(0.2), "peach", [-0.56, -0.19, 0.27]);
    add(rod(0.92, 0.07), "plum", [0.62, 0.17, 0.2], [0, 0, Math.PI / 2]);
    add(rod(0.72, 0.07), "peach", [0.52, -0.07, 0.2], [0, 0, Math.PI / 2]);
    add(puff(shape([[0, 0], [0, -0.92], [0.22, -0.72], [0.36, -1.02], [0.54, -0.94], [0.41, -0.64], [0.7, -0.62]]), 0.24, 0.07), "mauve", [0.5, -0.22, 0.42], [0, 0, 0.06]);
    return group;
  },
  software() {
    const { group, add, rod } = builder();
    // Code brackets moulded into an oversized keycap
    add(roundedBox(2.5, 2.3, 0.66, 0.3, 8), "mauve", [0, 0, -0.18]);
    add(plate(2.02, 1.82, 0.24, 0.3, 0.1), "plum", [0, 0.03, 0.2]);
    const arm = 0.62;
    for (const side of [-1, 1]) {
      add(rod(arm, 0.1), "ivory", [side * 0.6, 0.2, 0.36], [0, 0, side * 0.72]);
      add(rod(arm, 0.1), "ivory", [side * 0.6, -0.17, 0.36], [0, 0, -side * 0.72]);
    }
    add(rod(1.0, 0.1), "dusty", [0, 0.015, 0.36], [0, 0, -0.32]);
    return group;
  },
  automation() {
    const { group, add } = builder();
    add(gear(1.06, 9, 0.46, 0.4), "rose", [-0.32, 0.22, 0], [0, 0, 0.1]);
    add(new THREE.TorusGeometry(0.44, 0.1, 20, 56), "peach", [-0.32, 0.22, 0.2]);
    add(gear(0.66, 7, 0.42, 0.2), "ivory", [0.94, -0.68, 0.1], [0, 0, 0.32]);
    add(new THREE.TorusGeometry(0.23, 0.07, 18, 44), "plum", [0.94, -0.68, 0.29]);
    return group;
  },
  cloud() {
    const { group, add, ball } = builder();
    for (const [x, y, z, r] of [[-0.68, 0.34, 0, 0.5], [0, 0.66, 0, 0.68], [0.7, 0.36, 0, 0.52], [0.05, 0.26, 0.12, 0.54]]) add(ball(r), "ivory", [x, y, z]);
    add(roundedBox(2.3, 0.6, 0.92, 0.29, 8), "ivory", [0.02, 0.12, 0]);
    add(roundedBox(1.86, 0.42, 0.98, 0.14, 6), "plum", [0, -0.56, 0]);
    add(roundedBox(1.86, 0.42, 0.98, 0.14, 6), "dusty", [0, -1.03, 0]);
    [[-0.56, "peach"], [-1.03, "plum"]].forEach(([y, c]) => {
      add(ball(0.075), c, [0.66, y, 0.49]);
      add(ball(0.075), "ivory", [0.44, y, 0.49]);
      add(roundedBox(0.62, 0.1, 0.06, 0.028, 3), y === -0.56 ? "mauve" : "rose", [-0.46, y, 0.485]);
    });
    return group;
  },
  product() {
    const { group, add } = builder();
    const tilt = new THREE.Group();
    tilt.rotation.set(0.24, 0.62, 0);
    group.add(tilt);
    [["mauve", -0.78], ["rose", -0.18], ["peach", 0.42]].forEach(([c, y]) => add(plate(2.0, 2.0, 0.34, 0.36, 0.14).rotateX(-Math.PI / 2), c, [0, y, 0], [0, 0, 0], tilt));
    add(roundedBox(0.72, 0.42, 0.72, 0.13, 6), "ivory", [-0.38, 0.8, 0.38], [0, 0, 0], tilt);
    add(disc(0.34, 0.24, 0.09, 48), "plum", [0.44, 0.58, -0.4], [0, 0, 0], tilt);
    return group;
  },
  creative() {
    const { group, add, rod } = builder();
    add(tube([[-1.18, -0.86, -0.1], [-0.8, -0.2, -0.1], [-0.1, -0.9, -0.1], [0.5, -0.62, -0.1], [1.1, -0.9, -0.1]], 0.075, 90), "plum");
    [[-1.18, -0.86], [1.1, -0.9]].forEach(([x, y]) => add(roundedBox(0.32, 0.32, 0.32, 0.08, 5), "ivory", [x, y, -0.1]));
    const pen = new THREE.Group();
    pen.position.set(0.24, 0.3, 0.16);
    pen.rotation.z = -0.72;
    group.add(pen);
    add(new THREE.CylinderGeometry(0.3, 0.3, 1.36, 48), "dusty", [0, 0.16, 0], [0, 0, 0], pen);
    add(new THREE.CylinderGeometry(0.31, 0.31, 0.2, 48), "ivory", [0, 0.88, 0], [0, 0, 0], pen);
    add(rod(0.72, 0.285), "rose", [0, 1.04, 0], [0, 0, 0], pen);
    add(new THREE.CylinderGeometry(0.3, 0.1, 0.5, 48), "peach", [0, -0.77, 0], [0, 0, 0], pen);
    add(new THREE.SphereGeometry(0.118, 32, 24), "mauve", [0, -1.04, 0], [0, 0, 0], pen);
    return group;
  },
  security() {
    const { group, add } = builder();
    add(puff(shield(1.12), 0.46, 0.17, 7), "rose");
    add(puff(shield(0.82), 0.24, 0.1, 6), "peach", [0, 0, 0.2]);
    add(tube([[-0.36, 0.02, 0.36], [-0.12, -0.24, 0.38], [0.4, 0.36, 0.36]].map((p) => p), 0.001, 2), "mauve");
    for (const [x, y, len, rot] of [[-0.22, -0.13, 0.5, 0.8], [0.15, 0.04, 0.88, -0.7]]) {
      add(new THREE.CapsuleGeometry(0.105, len - 0.21, 10, 24), "mauve", [x, y, 0.36], [0, 0, rot]);
    }
    return group;
  },
  workflow() {
    const { group, add, ball } = builder();
    add(tube([[-0.9, 0, 0], [-0.3, 0, 0], [0.05, 0.3, 0], [0.4, 0.72, 0], [0.95, 0.74, 0]], 0.09, 60), "plum");
    add(tube([[-0.9, 0, 0], [-0.3, 0, 0], [0.05, -0.3, 0], [0.4, -0.72, 0], [0.95, -0.74, 0]], 0.09, 60), "plum");
    add(roundedBox(0.92, 0.92, 0.6, 0.23, 7), "mauve", [-0.98, 0, 0]);
    add(ball(0.17), "peach", [-0.98, 0, 0.3]);
    add(roundedBox(0.88, 0.88, 0.6, 0.23, 7), "dusty", [0.94, 0.76, 0]);
    add(roundedBox(0.88, 0.88, 0.6, 0.23, 7), "ivory", [0.94, -0.76, 0]);
    add(ball(0.16), "ivory", [0.94, 0.76, 0.3]);
    add(ball(0.16), "rose", [0.94, -0.76, 0.3]);
    add(ball(0.2), "rose", [-0.16, 0, 0.04]);
    return group;
  },
  ai() {
    const { group, add, rod, ball } = builder();
    for (let i = -1; i <= 1; i++) {
      add(rod(2.76, 0.095), "dusty", [i * 0.52, 0, -0.06]);
      add(rod(2.76, 0.095), "dusty", [0, i * 0.52, -0.06], [0, 0, Math.PI / 2]);
    }
    add(plate(2.06, 2.06, 0.5, 0.42, 0.17, 7), "mauve");
    add(plate(1.4, 1.4, 0.22, 0.36, 0.09, 6), "plum", [0, 0, 0.24]);
    add(new THREE.TorusGeometry(0.47, 0.085, 20, 64), "rose", [0, 0, 0.36]);
    add(ball(0.37), "peach", [0, 0, 0.4]);
    return group;
  },
  commerce() {
    const { group, add, ball } = builder();
    add(tube([[-0.46, 0.4, 0], [-0.46, 0.9, 0], [-0.24, 1.22, 0], [0.24, 1.22, 0], [0.46, 0.9, 0], [0.46, 0.4, 0]], 0.1, 60), "plum");
    const bag = new THREE.Shape();
    bag.moveTo(-0.88, 0.72);
    bag.lineTo(0.88, 0.72);
    bag.quadraticCurveTo(0.98, 0.72, 1.0, 0.6);
    bag.lineTo(1.14, -0.94);
    bag.quadraticCurveTo(1.16, -1.2, 0.9, -1.2);
    bag.lineTo(-0.9, -1.2);
    bag.quadraticCurveTo(-1.16, -1.2, -1.14, -0.94);
    bag.lineTo(-1.0, 0.6);
    bag.quadraticCurveTo(-0.98, 0.72, -0.88, 0.72);
    add(puff(bag, 0.9, 0.19, 7), "rose");
    add(plate(1.5, 0.72, 0.14, 0.24, 0.055), "ivory", [0, -0.6, 0.45]);
    add(new THREE.CapsuleGeometry(0.07, 0.62, 8, 20), "dusty", [-0.2, -0.5, 0.54], [0, 0, Math.PI / 2]);
    add(new THREE.CapsuleGeometry(0.07, 0.3, 8, 20), "peach", [-0.36, -0.72, 0.54], [0, 0, Math.PI / 2]);
    add(ball(0.13), "mauve", [0.46, -0.6, 0.53]);
    [-0.46, 0.46].forEach((x) => add(ball(0.1), "peach", [x, 0.36, 0.45]));
    return group;
  },
  brief() {
    const { group, add, rod } = builder();
    add(plate(1.94, 2.4, 0.34, 0.3, 0.13), "rose", [0, -0.04, -0.1]);
    add(plate(1.6, 1.98, 0.22, 0.2, 0.08), "ivory", [0, -0.12, 0.1]);
    add(roundedBox(0.92, 0.36, 0.36, 0.13, 6), "plum", [0, 1.08, 0.12]);
    [[0.42, 0.96, "dusty"], [0.1, 1.12, "peach"], [-0.22, 0.82, "peach"], [-0.54, 1.04, "peach"]].forEach(([y, w, c]) => add(rod(w, 0.072), c, [-0.56 + w / 2, y, 0.23], [0, 0, Math.PI / 2]));
    add(roundedBox(0.3, 0.3, 0.2, 0.08, 4), "mauve", [0.44, -0.78, 0.22]);
    return group;
  },
  strategy() {
    const { group, add, ball } = builder();
    add(disc(1.26, 0.46, 0.18, 96).rotateX(Math.PI / 2), "plum", [0, -0.06, -0.24]);
    add(disc(0.98, 0.16, 0.06, 96).rotateX(Math.PI / 2), "ivory", [0, -0.06, 0.14]);
    for (let i = 0; i < 4; i++) add(ball(0.07), "dusty", [Math.sin((i * Math.PI) / 2) * 0.8, -0.06 + Math.cos((i * Math.PI) / 2) * 0.8, 0.31]);
    add(puff(shape([[-0.22, 0], [0, 0.72], [0.22, 0]]), 0.17, 0.05), "rose", [0.02, -0.05, 0.42], [0, 0, -0.62]);
    add(puff(shape([[-0.22, 0], [0.22, 0], [0, -0.72]]), 0.17, 0.05), "peach", [-0.02, -0.07, 0.42], [0, 0, -0.62]);
    add(ball(0.13), "mauve", [0, -0.06, 0.5]);
    add(new THREE.TorusGeometry(0.17, 0.065, 18, 40), "peach", [0, 1.34, -0.02]);
    return group;
  },
  workroom() {
    const { group, add, rod, ball } = builder();
    // A speech bubble with a pencil resting on it
    add(roundedBox(2.44, 1.86, 0.76, 0.37, 10), "ivory", [0, 0.1, 0]);
    add(new THREE.CylinderGeometry(0.36, 0.1, 0.72, 48), "ivory", [-0.66, -0.98, 0], [0, 0, -0.42]);
    add(ball(0.1), "ivory", [-0.81, -1.31, 0]);
    [["rose", -0.58], ["dusty", 0], ["plum", 0.58]].forEach(([c, x]) => add(ball(0.2), c, [x, 0.1, 0.36]));
    const pencil = new THREE.Group();
    pencil.position.set(0.88, 0.96, 0.5);
    pencil.rotation.z = -0.78;
    group.add(pencil);
    add(rod(0.98, 0.15), "peach", [0, 0.1, 0], [0, 0, 0], pencil);
    add(new THREE.CylinderGeometry(0.155, 0.155, 0.12, 40), "plum", [0, 0.3, 0], [0, 0, 0], pencil);
    add(new THREE.CylinderGeometry(0.14, 0.03, 0.3, 40), "mauve", [0, -0.44, 0], [0, 0, 0], pencil);
    return group;
  },
  launch() {
    const { group, add, ball } = builder();
    const ship = new THREE.Group();
    ship.rotation.z = -0.5;
    group.add(ship);
    const profile = [[0, -0.86], [0.36, -0.86], [0.47, -0.76], [0.56, -0.4], [0.58, 0.0], [0.52, 0.42], [0.4, 0.78]].map((p) => new THREE.Vector2(...p));
    add(new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(60), 72), "ivory", [0, 0, 0], [0, 0, 0], ship);
    const nose = [[0.41, 0.74], [0.32, 0.98], [0.18, 1.22], [0.07, 1.33], [0, 1.35]].map((p) => new THREE.Vector2(...p));
    add(new THREE.LatheGeometry(new THREE.SplineCurve(nose).getPoints(40), 72), "rose", [0, 0, 0], [0, 0, 0], ship);
    add(new THREE.TorusGeometry(0.24, 0.075, 20, 52), "plum", [0, 0.22, 0.52], [-0.08, 0, 0], ship);
    add(ball(0.21), "dusty", [0, 0.22, 0.46], [0, 0, 0], ship);
    const fin = new THREE.Shape();
    fin.moveTo(0, 0.42);
    fin.quadraticCurveTo(0.56, 0.12, 0.56, -0.56);
    fin.quadraticCurveTo(0.3, -0.36, 0, -0.34);
    for (const s of [-1, 1]) add(puff(fin, 0.24, 0.07), "plum", [s * 0.4, -0.38, 0], [0, s === 1 ? 0 : Math.PI, 0], ship);
    add(puff(fin, 0.22, 0.07), "plum", [0, -0.44, 0.4], [0, -Math.PI / 2, 0], ship);
    add(new THREE.CylinderGeometry(0.34, 0.27, 0.18, 48), "mauve", [0, -0.92, 0], [0, 0, 0], ship);
    const flame = [[0, -1.62], [0.1, -1.5], [0.25, -1.2], [0.24, -1.02], [0, -0.96]].map((p) => new THREE.Vector2(...p));
    add(new THREE.LatheGeometry(new THREE.SplineCurve(flame).getPoints(40), 48), "peach", [0, 0, 0], [0, 0, 0], ship);
    return group;
  },
};
