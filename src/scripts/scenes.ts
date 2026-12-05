/**
 * Three.js scenes, loaded on demand when a [data-scene] element nears the
 * viewport (see setupScenes in main.ts).
 *
 *   skills    — a knowledge network: nodes converge into a sphere and link up,
 *               six gold markers (one per skill group) orbit it.
 *   delivery  — three meshing gears slide into place and drive each other,
 *               with milestones lighting up along an orbit.
 *
 * Palette: theme colours read from CSS variables (muted ivory/charcoal + gold).
 * Rendering pauses off-screen; with reduced motion a single still frame is drawn.
 */
import * as THREE from 'three';

export type SceneKind = 'skills' | 'delivery';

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
/* Mount                                                               */
/* ------------------------------------------------------------------ */
export function mount(host: HTMLElement, kind: SceneKind, still: boolean): () => void {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    host.dataset.sceneFailed = 'true';
    return () => {};
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.display = 'block';
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xfff3e0, 2.1);
  key.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(0xbfd2ff, 0.7);
  rim.position.set(-4, -2, -3);
  const fill = new THREE.PointLight(0xffffff, 6, 12);
  fill.position.set(-2.5, 1.5, 3);
  scene.add(key, rim, fill);

  const palette = readPalette();
  const built = kind === 'skills' ? buildSkills(palette) : buildDelivery();
  const tilt = new THREE.Group();
  tilt.add(built.group);
  scene.add(tilt);
  const [cx, cy, cz] = built.camera ?? [0, 0, 7];
  camera.position.set(cx, cy, cz);
  camera.lookAt(0, 0, 0);

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    // keep the model fully in frame on narrow hosts
    camera.position.z = cz * Math.max(1, 1 / camera.aspect);
    camera.updateProjectionMatrix();
    if (still || !running) renderer.render(scene, camera);
  };

  // Pointer tilt
  const target = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    target.y = ((e.clientX - r.left) / r.width - 0.5) * 0.5;
    target.x = ((e.clientY - r.top) / r.height - 0.5) * 0.35;
  };
  const section = host.closest('section') ?? host;
  if (!still) section.addEventListener('pointermove', onPointer as EventListener);

  let raf = 0;
  let running = false;
  let t = 0;
  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    t += dt;
    built.update(t, dt);
    tilt.rotation.x += (target.x - tilt.rotation.x) * 0.05;
    tilt.rotation.y += (target.y - tilt.rotation.y) * 0.05;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const start = () => {
    if (running || still) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  if (still) {
    // assembled pose: skills hold at ~half cycle, gears fully in
    built.update(kind === 'skills' ? 7 : 4, 0);
    renderer.render(scene, camera);
  }

  let inView = false;
  const io = new IntersectionObserver(
    ([e]) => {
      inView = e.isIntersecting;
      if (inView) start();
      else stop();
    },
    { rootMargin: '100px' },
  );
  io.observe(host);
  const onVis = () => (document.hidden ? stop() : inView && start());
  document.addEventListener('visibilitychange', onVis);

  const mo = new MutationObserver(() => {
    built.recolor?.(readPalette());
    if (still || !running) renderer.render(scene, camera);
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  return () => {
    stop();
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
    renderer.dispose();
    renderer.domElement.remove();
  };
}
