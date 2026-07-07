import { Renderer, Program, Mesh, Triangle } from 'ogl';

// Generative project thumbnails: organic fbm fields, one palette per
// project, warped on hover. Placeholder visuals until real screenshots.

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uHover;
  uniform float uSeed;
  uniform vec3 uBg;
  uniform vec3 uC1;
  uniform vec3 uC2;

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
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    p += uHover * 0.14 * vec2(sin(p.y * 5.0 + uTime * 0.8), cos(p.x * 5.0 - uTime * 0.8));

    float t = uTime * 0.05 + uSeed * 13.0;
    vec2 q = vec2(fbm(p * 1.5 + t), fbm(p * 1.5 - t * 0.7 + 4.0));
    float f = fbm(p * 1.7 + q * 1.8);

    vec3 col = uBg;
    col = mix(col, uC1, smoothstep(0.32, 0.85, f) * 0.85);
    col = mix(col, uC2, smoothstep(0.60, 0.95, fbm(p * 2.3 - q * 1.4 + uSeed * 7.0)) * 0.7);

    col *= 1.0 - 0.4 * dot(p * 0.62, p * 0.62);
    col += (hash(vUv * 731.0 + uTime) - 0.5) * 0.035;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const vertex = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const palettes = [
  { c1: '#9b8cff', c2: '#41507a' }, // Somnia — violet / night blue
  { c1: '#e8a33d', c2: '#7a6cc4' }, // Fovea — amber / violet
  { c1: '#7fa98e', c2: '#4d5f78' }, // Tonus — soft green / smoke blue
  { c1: '#b7abff', c2: '#8a8782' }, // Praxis — pale violet / warm gray
];

export function initThumbs() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [];

  document.querySelectorAll('[data-thumb]').forEach((canvas) => {
    const idx = Number(canvas.dataset.thumb) % palettes.length;

    let renderer;
    try {
      renderer = new Renderer({
        canvas,
        dpr: Math.min(window.devicePixelRatio, 1.5),
        alpha: false,
        antialias: false,
        depth: false,
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uHover: { value: 0 },
        uSeed: { value: idx + 1 },
        uBg: { value: hex('#131318') },
        uC1: { value: hex(palettes[idx].c1) },
        uC2: { value: hex(palettes[idx].c2) },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    const size = () => {
      const parent = canvas.parentElement;
      renderer.setSize(parent.clientWidth, parent.clientHeight);
    };
    size();
    window.addEventListener('resize', size);

    const item = { renderer, program, mesh, hover: 0, hoverT: 0, visible: false };

    new IntersectionObserver(([entry]) => (item.visible = entry.isIntersecting)).observe(canvas);

    const card = canvas.closest('.work__card');
    card.addEventListener('pointerenter', () => (item.hoverT = 1));
    card.addEventListener('pointerleave', () => (item.hoverT = 0));
    card.addEventListener('focus', () => (item.hoverT = 1));
    card.addEventListener('blur', () => (item.hoverT = 0));

    items.push(item);
  });

  if (!items.length) return;

  if (reduced) {
    // single static frame, no loop
    items.forEach((item) => {
      item.program.uniforms.uTime.value = 12;
      item.renderer.render({ scene: item.mesh });
    });
    return;
  }

  const loop = (t) => {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    items.forEach((item) => {
      if (!item.visible) return;
      item.hover += (item.hoverT - item.hover) * 0.07;
      item.program.uniforms.uTime.value = t * 0.001;
      item.program.uniforms.uHover.value = item.hover;
      item.renderer.render({ scene: item.mesh });
    });
  };
  requestAnimationFrame(loop);
}
