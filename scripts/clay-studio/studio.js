import * as THREE from "three";
import { createWorkstation } from "/src/components/three/workstation.ts";
import { HERO_CAMERA, WORKSTATION_POSE } from "/src/components/three/pose.ts";
import { ICONS } from "./icons.js";
import { createProject, PROJECTS } from "./projects.js";
import { createService, SERVICES } from "./services.js";

/**
 * Accumulation renderer: many cheap frames, each with the light moved a little,
 * averaged in float. The result is real soft shadow and ambient occlusion,
 * which is what makes the material read as clay.
 */
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true;
renderer.setClearColor(0x000000, 0);

// Deterministic low-discrepancy samples keep re-renders identical.
const halton = (i, base) => {
  let f = 1, r = 0;
  for (; i > 0; i = Math.floor(i / base)) { f /= base; r += f * (i % base); }
  return r;
};

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const quadScene = new THREE.Scene().add(quad);
const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const vertexShader = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";

async function render({ object, width, height, fov, cameraPosition, target, extent, floorY, floorOpacity = 0.55, samples = 220 }) {
  renderer.setSize(width, height, false);
  const scene = new THREE.Scene();
  scene.add(object);

  if (floorY !== undefined) {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: "#4A3038", opacity: floorOpacity }));
    floor.position.y = floorY;
    floor.receiveShadow = true;
    scene.add(floor);
  }

  const light = (color, intensity) => {
    const l = new THREE.DirectionalLight(color, intensity);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    Object.assign(l.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: 0.1, far: 40 });
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.014;
    scene.add(l, l.target);
    return l;
  };
  const key = light("#FFF3EA", 2.35);
  const dome = light("#FFE9DF", 2.25);
  scene.add(new THREE.HemisphereLight("#FFF6F0", "#D9A99F", 0.8));

  const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 100);
  camera.position.set(...cameraPosition);
  camera.lookAt(...target);

  const frame = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType });
  const sum = new THREE.WebGLRenderTarget(width, height, { type: THREE.FloatType, depthBuffer: false });
  renderer.setRenderTarget(sum);
  renderer.clear();

  const add = new THREE.ShaderMaterial({
    uniforms: { map: { value: frame.texture } },
    vertexShader,
    fragmentShader: "uniform sampler2D map; varying vec2 vUv; void main(){ gl_FragColor = min(texture2D(map, vUv), vec4(8.)); }",
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation,
    depthTest: false, depthWrite: false, transparent: true,
  });

  for (let i = 1; i <= samples; i++) {
    const [a, b, c, d] = [halton(i, 2), halton(i, 3), halton(i, 5), halton(i, 7)];
    camera.setViewOffset(width, height, a - 0.5, b - 0.5, width, height);
    const spread = 0.42;
    key.position.set(-0.62 + (c - 0.5) * spread, 1.05 + (d - 0.5) * spread, 0.86 + (halton(i, 11) - 0.5) * spread).normalize().multiplyScalar(16);
    // Cosine-weighted dome
    const r = Math.sqrt(a), phi = b * Math.PI * 2;
    dome.position.set(r * Math.cos(phi), Math.sqrt(1 - a) + 0.05, r * Math.sin(phi)).normalize().multiplyScalar(16);
    renderer.setRenderTarget(frame);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(sum);
    renderer.autoClear = false;
    quad.material = add;
    renderer.render(quadScene, quadCamera);
    renderer.autoClear = true;
    if (i % 6 === 0) await new Promise((r2) => requestAnimationFrame(r2));
    if (renderer.getContext().isContextLost()) throw new Error("The graphics context was lost: reload and render fewer at once");
  }

  quad.material = new THREE.ShaderMaterial({
    uniforms: { map: { value: sum.texture }, n: { value: samples } },
    vertexShader,
    fragmentShader: `uniform sampler2D map; uniform float n; varying vec2 vUv;
      void main(){ vec4 c = texture2D(map, vUv) / n; vec3 rgb = c.a > 0. ? c.rgb / c.a : vec3(0.);
      rgb = clamp(rgb, 0., 1.);
      rgb = mix(rgb * 12.92, 1.055 * pow(rgb, vec3(1. / 2.4)) - .055, step(.0031308, rgb));
      gl_FragColor = vec4(rgb * c.a, c.a); }`,
    depthTest: false, depthWrite: false, blending: THREE.NoBlending,
  });
  renderer.setRenderTarget(null);
  renderer.clear();
  renderer.render(quadScene, quadCamera);

  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const ctx = out.getContext("2d");
  ctx.drawImage(renderer.domElement, 0, 0);
  if (floorY !== undefined) {
    // Fade the ground shadow out before the frame edge
    ctx.globalCompositeOperation = "destination-in";
    ctx.filter = "blur(" + width * 0.035 + "px)";
    ctx.fillRect(width * 0.08, -height, width * 0.84, height * 1.9);
    ctx.filter = "none";
  }
  frame.dispose();
  sum.dispose();
  document.body.append(out);
  return out;
}

async function save(canvas, name, type, quality, folder = "clay") {
  const blob = await new Promise((r) => canvas.toBlob(r, type, quality));
  await fetch(`/save?name=${name}&folder=${folder}`, { method: "POST", body: blob });
  return blob.size;
}

// Single pieces of the workstation, for the preloader's assembly.
const PARTS = ["island", "body", "keyboard", "mouse"];

const params = new URLSearchParams(location.search);
const saveList = params.get("save")?.split(",") ?? [];
const only = params.get("only")?.split(",");
const names = only ?? (saveList.length && !saveList.includes("all") ? saveList : ["workstation", ...PARTS.map((p) => `part-${p}`), ...Object.keys(ICONS), ...Object.keys(PROJECTS), ...Object.keys(SERVICES)]);
const samples = Number(params.get("samples") ?? 220);
const status = document.getElementById("status");
const log = [];

for (const name of names) {
  status.textContent = `rendering ${name}`;
  if (name in PROJECTS || name in SERVICES) {
    const project = name in PROJECTS;
    const object = project ? await createProject(name) : createService(name);
    const width = Number(params.get("width") ?? (project ? 2400 : 1600));
    const view = project ? { cameraPosition: [0, 3.3, 17.2], target: [-0.1, 2.72, 0] } : { cameraPosition: [0, 4.4, 17], target: [0, 2.35, 0] };
    const image = await render({ object, width, height: width / 1.6, fov: 22, ...view, extent: 8, samples });
    if (saveList.length) log.push(`${name} ${await save(image, `${name.replace("service-", "")}.webp`, "image/webp", 0.9, project ? "projects" : "services")}`);
    continue;
  }
  let canvas;
  if (name === "workstation" || name.startsWith("part-")) {
    const station = createWorkstation({ detail: 8 });
    const part = name.replace("part-", "");
    if (part !== name) for (const child of station.root.children) child.visible = child === station.parts[part];
    const pose = new THREE.Group();
    pose.add(station.root);
    pose.rotation.set(WORKSTATION_POSE.pitch, WORKSTATION_POSE.yaw, 0);
    const size = Number(params.get("size") ?? 1400);
    canvas = await render({ object: pose, width: size, height: size, ...HERO_CAMERA, cameraPosition: HERO_CAMERA.position, extent: 5, floorY: name === "workstation" || part === "island" ? -1.05 : undefined, floorOpacity: 0.42, samples });
  } else {
    const object = new THREE.Group();
    object.add(ICONS[name]());
    object.rotation.set(0.05, -0.42, 0);
    canvas = await render({ object, width: 440, height: 440, fov: 20, cameraPosition: [0, 2.7, 9.1], target: [0, 0, 0], extent: 2.4, samples });
  }
  if (saveList.length) {
    log.push(`${name} ${await save(canvas, `${name}.webp`, "image/webp", 0.86)}`);
    // Source for the social card (src/app/og-workstation.png)
    if (name === "workstation") log.push(`png ${await save(canvas, "workstation.png", "image/png")}`);
  }
}
status.textContent = `done ${log.join(" | ")}`;
