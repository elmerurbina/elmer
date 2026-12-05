/**
 * Three.js scenes, loaded on demand when a [data-scene] element nears the
 * viewport (see setupScenes in main.ts).
 *
 *   skills    — a knowledge network: nodes converge into a sphere and link up,
 *               six gold markers (one per skill group) orbit it.
 *   delivery  — three meshing gears slide into place and drive each other,
 *               with milestones lighting up along an orbit.
 *   founder · scrum · idea · podium · globe — one small model per leadership role.
 *   rings · field · waves — faint section backgrounds (soft skills, technical
 *               skills, contact).
 *
 * All scenes share one WebGL renderer (see mount) and draw into their own canvas.
 *
 * Palette: theme colours read from CSS variables (muted ivory/charcoal + gold).
 * Rendering pauses off-screen; with reduced motion a single still frame is drawn.
 */
import * as THREE from 'three';

export type SceneKind = 'skills' | 'delivery' | 'founder' | 'scrum' | 'idea' | 'podium' | 'globe' | 'rings' | 'field' | 'waves';

type Palette = { gold: THREE.Color; fg: THREE.Color; muted: THREE.Color; bg: THREE.Color };
type Built = {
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

/* ------------------------------------------------------------------ */
/* Section backgrounds (faint, behind content)                         */
/* ------------------------------------------------------------------ */

/** Soft skills: interlinked rings with travellers — people working together. */
function buildRings(p: Palette): Built {
  const group = new THREE.Group();
  const loops = Array.from({ length: 5 }, (_, i) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(rand(0, Math.PI), rand(0, Math.PI), rand(0, Math.PI));
    const r = 1.9 + i * 0.28;
    pivot.add(ring(r, i === 2 ? p.gold : p.fg, i === 2 ? 0.45 : 0.18));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), i === 2 ? goldStd(p, 0.5) : ivoryStd(p));
    const spin = new THREE.Group();
    dot.position.x = r;
    spin.add(dot);
    pivot.add(spin);
    group.add(pivot);
    return { pivot, spin, speed: rand(0.15, 0.35) * (i % 2 ? 1 : -1) };
  });
  return {
    group,
    camera: [0, 0, 9],
    update: (t) => {
      loops.forEach((l, i) => {
        l.spin.rotation.z = t * l.speed * 2;
        l.pivot.rotation.y += 0.0008 * (i + 1);
      });
      group.rotation.x = Math.sin(t * 0.1) * 0.2;
    },
  };
}

/** Technical skills: a slow field of drifting wireframe solids. */
function buildField(p: Palette): Built {
  const group = new THREE.Group();
  const geos = [
    new THREE.IcosahedronGeometry(0.35, 0),
    new THREE.OctahedronGeometry(0.35, 0),
    new THREE.TetrahedronGeometry(0.38, 0),
    new THREE.DodecahedronGeometry(0.32, 0),
    new THREE.TorusGeometry(0.28, 0.05, 6, 18),
  ];
  const fgLine = lineMat(p.fg, 0.16);
  const goldLine = lineMat(p.gold, 0.42);
  const items = Array.from({ length: 30 }, (_, i) => {
    const m = new THREE.Mesh(geos[i % geos.length], i % 6 === 0 ? goldLine : fgLine);
    const base = new THREE.Vector3(rand(-7, 7), rand(-4.5, 4.5), rand(-4, 1));
    m.scale.setScalar(rand(0.7, 1.6));
    group.add(m);
    return { m, base, spin: new THREE.Vector3(rand(-0.4, 0.4), rand(-0.4, 0.4), 0), speed: rand(0.08, 0.2) };
  });
  return {
    group,
    camera: [0, 0, 9],
    update: (t) => {
      items.forEach(({ m, base, spin, speed }) => {
        const y = ((base.y + 4.5 + t * speed) % 9) - 4.5;
        m.position.set(base.x + Math.sin(t * 0.3 + base.z) * 0.3, y, base.z);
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
/* Mount: one shared WebGL renderer draws every scene into its own 2D  */
/* canvas, so any number of scenes stays within browser context limits */
/* ------------------------------------------------------------------ */
const builders: Record<SceneKind, (p: Palette) => Built> = {
  skills: buildSkills,
  delivery: () => buildDelivery(),
  founder: buildFounder,
  scrum: buildScrum,
  idea: buildIdea,
  podium: buildPodium,
  globe: buildGlobe,
  rings: buildRings,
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
  rings: forest,
};
const isBackground = (k: SceneKind) => k === 'rings' || k === 'field' || k === 'waves';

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
  const gap = (now - last) / 1000;
  const dt = gap > 1 ? 0.05 : gap;
  last = now;
  active.forEach((i) => i.frame(dt));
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
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xfff3e0, 2.1);
  key.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(0xbfd2ff, 0.7);
  rim.position.set(-4, -2, -3);
  const fill = new THREE.PointLight(0xffffff, 6, 12);
  fill.position.set(-2.5, 1.5, 3);
  scene.add(key, rim, fill);

  const fixed = fixedPalette[kind];
  const built = builders[kind](fixed ?? readPalette());
  const tilt = new THREE.Group();
  tilt.add(built.group);
  scene.add(tilt);
  const [cx, cy, cz] = built.camera ?? [0, 0, 7];
  camera.position.set(cx, cy, cz);
  camera.lookAt(0, 0, 0);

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

  let t = 0;
  const inst: Instance = {
    frame: (dt) => {
      t += dt;
      built.update(t, dt);
      tilt.rotation.x += (target.x - tilt.rotation.x) * 0.05;
      tilt.rotation.y += (target.y - tilt.rotation.y) * 0.05;
      draw();
    },
  };

  const ro = new ResizeObserver(resize);
  ro.observe(host);

  if (still) built.update(kind === 'skills' ? 7 : 4, 0);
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
