/** Camera and resting pose shared by the live hero and its pre-rendered poster, so one fades into the other in place. */
export const HERO_CAMERA = {
  fov: 24,
  position: [0, 3.5, 17.2] as [number, number, number],
  target: [0, 1.02, 0] as [number, number, number],
};

export const WORKSTATION_POSE = { yaw: -0.46, pitch: 0.02 };
