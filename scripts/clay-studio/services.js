import * as THREE from "three";
import { disc, plate, roundedBox, tube } from "/src/components/three/clay.ts";
import { builder, gear, ICONS } from "./icons.js";
import { PROPS, sweep } from "./projects.js";

/**
 * Service illustrations: one full-frame clay set per service. The main model
 * stands in the middle, with two companions that explain what the service does.
 */

const MODELS = {
  parcels() {
    const { group, add } = builder();
    add(roundedBox(1.9, 1.15, 1.5, 0.14, 6), "dusty", [0, -0.72, 0]);
    add(roundedBox(0.34, 1.18, 1.53, 0.05, 4), "ivory", [0, -0.72, 0]);
    add(roundedBox(1.25, 0.9, 1.1, 0.13, 6), "ivory", [-0.12, 0.33, 0], [0, 0.3, 0]);
    add(roundedBox(0.24, 0.93, 1.13, 0.05, 4), "plum", [-0.12, 0.33, 0], [0, 0.3, 0]);
    return group;
  },
  payment() {
    const { group, add } = builder();
    const card = new THREE.Group();
    card.position.set(0, 0.35, 0);
    card.rotation.set(-0.1, 0, 0.14);
    group.add(card);
    add(plate(2.2, 1.42, 0.2, 0.22, 0.08), "plum", [0, 0, 0], [0, 0, 0], card);
    add(plate(2.18, 0.26, 0.06, 0.04, 0.02), "mauve", [0, 0.36, 0.1], [0, 0, 0], card);
    add(plate(0.42, 0.32, 0.08, 0.08, 0.03), "peach", [-0.66, -0.16, 0.11], [0, 0, 0], card);
    for (let i = 0; i < 4; i++) add(disc(0.46, 0.17, 0.06, 64), i % 2 ? "ivory" : "dusty", [0.42 + (i % 2) * 0.05, -1.2 + i * 0.175, 0.5]);
    add(disc(0.46, 0.17, 0.06, 64), "ivory", [-0.6, -1.2, 0.62]);
    return group;
  },
  gears() {
    const { group, add } = builder();
    add(gear(1.5, 10, 0.6, 0.55), "rose", [-0.5, 0, 0], [0, 0, 0.32]);
    add(new THREE.TorusGeometry(0.62, 0.13, 20, 72), "peach", [-0.5, 0, 0.28]);
    add(gear(0.86, 7, 0.52, 0.28), "ivory", [1.3, 1.16, 0.1], [0, 0, 0.23]);
    add(new THREE.TorusGeometry(0.33, 0.09, 18, 56), "plum", [1.3, 1.16, 0.34]);
    return group;
  },
  dashboard() {
    const { group, add, rod, ball } = builder();
    add(plate(3.7, 2.6, 0.36, 0.34, 0.14, 8), "ivory");
    add(plate(0.74, 2.2, 0.16, 0.2, 0.06), "plum", [-1.34, 0, 0.18]);
    add(ball(0.15), "peach", [-1.34, 0.78, 0.28]);
    [0.36, 0.08, -0.2].forEach((y, i) => add(rod(0.42, 0.055), i ? "rose" : "ivory", [-1.34, y, 0.28], [0, 0, Math.PI / 2]));
    [["rose", -0.42], ["dusty", 0.38], ["peach", 1.18]].forEach(([c, x]) => add(plate(0.7, 0.56, 0.16, 0.14, 0.06), c, [x, 0.78, 0.2]));
    add(plate(2.3, 1.4, 0.12, 0.2, 0.05), "peach", [0.38, -0.38, 0.17]);
    [0.42, 0.7, 0.54, 0.92, 1.08].forEach((h, i) => add(roundedBox(0.25, h, 0.2, 0.075, 5), ["dusty", "rose", "dusty", "rose", "plum"][i], [-0.46 + i * 0.42, -0.94 + h / 2, 0.3]));
    return group;
  },
  network() {
    const { group, add, ball } = builder();
    const nodes = [[-1.0, 0.75, 0, "rose", 0.3], [-1.0, -0.65, 0, "ivory", 0.3], [0.05, 0.1, 0.1, "plum", 0.42], [1.05, 0.95, 0, "peach", 0.3], [1.1, -0.1, 0, "dusty", 0.26], [0.85, -1.0, 0, "rose", 0.3]];
    nodes.forEach(([x, y, z, c, r], i) => {
      add(ball(r), c, [x, y, z]);
      if (i !== 2) add(tube([[x, y, z], [(x + 0.05) / 2, (y + 0.1) / 2, z + 0.05], [0.05, 0.1, 0.1]], 0.065, 24), "mauve");
    });
    return group;
  },
  chart() {
    const set = builder();
    PROPS.chart(set);
    set.group.position.y = -1.3;
    set.group.scale.setScalar(1.75);
    return new THREE.Group().add(set.group);
  },
};

// [model, centre x, centre height, depth, scale, turn, block height, block colour]
export const SERVICES = {
  "service-web": { backdrop: "dusty", main: ["web", 1.72, "plum"], left: ["creative", 1.0, "rose", 0.75], right: ["launch", 1.08, "ivory", 0.45] },
  "service-commerce": { backdrop: "rose", main: ["commerce", 1.62, "peach"], left: ["parcels", 1.0, "plum", 0.35], right: ["payment", 0.98, "dusty", 0.75] },
  "service-applications": { backdrop: "peach", main: ["dashboard", 1.32, "rose"], left: ["software", 0.86, "dusty", 0.5], right: ["security", 0.92, "plum", 0.75] },
  "service-ai": { backdrop: "rose", main: ["ai", 1.62, "ivory"], left: ["workroom", 0.95, "plum", 0.8], right: ["network", 1.0, "peach", 0.45] },
  "service-automation": { backdrop: "plum", main: ["gears", 1.22, "dusty"], left: ["brief", 0.98, "rose", 0.45], right: ["workflow", 0.9, "peach", 0.75] },
  "service-saas": { backdrop: "ivory", main: ["product", 1.72, "dusty"], left: ["cloud", 0.95, "rose", 0.8], right: ["chart", 0.84, "peach", 0.4] },
};

export function createService(name) {
  const { backdrop, main, left, right } = SERVICES[name];
  const { group, add, ball } = builder();
  group.add(sweep(backdrop));

  /** Stands a model on a round block, resting on its lowest point. */
  const place = ([model, scale, block, height = 0.34], x, z, turn, radius) => {
    add(disc(radius, height, 0.12, 128), block, [x, 0, z]);
    const object = new THREE.Group().add((MODELS[model] ?? ICONS[model])());
    object.scale.setScalar(scale);
    object.rotation.y = turn;
    object.updateMatrixWorld(true);
    object.position.set(x, height - new THREE.Box3().setFromObject(object).min.y, z);
    group.add(object);
  };
  place(main, 0, -0.5, -0.24, 2.05);
  place(left, -3.45, 0.75, 0.3, 1.45);
  place(right, 3.45, 0.75, -0.42, 1.45);
  [[-1.75, 2.0, 0.2, "peach"], [1.5, 2.2, 0.26, "ivory"], [2.05, 1.95, 0.14, "plum"]].forEach(([x, z, r, c]) => add(ball(r), c, [x, r, z]));
  return group;
}
