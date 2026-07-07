import { Renderer, Program, Mesh, Triangle } from 'ogl';

// Contour field: organic topographic pattern blended with quantized grid.
// Inspired by the intersection of flowing forms and structured geometry.

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uMorphPhase;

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
    p.x *= 1.333; // aspect ratio correction

    // Contour pattern: rippling topographic lines
    float t = uTime * 0.04;
    float contour = fbm(p * 1.8 + t);
    float contourLines = abs(sin(contour * 8.0 - t * 2.0)) * 0.6;
    contourLines += abs(sin(fbm(p * 2.5 - t * 0.7) * 6.0)) * 0.4;

    // Grid pattern: quantized cells with fake extrusion
    vec2 gridUv = fract(p * 5.0);
    vec2 gridCell = floor(p * 5.0);
    float cellNoise = fbm(gridCell * 0.5 + t * 0.02);
    float gridDepth = step(0.1, gridUv.x) * step(0.1, gridUv.y); // border highlighting
    gridDepth += (0.3 + cellNoise * 0.4) * (1.0 - max(
      smoothstep(0.0, 0.08, gridUv.x) + smoothstep(1.0, 0.92, gridUv.x),
      smoothstep(0.0, 0.08, gridUv.y) + smoothstep(1.0, 0.92, gridUv.y)
    ));

    // Morphing mask: contours transition to grid over time
    float morphPhase = uMorphPhase;
    float contourAlpha = smoothstep(0.3, 0.7, morphPhase);
    float gridAlpha = smoothstep(0.2, 0.8, morphPhase);

    // Color blending
    vec3 col = vec3(0.05); // base very dark

    // Contour colors: violet and dim
    vec3 contourCol = mix(
      vec3(0.61, 0.55, 1.0),  // violet (#9b8cff)
      vec3(0.54, 0.53, 0.51), // ink-dim (#8a8782)
      contourLines
    );
    col = mix(col, contourCol, contourLines * contourAlpha * 0.8);

    // Grid colors: layered with depth perception
    vec3 gridCol = mix(
      vec3(0.08, 0.08, 0.10), // bg-elev (#131318) slightly lighter
      vec3(0.61, 0.55, 1.0),  // violet edge highlights
      gridDepth
    );
    col = mix(col, gridCol, gridAlpha);

    // Vignette
    float dist = length(p * 0.5);
    col *= 1.0 - 0.3 * dist * dist;

    // Film grain
    col += (hash(vUv * 731.0 + uTime) - 0.5) * 0.04;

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

export function initContourField() {
  const hero = document.querySelector('.catalog-hero');
  if (!hero) return;

  const canvas = hero.querySelector('.catalog-hero__canvas');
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
    uniforms: {
      uTime: { value: 0 },
      uMorphPhase: { value: 0.5 },
    },
  });
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

  const size = () => {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    renderer.setSize(w, h);
  };
  size();
  window.addEventListener('resize', size);

  let visible = true;
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(canvas);

  let raf;
  const loop = (t) => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    program.uniforms.uTime.value = t * 0.001;
    // Morph smoothly: 0.5 = balanced, 0 = pure contour, 1 = pure grid
    program.uniforms.uMorphPhase.value = 0.5 + Math.sin(t * 0.0005) * 0.3;
    renderer.render({ scene: mesh });
  };
  raf = requestAnimationFrame(loop);

  window.addEventListener('pagehide', () => cancelAnimationFrame(raf));
}
