import { Renderer, Program, Mesh, Geometry } from 'ogl';

// Signature element: a field of points that breathes with noise and
// leans toward the cursor — the interface reacting to the human.

const vertex = /* glsl */ `
  attribute vec2 position;
  attribute float aRand;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uDpr;
  uniform vec2 uRes;
  varying float vI;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 p = position;
    float n = noise(p * 3.0 + uTime * 0.12) * 0.6 + noise(p * 7.0 - uTime * 0.08) * 0.4;

    vec2 d = p - uMouse;
    d.x *= uRes.x / uRes.y;
    float m = exp(-dot(d, d) * 7.0);

    float i = n * 0.9 + m * 1.3;
    vI = i;

    vec2 disp = vec2(
      noise(p * 4.0 + uTime * 0.1) - 0.5,
      noise(p * 4.0 + 50.0 - uTime * 0.1) - 0.5
    ) * (0.025 + m * 0.08);

    gl_Position = vec4(p + disp, 0.0, 1.0);
    gl_PointSize = (1.8 + i * 4.0 + aRand * 1.2) * uDpr;
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  varying float vI;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.1, d);
    vec3 col = mix(uColorA, uColorB, clamp(vI, 0.0, 1.0));
    gl_FragColor = vec4(col, a * (0.16 + vI * 0.5));
  }
`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function initHeroField() {
  const hero = document.querySelector('.hero');
  const canvas = hero.querySelector('.hero__canvas');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    hero.classList.add('no-webgl');
    return;
  }

  let renderer;
  try {
    renderer = new Renderer({
      canvas,
      dpr: Math.min(window.devicePixelRatio, 2),
      alpha: true,
      antialias: false,
      depth: false,
    });
  } catch {
    hero.classList.add('no-webgl');
    return;
  }

  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);

  const program = new Program(gl, {
    vertex,
    fragment,
    transparent: true,
    depthTest: false,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: [0, -0.15] },
      uDpr: { value: Math.min(window.devicePixelRatio, 2) },
      uRes: { value: [1, 1] },
      uColorA: { value: hex('#8a8782') },
      uColorB: { value: hex('#9b8cff') },
    },
  });
  program.setBlendFunc(gl.SRC_ALPHA, gl.ONE);

  let mesh = null;

  const build = () => {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    renderer.setSize(w, h);
    program.uniforms.uRes.value = [w, h];

    const spacing = w < 700 ? 26 : 18;
    const cols = Math.min(Math.floor(w / spacing), 150);
    const rows = Math.min(Math.floor(h / spacing), 100);
    const count = cols * rows;
    const positions = new Float32Array(count * 2);
    const rands = new Float32Array(count);

    let k = 0;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        positions[k * 2] = (x / (cols - 1)) * 2.2 - 1.1;
        positions[k * 2 + 1] = (y / (rows - 1)) * 2.2 - 1.1;
        rands[k] = Math.random();
        k++;
      }
    }

    const geometry = new Geometry(gl, {
      position: { size: 2, data: positions },
      aRand: { size: 1, data: rands },
    });
    mesh = new Mesh(gl, { mode: gl.POINTS, geometry, program });
  };

  build();

  let resizeT;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(build, 200);
  });

  // smoothed pointer in clip space
  const mouse = { x: 0, y: -0.15, tx: 0, ty: -0.15 };
  window.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    mouse.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.ty = -(((e.clientY - r.top) / r.height) * 2 - 1);
  });

  let visible = true;
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(canvas);

  let raf;
  const loop = (t) => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden || !mesh) return;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    program.uniforms.uTime.value = t * 0.001;
    program.uniforms.uMouse.value = [mouse.x, mouse.y];
    renderer.render({ scene: mesh });
  };
  raf = requestAnimationFrame(loop);

  window.addEventListener('pagehide', () => cancelAnimationFrame(raf));
}
