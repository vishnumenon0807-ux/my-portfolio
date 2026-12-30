import * as THREE from 'three';

// One 3D object per project. Each builder returns a group with an update(t)
// function that runs every frame. Line art with additive blending, so objects
// glow over the dark background and fade out with distance.

// Distance fades opacity (three's own fog would leave dark shapes on a see-through canvas).
const fading = (m) => {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', `
      #ifdef USE_FOG
        gl_FragColor.a *= 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
      #endif`);
  };
  return m;
};
const line = (color, opacity = 0.9) => fading(new THREE.LineBasicMaterial({
  color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false,
}));
const glass = (color, opacity = 0.07) => fading(new THREE.MeshBasicMaterial({
  color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
}));

// A solid drawn as bright edges with faintly tinted faces.
function solid(geo, color, edge = 0.9, face = 0.07) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, glass(color, face)));
  g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), line(color, edge)));
  return g;
}

// Resource Monitor: a ring of load bars. One bar spikes red now and then.
function monitor(color) {
  const g = new THREE.Group();
  const red = new THREE.Color('#FF5A4A');
  const base = new THREE.Color(color);
  const bars = [];
  const n = 18;
  for (let i = 0; i < n; i++) {
    const geo = new THREE.BoxGeometry(0.24, 1, 0.24).translate(0, 0.5, 0);
    const b = solid(geo, color, 0.9, 0.16);
    const a = (i / n) * Math.PI * 2;
    b.position.set(Math.cos(a) * 1.5, -0.9, Math.sin(a) * 1.5);
    b.rotation.y = -a;
    g.add(b);
    bars.push(b);
  }
  g.add(solid(new THREE.IcosahedronGeometry(0.55, 0), color, 0.8));
  g.update = (t) => {
    const hot = Math.floor(t / 3.2) % n;
    const phase = (t / 3.2) % 1;
    const spike = Math.max(0, Math.sin(phase * Math.PI));
    bars.forEach((b, i) => {
      const on = i === hot ? spike : 0;
      b.scale.y = 0.55 + 0.4 * Math.sin(t * 1.4 + i * 1.3) * Math.sin(t * 0.6 + i) + on * 1.9;
      b.children.forEach((c) => c.material.color.lerpColors(base, red, on));
    });
    g.rotation.y = t * 0.22;
  };
  return g;
}

// Legal GraphRAG: a graph of clauses with pulses that follow the references.
function graph(color) {
  const g = new THREE.Group();
  const pts = [];
  const n = 22;
  for (let i = 0; i < n; i++) { // points spread evenly over a sphere, at two depths
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(i % 3 ? 1.75 : 1));
  }
  const links = [];
  pts.forEach((p, i) => {
    pts.map((q, j) => [p.distanceTo(q), j]).sort((x, y) => x[0] - y[0]).slice(1, 4)
      .forEach(([, j]) => { if (i < j || !links.some(([a, b]) => a === j && b === i)) links.push([i, j]); });
  });
  const geo = new THREE.BufferGeometry().setFromPoints(links.flatMap(([a, b]) => [pts[a], pts[b]]));
  g.add(new THREE.LineSegments(geo, line(color, 0.5)));
  const ball = new THREE.OctahedronGeometry(0.1, 0);
  pts.forEach((p) => { const m = new THREE.Mesh(ball, glass(color, 0.38)); m.position.copy(p); g.add(m); });
  const pulses = Array.from({ length: 7 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), glass('#ffffff', 1));
    g.add(m);
    return { m, i };
  });
  g.update = (t) => {
    pulses.forEach(({ m, i }) => {
      const k = t * 0.55 + i * 0.37;
      const [a, b] = links[(Math.floor(k) * 5 + i * 9) % links.length];
      m.position.lerpVectors(pts[a], pts[b], k % 1);
    });
    g.rotation.set(0.15, t * 0.18, 0);
  };
  return g;
}

// Compiler optimizer: six passes as slabs that shrink the code step by step.
function compiler(color) {
  const g = new THREE.Group();
  const slabs = Array.from({ length: 6 }, (_, i) => {
    const w = 2.7 - i * 0.36;
    const s = solid(new THREE.BoxGeometry(w, 0.2, w), color, 0.9, 0.1);
    g.add(s);
    return s;
  });
  g.update = (t) => {
    slabs.forEach((s, i) => {
      s.position.y = -1.3 + i * (0.5 + 0.06 * Math.sin(t * 0.9));
      s.rotation.y = t * 0.2 + i * 0.28 * Math.sin(t * 0.35);
    });
  };
  return g;
}

// PassVault: a locked core inside two counter-turning shells.
function vault(color) {
  const g = new THREE.Group();
  const outer = solid(new THREE.BoxGeometry(2.5, 2.5, 2.5), color, 0.85, 0.05);
  const mid = solid(new THREE.BoxGeometry(1.6, 1.6, 1.6), color, 0.7, 0.07);
  const core = solid(new THREE.OctahedronGeometry(0.6, 0), color, 1, 0.45);
  g.add(outer, mid, core);
  g.update = (t) => {
    outer.rotation.set(t * 0.12, t * 0.2, 0);
    mid.rotation.set(-t * 0.22, -t * 0.3, t * 0.1);
    core.rotation.y = t * 0.9;
    core.scale.setScalar(1 + 0.08 * Math.sin(t * 2.2));
  };
  return g;
}

// SQL Guardrail: a gate. Queries fly at it; good ones pass, bad ones turn red and bounce.
function gate(color) {
  const g = new THREE.Group();
  [1.75, 1.4].forEach((r) => {
    const pts = Array.from({ length: 6 }, (_, i) => new THREE.Vector3(Math.cos((i * Math.PI) / 3) * r, Math.sin((i * Math.PI) / 3) * r, 0));
    g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), line(color)));
  });
  g.add(new THREE.Mesh(new THREE.CircleGeometry(1.4, 6), glass(color, 0.1)));
  const ok = new THREE.Color(color), bad = new THREE.Color('#FF5A4A');
  const qs = Array.from({ length: 6 }, (_, i) => {
    const q = solid(new THREE.BoxGeometry(0.2, 0.2, 0.46), color, 1, 0.4);
    q.userData = { a: i * 2.1, blocked: i % 3 === 0, off: i / 6 };
    g.add(q);
    return q;
  });
  g.update = (t) => {
    qs.forEach((q) => {
      const { a, blocked, off } = q.userData;
      const k = (t * 0.16 + off) % 1;
      const z = blocked && k > 0.5 ? 3 - 6 * (1 - k) : 3 - 6 * k;
      q.position.set(Math.cos(a) * 0.7, Math.sin(a) * 0.7, z);
      const c = blocked && k > 0.46 ? bad : ok;
      const fade = Math.min(1, k * 8, (1 - k) * 8);
      q.children[0].material.color.copy(c); q.children[1].material.color.copy(c);
      q.children[0].material.opacity = 0.4 * fade; q.children[1].material.opacity = fade;
    });
    g.rotation.set(0.08, 0.75 + 0.25 * Math.sin(t * 0.3), 0);
  };
  return g;
}

// Real-Time Chat: a server in the middle, clients in orbit, messages going both ways.
function chat(color) {
  const g = new THREE.Group();
  g.add(solid(new THREE.IcosahedronGeometry(0.6, 0), color, 1, 0.2));
  const n = 6;
  const clients = Array.from({ length: n }, (_, i) => {
    const c = solid(new THREE.TetrahedronGeometry(0.32, 0), color, 1, 0.25);
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const wire = new THREE.Line(geo, line(color, 0.35));
    wire.frustumCulled = false;
    const msg = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), glass('#ffffff', 1));
    g.add(c, wire, msg);
    return { c, wire, msg, i };
  });
  g.update = (t) => {
    clients.forEach(({ c, wire, msg, i }) => {
      const a = t * 0.25 + (i / n) * Math.PI * 2;
      c.position.set(Math.cos(a) * 1.9, Math.sin(a * 2 + i) * 0.55, Math.sin(a) * 1.9);
      c.rotation.set(t + i, t * 0.7, 0);
      const pos = wire.geometry.attributes.position;
      pos.setXYZ(1, c.position.x, c.position.y, c.position.z);
      pos.needsUpdate = true;
      const k = (t * 0.5 + i * 0.31) % 2;
      msg.position.copy(c.position).multiplyScalar(k < 1 ? k : 2 - k);
    });
    g.rotation.x = 0.25;
  };
  return g;
}

// Twiggy Genie: a serving dish whose lid lifts to let the food glow out.
function dish(color) {
  const g = new THREE.Group();
  const plate = solid(new THREE.CylinderGeometry(1.9, 1.5, 0.22, 20), color, 0.8, 0.12);
  plate.position.y = -1.1;
  const lid = new THREE.Group();
  lid.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(1.45, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2)), line(color, 0.55)));
  const knob = solid(new THREE.OctahedronGeometry(0.2, 0), color, 1, 0.5);
  knob.position.y = 1.62;
  lid.add(knob);
  const food = solid(new THREE.IcosahedronGeometry(0.55, 0), '#FACC15', 1, 0.3);
  food.position.y = -0.45;
  g.add(plate, lid, food);
  g.update = (t) => {
    const open = Math.max(0, Math.sin(t * 0.8));
    lid.position.set(0, -0.95 + open * 0.85, 0);
    lid.rotation.z = open * 0.3;
    food.rotation.y = t;
    food.scale.setScalar(0.85 + open * 0.25);
    g.rotation.set(0.22, t * 0.2, 0);
  };
  return g;
}

// Agent Wallet: a ring of linked blocks around a coin that stays in the middle.
function chain(color) {
  const g = new THREE.Group();
  const ring = new THREE.Group();
  const n = 8, r = 1.75;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const b = solid(new THREE.BoxGeometry(0.62, 0.62, 0.62), color, 0.95, 0.14);
    b.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
    b.rotation.z = a;
    ring.add(b);
    const a1 = a + 0.24, a2 = a + (Math.PI * 2) / n - 0.24;
    ring.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.cos(a1) * r, Math.sin(a1) * r, 0), new THREE.Vector3(Math.cos(a2) * r, Math.sin(a2) * r, 0)]), line(color, 0.9)));
  }
  const coin = solid(new THREE.CylinderGeometry(0.7, 0.7, 0.14, 24).rotateX(Math.PI / 2), '#FACC15', 1, 0.25);
  g.add(ring, coin);
  g.update = (t) => {
    ring.rotation.z = t * 0.2;
    coin.rotation.y = t * 1.1;
    g.rotation.y = 0.45 * Math.sin(t * 0.35);
    ring.children.forEach((c, i) => { if (c.isGroup) c.children[0].material.opacity = 0.1 + 0.4 * Math.max(0, Math.sin(t * 2 - i * 0.4)); });
  };
  return g;
}

// Modelgate: requests reach a router; most go to production, a few to the canary.
function router(color) {
  const g = new THREE.Group();
  const hub = solid(new THREE.OctahedronGeometry(0.55, 0), color, 1, 0.25);
  const prod = solid(new THREE.BoxGeometry(0.95, 1.3, 0.95), color, 0.95, 0.14);
  const canary = solid(new THREE.BoxGeometry(0.6, 0.7, 0.6), '#FACC15', 0.95, 0.16);
  const from = new THREE.Vector3(-2.2, 0, 0), mid = new THREE.Vector3(-0.3, 0, 0);
  const up = new THREE.Vector3(1.7, 0.9, 0), down = new THREE.Vector3(1.7, -1.1, 0);
  hub.position.copy(mid); prod.position.copy(up); canary.position.copy(down);
  g.add(hub, prod, canary);
  [[from, mid], [mid, up], [mid, down]].forEach((p) => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), line(color, 0.45))));
  const reqs = Array.from({ length: 10 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), glass(i === 4 ? '#FACC15' : '#ffffff', 1));
    g.add(m);
    return m;
  });
  g.update = (t) => {
    reqs.forEach((m, i) => {
      const k = (t * 0.32 + i / reqs.length) % 1;
      if (k < 0.5) m.position.lerpVectors(from, mid, k * 2);
      else m.position.lerpVectors(mid, i === 4 ? down : up, (k - 0.5) * 2);
    });
    hub.rotation.y = t * 1.2; prod.rotation.y = t * 0.25; canary.rotation.y = -t * 0.4;
    g.rotation.set(0.12, 0.35 * Math.sin(t * 0.3), 0);
  };
  return g;
}

// Transformer: a 6-layer encoder and a 6-layer decoder with attention between them.
function transformer(color) {
  const g = new THREE.Group();
  const layers = [];
  const y = (i) => -1.4 + i * 0.56;
  [-1.35, 1.35].forEach((x, s) => {
    for (let i = 0; i < 6; i++) {
      const l = solid(new THREE.BoxGeometry(1.1, 0.26, 1.1), s ? '#22D3EE' : color, 0.9, 0.12);
      l.position.set(x, y(i), 0);
      g.add(l);
      layers.push({ l, i, s });
    }
  });
  const beams = Array.from({ length: 6 }, (_, i) => {
    const m = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.8, y(5), 0), new THREE.Vector3(0.8, y(i), 0)]), line('#ffffff', 0.3));
    g.add(m);
    return m;
  });
  g.update = (t) => {
    const step = (t * 2.2) % 13; // the signal climbs the encoder, then the decoder
    layers.forEach(({ l, i, s }) => { l.children[0].material.opacity = 0.1 + 0.55 * Math.max(0, 1 - Math.abs(step - (i + s * 6)) / 1.6); });
    beams.forEach((b, i) => { b.material.opacity = 0.12 + 0.6 * Math.max(0, 1 - Math.abs(step - (i + 6)) / 1.6); });
    g.rotation.set(0.12, 0.5 * Math.sin(t * 0.3), 0);
  };
  return g;
}

// CSV cleaner: a grid of cells. Dirty ones drift out in red, then snap back clean.
function table(color) {
  const g = new THREE.Group();
  const ok = new THREE.Color(color), bad = new THREE.Color('#FF5A4A');
  const geo = new THREE.BoxGeometry(0.66, 0.38, 0.12);
  const cells = [];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 5; c++) {
      const m = solid(geo, color, 0.85, r ? 0.08 : 0.4);
      g.add(m);
      cells.push({ m, x: (c - 2) * 0.76, y: (2.5 - r) * 0.5, dirty: r > 0 && (r * 7 + c * 5) % 4 === 0, i: r * 5 + c });
    }
  }
  g.update = (t) => {
    const k = (t * 0.22) % 1; // messy, then cleaned row by row
    cells.forEach(({ m, x, y, dirty, i }) => {
      const at = 0.35 + (i / 30) * 0.35;
      const mess = dirty ? Math.min(1, Math.max(0, k < 0.12 ? k / 0.12 : 1 - (k - at) / 0.08)) : 0;
      m.position.set(x + mess * 0.22 * Math.sin(i * 3), y + mess * 0.12 * Math.cos(i * 5), mess * (0.5 + 0.4 * Math.sin(i)));
      m.rotation.z = mess * 0.5 * Math.sin(i * 2);
      m.children.forEach((c) => c.material.color.lerpColors(ok, bad, mess));
    });
    g.rotation.set(-0.12, 0.45 * Math.sin(t * 0.3), 0);
  };
  return g;
}

export const builders = {
  'twiggy-genie': dish,
  'agent-wallet': chain,
  modelgate: router,
  'translation-transformer': transformer,
  'csv-cleaning-agent': table,
  'resource-monitor': monitor,
  'legal-graphrag': graph,
  'compiler-optimizer': compiler,
  passvault: vault,
  'sql-guardrail': gate,
  'realtime-chat': chat,
};
// Used for a project that has no builder of its own yet.
export const fallback = (color) => {
  const g = solid(new THREE.IcosahedronGeometry(1.5, 0), color);
  g.update = (t) => { g.rotation.set(t * 0.1, t * 0.2, 0); };
  return g;
};
