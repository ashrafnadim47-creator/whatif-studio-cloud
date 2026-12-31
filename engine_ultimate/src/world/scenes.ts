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

  // 8) MORNING LIVING ROOM (TRUE @TOI-Histoire CRAFT: trim, mullions, pleated curtains, outdoor sky+tree,
  // multi-cushion velvet sofa, bookshelf with 18 books, leafy plant, ceramic chai cups, warm art, cozy dog!)
  const living = mk();
  {
    const B = new Builder(tex);
    // Warm oak floorboards + cream plaster walls + crisp baseboards & crown molding
    B.box("planks", 16, 0.12, 13, 0, -0.12, 0, { col: "#C9935B" });
    B.box("plaster", 16, 5.4, 0.3, 0, 0, -4.8, { col: "#FFF0D6" });
    B.box("plaster", 0.3, 5.4, 13, -7.2, 0, 0, { col: "#F7E1C4" });
    B.box("plaster", 0.3, 5.4, 13, 7.2, 0, 0, { col: "#F7E1C4" });
    B.box("plaster", 16, 0.25, 13, 0, 5.15, 0, { col: "#FFF8EC" });
    // Baseboards (floor trim) & crown molding (ceiling trim)
    B.box("planks", 15.2, 0.2, 0.08, 0, 0, -4.62, { col: "#7F4F24" });
    B.box("planks", 0.08, 0.2, 12.6, -7.02, 0, 0, { col: "#7F4F24" });
    B.box("planks", 0.08, 0.2, 12.6, 7.02, 0, 0, { col: "#7F4F24" });
    B.box("plaster", 15.2, 0.18, 0.16, 0, 4.98, -4.58, { col: "#FFF9F0" });

    // Layered woven terracotta rug with cream border
    B.rbox("plaster", 6.8, 0.025, 4.3, 0.02, 0.15, 0, 0.45, { col: "#D46444" });
    B.rbox("plaster", 6.2, 0.03, 3.7, 0.02, 0.15, 0.002, 0.45, { col: "#F2E2CE" });
    B.rbox("plaster", 5.8, 0.034, 3.3, 0.02, 0.15, 0.004, 0.45, { col: "#E28362" });

    // Multi-cushion plush navy velvet sofa (wooden legs, 3 seat cushions, 3 back cushions, rolled arms, pillows, throw!)
    const sZ = -2.55;
    for (const lx of [-2.05, -0.7, 0.7, 2.05]) {
      for (const lz of [sZ - 0.52, sZ + 0.52]) B.cyl("planks", 0.055, 0.04, 0.22, lx, 0, lz, { col: "#5A381E" });
    }
    B.rbox("plaster", 4.65, 0.28, 1.44, 0.08, 0, 0.2, sZ, { col: "#1F3659" });
    for (const cx of [-1.42, 0, 1.42]) {
      B.rbox("plaster", 1.38, 0.26, 1.24, 0.12, cx, 0.46, sZ + 0.06, { col: "#2C4B78" });
      B.rbox("plaster", 1.38, 0.78, 0.34, 0.14, cx, 0.62, sZ - 0.52, { col: "#28446E", rx: -0.1 });
    }
    // Rolled armrests (flush on top of arm boxes — zero floating!)
    for (const ax of [-2.32, 2.32]) {
      B.rbox("plaster", 0.4, 0.68, 1.42, 0.16, ax, 0.22, sZ, { col: "#233C61" });
      B.add("plaster", new THREE.CylinderGeometry(0.2, 0.2, 1.4, 16), ax, 0.88, sZ, { rx: Math.PI / 2, col: "#2D4D7B" });
    }
    // 2 mustard throw pillows + 1 soft cream pillow
    B.rbox("plaster", 0.62, 0.58, 0.22, 0.1, -1.78, 0.68, sZ - 0.22, { col: "#F4B942", rz: 0.18, ry: 0.22 });
    B.rbox("plaster", 0.62, 0.58, 0.22, 0.1, 1.78, 0.68, sZ - 0.22, { col: "#F4B942", rz: -0.18, ry: -0.22 });
    B.rbox("plaster", 0.52, 0.48, 0.18, 0.09, -1.35, 0.66, sZ - 0.14, { col: "#FFF1DC", rz: 0.08, ry: 0.1 });

    // Detailed walnut coffee table (beveled top, lower shelf, tapered legs, 2 ceramic chai cups with dark chai + saucer + magazine!)
    B.rbox("planks", 2.5, 0.09, 1.18, 0.04, 0, 0.46, -0.58, { col: "#855228" });
    B.rbox("planks", 2.05, 0.04, 0.85, 0.02, 0, 0.18, -0.58, { col: "#6D411E" });
    for (const lx of [-1.02, 1.02]) for (const lz of [-1.0, -0.16]) B.cyl("planks", 0.055, 0.038, 0.47, lx, 0, lz, { col: "#543115" });
    // Chai cups + saucers + tea surface
    for (const cx of [-0.52, 0.52]) {
      B.cyl("plaster", 0.17, 0.12, 0.028, cx, 0.55, -0.58, { col: "#F7EFE4" });
      B.cyl("plaster", 0.11, 0.088, 0.19, cx, 0.575, -0.58, { col: "#FFFFFF" });
      B.cyl("planks", 0.098, 0.098, 0.015, cx, 0.75, -0.58, { col: "#A36434" });
      B.tor("plaster", 0.048, 0.016, cx + 0.11, 0.67, -0.58, { col: "#FFFFFF" });
    }
    // Small stacked magazine
    B.rbox("plaster", 0.46, 0.025, 0.34, 0.008, 0, 0.55, -0.45, { col: "#E84A27", ry: 0.18 });
    B.rbox("plaster", 0.44, 0.022, 0.32, 0.008, 0.02, 0.575, -0.45, { col: "#FFF3DC", ry: 0.08 });

    // Real sunlit recessed window with mullions, deep sill, sky & soft sun glow, and pleated multi-fold curtains!
    const wX = -4.25;
    B.box("glow", 3.1, 2.25, 0.06, wX, 1.65, -4.64, { col: "#AEE2FF" });
    B.ball("glow", 0.48, wX + 0.88, 3.18, -4.62, { s: [1, 1, 0.12], col: "#FFF4C2" });
    B.ball("plaster", 0.62, wX - 0.78, 2.02, -4.61, { s: [1.1, 0.8, 0.12], col: "#66A366" });
    B.ball("plaster", 0.46, wX - 0.22, 1.9, -4.61, { s: [1.0, 0.7, 0.12], col: "#7DBB75" });
    // Frame + deep sill + 4 mullions
    B.box("planks", 3.45, 0.14, 0.24, wX, 3.85, -4.52, { col: "#7F4F24" });
    B.box("planks", 3.65, 0.16, 0.36, wX, 1.52, -4.46, { col: "#8C582B" });
    B.box("planks", 0.16, 2.45, 0.22, wX - 1.65, 1.55, -4.52, { col: "#7F4F24" });
    B.box("planks", 0.16, 2.45, 0.22, wX + 1.65, 1.55, -4.52, { col: "#7F4F24" });
    B.box("plaster", 0.07, 2.28, 0.1, wX, 1.64, -4.56, { col: "#FFF9F0" });
    B.box("plaster", 3.14, 0.07, 0.1, wX, 2.75, -4.56, { col: "#FFF9F0" });
    // Curtain rod + pleated multi-fold sheer curtains
    B.cyl("metal", 0.035, 0.035, 4.45, wX, 4.18, -4.34, { rz: Math.PI / 2, col: "#6E4730" });
    for (const side of [-1, 1]) {
      for (let f = 0; f < 4; f++) {
        B.rbox("plaster", 0.22, 3.15, 0.18 + (f % 2) * 0.08, 0.08, wX + side * (1.42 + f * 0.17), 1.02, -4.28, { col: f % 2 ? "#FFF7EB" : "#F3E8D8" });
      }
    }

    // Two crisp framed abstract art prints with cream mat borders on wall behind sofa
    const addFramedPrint = (x: number, y: number, col1: string, col2: string) => {
      B.rbox("planks", 1.28, 1.56, 0.08, 0.02, x, y, -4.62, { col: "#8C582B" });
      B.box("plaster", 1.12, 1.4, 0.04, x, y + 0.08, -4.59, { col: "#FFFBF2" });
      B.box("plaster", 0.88, 1.12, 0.03, x, y + 0.22, -4.57, { col: col1 });
      B.ball("plaster", 0.24, x - 0.12, y + 0.92, -4.54, { col: col2 });
      B.rbox("plaster", 0.42, 0.36, 0.04, 0.04, x + 0.16, y + 0.32, -4.54, { col: "#FFF1DC" });
    };
    addFramedPrint(-0.92, 2.25, "#E07A5F", "#F4B942");
    addFramedPrint(0.92, 2.25, "#3D5A80", "#E88D6D");

    // Wooden bookshelf on the right with 16 colorful books + tiny ceramic vase!
    const bX = 4.65;
    B.rbox("planks", 2.05, 3.05, 0.62, 0.05, bX, 0, -4.22, { col: "#7F4F24" });
    for (let s = 0; s < 4; s++) {
      const sy = 0.22 + s * 0.72;
      B.box("plaster", 1.84, 0.6, 0.48, bX, sy, -4.16, { col: "#3D2614" });
      const bCols = ["#E76F51", "#2A9D8F", "#F4A261", "#457B9D", "#E9C46A", "#9B5DE5"];
      for (let bi = 0; bi < 4; bi++) {
        if (s === 2 && bi === 3) continue;
        const bh = 0.38 + ((s * 3 + bi * 7) % 4) * 0.045;
        B.rbox("plaster", 0.16, bh, 0.34, 0.015, bX - 0.68 + bi * 0.23, sy + 0.01, -4.08, { col: bCols[(s + bi) % bCols.length], rz: bi === 2 ? -0.08 : 0 });
      }
      if (s === 2) B.cyl("plaster", 0.11, 0.16, 0.34, bX + 0.48, sy, -4.08, { col: "#F2CC8F" });
    }

    // Real leafy potted monstera plant (terracotta rimmed pot + dark soil + stems + angled flat leaves!)
    const pX = -3.45, pZ = -2.85;
    B.cyl("brick", 0.36, 0.26, 0.56, pX, 0, pZ, { col: "#BC6C25" });
    B.tor("brick", 0.36, 0.045, pX, 0.56, pZ, { rx: Math.PI / 2, col: "#C97A36" });
    B.cyl("planks", 0.31, 0.31, 0.04, pX, 0.53, pZ, { col: "#3B2718" });
    const leafAngles = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
    leafAngles.forEach((a, i) => {
      const dist = 0.28 + (i % 2) * 0.18;
      const ly = 0.92 + (i % 3) * 0.24;
      B.bar("plaster", [pX, 0.55, pZ], [pX + Math.cos(a) * dist, ly, pZ + Math.sin(a) * dist], 0.025, { col: "#2B6B4F" });
      B.ball("plaster", 0.24, pX + Math.cos(a) * (dist + 0.08), ly + 0.04, pZ + Math.sin(a) * (dist + 0.08), { s: [1.25, 0.18, 0.9], ry: -a, rz: 0.35, col: i % 2 ? "#3B9B6E" : "#2D7D59" });
    });

    // Warm hanging pendant ceiling lamp
    B.cyl("metal", 0.025, 0.025, 0.85, 0, 4.35, -1.2, { col: "#3A325C" });
    B.cyl("glow", 0.16, 0.52, 0.36, 0, 4.02, -1.2, { col: "#FFE599" });

    B.finish(living);
    addDog(living, 2.45, 0.025, 0.92);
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
