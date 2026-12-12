/**
 * Three.js scenes, loaded on demand when a [data-scene] element nears the
 * viewport (see setupScenes in main.ts).
 *
 *   workspace — hero: a laptop typing code, a monitor cycling through the
 *               real projects, a phone and drifting panels.
 *   skills    — a knowledge network: nodes converge into a sphere and link up,
 *               six gold markers (one per skill group) orbit it.
 *   delivery  — three meshing gears slide into place and drive each other,
 *               with milestones lighting up along an orbit.
 *   founder · scrum · tree · idea · podium · globe — one small model per leadership role.
 *   field · waves — faint section backgrounds (technical skills, contact).
 *
 * All scenes share one WebGL renderer (see mount) and draw into their own canvas.
 *
 * Palette: theme colours read from CSS variables (muted ivory/charcoal + gold).
 * Rendering pauses off-screen; with reduced motion a single still frame is drawn.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type SceneKind = 'workspace' | 'skills' | 'delivery' | 'founder' | 'scrum' | 'idea' | 'podium' | 'globe' | 'tree' | 'field' | 'waves';

type Palette = { gold: THREE.Color; fg: THREE.Color; muted: THREE.Color; bg: THREE.Color };
type Built = {
  look?: [number, number, number];
  fog?: THREE.Fog;
  ownLights?: boolean;
  animateCamera?: (cam: THREE.PerspectiveCamera, t: number) => void;
  onResize?: (aspect: number) => void;
  group: THREE.Group;
  update: (t: number, dt: number) => void;
  recolor?: (p: Palette) => void;
  camera?: [number, number, number];
};

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#c6a56b';
const readPalette = (): Palette => ({
  gold: new THREE.Color(css('--gold')),
  fg: new THREE.Color(css('--fg')),
  muted: new THREE.Color(css('--muted')),
  bg: new THREE.Color(css('--bg')),
});

const ease = (x: number) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
const easeInOut = (x: number) => {
  const c = Math.min(Math.max(x, 0), 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/* ------------------------------------------------------------------ */
/* Skills: a knowledge network forms a sphere                          */
/* ------------------------------------------------------------------ */
function buildSkills(p: Palette): Built {
  const group = new THREE.Group();
  const N = 96;
  const R = 1.55;
  const home: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    home.push(new THREE.Vector3(Math.cos(golden * i) * r, y, Math.sin(golden * i) * r).multiplyScalar(R));
  }
  const from = home.map((h) => h.clone().multiplyScalar(rand(1.9, 2.8)).add(new THREE.Vector3(rand(-0.5, 0.5), rand(-0.5, 0.5), rand(-0.5, 0.5))));
  const cur = home.map((h) => h.clone());

  // nodes
  const nodeMat = new THREE.MeshStandardMaterial({ color: p.fg, metalness: 0.2, roughness: 0.5 });
  const nodeGoldMat = new THREE.MeshStandardMaterial({ color: p.gold, metalness: 0.35, roughness: 0.4, emissive: p.gold, emissiveIntensity: 0.15 });
  const nodeGeo = new THREE.IcosahedronGeometry(0.035, 1);
  const goldIdx = new Set([3, 17, 29, 44, 58, 71, 85]);
  const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, N);
  const goldNodes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 1), nodeGoldMat, N);
  group.add(nodes, goldNodes);

  // links: each node to its 3 nearest neighbours
  const pairs: [number, number][] = [];
  const seen = new Set<string>();
  home.forEach((a, i) => {
    home
      .map((b, j) => [j, a.distanceToSquared(b)] as const)
      .filter(([j]) => j !== i)
      .sort((x, y) => x[1] - y[1])
      .slice(0, 3)
      .forEach(([j]) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          pairs.push([i, j]);
        }
      });
  });
  const linkPos = new Float32Array(pairs.length * 6);
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPos, 3));
  const linkMat = new THREE.LineBasicMaterial({ color: p.muted, transparent: true, opacity: 0.32 });
  group.add(new THREE.LineSegments(linkGeo, linkMat));

  // core
  const coreMat = new THREE.MeshBasicMaterial({ color: p.gold, wireframe: true, transparent: true, opacity: 0.35 });
  const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), coreMat);
  group.add(core);

  // six orbiting markers = six skill groups
  const markerMat = new THREE.MeshStandardMaterial({ color: p.gold, metalness: 0.35, roughness: 0.4, emissive: p.gold, emissiveIntensity: 0.15 });
  const orbit = new THREE.Group();
  orbit.rotation.set(1.1, 0, 0.3);
  const markers = Array.from({ length: 6 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), markerMat);
    const a = (i / 6) * Math.PI * 2;
    m.position.set(Math.cos(a) * 2.25, Math.sin(a) * 2.25, 0);
    orbit.add(m);
    return m;
  });
  const ringMat = new THREE.MeshBasicMaterial({ color: p.gold, transparent: true, opacity: 0.3 });
  orbit.add(new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.005, 6, 160), ringMat));
  group.add(orbit);

  const m4 = new THREE.Matrix4();
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const CYCLE = 14;
  const update = (t: number) => {
    const ph = (t % CYCLE) / CYCLE;
    for (let i = 0; i < N; i++) {
      const d = (i % 12) * 0.012;
      const a = ph < 0.8 ? ease((ph - d) / 0.3) : 1 - easeInOut((ph - 0.8) / 0.18) * 0.85;
      cur[i].lerpVectors(from[i], home[i], a);
      m4.makeTranslation(cur[i].x, cur[i].y, cur[i].z);
      if (goldIdx.has(i)) {
        goldNodes.setMatrixAt(i, m4);
        nodes.setMatrixAt(i, hidden);
      } else {
        nodes.setMatrixAt(i, m4);
        goldNodes.setMatrixAt(i, hidden);
      }
    }
    nodes.instanceMatrix.needsUpdate = true;
    goldNodes.instanceMatrix.needsUpdate = true;
    pairs.forEach(([i, j], k) => {
      linkPos.set([cur[i].x, cur[i].y, cur[i].z, cur[j].x, cur[j].y, cur[j].z], k * 6);
    });
    linkGeo.attributes.position.needsUpdate = true;
    // links fade in once the nodes are nearly home
    const linkA = ph < 0.8 ? ease((ph - 0.18) / 0.2) : 1 - easeInOut((ph - 0.8) / 0.12);
    linkMat.opacity = 0.32 * linkA;
    group.rotation.y = t * 0.12;
    core.rotation.set(t * 0.2, -t * 0.3, 0);
    orbit.rotation.z = 0.3 + t * 0.15;
    markers.forEach((m, i) => (m.rotation.y = t * 1.2 + i));
  };

  return {
    group,
    update,
    camera: [0, 0.3, 8.2],
    recolor: (c) => {
      nodeMat.color.copy(c.fg);
      nodeGoldMat.color.copy(c.gold);
      nodeGoldMat.emissive.copy(c.gold);
      markerMat.emissive.copy(c.gold);
      linkMat.color.copy(c.muted);
      coreMat.color.copy(c.gold);
      markerMat.color.copy(c.gold);
      ringMat.color.copy(c.gold);
    },
  };
}

/* ------------------------------------------------------------------ */
/* Delivery: meshing gears + milestones (on the fixed blue card)       */
/* ------------------------------------------------------------------ */
function gearGeometry(teeth: number, module: number, depth: number) {
  const rp = (module * teeth) / 2;
  const ro = rp + module;
  const rr = rp - 1.25 * module;
  const step = (Math.PI * 2) / teeth;
  const shape = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts: [number, number][] = [
      [a - step * 0.3, rr],
      [a - step * 0.16, ro],
      [a + step * 0.16, ro],
      [a + step * 0.3, rr],
      [a + step * 0.7, rr],
    ];
    pts.forEach(([ang, r], k) => {
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      if (i === 0 && k === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();
  const hub = new THREE.Path();
  hub.absarc(0, 0, rp * 0.22, 0, Math.PI * 2, true);
  shape.holes.push(hub);
  // lightening holes
  if (teeth > 10) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      const h = new THREE.Path();
      h.absarc(Math.cos(a) * rp * 0.55, Math.sin(a) * rp * 0.55, rp * 0.15, 0, Math.PI * 2, true);
      shape.holes.push(h);
    }
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -depth / 2);
  return { g, rp };
}

function buildDelivery(): Built {
  const group = new THREE.Group();
  const gold = new THREE.Color('#c6a56b');
  const ivory = new THREE.Color('#f5f3ee');
  const goldMat = new THREE.MeshStandardMaterial({ color: gold, metalness: 0.35, roughness: 0.4, emissive: gold, emissiveIntensity: 0.12 });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: ivory, metalness: 0.15, roughness: 0.55 });
  const wireMat = new THREE.MeshBasicMaterial({ color: ivory, wireframe: true, transparent: true, opacity: 0.22 });

  const m = 0.12;
  const specs = [
    { n: 18, mat: goldMat },
    { n: 11, mat: ivoryMat },
    { n: 8, mat: goldMat },
  ];
  const gears = specs.map((sp) => {
    const { g, rp } = gearGeometry(sp.n, m, 0.22);
    const mesh = new THREE.Mesh(g, sp.mat);
    const wrap = new THREE.Group();
    wrap.add(mesh);
    group.add(wrap);
    return { mesh, wrap, rp, n: sp.n, home: new THREE.Vector3(), from: new THREE.Vector3(), theta: 0 };
  });
  // layout: gear 1 at origin, gear 2 meshing at 25°, gear 3 meshing gear 2 at -50°
  const t12 = (25 * Math.PI) / 180;
  const t23 = (-50 * Math.PI) / 180;
  gears[0].home.set(-0.9, -0.1, 0);
  const d12 = gears[0].rp + gears[1].rp;
  gears[1].home.copy(gears[0].home).add(new THREE.Vector3(Math.cos(t12) * d12, Math.sin(t12) * d12, 0));
  const d23 = gears[1].rp + gears[2].rp;
  gears[2].home.copy(gears[1].home).add(new THREE.Vector3(Math.cos(t23) * d23, Math.sin(t23) * d23, 0));
  gears[1].theta = t12;
  gears[2].theta = t23;
  gears.forEach((g, i) => {
    g.from.copy(g.home).add(new THREE.Vector3(0, 0, 3 + i)).add(new THREE.Vector3(i - 1, 1.2, 0));
  });

  // wireframe ghost of the big gear, slightly behind: superposition
  const ghost = new THREE.Mesh(gears[0].mesh.geometry, wireMat);
  ghost.position.copy(gears[0].home).add(new THREE.Vector3(0.18, 0.12, -0.5));
  group.add(ghost);

  // milestone orbit
  const orbit = new THREE.Group();
  orbit.position.copy(gears[0].home);
  const orbitR = gears[0].rp + 0.55;
  const ringMat = new THREE.MeshBasicMaterial({ color: gold, transparent: true, opacity: 0.35 });
  orbit.add(new THREE.Mesh(new THREE.TorusGeometry(orbitR, 0.006, 6, 160, Math.PI * 1.3), ringMat));
  orbit.rotation.z = Math.PI * 0.55;
  const milestones = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 4) * Math.PI * 1.3;
    const mat = new THREE.MeshStandardMaterial({ color: ivory, emissive: gold, emissiveIntensity: 0, metalness: 0.4, roughness: 0.4 });
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), mat);
    s.position.set(Math.cos(a) * orbitR, Math.sin(a) * orbitR, 0);
    orbit.add(s);
    return mat;
  });
  group.add(orbit);
  group.rotation.set(-0.35, 0.45, 0);

  const ratio12 = gears[0].n / gears[1].n;
  const ratio23 = gears[1].n / gears[2].n;
  const update = (t: number) => {
    const intro = (i: number) => ease((t - 0.2 - i * 0.35) / 1.6);
    gears.forEach((g, i) => {
      const a = intro(i);
      g.wrap.position.lerpVectors(g.from, g.home, a);
      g.wrap.rotation.x = (1 - a) * 1.4;
    });
    const r1 = t * 0.45;
    const r2 = -r1 * ratio12 + t12 * (1 + ratio12) + Math.PI / gears[1].n;
    const r3 = -r2 * ratio23 + t23 * (1 + ratio23) + Math.PI / gears[2].n;
    gears[0].mesh.rotation.z = r1;
    gears[1].mesh.rotation.z = r2;
    gears[2].mesh.rotation.z = r3;
    ghost.rotation.z = r1 * 0.5;
    const step = Math.floor((t * 0.8) % 6);
    milestones.forEach((mat, i) => (mat.emissiveIntensity += ((i < step ? 0.9 : 0) - mat.emissiveIntensity) * 0.08));
    group.rotation.y = 0.45 + Math.sin(t * 0.3) * 0.12;
  };

  return { group, update, camera: [0, 0, 7.6] };
}

/* ------------------------------------------------------------------ */
/* Leadership roles: one small model each (forest-green band)          */
/* ------------------------------------------------------------------ */
const forest: Palette = {
  gold: new THREE.Color('#c6a56b'),
  fg: new THREE.Color('#f5f3ee'),
  muted: new THREE.Color('#9fb5ab'),
  bg: new THREE.Color('#123d32'),
};
const goldStd = (p: Palette, e = 0.15) =>
  new THREE.MeshStandardMaterial({ color: p.gold, metalness: 0.35, roughness: 0.38, emissive: p.gold, emissiveIntensity: e, flatShading: true });
const ivoryStd = (p: Palette) => new THREE.MeshStandardMaterial({ color: p.fg, metalness: 0.15, roughness: 0.5, flatShading: true });
const lineMat = (c: THREE.Color, opacity: number) => new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity });
const ring = (r: number, c: THREE.Color, opacity: number) =>
  new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 6, 128), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity }));

/** Founder: a crystal rises, seven team members orbit it. */
function buildFounder(p: Palette): Built {
  const group = new THREE.Group();
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), goldStd(p, 0.2));
  crystal.scale.set(0.75, 1.35, 0.75);
  const shell = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), lineMat(p.fg, 0.35));
  shell.scale.set(0.95, 1.6, 0.95);
  const base = ring(1.05, p.muted, 0.5);
  base.rotation.x = Math.PI / 2;
  base.position.y = -0.95;
  const orbit = new THREE.Group();
  orbit.rotation.set(0.35, 0, 0.15);
  const team = Array.from({ length: 7 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), ivoryStd(p));
    orbit.add(m);
    return { m, a: (i / 7) * Math.PI * 2 };
  });
  const teamRing = ring(1.2, p.gold, 0.35);
  teamRing.rotation.x = Math.PI / 2;
  orbit.add(teamRing);
  group.add(crystal, shell, base, orbit);
  return {
    group,
    camera: [0, 0.2, 5.4],
    update: (t) => {
      const rise = ease(t / 1.6);
      crystal.position.y = -1.2 * (1 - rise) + Math.sin(t * 1.2) * 0.06;
      crystal.scale.setScalar(0.4 + 0.6 * rise).multiply(new THREE.Vector3(0.75, 1.35, 0.75));
      crystal.rotation.y = t * 0.6;
      shell.rotation.y = -t * 0.3;
      team.forEach(({ m, a }, i) => {
        const ang = a + t * 0.5;
        m.position.set(Math.cos(ang) * 1.2, Math.sin(t * 2 + i) * 0.04, Math.sin(ang) * 1.2);
        m.scale.setScalar(ease((t - 0.3 - i * 0.12) / 0.6));
      });
    },
  };
}

/** Scrum: a sprint loop with a runner, backlog items rising into place. */
function buildScrum(p: Palette): Built {
  const group = new THREE.Group();
  const loop = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.03, 10, 96), ivoryStd(p));
  loop.rotation.x = Math.PI / 3;
  const runner = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 18), goldStd(p, 0.35));
  const discs = Array.from({ length: 4 }, (_, i) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 6), i % 2 ? ivoryStd(p) : goldStd(p));
    group.add(d);
    return d;
  });
  group.add(loop, runner);
  const tiltQ = new THREE.Euler(Math.PI / 3, 0, 0);
  const v = new THREE.Vector3();
  return {
    group,
    camera: [0, 0.4, 5.2],
    update: (t) => {
      const a = t * 1.4;
      v.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0).applyEuler(tiltQ);
      runner.position.copy(v);
      // each sprint (one lap) moves a backlog item up onto the "done" stack
      const lap = a / (Math.PI * 2);
      discs.forEach((d, i) => {
        const k = ease(((lap % 4) - i) * 1.2);
        d.position.set(0, -0.3 + i * 0.16 * k - (1 - k) * 0.5, 0);
        d.rotation.y = t * 0.4 + i * 0.5;
        d.scale.setScalar(0.55 + 0.45 * k);
      });
      group.rotation.y = Math.sin(t * 0.3) * 0.4;
    },
  };
}

/** INNOVATON: an idea — a glowing core in a turning icosahedron, sparks flying out. */
function buildIdea(p: Palette): Built {
  const group = new THREE.Group();
  const cage = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 0), lineMat(p.gold, 0.7));
  const coreMat = new THREE.MeshStandardMaterial({ color: p.fg, emissive: p.gold, emissiveIntensity: 0.4, roughness: 0.3 });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), coreMat);
  const sparks = Array.from({ length: 14 }, () => {
    const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.06, 0), goldStd(p, 0.4));
    group.add(s);
    return { s, dir: new THREE.Vector3().randomDirection(), off: Math.random() };
  });
  group.add(cage, core);
  return {
    group,
    camera: [0, 0, 5],
    update: (t) => {
      cage.rotation.set(t * 0.4, t * 0.6, 0);
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
      coreMat.emissiveIntensity = 0.25 + pulse * 0.5;
      core.scale.setScalar(0.92 + pulse * 0.12);
      sparks.forEach(({ s, dir, off }) => {
        const k = (t * 0.45 + off) % 1;
        s.position.copy(dir).multiplyScalar(0.5 + k * 1.3);
        s.scale.setScalar(Math.sin(k * Math.PI));
        s.rotation.set(t * 3, t * 2, 0);
      });
    },
  };
}

/** Rally Nacional: a podium, first place in gold, a trophy spinning above. */
function buildPodium(p: Palette): Built {
  const group = new THREE.Group();
  const heights = [0.55, 0.95, 0.38];
  const blocks = heights.map((h, i) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, h, 6), i === 1 ? goldStd(p, 0.2) : ivoryStd(p));
    b.position.x = (i - 1) * 0.72;
    group.add(b);
    return { b, h };
  });
  const trophy = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.08, 0.3, 8, 1, true), goldStd(p, 0.3));
  (cup.material as THREE.Material).side = THREE.DoubleSide;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8), goldStd(p, 0.3));
  stem.position.y = -0.22;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 8), goldStd(p, 0.3));
  foot.position.y = -0.3;
  trophy.add(cup, stem, foot);
  group.add(trophy);
  // three editions: three stars orbiting the trophy
  const stars = Array.from({ length: 3 }, () => {
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), goldStd(p, 0.5));
    group.add(s);
    return s;
  });
  group.position.y = -0.35;
  return {
    group,
    camera: [0, 0.6, 5.2],
    update: (t) => {
      blocks.forEach(({ b, h }, i) => {
        const k = ease((t - i * 0.2) / 1.1);
        b.scale.y = Math.max(k, 0.001);
        b.position.y = (h * k) / 2 - 0.4;
      });
      const top = heights[1] - 0.4;
      trophy.position.y = top + 0.45 + Math.sin(t * 1.5) * 0.05;
      trophy.rotation.y = t * 0.9;
      trophy.scale.setScalar(ease((t - 0.8) / 0.8));
      stars.forEach((s, i) => {
        const a = t * 1.1 + (i * Math.PI * 2) / 3;
        s.position.set(Math.cos(a) * 0.5, top + 0.45 + Math.sin(a * 2) * 0.08, Math.sin(a) * 0.5);
        s.rotation.y = t * 2;
      });
      group.rotation.y = Math.sin(t * 0.35) * 0.5;
    },
  };
}

/** Rally Latinoamericano: a turning globe with markers and an orbit. */
function buildGlobe(p: Palette): Built {
  const group = new THREE.Group();
  const globe = new THREE.Group();
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 18, 12), lineMat(p.fg, 0.28)));
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(0.93, 32, 24), new THREE.MeshStandardMaterial({ color: p.bg, roughness: 0.9, transparent: true, opacity: 0.55 })));
  const markers = [
    [12.9, -85.2],
    [4.6, -74.1],
    [-12.0, -77.0],
  ].map(([lat, lon]) => {
    const phi = ((90 - lat) * Math.PI) / 180;
    const th = ((lon + 180) * Math.PI) / 180;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), goldStd(p, 0.6));
    m.position.setFromSphericalCoords(0.97, phi, th);
    globe.add(m);
    return m;
  });
  globe.rotation.z = 0.35;
  const orbit = new THREE.Group();
  orbit.rotation.set(1.25, 0.3, 0);
  orbit.add(ring(1.35, p.gold, 0.45));
  const sat = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), ivoryStd(p));
  const spin = new THREE.Group();
  sat.position.x = 1.35;
  spin.add(sat);
  orbit.add(spin);
  group.add(globe, orbit);
  return {
    group,
    camera: [0, 0, 5.2],
    update: (t) => {
      globe.rotation.y = 1.2 + t * 0.35;
      spin.rotation.z = t * 0.9;
      markers.forEach((m, i) => m.scale.setScalar(1 + 0.35 * Math.max(0, Math.sin(t * 2.2 - i * 1.3))));
    },
  };
}

/** CodeTree: a tree that grows from its trunk, every branch ending in a node. */
function buildTree(p: Palette): Built {
  const group = new THREE.Group();
  const tree = new THREE.Group();
  const bark = ivoryStd(p);
  const leafMat = goldStd(p, 0.35);
  const up = new THREE.Vector3(0, 1, 0);
  const parts: { o: THREE.Object3D; at: number; leaf: boolean }[] = [];
  const branch = (from: THREE.Vector3, dir: THREE.Vector3, len: number, level: number) => {
    // pivot at the base of the branch, so it grows outwards
    const limb = new THREE.Group();
    limb.position.copy(from);
    limb.quaternion.setFromUnitVectors(up, dir);
    const r = 0.06 * Math.pow(0.68, level);
    const wood = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r, len, 10), bark);
    wood.position.y = len / 2;
    limb.add(wood);
    tree.add(limb);
    parts.push({ o: limb, at: level * 0.45, leaf: false });
    const end = from.clone().addScaledVector(dir, len);
    const node = new THREE.Mesh(new THREE.IcosahedronGeometry(level === 3 ? 0.095 : 0.065, 1), level === 3 ? leafMat : bark);
    node.position.copy(end);
    tree.add(node);
    parts.push({ o: node, at: level * 0.45 + 0.4, leaf: level === 3 });
    if (level === 3) return;
    const n = level === 0 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + level * 1.1;
      const spread = 1.05;
      const next = new THREE.Vector3(Math.cos(a) * spread, 1, Math.sin(a) * spread).normalize().lerp(dir, 0.2).normalize();
      branch(end, next, len * 0.72, level + 1);
    }
  };
  branch(new THREE.Vector3(0, -1.15, 0), up.clone(), 0.8, 0);
  const ground = ring(0.62, p.gold, 0.45);
  ground.rotation.x = Math.PI / 2;
  ground.position.y = -1.15;
  group.add(tree, ground);
  return {
    group,
    camera: [0, 0.35, 5.2],
    update: (t) => {
      tree.rotation.y = t * 0.35;
      parts.forEach(({ o, at, leaf }, i) => {
        const grow = Math.max(0.001, ease((t - at) / 0.7));
        o.scale.setScalar(leaf ? grow * (1 + 0.18 * Math.sin(t * 2 + i)) : grow);
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Section backgrounds (faint, behind content)                         */
/* ------------------------------------------------------------------ */

/** Technical skills: a few faint wireframe solids drifting very slowly. */
function buildField(p: Palette): Built {
  const group = new THREE.Group();
  const geos = [
    new THREE.IcosahedronGeometry(0.35, 0),
    new THREE.OctahedronGeometry(0.35, 0),
    new THREE.TetrahedronGeometry(0.38, 0),
    new THREE.DodecahedronGeometry(0.32, 0),
    new THREE.TorusGeometry(0.28, 0.05, 6, 18),
  ];
  const fgLine = lineMat(p.fg, 0.07);
  const goldLine = lineMat(p.gold, 0.18);
  const items = Array.from({ length: 9 }, (_, i) => {
    const m = new THREE.Mesh(geos[i % geos.length], i % 3 === 0 ? goldLine : fgLine);
    const base = new THREE.Vector3(-6.5 + (i % 5) * 3.2 + rand(-0.6, 0.6), -4.5 + i, rand(-3, 0));
    m.scale.setScalar(rand(1.1, 1.8));
    group.add(m);
    return { m, base, spin: new THREE.Vector3(rand(-0.12, 0.12), rand(-0.12, 0.12), 0), speed: rand(0.03, 0.06) };
  });
  return {
    group,
    camera: [0, 0, 9],
    update: (t) => {
      items.forEach(({ m, base, spin, speed }) => {
        const y = ((base.y + 4.5 + t * speed) % 9) - 4.5;
        m.position.set(base.x + Math.sin(t * 0.12 + base.z) * 0.25, y, base.z);
        m.rotation.set(t * spin.x, t * spin.y, 0);
      });
    },
    recolor: (c) => {
      fgLine.color.copy(c.fg);
      goldLine.color.copy(c.gold);
    },
  };
}

/** Contact: a landscape of points rolling like a calm sea — the horizon ahead. */
function buildWaves(p: Palette): Built {
  const group = new THREE.Group();
  const cols = 90;
  const rows = 46;
  const pos = new Float32Array(cols * rows * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: p.gold, size: 0.035, transparent: true, opacity: 0.55, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat);
  group.add(pts);
  group.rotation.x = -1.15;
  group.position.y = -1.4;
  return {
    group,
    camera: [0, 0, 8],
    update: (t) => {
      let k = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c / (cols - 1) - 0.5) * 16;
          const y = (r / (rows - 1) - 0.5) * 8;
          const z = Math.sin(x * 0.6 + t * 0.8) * 0.25 + Math.cos(y * 0.9 + t * 0.6) * 0.2 + Math.sin((x + y) * 0.3 + t) * 0.15;
          pos[k++] = x;
          pos[k++] = y;
          pos[k++] = z;
        }
      }
      geo.attributes.position.needsUpdate = true;
    },
    recolor: (c) => mat.color.copy(c.gold),
  };
}

/* ------------------------------------------------------------------ */
/* Hero: a floating workspace — a laptop typing code, a monitor that   */
/* cycles through the real projects, a phone, and drifting panels      */
/* ------------------------------------------------------------------ */
type HeroProject = { name: string; category: string; tagline: string; status?: string };
type HeroData = { projects: HeroProject[]; label: string; stack: string[] };

const FONT_SANS = '"Inter", system-ui, sans-serif';
const FONT_SERIF = '"Instrument Serif", Georgia, serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, monospace';
const INK = { bg: '#0d171c', bar: '#132128', line: '#5d6f72', text: '#e8e6df', gold: '#c6a56b', sage: '#9dbb9f', blue: '#8fb3d9', muted: '#7d8c8c' };

function readHeroData(): HeroData {
  const host = document.querySelector<HTMLElement>('[data-scene="workspace"]');
  try {
    return JSON.parse(host?.dataset.hero ?? '');
  } catch {
    return { projects: [], label: 'Projects', stack: [] };
  }
}

function canvasTexture(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { c, g: c.getContext('2d')!, tex };
}
function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function clip(g: CanvasRenderingContext2D, text: string, max: number) {
  if (g.measureText(text).width <= max) return text;
  while (text.length > 1 && g.measureText(text + '…').width > max) text = text.slice(0, -1);
  return text + '…';
}

/** The code typed on the laptop, written from the real project list. */
function codeLines(projects: HeroProject[]) {
  const longest = Math.max(...projects.map((p) => p.name.length), 8);
  return [
    '# portfolio.py — Elmer Urbina Meneses',
    'from django.db import models',
    '',
    'class Project(models.Model):',
    '    name = models.CharField(max_length=80)',
    '    status = models.CharField(max_length=60)',
    '',
    'PROJECTS = [',
    ...projects.map((p) => `    "${p.name}",${' '.repeat(longest - p.name.length + 1)}${p.status ? `# ${p.status}` : ''}`.trimEnd()),
    ']',
    '',
    'def ship(project):',
    '    plan(project)',
    '    build(project)',
    '    return deploy(project)',
  ];
}
const KEYWORDS = /^(from|import|class|def|return|for|in)$/;
function drawCodeLine(g: CanvasRenderingContext2D, line: string, x: number, y: number) {
  const parts = line.match(/(#.*$)|("[^"]*"?)|([A-Za-z_]\w*)|(\s+)|(.)/g) ?? [];
  let cx = x;
  for (const p of parts) {
    g.fillStyle = p.startsWith('#') ? INK.muted : p.startsWith('"') ? INK.sage : KEYWORDS.test(p) ? INK.gold : /^[A-Z]/.test(p) ? INK.blue : INK.text;
    g.fillText(p, cx, y);
    cx += g.measureText(p).width;
  }
  return cx;
}

function makeCodeScreen(projects: HeroProject[]) {
  const W = 1024;
  const H = 640;
  const { g, tex } = canvasTexture(W, H);
  const lines = codeLines(projects);
  const total = lines.reduce((n, l) => n + l.length + 1, 0);
  let shown = -1;
  let blink = true;

  const draw = (chars: number, cursor: boolean) => {
    g.fillStyle = INK.bg;
    g.fillRect(0, 0, W, H);
    // title bar + tab
    g.fillStyle = INK.bar;
    g.fillRect(0, 0, W, 46);
    ['#c9675b', '#d6b25e', '#7fae78'].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(26 + i * 22, 23, 6.5, 0, Math.PI * 2);
      g.fill();
    });
    g.fillStyle = INK.bg;
    rr(g, 110, 8, 170, 38, 8);
    g.fill();
    g.font = `500 17px ${FONT_MONO}`;
    g.fillStyle = INK.text;
    g.fillText('portfolio.py', 132, 33);
    g.fillStyle = INK.gold;
    g.fillRect(110, 44, 170, 2);

    g.font = `24px ${FONT_MONO}`;
    g.textBaseline = 'alphabetic';
    let left = chars;
    const lh = 34;
    const visible = Math.floor((H - 70) / lh);
    // scroll once the code passes the bottom of the screen
    let typedLines = 0;
    for (let i = 0, n = chars; i < lines.length && n >= 0; i++) {
      typedLines = i;
      n -= lines[i].length + 1;
    }
    const first = Math.max(0, typedLines - visible + 2);
    for (let i = 0; i < first; i++) left -= lines[i].length + 1;
    for (let i = first; i < lines.length && left >= 0; i++) {
      const y = 82 + (i - first) * lh;
      const text = lines[i].slice(0, Math.max(0, left));
      g.fillStyle = INK.line;
      g.textAlign = 'right';
      g.fillText(String(i + 1), 56, y);
      g.textAlign = 'left';
      const end = drawCodeLine(g, text, 80, y);
      if (left <= lines[i].length && cursor) {
        g.fillStyle = INK.gold;
        g.fillRect(end + 2, y - 22, 12, 28);
      }
      left -= lines[i].length + 1;
    }
    tex.needsUpdate = true;
  };
  draw(0, true);

  return {
    tex,
    update(t: number) {
      // type, hold, then start again
      const cycle = total / 30 + 5;
      const local = t % cycle;
      const chars = Math.min(total, Math.floor(local * 30));
      const b = Math.floor(t * 2.2) % 2 === 0;
      if (chars !== shown || b !== blink) {
        shown = chars;
        blink = b;
        draw(chars, b);
      }
    },
  };
}

function makeProjectScreen(data: HeroData) {
  const W = 1024;
  const H = 620;
  const { g, tex } = canvasTexture(W, H);
  const list = data.projects.length ? data.projects : [{ name: 'Projects', category: '', tagline: '' }];
  let current = -1;
  let fade = -1;

  const card = (p: HeroProject, i: number) => {
    g.textAlign = 'left';
    g.font = `500 17px ${FONT_MONO}`;
    g.fillStyle = INK.gold;
    g.fillText(clip(g, p.category.toUpperCase(), 520), 64, 160);
    g.font = `76px ${FONT_SERIF}`;
    g.fillStyle = INK.text;
    g.fillText(clip(g, p.name, 540), 60, 250);
    g.font = `26px ${FONT_SANS}`;
    g.fillStyle = '#b9c2c0';
    const words = p.tagline.split(' ');
    let line = '';
    let y = 306;
    for (const w of words) {
      if (g.measureText(line + w).width > 500 && line) {
        g.fillText(line.trim(), 64, y);
        line = '';
        y += 36;
      }
      line += w + ' ';
    }
    g.fillText(line.trim(), 64, y);
    if (p.status) {
      g.font = `500 18px ${FONT_MONO}`;
      const w = g.measureText(p.status).width + 48;
      g.strokeStyle = 'rgba(198,165,107,0.6)';
      g.lineWidth = 2;
      rr(g, 64, y + 40, w, 42, 21);
      g.stroke();
      g.fillStyle = INK.gold;
      g.beginPath();
      g.arc(86, y + 61, 5, 0, Math.PI * 2);
      g.fill();
      g.fillText(p.status, 100, y + 67);
    }
    // abstract interface on the right
    const x0 = 640;
    g.fillStyle = 'rgba(232,230,223,0.06)';
    rr(g, x0, 110, 320, 420, 18);
    g.fill();
    g.fillStyle = 'rgba(198,165,107,0.22)';
    rr(g, x0 + 24, 134, 272, 120, 12);
    g.fill();
    // a small bar chart that differs per project
    for (let k = 0; k < 7; k++) {
      const h = 22 + ((Math.sin(i * 1.7 + k * 1.3) + 1) / 2) * 70;
      g.fillStyle = k % 3 === 0 ? INK.gold : 'rgba(232,230,223,0.35)';
      rr(g, x0 + 44 + k * 36, 240 - h, 20, h, 4);
      g.fill();
    }
    for (let k = 0; k < 4; k++) {
      g.fillStyle = 'rgba(232,230,223,0.1)';
      rr(g, x0 + 24, 278 + k * 60, 272, 46, 10);
      g.fill();
      g.fillStyle = k === i % 4 ? INK.gold : 'rgba(232,230,223,0.3)';
      g.beginPath();
      g.arc(x0 + 50, 301 + k * 60, 9, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(232,230,223,0.28)';
      rr(g, x0 + 72, 295 + k * 60, 120 + ((k * 53 + i * 31) % 90), 12, 6);
      g.fill();
    }
  };

  const draw = (i: number, alpha: number) => {
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#11283b');
    grad.addColorStop(1, '#0d1c22');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.04)';
    g.fillRect(0, 0, W, 58);
    g.font = `500 17px ${FONT_MONO}`;
    g.fillStyle = INK.muted;
    g.textAlign = 'left';
    g.fillText(`${data.label.toUpperCase()}  /  ${String(i + 1).padStart(2, '0')}`, 64, 36);
    g.textAlign = 'right';
    g.fillText(`${String(i + 1).padStart(2, '0')} — ${String(list.length).padStart(2, '0')}`, W - 64, 36);
    g.globalAlpha = alpha;
    card(list[i], i);
    g.globalAlpha = 1;
    // progress dots
    list.forEach((_, k) => {
      g.fillStyle = k === i ? INK.gold : 'rgba(232,230,223,0.25)';
      rr(g, 64 + k * 34, H - 52, k === i ? 26 : 10, 10, 5);
      g.fill();
    });
    tex.needsUpdate = true;
  };

  return {
    tex,
    count: list.length,
    update(t: number) {
      const per = 4.5;
      const i = Math.floor(t / per) % list.length;
      const into = (t % per) / 0.6;
      const a = Math.min(1, into);
      if (i !== current || (a < 1 && a !== fade) || (a === 1 && fade !== 1)) {
        current = i;
        fade = a;
        draw(i, ease(a));
      }
      return i;
    },
  };
}

function makePhoneScreen(data: HeroData) {
  const W = 360;
  const H = 740;
  const { g, tex } = canvasTexture(W, H);
  const list = data.projects;
  let current = -1;
  const draw = (sel: number) => {
    g.fillStyle = '#0f1c21';
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#e8e6df';
    g.font = `40px ${FONT_SERIF}`;
    g.textAlign = 'left';
    g.fillText(data.label, 28, 104);
    g.fillStyle = INK.gold;
    g.fillRect(28, 120, 40, 3);
    const step = Math.min(92, (H - 190) / Math.max(1, list.length));
    list.forEach((p, k) => {
      const y = 150 + k * step;
      const mid = y + (step - 14) / 2;
      const on = k === sel;
      g.fillStyle = on ? 'rgba(198,165,107,0.16)' : 'rgba(232,230,223,0.05)';
      rr(g, 20, y, W - 40, step - 14, 16);
      g.fill();
      g.fillStyle = on ? INK.gold : '#2a3c42';
      g.beginPath();
      g.arc(58, mid, Math.min(22, step / 3.6), 0, Math.PI * 2);
      g.fill();
      g.fillStyle = on ? '#101313' : '#e8e6df';
      g.font = `600 20px ${FONT_SANS}`;
      g.textAlign = 'center';
      g.fillText(p.name[0], 58, mid + 7);
      g.textAlign = 'left';
      g.fillStyle = '#e8e6df';
      g.font = `600 21px ${FONT_SANS}`;
      g.fillText(clip(g, p.name, 220), 94, mid - 4);
      g.fillStyle = '#8c9a99';
      g.font = `15px ${FONT_SANS}`;
      g.fillText(clip(g, p.status ?? p.category, 220), 94, mid + 18);
    });
    g.fillStyle = 'rgba(232,230,223,0.35)';
    rr(g, W / 2 - 60, H - 22, 120, 6, 3);
    g.fill();
    tex.needsUpdate = true;
  };
  return {
    tex,
    select(i: number) {
      if (i !== current) {
        current = i;
        draw(i);
      }
    },
  };
}

function makePanelTexture(kind: 'terminal' | 'stack' | 'commit', data: HeroData) {
  const { g, tex } = canvasTexture(512, 300);
  g.fillStyle = 'rgba(13,23,28,0.92)';
  rr(g, 0, 0, 512, 300, 22);
  g.fill();
  g.strokeStyle = 'rgba(198,165,107,0.35)';
  g.lineWidth = 2;
  rr(g, 1, 1, 510, 298, 22);
  g.stroke();
  g.font = `19px ${FONT_MONO}`;
  if (kind === 'terminal') {
    const rows: [string, string][] = [
      ['$ ', 'npm run build'],
      ['✓ ', 'compiled'],
      ['$ ', 'python manage.py test'],
      ['✓ ', 'tests passed'],
      ['$ ', 'git push origin main'],
    ];
    rows.forEach(([a, b], i) => {
      g.fillStyle = a.startsWith('✓') ? INK.sage : INK.gold;
      g.fillText(a, 32, 62 + i * 46);
      g.fillStyle = INK.text;
      g.fillText(b, 60, 62 + i * 46);
    });
  } else if (kind === 'stack') {
    let x = 30;
    let y = 50;
    g.font = `500 20px ${FONT_SANS}`;
    data.stack.forEach((s) => {
      const w = g.measureText(s).width + 36;
      if (x + w > 490) {
        x = 30;
        y += 62;
      }
      g.strokeStyle = 'rgba(232,230,223,0.3)';
      rr(g, x, y, w, 44, 22);
      g.stroke();
      g.fillStyle = INK.text;
      g.fillText(s, x + 18, y + 29);
      x += w + 12;
    });
  } else {
    // a small branch graph
    g.strokeStyle = INK.gold;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(60, 40);
    g.lineTo(60, 260);
    g.stroke();
    g.strokeStyle = INK.sage;
    g.beginPath();
    g.moveTo(60, 90);
    g.bezierCurveTo(60, 120, 120, 110, 120, 140);
    g.lineTo(120, 190);
    g.bezierCurveTo(120, 220, 60, 210, 60, 240);
    g.stroke();
    [50, 90, 160, 240].forEach((y) => {
      g.fillStyle = INK.gold;
      g.beginPath();
      g.arc(60, y, 9, 0, Math.PI * 2);
      g.fill();
    });
    g.fillStyle = INK.sage;
    g.beginPath();
    g.arc(120, 160, 9, 0, Math.PI * 2);
    g.fill();
    data.projects.slice(0, 4).forEach((p, i) => {
      g.fillStyle = INK.text;
      g.fillText(p.name, 160, 58 + i * 64);
      g.fillStyle = 'rgba(232,230,223,0.2)';
      rr(g, 160, 72 + i * 64, 180 + ((i * 47) % 120), 8, 4);
      g.fill();
    });
  }
  tex.needsUpdate = true;
  return tex;
}

function buildWorkspace(): Built {
  const group = new THREE.Group();
  const data = readHeroData();
  const isDark = () => document.documentElement.dataset.theme !== 'light';

  const shell = new THREE.MeshStandardMaterial({ color: '#c9ced1', roughness: 0.38, metalness: 0.25 });
  const dark = new THREE.MeshStandardMaterial({ color: '#1a2226', roughness: 0.6, metalness: 0.2 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#c6a56b', roughness: 0.4, metalness: 0.35, emissive: '#c6a56b', emissiveIntensity: 0.15 });

  /* Laptop */
  const laptop = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.16, 3, 4, 0.07), shell);
  laptop.add(base);
  const keys = canvasTexture(512, 320);
  keys.g.fillStyle = '#20292d';
  keys.g.fillRect(0, 0, 512, 320);
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 14; c++) {
      keys.g.fillStyle = '#0f1518';
      rr(keys.g, 10 + c * 35.5, 12 + r * 38, 31, 32, 5);
      keys.g.fill();
    }
  keys.g.fillStyle = '#0f1518';
  rr(keys.g, 130, 204, 250, 32, 5);
  keys.g.fill();
  keys.g.fillStyle = '#2a3438';
  rr(keys.g, 176, 252, 160, 62, 8);
  keys.g.fill();
  keys.tex.needsUpdate = true;
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 2.45), new THREE.MeshStandardMaterial({ map: keys.tex, roughness: 0.8 }));
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, 0.085, 0.12);
  laptop.add(deck);

  const hinge = new THREE.Group();
  hinge.position.set(0, 0.08, -1.48);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(4.4, 2.85, 0.1, 4, 0.05), shell);
  lid.position.set(0, 1.42, -0.04);
  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(4.24, 2.69), dark);
  bezel.position.set(0, 1.42, 0.012);
  const code = makeCodeScreen(data.projects);
  const codeScreen = new THREE.Mesh(new THREE.PlaneGeometry(4.04, 2.52), new THREE.MeshBasicMaterial({ map: code.tex, toneMapped: false }));
  codeScreen.position.set(0, 1.44, 0.015);
  hinge.add(lid, bezel, codeScreen);
  laptop.add(hinge);
  group.add(laptop);

  /* Monitor */
  const monitor = new THREE.Group();
  const frame = new THREE.Mesh(new RoundedBoxGeometry(5.6, 3.5, 0.16, 4, 0.06), dark);
  const proj = makeProjectScreen(data);
  const projScreen = new THREE.Mesh(new THREE.PlaneGeometry(5.38, 3.26), new THREE.MeshBasicMaterial({ map: proj.tex, toneMapped: false }));
  projScreen.position.z = 0.085;
  const neck = new THREE.Mesh(new RoundedBoxGeometry(0.42, 2.2, 0.16, 3, 0.05), shell);
  neck.position.set(0, -2.4, -0.25);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.1, 48), shell);
  foot.position.set(0, -3.5, -0.1);
  const accent = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.035, 0.17), goldMat);
  accent.position.y = -1.77;
  monitor.add(frame, projScreen, neck, foot, accent);
  group.add(monitor);

  /* Phone */
  const phone = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.25, 2.55, 0.12, 6, 0.16), dark);
  const ps = makePhoneScreen(data);
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.13, 2.4), new THREE.MeshBasicMaterial({ map: ps.tex, toneMapped: false }));
  phoneScreen.position.z = 0.065;
  const band = new THREE.Mesh(new RoundedBoxGeometry(1.29, 2.59, 0.08, 6, 0.04), goldMat);
  band.position.z = -0.02;
  phone.add(band, body, phoneScreen);
  group.add(phone);

  /* Floating panels behind */
  const panels = (['terminal', 'commit', 'stack', 'terminal'] as const).map((k, i) => {
    const mat = new THREE.MeshBasicMaterial({ map: makePanelTexture(k, data), transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2), mat);
    group.add(m);
    return { m, mat, seed: i * 1.7, k };
  });

  /* Dust of light */
  const n = 140;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) pos.set([rand(-16, 16), rand(-8, 9), rand(-18, 2)], i * 3);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dustMat = new THREE.PointsMaterial({ color: '#c6a56b', size: 0.06, transparent: true, opacity: 0.55, depthWrite: false });
  const dust = new THREE.Points(dustGeo, dustMat);
  group.add(dust);

  /* Light */
  const hemi = new THREE.HemisphereLight('#dbe6f5', '#22303a', 1.2);
  const sun = new THREE.DirectionalLight('#fff4e2', 2.2);
  sun.position.set(6, 8, 7);
  const glow = new THREE.PointLight('#c6a56b', 8, 14);
  glow.position.set(0, -1, 4);
  group.add(hemi, sun, glow);
  const fog = new THREE.Fog(css('--sky-mid'), 16, 42);

  const applyTheme = () => {
    fog.color.set(css('--sky-mid'));
    const d = isDark();
    shell.color.set(d ? '#b9bfc3' : '#e4e7e9');
    hemi.intensity = d ? 1.05 : 1.6;
    dustMat.opacity = d ? 0.55 : 0.75;
    panels.forEach((p) => (p.mat.opacity = d ? 0.28 : 0.45));
  };
  applyTheme();

  // Layouts for wide screens and for phones
  const wide = {
    laptop: { p: [-5.8, -2, -1.6], r: [0.3, 0.52, 0], s: 0.82 },
    monitor: { p: [6.9, 0.9, -3.4], r: [0, -0.55, 0], s: 0.95 },
    phone: { p: [4.2, -1.8, 1.3], r: [0.1, -0.35, 0.12], s: 0.85 },
  };
  const narrow = {
    laptop: { p: [-2.1, -6.4, -3], r: [0.45, 0.6, 0], s: 0.62 },
    monitor: { p: [-0.35, 4.45, -6], r: [0.05, 0.22, 0], s: 0.44 },
    phone: { p: [0.95, 2.85, 0.6], r: [0.1, -0.35, 0.14], s: 0.4 },
  };
  const panelSpots = [
    [-9.5, 3.4, -10],
    [9.8, -4.6, -11],
    [-12, -3.2, -15],
    [12.5, 5.4, -17],
  ];
  const home = { laptop: new THREE.Vector3(), monitor: new THREE.Vector3(), phone: new THREE.Vector3() };
  const items = { laptop, monitor, phone };
  const layout = (aspect: number) => {
    // phones have a free band above the text (Hero.astro); anywhere wider the
    // devices keep to the edges, and move up/down and shrink as the space narrows
    const phoneLayout = aspect < 0.62;
    const k = phoneLayout ? 0 : Math.min(1, aspect / 1.78);
    const away = { laptop: -3.2, monitor: 4.6, phone: -4.2 };
    (Object.keys(items) as (keyof typeof items)[]).forEach((key) => {
      const spot = phoneLayout ? narrow[key] : wide[key];
      const [x, y, z] = spot.p;
      home[key].set(phoneLayout ? x : x * k + Math.sign(x) * (1 - k) * 2, phoneLayout ? y : y + away[key] * (1 - k), z);
      items[key].rotation.set(spot.r[0], spot.r[1], spot.r[2]);
      items[key].scale.setScalar(phoneLayout ? spot.s : spot.s * (0.4 + 0.6 * k));
    });
    panels.forEach((p, i) => p.m.position.set(panelSpots[i][0] * (0.45 + 0.55 * k), panelSpots[i][1], panelSpots[i][2]));
  };
  layout(1.7);

  return {
    group,
    camera: [0, 0.3, 13],
    look: [0, 0.2, 0],
    fog,
    ownLights: true,
    update: (t, dt) => {
      // intro: the laptop opens, the monitor and phone rise into place
      const open = easeInOut((t - 0.3) / 1.6);
      hinge.rotation.x = -Math.PI / 2 + open * (Math.PI / 2 - 0.22);
      const rise = ease((t - 0.1) / 1.8);
      laptop.position.copy(home.laptop).add(new THREE.Vector3(0, Math.sin(t * 0.6) * 0.12 - (1 - rise) * 2, 0));
      monitor.position.copy(home.monitor).add(new THREE.Vector3(0, Math.sin(t * 0.5 + 1) * 0.14 - (1 - ease((t - 0.4) / 1.8)) * 3, 0));
      phone.position.copy(home.phone).add(new THREE.Vector3(0, Math.sin(t * 0.8 + 2) * 0.16 - (1 - ease((t - 0.8) / 1.8)) * 2.5, 0));
      phone.rotation.y += (Math.sin(t * 0.35) * 0.35 - 0.35 - phone.rotation.y) * 0.02;

      if (t > 1.2) code.update(t - 1.2);
      ps.select(proj.update(t));
      panels.forEach((p) => {
        p.m.position.y += Math.sin(t * 0.3 + p.seed) * dt * 0.08;
        p.m.rotation.y = Math.sin(t * 0.2 + p.seed) * 0.15;
      });
      dust.rotation.y = t * 0.012;
      dust.position.y = Math.sin(t * 0.15) * 0.3;
      void dt;
    },
    animateCamera: (cam, t) => {
      cam.position.x = Math.sin(t * 0.08) * 0.7;
      cam.position.y = 0.3 + Math.sin(t * 0.12) * 0.2;
      cam.lookAt(0, 0.2, 0);
    },
    onResize: (aspect) => layout(aspect),
    recolor: () => applyTheme(),
  };
}

/* ------------------------------------------------------------------ */
/* Mount: one shared WebGL renderer draws every scene into its own 2D  */
/* canvas, so any number of scenes stays within browser context limits */
/* ------------------------------------------------------------------ */
const builders: Record<SceneKind, (p: Palette) => Built> = {
  workspace: () => buildWorkspace(),
  skills: buildSkills,
  delivery: () => buildDelivery(),
  founder: buildFounder,
  scrum: buildScrum,
  idea: buildIdea,
  podium: buildPodium,
  globe: buildGlobe,
  tree: buildTree,
  field: buildField,
  waves: buildWaves,
};
/** Scenes on the always-green leadership band use fixed colours. */
const fixedPalette: Partial<Record<SceneKind, Palette>> = {
  founder: forest,
  scrum: forest,
  idea: forest,
  podium: forest,
  globe: forest,
  tree: forest,
};
const isBackground = (k: SceneKind) => k === 'field' || k === 'waves' || k === 'workspace';

type Instance = { frame: (dt: number) => void };
let gl: { renderer: THREE.WebGLRenderer; w: number; h: number } | null = null;
const active = new Set<Instance>();
let raf = 0;
let last = 0;

function sharedRenderer() {
  if (gl) return gl;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.setScissorTest(true);
  gl = { renderer, w: 0, h: 0 };
  return gl;
}
function tick(now: number) {
  // real time, but a long gap (tab hidden) counts as one short step
  // and never runs backwards: on a busy first load the frame timestamp can be
  // older than the performance.now() taken in activate()
  const gap = Math.max(0, (now - last) / 1000);
  const dt = gap > 1 ? 0.05 : gap;
  last = now;
  active.forEach((i) => {
    try {
      i.frame(dt);
    } catch (err) {
      // one broken scene must not stop the others
      active.delete(i);
      console.error(err);
    }
  });
  raf = active.size ? requestAnimationFrame(tick) : 0;
}
function activate(i: Instance) {
  active.add(i);
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

export function mount(host: HTMLElement, kind: SceneKind, still: boolean): () => void {
  let shared: NonNullable<typeof gl>;
  try {
    shared = sharedRenderer();
  } catch {
    host.dataset.sceneFailed = 'true';
    return () => {};
  }
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'display:block;width:100%;height:100%';
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  const ambient = new THREE.AmbientLight(0xffffff, 0.55);
  const key = new THREE.DirectionalLight(0xfff3e0, 2.1);
  key.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(0xbfd2ff, 0.7);
  rim.position.set(-4, -2, -3);
  const fill = new THREE.PointLight(0xffffff, 6, 12);
  fill.position.set(-2.5, 1.5, 3);
  const fixed = fixedPalette[kind];
  const built = builders[kind](fixed ?? readPalette());
  if (!built.ownLights) scene.add(ambient, key, rim, fill);
  if (built.fog) scene.fog = built.fog;
  const tilt = new THREE.Group();
  tilt.add(built.group);
  scene.add(tilt);
  const [cx, cy, cz] = built.camera ?? [0, 0, 7];
  camera.position.set(cx, cy, cz);
  camera.lookAt(...(built.look ?? [0, 0, 0]));

  const dprCap = isBackground(kind) ? 1.25 : 2;
  const draw = () => {
    const w = canvas.width;
    const h = canvas.height;
    if (!w || !h) return;
    if (w > shared.w || h > shared.h) {
      shared.w = Math.max(shared.w, w);
      shared.h = Math.max(shared.h, h);
      shared.renderer.setSize(shared.w, shared.h, false);
    }
    const r = shared.renderer;
    r.setViewport(0, 0, w, h);
    r.setScissor(0, 0, w, h);
    r.clear();
    r.render(scene, camera);
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(r.domElement, 0, shared.h - h, w, h, 0, 0, w, h);
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    const w = Math.round(host.clientWidth * dpr);
    const h = Math.round(host.clientHeight * dpr);
    if (!w || !h) return;
    canvas.width = w;
    canvas.height = h;
    camera.aspect = w / h;
    camera.position.z = isBackground(kind) ? cz : cz * Math.max(1, 1 / camera.aspect);
    camera.updateProjectionMatrix();
    built.onResize?.(camera.aspect);
    // place everything before drawing, so the first frame is already laid out
    built.update(t, 0);
    draw();
  };

  // Gentle pointer tilt for the models (not the backgrounds)
  const target = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    target.y = ((e.clientX - r.left) / r.width - 0.5) * 0.5;
    target.x = ((e.clientY - r.top) / r.height - 0.5) * 0.35;
  };
  const section = host.closest('li, article, section') ?? host;
  const tiltable = !still && !isBackground(kind);
  if (tiltable) section.addEventListener('pointermove', onPointer as EventListener);

  // With reduced motion, show one representative frame
  let t = still ? (kind === 'skills' ? 7 : 4) : 0;
  const inst: Instance = {
    frame: (dt) => {
      t += dt;
      built.update(t, dt);
      built.animateCamera?.(camera, t);
      tilt.rotation.x += (target.x - tilt.rotation.x) * 0.05;
      tilt.rotation.y += (target.y - tilt.rotation.y) * 0.05;
      draw();
    },
  };

  const ro = new ResizeObserver(resize);
  ro.observe(host);

  resize();

  let inView = false;
  const io = new IntersectionObserver(
    ([e]) => {
      inView = e.isIntersecting;
      if (inView && !still && !document.hidden) activate(inst);
      else active.delete(inst);
    },
    { rootMargin: '100px' },
  );
  io.observe(host);
  const onVis = () => (document.hidden ? active.delete(inst) : inView && !still && activate(inst));
  document.addEventListener('visibilitychange', onVis);

  const mo = new MutationObserver(() => {
    if (fixed) return;
    built.recolor?.(readPalette());
    draw();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  return () => {
    active.delete(inst);
    io.disconnect();
    ro.disconnect();
    mo.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    section.removeEventListener('pointermove', onPointer as EventListener);
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      mesh.geometry?.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((m) => m.dispose());
    });
    canvas.remove();
  };
}
