// OUTLINE-FREE STYLISED 3D PAINTED WORLDS — matched to real @TOI-Histoire architecture:
// Zero ink outlines on backgrounds, zero giant ugly wall text boxes, rich cozy furniture & props!
import * as THREE from "three";
import { Builder } from "./build";
import { textTex, type Tex } from "./tex";

export type WorldId =
  | "school"
  | "bedroom"
  | "kitchen"
  | "office"
  | "street"
  | "highway"
  | "duplex"
  | "reset"
  | "living";

const addPanel = (
  group: THREE.Group,
  tex: THREE.Texture,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  ry = 0,
  emissive = false,
) => {
  const mat = emissive
    ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
    : new THREE.MeshLambertMaterial({ map: tex });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = ry;
  group.add(mesh);
  return mesh;
};

const addPlant = (B: Builder, x: number, z: number, scale = 1) => {
  B.cyl("brick", 0.34 * scale, 0.24 * scale, 0.58 * scale, x, 0, z, { col: "#BC6C25" });
  B.ball("plaster", 0.52 * scale, x, 1.02 * scale, z, { col: "#2A9D8F" });
  B.ball("plaster", 0.38 * scale, x - 0.26 * scale, 1.24 * scale, z + 0.08 * scale, { col: "#3BB2A2" });
  B.ball("plaster", 0.36 * scale, x + 0.26 * scale, 1.26 * scale, z - 0.06 * scale, { col: "#1F7A70" });
};

const addArtFrame = (B: Builder, x: number, y: number, z: number, w = 1.4, h = 1.05, col = "#F4A261") => {
  B.rbox("planks", w + 0.22, h + 0.22, 0.1, 0.03, x, y, z, { col: "#6E4730" });
  B.box("plaster", w, h, 0.06, x, y + 0.11, z + 0.04, { col });
  B.ball("glow", Math.min(w, h) * 0.22, x, y + h * 0.62, z + 0.08, { col: "#FFE8A3" });
};

const addDog = (group: THREE.Group, x: number, y: number, z: number) => {
  const fur = new THREE.MeshLambertMaterial({ color: "#D48A42" });
  const belly = new THREE.MeshLambertMaterial({ color: "#F5DEB3" });
  const nose = new THREE.MeshLambertMaterial({ color: "#210063" });
  const dg = new THREE.Group();
  dg.position.set(x, y, z);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 12), fur);
  body.scale.set(1.45, 0.72, 0.9);
  body.position.set(0, 0.2, 0);
  body.castShadow = true;
  dg.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12), fur);
  head.position.set(0.42, 0.24, 0.08);
  head.castShadow = true;
  dg.add(head);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), belly);
  snout.scale.set(1.2, 0.8, 0.9);
  snout.position.set(0.58, 0.19, 0.1);
  dg.add(snout);

  const n = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), nose);
  n.position.set(0.69, 0.22, 0.1);
  dg.add(n);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.06), fur);
    ear.position.set(0.34, 0.28, 0.08 + s * 0.18);
    ear.rotation.x = s * 0.45;
    dg.add(ear);
  }
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.35, 8), fur);
  tail.position.set(-0.46, 0.28, -0.05);
  tail.rotation.z = 1.1;
  dg.add(tail);

  group.add(dg);
};

export type WorldSet = {
  groups: Record<Exclude<WorldId, "school">, THREE.Group>;
  skyColors: Record<Exclude<WorldId, "school">, { bg: string; fog: string; fogNear: number; fogFar: number }>;
  fanBlades?: THREE.Group;
};

export const buildExtraWorlds = (tex: Tex): WorldSet => {
  const mk = () => new THREE.Group();

  // 1) BEDROOM (Warm 7:05 AM cozy room — zero neon text boxes!)
  const bedroom = mk();
  {
    const B = new Builder(tex);
    B.box("planks", 14, 0.1, 12, 0, -0.1, 0, { col: "#B98352" });
    B.box("plaster", 14, 5.2, 0.3, 0, 0, -4.6, { col: "#FFF1DC" });
    B.box("plaster", 0.3, 5.2, 12, -6.8, 0, 0, { col: "#F6DFC2" });
    B.box("plaster", 0.3, 5.2, 12, 6.8, 0, 0, { col: "#F6DFC2" });
    B.box("plaster", 14, 0.2, 12, 0, 5.0, 0, { col: "#FFF8EE" });
    // Bed + coral duvet + fluffy pillows
    B.rbox("planks", 3.1, 1.5, 0.22, 0.08, -2.8, 0, -4.2, { col: "#6E4730" });
    B.rbox("plaster", 2.9, 0.65, 3.6, 0.14, -2.8, 0, -2.35, { col: "#FFFFFF" });
    B.rbox("plaster", 2.96, 0.38, 2.35, 0.16, -2.8, 0.48, -1.7, { col: "#E84A27" });
    B.rbox("plaster", 1.1, 0.26, 0.65, 0.12, -3.55, 0.66, -3.65, { col: "#FFF4E4" });
    B.rbox("plaster", 1.1, 0.26, 0.65, 0.12, -2.05, 0.66, -3.65, { col: "#FFF4E4" });
    // Nightstand + warm lamp
    B.rbox("planks", 0.95, 0.82, 0.8, 0.05, -0.7, 0, -3.85, { col: "#8B5A3C" });
    B.cyl("metal", 0.12, 0.16, 0.4, -0.7, 0.82, -3.85, { col: "#2D3142" });
    B.cyl("glow", 0.26, 0.36, 0.38, -0.7, 1.18, -3.85, { col: "#FFD166" });
    // Sunny window + sheer curtains
    B.box("planks", 3.2, 2.3, 0.22, 3.2, 1.65, -4.45, { col: "#7F5539" });
    B.box("glow", 2.8, 1.9, 0.1, 3.2, 1.85, -4.38, { col: "#BCE7FD" });
    B.rbox("plaster", 0.55, 2.7, 0.16, 0.08, 1.7, 1.45, -4.25, { col: "#FFF8EE" });
    B.rbox("plaster", 0.55, 2.7, 0.16, 0.08, 4.7, 1.45, -4.25, { col: "#FFF8EE" });
    // Rug + bookshelf + plant + framed art
    B.rbox("plaster", 5.4, 0.03, 3.5, 0.02, 0.8, 0.0, 0.8, { col: "#4F6D7A" });
    B.rbox("planks", 1.6, 2.4, 0.5, 0.05, -5.4, 0, -4.15, { col: "#7F4F24" });
    addArtFrame(B, 0.1, 2.45, -4.42, 1.35, 0.95, "#F4A261");
    addPlant(B, 4.6, -2.9, 0.95);
    B.finish(bedroom);
    // Subtle diegetic digital alarm clock on wall (small & realistic)
    addPanel(bedroom, textTex("07:05", 320, 140, "#1B1464", "#FFD166", 74, "#FF6B35"), 0.72, 0.32, -0.7, 1.05, -3.44, 0, true);
  }
  const fanBlades = new THREE.Group();
  fanBlades.position.set(0, 4.55, -0.6);
  const fMat = new THREE.MeshLambertMaterial({ color: "#3A325C" });
  fanBlades.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.2, 16), fMat));
  for (let i = 0; i < 3; i++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.05, 0.28), fMat);
    const a = (i * Math.PI * 2) / 3;
    bl.position.set(Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95);
    bl.rotation.y = -a;
    fanBlades.add(bl);
  }
  bedroom.add(fanBlades);

  // 2) KITCHEN (Warm apartment kitchen — clean counters, fridge, kettle, curtains)
  const kitchen = mk();
  {
    const B = new Builder(tex);
    B.box("checker", 14, 0.1, 12, 0, -0.1, 0, { col: "#E8E2D5" });
    B.box("plaster", 14, 5.0, 0.3, 0, 0, -4.5, { col: "#EBF4F6" });
    B.box("plaster", 0.3, 5.0, 12, -6.8, 0, 0, { col: "#DCEEF2" });
    B.box("plaster", 0.3, 5.0, 12, 6.8, 0, 0, { col: "#DCEEF2" });
    B.box("plaster", 14, 0.2, 12, 0, 4.9, 0, { col: "#FFFFFF" });
    B.box("planks", 7.8, 1.15, 1.35, -0.5, 0, -3.65, { col: "#2C6E7F" });
    B.box("slabs", 8.0, 0.12, 1.48, -0.5, 1.15, -3.65, { col: "#F4F1DE" });
    B.rbox("metal", 1.55, 3.05, 1.3, 0.14, 4.4, 0, -3.6, { col: "#4CC9F0" });
    B.box("planks", 3.6, 1.15, 0.72, -2.85, 2.95, -4.0, { col: "#F2CC8F" });
    B.box("planks", 2.2, 0.95, 0.7, 2.55, 3.05, -4.0, { col: "#F2CC8F" });
    B.cyl("metal", 0.2, 0.24, 0.38, -2.1, 1.27, -3.55, { col: "#E84A27" });
    B.cyl("plaster", 0.11, 0.1, 0.22, -1.25, 1.27, -3.55, { col: "#FFD166" });
    B.box("planks", 2.4, 1.75, 0.18, 0.1, 1.75, -4.35, { col: "#7F5539" });
    B.box("glow", 2.1, 1.45, 0.08, 0.1, 1.9, -4.28, { col: "#C9EEFF" });
    addPlant(B, -4.8, -2.9, 0.85);
    B.finish(kitchen);
  }

  // 3) OFFICE (Clean glass-door corporate lobby — zero giant text boxes!)
  const office = mk();
  {
    const B = new Builder(tex);
    B.box("slabs", 16, 0.1, 14, 0, -0.1, 0, { col: "#DDE5EC" });
    B.box("plaster", 16, 5.4, 0.3, 0, 0, -5.0, { col: "#EDF2F7" });
    B.box("plaster", 0.3, 5.4, 14, -7.8, 0, 0, { col: "#E2E8F0" });
    B.box("plaster", 0.3, 5.4, 14, 7.8, 0, 0, { col: "#E2E8F0" });
    B.box("plaster", 16, 0.2, 14, 0, 5.2, 0, { col: "#FFFFFF" });
    B.box("metal", 3.6, 3.8, 0.2, 0, 0, -4.82, { col: "#1D3557" });
    B.box("glow", 3.2, 3.45, 0.1, 0, 0.05, -4.74, { col: "#BFEAF5" });
    B.box("metal", 0.1, 3.5, 0.24, 0, 0.05, -4.7, { col: "#1D3557" });
    B.box("planks", 2.8, 0.12, 1.35, -3.6, 0.95, -2.5, { col: "#6D597A" });
    B.box("metal", 0.14, 0.95, 1.1, -4.85, 0, -2.5, { col: "#2B2D42" });
    B.box("metal", 0.14, 0.95, 1.1, -2.35, 0, -2.5, { col: "#2B2D42" });
    B.box("metal", 0.72, 0.05, 0.5, -3.6, 1.07, -2.5, { col: "#1A1A2E" });
    B.box("glow", 0.72, 0.48, 0.04, -3.6, 1.12, -2.74, { col: "#4CC9F0" });
    addArtFrame(B, 4.3, 2.3, -4.8, 2.0, 1.35, "#38BDF8");
    addPlant(B, -5.8, -3.9, 1.1);
    addPlant(B, 4.8, -3.9, 1.1);
    B.finish(office);
  }

  // 4) CITY STREET (Clean colorful shops, lamps, trees)
  const street = mk();
  {
    const B = new Builder(tex);
    B.box("asphalt", 60, 0.1, 14, 0, -0.1, 2.5, { col: "#3A3F51" });
    B.box("slabs", 60, 0.22, 6, 0, -0.02, -6.0, { col: "#D8D2C5" });
    const shopCols = ["#E76F51", "#2A9D8F", "#F4A261", "#457B9D", "#E9C46A"];
    shopCols.forEach((col, i) => {
      const sx = -14 + i * 7.0;
      B.box("plaster", 6.2, 6.2, 5.5, sx, 0, -11.5, { col });
      B.box("metal", 6.4, 0.55, 1.6, sx, 3.0, -8.3, { col: "#1D3557" });
      B.box("glow", 4.6, 2.2, 0.12, sx, 0.6, -8.72, { col: "#FFE5A5" });
    });
    for (let x = -18; x <= 18; x += 6) {
      B.box("plaster", 2.4, 0.04, 0.22, x, 0.01, 2.5, { col: "#FFD166" });
      B.cyl("metal", 0.08, 0.1, 5.2, x, 0.15, -3.4, { col: "#2B2D42" });
      B.ball("glow", 0.28, x, 5.4, -3.4, { col: "#FFF3B0" });
    }
    addPlant(B, -6.5, -5.2, 1.35);
    addPlant(B, 6.5, -5.2, 1.35);
    B.finish(street);
  }

  // 5) NATIONAL HIGHWAY (Golden sunset open road, hills, realistic green NH-44 gantry)
  const highway = mk();
  {
    const B = new Builder(tex);
    B.box("plaster", 120, 0.1, 120, 0, -0.15, -20, { col: "#84A96C" });
    B.box("asphalt", 12, 0.14, 130, 0, -0.08, -25, { col: "#2F3545" });
    for (let z = 22; z >= -75; z -= 6.5) B.box("plaster", 0.28, 0.04, 3.2, 0, 0.07, z, { col: "#FFD166" });
    for (const sx of [-6.3, 6.3]) B.box("metal", 0.18, 0.75, 110, sx, 0, -25, { col: "#CBD5E1" });
    B.ball("plaster", 26, -34, -8, -72, { col: "#52796F", s: [1.5, 0.72, 1.0] });
    B.ball("plaster", 30, 32, -9, -76, { col: "#6B705C", s: [1.6, 0.65, 1.0] });
    B.cyl("metal", 0.18, 0.22, 6.4, -7.2, 0, -14, { col: "#475569" });
    B.cyl("metal", 0.18, 0.22, 6.4, 7.2, 0, -14, { col: "#475569" });
    B.box("metal", 14.8, 0.28, 0.28, 0, 6.1, -14, { col: "#475569" });
    B.finish(highway);
    addPanel(highway, textTex("NH-44", 640, 220, "#0F5132", "#FFFFFF", 118, "#FFD166"), 5.6, 1.9, 0, 5.95, -13.7, 0, true);
  }

  // 6) LUXURY ITALIAN MARBLE DUPLEX (Clean golden interior, zero text boxes!)
  const duplex = mk();
  {
    const B = new Builder(tex);
    B.box("checker", 18, 0.1, 14, 0, -0.1, 0, { col: "#F8F4EC" });
    B.box("plaster", 18, 6.5, 0.3, 0, 0, -5.5, { col: "#FAF3E8" });
    B.box("plaster", 0.3, 6.5, 14, -8.5, 0, 0, { col: "#F3E8D7" });
    B.box("plaster", 0.3, 6.5, 14, 8.5, 0, 0, { col: "#F3E8D7" });
    B.box("plaster", 17.6, 0.35, 3.8, 0, 3.4, -3.7, { col: "#FFFFFF" });
    B.box("metal", 16.8, 0.12, 0.14, 0, 4.4, -1.85, { col: "#D4AF37" });
    for (let rx = -7.5; rx <= 7.5; rx += 1.5) B.cyl("metal", 0.04, 0.04, 0.9, rx, 3.55, -1.85, { col: "#D4AF37" });
    B.box("metal", 7.2, 3.1, 0.18, 0, 0.2, -5.3, { col: "#D4AF37" });
    B.box("glow", 6.8, 2.8, 0.1, 0, 0.35, -5.22, { col: "#90E0EF" });
    B.rbox("plaster", 4.4, 0.72, 1.45, 0.2, -1.2, 0, -2.1, { col: "#1D3557" });
    B.rbox("plaster", 4.4, 1.15, 0.38, 0.16, -1.2, 0.45, -2.68, { col: "#1D3557" });
    B.rbox("plaster", 0.65, 0.55, 0.22, 0.1, -2.7, 0.58, -2.38, { col: "#D4AF37" });
    B.rbox("plaster", 0.65, 0.55, 0.22, 0.1, 0.3, 0.58, -2.38, { col: "#D4AF37" });
    B.rbox("metal", 2.0, 0.48, 0.95, 0.08, -1.2, 0, -0.35, { col: "#D4AF37" });
    B.cyl("metal", 0.06, 0.06, 1.4, 0, 4.9, -0.6, { col: "#D4AF37" });
    B.tor("glow", 1.15, 0.09, 0, 4.85, -0.6, { rx: Math.PI / 2, col: "#FFE58F" });
    addArtFrame(B, 5.1, 1.5, -5.25, 2.2, 1.45, "#E9C46A");
    addPlant(B, -5.2, -3.5, 1.25);
    addPlant(B, 5.6, -2.6, 1.15);
    B.finish(duplex);
  }

  // 7) RESET TWIST (Dramatic dark neon spotlight ring — zero cluttered wall text!)
  const reset = mk();
  {
    const B = new Builder(tex);
    B.box("asphalt", 36, 0.1, 36, 0, -0.1, 0, { col: "#140B26" });
    B.tor("glow", 2.2, 0.08, 0, 0.04, 0, { rx: Math.PI / 2, col: "#FF1E56" });
    B.tor("glow", 3.5, 0.04, 0, 0.03, 0, { rx: Math.PI / 2, col: "#6D28D9" });
    B.finish(reset);
  }

  // 8) MORNING LIVING ROOM (Cozy sunlit home, curtains, pillows, 2 chai cups, art, plant, sleeping dog)
  const living = mk();
  {
    const B = new Builder(tex);
    B.box("planks", 15, 0.1, 13, 0, -0.1, 0, { col: "#C89566" });
    B.box("plaster", 15, 5.2, 0.3, 0, 0, -4.8, { col: "#FFF3E0" });
    B.box("plaster", 0.3, 5.2, 13, -7.2, 0, 0, { col: "#FFE8CC" });
    B.box("plaster", 0.3, 5.2, 13, 7.2, 0, 0, { col: "#FFE8CC" });
    B.rbox("plaster", 6.2, 0.03, 4.0, 0.02, 0.2, 0, 0.35, { col: "#D96B4C" });
    B.rbox("plaster", 5.6, 0.035, 3.4, 0.02, 0.2, 0.002, 0.35, { col: "#E88D6D" });
    B.rbox("plaster", 4.3, 0.68, 1.38, 0.2, 0, 0, -2.55, { col: "#2D4A73" });
    B.rbox("plaster", 4.3, 1.15, 0.42, 0.18, 0, 0.48, -3.08, { col: "#2D4A73" });
    B.rbox("plaster", 0.38, 0.92, 1.38, 0.14, -2.18, 0, -2.55, { col: "#233A5C" });
    B.rbox("plaster", 0.38, 0.92, 1.38, 0.14, 2.18, 0, -2.55, { col: "#233A5C" });
    B.rbox("plaster", 0.62, 0.56, 0.22, 0.1, -1.55, 0.58, -2.78, { col: "#F4B942", rz: 0.15 });
    B.rbox("plaster", 0.62, 0.56, 0.22, 0.1, 1.55, 0.58, -2.78, { col: "#F4B942", rz: -0.15 });
    B.rbox("planks", 2.35, 0.1, 1.12, 0.04, 0, 0.44, -0.65, { col: "#7F4F24" });
    for (const lx of [-0.95, 0.95]) for (const lz of [-1.05, -0.25]) B.cyl("planks", 0.055, 0.045, 0.45, lx, 0, lz, { col: "#5C3818" });
    B.cyl("plaster", 0.12, 0.095, 0.22, -0.45, 0.54, -0.65, { col: "#FFFFFF" });
    B.tor("plaster", 0.055, 0.018, -0.32, 0.64, -0.65, { col: "#FFFFFF" });
    B.cyl("plaster", 0.12, 0.095, 0.22, 0.45, 0.54, -0.65, { col: "#FFFFFF" });
    B.tor("plaster", 0.055, 0.018, 0.58, 0.64, -0.65, { col: "#FFFFFF" });
    B.box("planks", 3.4, 2.5, 0.22, -4.25, 1.55, -4.65, { col: "#7F4F24" });
    B.box("glow", 3.0, 2.1, 0.1, -4.25, 1.75, -4.58, { col: "#BCE7FD" });
    B.rbox("plaster", 0.65, 2.9, 0.18, 0.08, -5.85, 1.35, -4.42, { col: "#FFF8EE" });
    B.rbox("plaster", 0.65, 2.9, 0.18, 0.08, -2.65, 1.35, -4.42, { col: "#FFF8EE" });
    addArtFrame(B, 3.35, 2.25, -4.62, 1.56, 1.12, "#F4A261");
    addPlant(B, 3.15, -2.85, 1.0);
    B.finish(living);
    addDog(living, 2.45, 0.02, 0.85);
  }

  return {
    groups: { bedroom, kitchen, office, street, highway, duplex, reset, living },
    skyColors: {
      bedroom: { bg: "#FFEAD2", fog: "#FFEAD2", fogNear: 18, fogFar: 60 },
      kitchen: { bg: "#E6F4F7", fog: "#E6F4F7", fogNear: 18, fogFar: 60 },
      office: { bg: "#E2ECF5", fog: "#E2ECF5", fogNear: 20, fogFar: 70 },
      street: { bg: "#9DD2F7", fog: "#C4E2F9", fogNear: 28, fogFar: 120 },
      highway: { bg: "#FFBE76", fog: "#FFD4A3", fogNear: 40, fogFar: 180 },
      duplex: { bg: "#FAF3E8", fog: "#FAF3E8", fogNear: 22, fogFar: 75 },
      reset: { bg: "#140A24", fog: "#140A24", fogNear: 14, fogFar: 46 },
      living: { bg: "#FFF1DC", fog: "#FFF1DC", fogNear: 18, fogFar: 60 },
    },
    fanBlades,
  };
};
