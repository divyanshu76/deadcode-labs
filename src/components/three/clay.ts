import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { PALETTE, type PaletteColor } from "@/lib/design-tokens";

/**
 * Shared clay vocabulary: one matte material per palette colour and a few
 * soft-edged primitives. Used by the live hero workstation and by the offline
 * icon renderer in `scripts/clay-studio`, so every 3D asset matches.
 */

export type ClayMaterials = Record<PaletteColor, THREE.MeshPhysicalMaterial>;

export function createClayMaterials(): ClayMaterials {
  const make = (color: string) =>
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.62,
      metalness: 0,
      clearcoat: 0.22,
      clearcoatRoughness: 0.55,
    });
  return {
    mauve: make(PALETTE.mauve),
    plum: make(PALETTE.plum),
    rose: make(PALETTE.rose),
    dusty: make(PALETTE.dusty),
    peach: make(PALETTE.peach),
    ivory: make(PALETTE.ivory),
  };
}

export function roundedRect(width: number, height: number, radius: number, target: THREE.Shape | THREE.Path = new THREE.Shape()) {
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  target.moveTo(x + r, y);
  target.lineTo(x + width - r, y);
  target.absarc(x + width - r, y + r, r, -Math.PI / 2, 0, false);
  target.lineTo(x + width, y + height - r);
  target.absarc(x + width - r, y + height - r, r, 0, Math.PI / 2, false);
  target.lineTo(x + r, y + height);
  target.absarc(x + r, y + height - r, r, Math.PI / 2, Math.PI, false);
  target.lineTo(x, y + r);
  target.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return target;
}

/** Extrudes a shape into a slab whose edges are softened by `bevel`, centred on z. */
export function puff(shape: THREE.Shape, depth: number, bevel: number, segments = 5) {
  const core = Math.max(depth - bevel * 2, 0.001);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: core,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: segments,
    curveSegments: segments * 4,
  });
  geometry.translate(0, 0, -core / 2);
  return geometry;
}

/** Flat slab with large corner radii (RoundedBoxGeometry caps radius at half the depth). */
export function plate(width: number, height: number, depth: number, radius: number, bevel = depth * 0.42, segments = 5) {
  return puff(roundedRect(width, height, radius) as THREE.Shape, depth, bevel, segments);
}

export function roundedBox(width: number, height: number, depth: number, radius: number, segments = 5) {
  return new RoundedBoxGeometry(width, height, depth, segments, radius);
}

/** Turned disc / knob with a soft rim, standing on y = 0. */
export function disc(radius: number, height: number, bevel: number, radial = 64, topRadius = radius) {
  const points: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
  const steps = 7;
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (i / steps) * (Math.PI / 2);
    points.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, bevel + Math.sin(a) * bevel));
  }
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (Math.PI / 2);
    points.push(new THREE.Vector2(topRadius - bevel + Math.cos(a) * bevel, height - bevel + Math.sin(a) * bevel));
  }
  points.push(new THREE.Vector2(0, height));
  return new THREE.LatheGeometry(points, radial);
}

export function tube(points: [number, number, number][], radius: number, segments = 48, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed);
  return new THREE.TubeGeometry(curve, segments, radius, 14, closed);
}

/** Frees every geometry, material and texture below `root`. */
export function disposeTree(root: THREE.Object3D) {
  root.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) value.dispose();
      }
      material.dispose();
    }
  });
}
