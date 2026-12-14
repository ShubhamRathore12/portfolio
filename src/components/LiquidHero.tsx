import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

/*
  One density field, thresholded into black ink:
  - "SK" from a canvas texture: R = lightly blurred glyphs (crisp, rounded),
    G = a wide halo used to keep a clear ring of space around the letters
  - a band of capsules ("pills") behind the logo that shrink to dots toward
    its edges, swell when a slow wave passes and when the pointer is near
  - a blob under the pointer that bridges pills and letters like liquid
*/
const fragmentShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uText;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uScroll;
  uniform float uIntro;
  uniform float uHover;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float sdCapsule(vec2 p, float h, float r) { p.y -= clamp(p.y, -h, h); return length(p) - r; }
  float vnoise(float x) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(hash(vec2(i, 7.0)), hash(vec2(i + 1.0, 7.0)), f); }

  vec2 textSize() { float w = min(uRes.x * 1.0, uRes.y * 1.62); return vec2(w, w * 0.5); }
  vec2 toText(vec2 frag, vec2 ts) { return (frag - uRes * 0.5) / ts + 0.5; }
  float inBox(vec2 uv) { return step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0); }

  // Size of the pill at a cell centre (0 = gone): band mask x clear ring x wave x pointer.
  float pillScale(vec2 c, vec2 ts, float cell) {
    vec2 uv = c / uRes;
    float band = smoothstep(0.2, 0.36, uv.y) * (1.0 - smoothstep(0.64, 0.78, uv.y));
    band *= smoothstep(0.0, 0.12, uv.x) * (1.0 - smoothstep(0.88, 1.0, uv.x)) * 0.6 + 0.4;
    vec2 tu = toText(c, ts);
    float halo = texture2D(uText, tu).g * inBox(tu);
    float clear = 1.0 - smoothstep(0.2, 0.55, halo);
    float wave = exp(-pow((uv.x * 0.8 + uv.y * 0.35 - (fract(uTime * 0.06) * 1.9 - 0.3)) * 7.0, 2.0));
    float near = exp(-length(c - uMouse) / (cell * 2.2)) * uHover;
    return band * clear * (1.0 + 0.5 * wave + 1.1 * near);
  }

  float pill(vec2 frag, vec2 id, float cell, vec2 ts) {
    vec2 c = (id + 0.5) * cell;
    float n = hash(id);
    float s = pillScale(c, ts, cell);
    float pop = smoothstep(0.0, 1.0, uIntro * 1.8 - n * 0.8);
    s *= pop * step(0.3, hash(id + 3.1));
    if (s < 0.02) return 0.0;
    vec2 lp = frag - c;
    lp = mix(lp, lp.yx, step(0.82, hash(id + 7.3)));
    float len = mix(0.02, 0.3, n) * cell * (0.75 + 0.25 * sin(uTime * 0.9 + n * 6.2831)) * min(s, 1.3);
    float d = sdCapsule(lp, len, cell * 0.15 * min(s, 1.35));
    return exp(-max(d, 0.0) / (cell * 0.07));
  }

  void main() {
    vec2 frag = vUv * uRes;
    vec2 ts = textSize();
    float cell = max(ts.y / 12.5, min(uRes.x, uRes.y) / 17.0);
    vec2 dm = frag - uMouse;
    float md = length(dm);

    // ---- letters ----
    vec2 uvT = toText(frag, ts);
    float intro = smoothstep(0.0, 1.0, uIntro);
    uvT -= dm / ts * 0.12 * exp(-md / (cell * 2.4)) * uHover;                         // bulge from pointer
    uvT += vec2(sin(uvT.y * 13.0 + uTime * 1.3), sin(uvT.x * 9.0 + uTime * 0.9)) * 0.0025; // idle ripple
    float pulse = step(fract(uTime / 6.5), 0.022);                                      // short glitch
    uvT.x += (hash(vec2(floor(uvT.y * 26.0), floor(uTime * 24.0))) - 0.5) * 0.035 * pulse;
    uvT.y -= (1.0 - intro) * (0.25 + 0.6 * vnoise(uvT.x * 18.0));                       // drip in
    uvT.y += uScroll * (0.12 + 0.55 * vnoise(uvT.x * 22.0 + 3.0));                      // drip out
    float t = texture2D(uText, uvT).r * inBox(uvT) * (1.0 - uScroll * 0.85);

    // ---- pills (this cell + neighbours, so the field stays continuous) ----
    vec2 id = floor(frag / cell);
    float p = 0.0;
    for (int y = -1; y <= 1; y++)
      for (int x = -1; x <= 1; x++)
        p += pill(frag, id + vec2(float(x), float(y)), cell, ts);

    // ---- pointer blob ----
    float m = exp(-md / (cell * 0.9)) * uHover;

    float f = p * 0.8 + t * 1.15 + m * 0.72;
    float aa = fwidth(f) * 1.1 + 0.001;
    float ink = smoothstep(0.6 - aa, 0.6 + aa, f);
    gl_FragColor = vec4(mix(vec3(1.0), vec3(0.035), ink), 1.0);
  }
`

/** R: lightly blurred "SK" (crisp, rounded). G: wide halo for the clear ring. */
function drawGlyphs(c: HTMLCanvasElement) {
  const ctx = c.getContext('2d')!
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.globalCompositeOperation = 'lighter'
  ctx.font = `700 ${c.height * 0.84}px "Space Grotesk", system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  // Draw only the shadow (text offset far away) to get a blur that works in every browser.
  const off = 10000
  ctx.shadowOffsetX = off
  const pass = (color: string, blur: number) => {
    ctx.shadowColor = color
    ctx.shadowBlur = blur
    ctx.fillStyle = color
    ctx.fillText('SK', c.width / 2 - off, c.height * 0.54)
  }
  pass('#00ff00', 70)
  pass('#00ff00', 40)
  pass('#ff0000', 9)
}

export default function LiquidHero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const readyRef = useRef(ready)
  readyRef.current = ready

  useEffect(() => {
    const canvas = ref.current!
    const hero = canvas.parentElement!
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
    } catch {
      canvas.classList.add('no-webgl')
      return
    }
    const dpr = Math.min(window.devicePixelRatio, 2)
    renderer.setPixelRatio(dpr)

    const glyphs = document.createElement('canvas')
    glyphs.width = 1024
    glyphs.height = 512
    drawGlyphs(glyphs)
    const texture = new THREE.CanvasTexture(glyphs)
    document.fonts.load('700 100px "Space Grotesk"').then(() => {
      drawGlyphs(glyphs)
      texture.needsUpdate = true
    })

    const uniforms = {
      uText: { value: texture },
      uRes: { value: new THREE.Vector2() },
      uMouse: { value: new THREE.Vector2() },
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uIntro: { value: 0 },
      uHover: { value: 0 },
    }
    const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
    const scene = new THREE.Scene()
    scene.add(mesh)
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect()
      renderer.setSize(width, height, false)
      uniforms.uRes.value.set(width * dpr, height * dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    const target = new THREE.Vector2()
    let hover = 0
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      target.set((e.clientX - r.left) * dpr, (r.bottom - e.clientY) * dpr)
      if (hover === 0 && uniforms.uHover.value < 0.01) uniforms.uMouse.value.copy(target)
      hover = e.pointerType === 'mouse' ? 1 : 0.8
    }
    const onLeave = () => (hover = 0)
    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)

    const clock = new THREE.Clock()
    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(clock.getDelta(), 0.05)
      if (!visible) return
      uniforms.uTime.value += dt
      if (readyRef.current) uniforms.uIntro.value = Math.min(uniforms.uIntro.value + dt * 0.45, 1)
      const scroll = Math.min(window.scrollY / window.innerHeight, 1)
      uniforms.uScroll.value = scroll
      hero.style.setProperty('--hs', scroll.toFixed(3))
      uniforms.uMouse.value.lerp(target, 1 - Math.exp(-dt * 8))
      uniforms.uHover.value += (hover - uniforms.uHover.value) * (1 - Math.exp(-dt * 3))
      renderer.render(scene, camera)
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      texture.dispose()
      material.dispose()
      mesh.geometry.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas ref={ref} className="liquid" aria-hidden />
}
