/*
 * One shared three.js renderer for the 3D balls of the FIFA themes:
 * - "fifa2000": the leather panel ball in the FIFA 2000 title emblem (board: theme-r2000.js)
 * - "nl-flag":  the Dutch tricolour sphere in the FIFA 2002 overview ring (board: theme-r2002.js)
 * One WebGLRenderer, scene and orthographic camera draw offscreen; every visible canvas gets a 2D
 * copy (drawImage), so there is never more than one GL context. Each ball type is a ShaderMaterial
 * preset. Loaded lazily (import()) only when a FIFA theme is active.
 *
 * Modes:
 * - inertia (fifa2000): drag to spin, inertia exp(-1.1*dt), tap = +14 rad/s, slow idle turn,
 *   roll-in across the title after a page change.
 * - spring (nl-flag): trackball drag, release springs back to rest
 *   (torque = -K*log(q) - C*w, K=320, damping 0.5, 8ms substeps), tap = small tilt wobble.
 * One requestAnimationFrame loop, only while something moves, paused for balls that are off screen
 * (IntersectionObserver on the host title). Reduced motion: no idle turn, no roll, spring snaps back.
 */
import { CanvasTexture, Euler, Matrix4, Mesh, OrthographicCamera, Quaternion, Scene, ShaderMaterial, SphereGeometry, Vector3, WebGLRenderer } from "three"

export type BallVariant = "fifa2000" | "nl-flag" | "futsal"
export type BallMode = "inertia" | "spring"

const PX = 192
const K = 320
const C = 2 * 0.5 * Math.sqrt(K)
const IDLE = new Vector3(0.25, 1, 0.12).normalize()
const reducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

const VERTEX = `
varying vec3 vO; varying vec3 vN; varying vec3 vV;
void main(){ vO=normalize(position); vN=normalize(normalMatrix*normal);
  vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`

/* ---------- the 32 panel centres of a truncated icosahedron ---------- */
function panelCentres() {
  const p = (1 + Math.sqrt(5)) / 2
  const V = [
    [-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p],
    [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1],
  ].map((v) => new Vector3(v[0], v[1], v[2]).normalize())
  const F = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ].map((f) => new Vector3().add(V[f[0]]).add(V[f[1]]).add(V[f[2]]).normalize())
  return V.concat(F) // 0..11 = black pentagons, 12..31 = white hexagons
}

const FRAGMENT_FIFA2000 = `
uniform vec3 uC[32]; varying vec3 vO; varying vec3 vN; varying vec3 vV;
void main(){
  float d1=-2.0,d2=-2.0; int i1=0;
  for(int i=0;i<32;i++){ float d=dot(vO,uC[i]); if(d>d1){d2=d1;d1=d;i1=i;} else if(d>d2){d2=d;} }
  float gap=d1-d2;
  float seam=1.0-smoothstep(0.004,0.016,gap);
  float groove=1.0-smoothstep(0.0,0.05,gap);
  vec3 base=i1<12?vec3(0.035,0.037,0.045):vec3(0.93,0.93,0.91);
  base=mix(base,vec3(0.16,0.16,0.18),seam*0.9);
  vec3 N=normalize(vN);
  N=normalize(N+vec3(0.0,0.0,-0.35*groove));
  vec3 V=normalize(vV);
  vec3 L1=normalize(vec3(0.55,0.65,0.75));
  vec3 L2=normalize(vec3(-0.7,-0.2,0.5));
  float dif=max((dot(N,L1)+0.25)/1.25,0.0);
  float fil=max(dot(N,L2),0.0)*0.22;
  float hemi=0.5+0.5*N.y;
  vec3 amb=mix(vec3(0.16,0.15,0.17),vec3(0.36,0.39,0.46),hemi);
  vec3 H=normalize(L1+V);
  float gloss=i1<12?0.75:1.0;
  float sp=pow(max(dot(N,H),0.0),70.0)*1.25*gloss*(1.0-seam*0.8);
  float sp2=pow(max(dot(N,H),0.0),12.0)*0.18*gloss;
  float rim=pow(1.0-max(dot(N,V),0.0),3.0)*0.38;
  vec3 col=base*(amb+dif*vec3(1.0,0.98,0.95)+fil*vec3(0.75,0.82,1.0))+vec3(sp+sp2)+rim*vec3(0.7,0.78,0.95);
  col*=1.0-0.18*groove;
  gl_FragColor=vec4(pow(col,vec3(0.92)),1.0);
}`

// #AE1C28 / #FFFFFF / #21468B in linear space; bands of latitude in object space, lighting in view space.
const FRAGMENT_NL_FLAG = `
varying vec3 vO; varying vec3 vN; varying vec3 vV;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){
  float t=1.0/3.0, aa=0.006;
  vec3 red=lin(vec3(0.682,0.110,0.157)), wht=lin(vec3(1.0)), blu=lin(vec3(0.129,0.275,0.545));
  vec3 base=mix(blu,wht,smoothstep(-t-aa,-t+aa,vO.y));
  base=mix(base,red,smoothstep(t-aa,t+aa,vO.y));
  vec3 N=normalize(vN), V=normalize(vV);
  vec3 L=normalize(vec3(-0.45,0.6,0.75));
  vec3 F=normalize(vec3(0.6,-0.35,0.5));
  float dif=max(dot(N,L),0.0);
  float wrap=max((dot(N,L)+0.35)/1.35,0.0);
  float fil=max(dot(N,F),0.0)*0.12;
  vec3 H=normalize(L+V);
  float sp=pow(max(dot(N,H),0.0),90.0)*1.5;
  float sh=pow(max(dot(N,H),0.0),14.0)*0.16;
  float rim=pow(1.0-max(dot(N,V),0.0),3.0);
  vec3 col=base*(0.12+0.78*wrap+0.12*dif+fil)+vec3(sp+sh)+rim*vec3(0.30,0.34,0.45)*0.6;
  col*=mix(0.72,1.0,smoothstep(-0.9,0.4,dot(N,L)));
  gl_FragColor=vec4(pow(col,vec3(1.0/2.2)),1.0);
}`


/* ---------- futsal ball of the app icon: white, light-blue pentagons, ZAALVOETBALBAZEN printed across two white hexagons, clear coat ---------- */
const FRAGMENT_FUTSAL = `
uniform vec3 uC[32]; uniform sampler2D uT; uniform vec3 uD; uniform vec3 uU; uniform vec3 uV; uniform float uS;
varying vec3 vO; varying vec3 vN; varying vec3 vV;
void main(){
  float d1=-2.0,d2=-2.0; int i1=0,i2=0;
  for(int i=0;i<32;i++){ float d=dot(vO,uC[i]); if(d>d1){d2=d1;i2=i1;d1=d;i1=i;} else if(d>d2){d2=d;i2=i;} }
  float gap=d1-d2;
  float seam=1.0-smoothstep(0.003,0.012,gap);
  float groove=1.0-smoothstep(0.0,0.04,gap);
  vec3 white=vec3(0.95,0.95,0.93);
  vec3 base;
  if(i1<12){ base=mix(vec3(0.35,0.455,0.50),vec3(0.46,0.80,0.87),smoothstep(0.0,0.22,gap)); }
  else { base=white; if(i2<12){ base=mix(vec3(0.66,0.69,0.71),white,smoothstep(0.0,0.07,gap)); } }
  base=mix(base,vec3(0.35,0.37,0.40),seam*0.8);
  float ink=0.0;
  if(dot(vO,uD)>0.2){
    vec2 uv=vec2(dot(vO,uU),dot(vO,uV))/uS*0.5+0.5;
    if(i1>=12&&uv.x>0.0&&uv.x<1.0&&uv.y>0.0&&uv.y<1.0){ vec4 tx=texture2D(uT,uv); ink=tx.a; base=mix(base,tx.rgb,tx.a*(i2<12?smoothstep(0.004,0.02,gap):1.0)); }
  }
  vec3 N=normalize(vN);
  N=normalize(N+vec3(0.0,0.0,-0.3*groove));
  vec3 V=normalize(vV);
  vec3 L1=normalize(vec3(0.55,0.65,0.75));
  vec3 L2=normalize(vec3(-0.7,-0.2,0.5));
  float dif=max((dot(N,L1)+0.25)/1.25,0.0);
  float fil=max(dot(N,L2),0.0)*0.22;
  float hemi=0.5+0.5*N.y;
  vec3 amb=mix(vec3(0.16,0.15,0.17),vec3(0.36,0.39,0.46),hemi);
  vec3 H=normalize(L1+V);
  vec3 R=reflect(-V,N);
  float fr=0.04+0.96*pow(1.0-max(dot(N,V),0.0),5.0);
  float strips=smoothstep(0.25,0.55,R.y)*smoothstep(0.72,0.86,abs(sin(R.x*6.0+0.6)))*smoothstep(-0.2,0.4,R.z);
  vec3 env=mix(vec3(0.10,0.12,0.14),vec3(0.55,0.58,0.62),smoothstep(-0.3,0.4,R.y))+strips*vec3(1.6,1.55,1.45);
  float coat=(1.0-seam*0.9)*(1.0-groove*0.6)*(1.0-ink*0.75);
  float sp=pow(max(dot(N,H),0.0),260.0)*2.2*coat;
  float sp2=pow(max(dot(N,H),0.0),30.0)*0.12;
  float rim=pow(1.0-max(dot(N,V),0.0),3.0)*0.22;
  vec3 col=base*(amb+dif*vec3(1.0,0.98,0.95)+fil*vec3(0.75,0.82,1.0))+vec3(sp+sp2)+rim*vec3(0.7,0.78,0.95);
  col=mix(col,env,fr*0.55*coat)+env*0.10*coat*strips;
  col*=1.0-0.15*groove;
  gl_FragColor=vec4(pow(col,vec3(0.92)),1.0);
}`

/** The two neighbouring white hexagons the name is printed across, and a frame (U along the text, V up, D out). */
function futsalDecal() {
  const pc = panelCentres()
  let best = -2
  let h1 = pc[12]
  let h2 = pc[13]
  for (let i = 12; i < 32; i++)
    for (let j = i + 1; j < 32; j++) {
      const d = pc[i].dot(pc[j])
      if (d > best) [best, h1, h2] = [d, pc[i], pc[j]]
    }
  const D = h1.clone().add(h2).normalize()
  const U = h2.clone().sub(h1)
  U.sub(D.clone().multiplyScalar(U.dot(D))).normalize()
  const V = new Vector3().crossVectors(D, U).normalize()
  return { D, U, V, half: Math.abs(h1.dot(U)) }
}

/** ZAALVOETBALBAZEN in black block letters (Exo 2 heavy, narrowed); redrawn once the web font has loaded. */
function futsalText(): CanvasTexture {
  const c = document.createElement("canvas")
  c.width = c.height = 1024
  const tex = new CanvasTexture(c)
  const paint = () => {
    const x = c.getContext("2d")
    if (!x) return
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-exo2").trim() || "system-ui"
    const word = "ZAALVOETBALBAZEN"
    x.clearRect(0, 0, 1024, 1024)
    x.fillStyle = "#111"
    x.textAlign = "center"
    x.textBaseline = "middle"
    let size = 200
    x.font = `900 ${size}px ${family}`
    while (x.measureText(word).width * 0.72 > 950 && size > 20) x.font = `900 ${(size -= 4)}px ${family}`
    x.save()
    x.translate(512, 512)
    x.scale(0.72, 1.55)
    x.fillText(word, 0, 0)
    x.restore()
    tex.needsUpdate = true
  }
  paint()
  document.fonts?.ready.then(paint)
  return tex
}

const PRESETS: Record<BallVariant, { extent: number; rest: () => Quaternion; material: () => ShaderMaterial }> = {
  fifa2000: {
    extent: 1.02,
    rest: () => new Quaternion().setFromEuler(new Euler(0.35, -0.5, 0.15)),
    material: () => new ShaderMaterial({ uniforms: { uC: { value: panelCentres() } }, vertexShader: VERTEX, fragmentShader: FRAGMENT_FIFA2000 }),
  },
  futsal: {
    extent: 1.02,
    // the printed name faces you, slightly turned so you see it is a ball
    rest: () => {
      const { D, U, V } = futsalDecal()
      const face = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(U, V, D).invert())
      return new Quaternion().setFromEuler(new Euler(-0.08, 0.12, 0)).multiply(face)
    },
    material: () => {
      const { D, U, V, half } = futsalDecal()
      return new ShaderMaterial({
        uniforms: { uC: { value: panelCentres() }, uT: { value: futsalText() }, uD: { value: D }, uU: { value: U }, uV: { value: V }, uS: { value: half * 1.75 } },
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT_FUTSAL,
      })
    },
  },
  "nl-flag": {
    extent: 1.01,
    rest: () => new Quaternion(),
    material: () => new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT_NL_FLAG }),
  },
}

/* ---------- the single renderer ---------- */
let gl: WebGLRenderer | null | undefined
let scene: Scene
let cam: OrthographicCamera
let ball: Mesh
const materials: Partial<Record<BallVariant, ShaderMaterial>> = {}

function renderer(): WebGLRenderer | null {
  if (gl !== undefined) return gl
  try {
    gl = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
    if (!gl.getContext()) throw new Error("no WebGL context")
  } catch {
    gl = null
    return gl
  }
  gl.setPixelRatio(1)
  gl.setSize(PX, PX, false)
  gl.setClearColor(0x000000, 0)
  scene = new Scene()
  cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10)
  cam.position.z = 3
  ball = new Mesh(new SphereGeometry(1, 96, 64))
  scene.add(ball)
  return gl
}

function draw(variant: BallVariant, q: Quaternion, canvas: HTMLCanvasElement) {
  if (!gl) return
  const preset = PRESETS[variant]
  ball.material = materials[variant] ||= preset.material()
  if (cam.right !== preset.extent) {
    cam.left = cam.bottom = -preset.extent
    cam.right = cam.top = preset.extent
    cam.updateProjectionMatrix()
  }
  ball.quaternion.copy(q)
  const w = Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1)) || 104
  if (canvas.width !== w) {
    canvas.width = w
    canvas.height = w
  }
  gl.render(scene, cam)
  const c = canvas.getContext("2d")
  if (!c) return
  c.clearRect(0, 0, w, w)
  c.drawImage(gl.domElement, 0, 0, w, w)
}

/* ---------- per-ball state, kept across re-renders by key ---------- */
type Drag = { x: number; y: number; x0: number; y0: number; t0: number; t: number }
type State = { q: Quaternion; w: Vector3; roll: { t0: number; from: number; dur: number } | null; drag: Drag | null }
type Ball = {
  variant: BallVariant; mode: BallMode; wrap: HTMLElement; canvas: HTMLCanvasElement; host: HTMLElement; s: State; dirty: boolean
  /** Idle spin stops at this time (ms); null = spins as long as it is visible. */
  spinUntil: number | null
  /** Roll-in fades: invisible outside its spot, fully opaque once 10% of the ball is in it. */
  fadeRoll: boolean
  /** Easing back to the rest pose after the idle spin. */
  settle: { t0: number; from: Quaternion; to: Quaternion } | null
}

const states: Record<string, State> = {}
const live = new Set<Ball>()
const visible = new Set<Ball>()
let raf = 0
let last = 0

const io =
  typeof window !== "undefined" && "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          live.forEach((b) => {
            if (b.host !== e.target) return
            if (e.isIntersecting) visible.add(b)
            else visible.delete(b)
          })
        })
        kick()
      })
    : null

export type AttachOptions = {
  variant: BallVariant
  mode: BallMode
  key: string
  /** Class added to the host (the title) while the 3D ball is live, to hide the CSS fallback. */
  hostClass: string
  /** Direction of the page change that just happened (inertia mode rolls in). */
  roll?: "fwd" | "back" | null
  /** Seconds of idle spin before the ball comes to rest (facing its rest pose) and stops drawing. Omit = keeps spinning. */
  spinFor?: number
  /** Fade with the roll-in: the ball is see-through outside its spot and solid as soon as 10% of it is in (Glas: rolling into its well). */
  fadeRoll?: boolean
}

/**
 * Attach a 3D ball to a wrapper element (inside a page title). Adds a canvas to the wrapper.
 * Returns a cleanup function, or null when WebGL is not available (the CSS fallback stays).
 */
export function attachBall(wrap: HTMLElement, { variant, mode, key, hostClass, roll, spinFor, fadeRoll = false }: AttachOptions): (() => void) | null {
  if (!renderer()) return null
  const host = wrap.parentElement
  if (!host) return null
  const canvas = document.createElement("canvas")
  wrap.appendChild(canvas)
  host.classList.add(hostClass)
  const s = (states[`${variant}|${key}`] ||= { q: PRESETS[variant].rest(), w: new Vector3(), roll: null, drag: null })
  if (mode === "inertia" && !reducedMotion()) {
    if (roll === "fwd") s.roll = { t0: performance.now(), from: 300, dur: 1150 }
    else if (roll === "back") s.roll = { t0: performance.now(), from: -90, dur: 900 }
  }
  const spinUntil = spinFor === undefined ? null : performance.now() + spinFor * 1000
  const b: Ball = { variant, mode, wrap, canvas, host, s, dirty: true, spinUntil, settle: null, fadeRoll }
  if (fadeRoll && s.roll) {
    wrap.style.opacity = "0" // no flash at its spot before the first frame
    // The page itself fades in when you arrive; rolling in during that fade makes the ball see-through.
    // So wait until the page's own enter animation is done, then roll in on a solid page.
    const running = (host.closest("main")?.getAnimations() ?? []).filter((a) => a.playState === "running")
    if (running.length) {
      const r = s.roll
      r.t0 = Infinity
      Promise.all(running.map((a) => a.finished.catch(() => undefined))).then(() => {
        r.t0 = performance.now()
        kick()
      })
    }
  }
  const unbind = bindPointer(b)
  live.add(b)
  if (io) io.observe(host) // observe the title, not the moving ball
  else visible.add(b)
  kick()
  return () => {
    unbind()
    live.delete(b)
    visible.delete(b)
    io?.unobserve(host)
    host.classList.remove(hostClass)
    canvas.remove()
    wrap.style.transform = ""
    wrap.style.opacity = ""
  }
}

/* ---------- pointer: drag to spin, tap ---------- */
function bindPointer(b: Ball) {
  const { wrap, s } = b
  const down = (e: PointerEvent) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      wrap.setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    const now = performance.now()
    s.drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: now, t: now }
    s.w.set(0, 0, 0)
    wrap.classList.add(b.mode === "spring" ? "drag" : "grab")
    kick()
  }
  const move = (e: PointerEvent) => {
    const d = s.drag
    if (!d) return
    e.stopPropagation()
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    const now = performance.now()
    const dt = Math.max(8, now - d.t) / 1000
    const r = b.canvas.clientWidth / 2 || 26
    const len = Math.hypot(dx, dy)
    if (len > 0) {
      const axis = new Vector3(dy, dx, 0).normalize()
      const ang = len / r
      s.q.premultiply(new Quaternion().setFromAxisAngle(axis, ang)).normalize()
      s.w.lerp(axis.multiplyScalar(ang / dt), 0.5)
    }
    d.x = e.clientX
    d.y = e.clientY
    d.t = now
    kick()
  }
  const up = (e: PointerEvent) => {
    const d = s.drag
    if (!d) return
    e.stopPropagation()
    s.drag = null
    wrap.classList.remove("grab", "drag")
    const moved = Math.hypot(e.clientX - d.x0, e.clientY - d.y0)
    const now = performance.now()
    if (b.mode === "spring") {
      if (reducedMotion()) {
        s.q.identity()
        s.w.set(0, 0, 0)
      } else if (moved < 5 && now - d.t0 < 300) s.w.set(0.9, 0, 0.6).multiplyScalar(7) // tap = small wobble
      else if (now - d.t > 90) s.w.multiplyScalar(0.2)
      if (s.w.length() > 25) s.w.setLength(25)
    } else {
      if (moved < 5 && now - d.t0 < 260) s.w.add(new Vector3(0.35, 1, 0.1).normalize().multiplyScalar(14)) // tap = quick spin
      if (now - d.t > 90) s.w.multiplyScalar(0.2) // held still before release: little inertia
      if (s.w.length() > 40) s.w.setLength(40)
    }
    b.dirty = true
    kick()
  }
  const stop = (e: Event) => e.stopPropagation()
  wrap.addEventListener("pointerdown", down)
  wrap.addEventListener("pointermove", move)
  wrap.addEventListener("pointerup", up)
  wrap.addEventListener("pointercancel", up)
  ;["click", "mousedown", "touchstart"].forEach((t) => wrap.addEventListener(t, stop, { passive: true }))
  return () => {
    wrap.removeEventListener("pointerdown", down)
    wrap.removeEventListener("pointermove", move)
    wrap.removeEventListener("pointerup", up)
    wrap.removeEventListener("pointercancel", up)
    ;["click", "mousedown", "touchstart"].forEach((t) => wrap.removeEventListener(t, stop))
  }
}

/* ---------- physics ---------- */
const lg = new Vector3()
const tq = new Vector3()
const dq = new Quaternion()
const qRoll = new Quaternion()
const qDraw = new Quaternion()
const Z = new Vector3(0, 0, 1)
const ease = (t: number) => 1 - Math.pow(1 - t, 3)

function logq(q: Quaternion, out: Vector3) {
  let { w, x, y, z } = q
  if (w < 0) {
    w = -w
    x = -x
    y = -y
    z = -z
  }
  const s = Math.sqrt(x * x + y * y + z * z)
  if (s < 1e-6) return out.set(0, 0, 0)
  const a = 2 * Math.atan2(s, w)
  return out.set((x / s) * a, (y / s) * a, (z / s) * a)
}

/** Advances one ball; returns true while it still moves. */
function step(b: Ball, dt: number, now: number): boolean {
  const { s } = b
  if (s.drag) return true
  let moving = false
  if (b.mode === "spring") {
    logq(s.q, lg)
    if (lg.lengthSq() > 1e-7 || s.w.lengthSq() > 1e-5) {
      const steps = Math.max(1, Math.ceil(dt / 0.008))
      const h = dt / steps
      for (let i = 0; i < steps; i++) {
        logq(s.q, lg)
        tq.copy(lg).multiplyScalar(-K).addScaledVector(s.w, -C)
        s.w.addScaledVector(tq, h)
        const a = s.w.length() * h
        if (a > 0) s.q.premultiply(dq.setFromAxisAngle(tq.copy(s.w).normalize(), a)).normalize()
      }
      moving = true
    } else if (lg.lengthSq() > 0 || s.w.lengthSq() > 0) {
      s.q.identity()
      s.w.set(0, 0, 0)
      moving = true
    }
    return moving
  }
  if (s.w.lengthSq() > 1e-6) {
    s.q.premultiply(new Quaternion().setFromAxisAngle(s.w.clone().normalize(), s.w.length() * dt))
    s.w.multiplyScalar(Math.exp(-dt * 1.1))
    moving = true
  }
  const spinning = b.spinUntil === null || now < b.spinUntil
  if (!reducedMotion() && spinning) {
    s.q.premultiply(new Quaternion().setFromAxisAngle(IDLE, 0.55 * dt))
    moving = true
  }
  // Spin time is up: glide back to the rest pose, then stop drawing (no battery use while it lies still)
  if (b.spinUntil !== null && !spinning) {
    if (s.w.lengthSq() > 1e-3) b.settle = null // a flick takes over; it stops by itself
    else if (b.spinUntil > 0 && !b.settle) {
      b.settle = { t0: now, from: s.q.clone(), to: PRESETS[b.variant].rest() }
      b.spinUntil = 0
    }
    if (b.settle) {
      const t = Math.min(1, (now - b.settle.t0) / 1200)
      s.q.slerpQuaternions(b.settle.from, b.settle.to, ease(t))
      if (t >= 1) b.settle = null
      moving = true
    }
  }
  if (s.roll) {
    const t = (now - s.roll.t0) / s.roll.dur
    if (t >= 1) {
      s.roll = null
      b.wrap.style.transform = ""
      b.wrap.style.opacity = ""
    } else moving = true
  }
  return moving
}

function frame(now: number) {
  raf = 0
  const dt = Math.min(0.032, (now - (last || now)) / 1000)
  last = now
  let busy = false
  visible.forEach((b) => {
    if (!b.canvas.isConnected) return
    const moving = step(b, dt, now)
    if (!moving && !b.dirty) return
    b.dirty = false
    busy = busy || moving
    // roll-in across the title (inertia mode)
    let ang = 0
    if (b.s.roll) {
      const x = b.s.roll.from * (1 - ease(Math.max(0, (now - b.s.roll.t0) / b.s.roll.dur)))
      b.wrap.style.transform = `translateX(${x.toFixed(1)}px)`
      if (b.fadeRoll) {
        // share of the ball that is in its spot: 0 = still outside, 1 = home; solid from 10%
        const inside = Math.max(0, 1 - Math.abs(x) / (b.wrap.clientWidth || 40))
        b.wrap.style.opacity = Math.min(1, inside / 0.1).toFixed(2)
      }
      ang = -x / (b.wrap.clientWidth / 2 || 26)
    }
    qRoll.setFromAxisAngle(Z, ang)
    draw(b.variant, qDraw.copy(qRoll).multiply(b.s.q), b.canvas)
  })
  if (busy && visible.size) raf = requestAnimationFrame(frame)
  else last = 0
}

function kick() {
  if (!raf && visible.size) raf = requestAnimationFrame(frame)
}
