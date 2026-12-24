/** The opening: a bright curved room with our five films standing in it. As you scroll, each film widens and glides onto its
 *  screen out at sea, and the room opens from the horizon. Everything is measured in CSS pixels at the middle of the wall. */
import type { Sea } from './sea';
import { density, fast, governor, wake } from './smooth';

/** What the room and the sea need to know about each other. */
export const stage: { sea: Sea | null; covered: boolean; paused: boolean } = { sea: null, covered: false, paused: false };

/** The loading screen reads how much of each film has arrived, then says when the films may rise. */
let begin: (() => void) | null = null, free = false;
export const opening = { parts: (): number[] => [], start: () => { free = true; begin?.(); } };

export interface Room { to(p: number): void; point(x: number): void; hit(x: number, y: number): number; hover(i: number): void; run(on: boolean): void; dispose(): void }

const PANEL_V = `attribute vec2 g;varying vec2 v;uniform float s,w,h,R,D,cx,floorY,eye,lift,flip,go;uniform vec2 view;uniform vec3 c0,c1,c2,c3;
void main(){v=g;float a=(s+(g.x-.5)*w)/R;float X=R*sin(a),Z=R*(1.-cos(a));float up=(1.-g.y)*h+3.+lift;float Y=floorY+(flip>.5?up:-up);
 float q=(D-Z)/D;float x=(X-cx)/q+cx,y=(Y-eye)/q+eye;vec3 room=vec3(x/view.x*2.*q,(1.-y/view.y*2.)*q,q);
 vec3 sea=mix(mix(c0,c1,g.x),mix(c2,c3,g.x),g.y);vec3 p=mix(room,sea,go);gl_Position=vec4(p.xy,0.,p.z);}`;
const PANEL_F = `precision highp float;varying vec2 v;uniform sampler2D ta,tb;uniform float w,h,ra,rb,m,flip,zoom,show;
vec2 fit(vec2 u,float r){float p=w/h;u-=.5;u*=p>r?vec2(1.,r/p):vec2(p/r,1.);return u/zoom+.5;}
vec3 pic(vec2 u){return mix(texture2D(ta,fit(u,ra)).rgb,texture2D(tb,fit(u,rb)).rgb,m);}
void main(){vec2 p=abs((v-.5)*vec2(w,h))-vec2(w,h)*.5+7.;float d=length(max(p,0.))+min(max(p.x,p.y),0.)-7.;float edge=1.-smoothstep(-1.,.6,d);
 vec3 c;float a=edge;
 if(flip>.5){float f=1.-v.y;float b=.004+f*.05;c=vec3(0.);for(int i=-3;i<=3;i++){float o=float(i)*b*.33;c+=pic(vec2(v.x+o,v.y+o*.4))+pic(vec2(v.x-o*.5,v.y+o));}c/=14.;a=.34*pow(max(1.-f*1.9,0.),1.7)*smoothstep(0.,.05,min(v.x,1.-v.x)+.01);}
 else{c=pic(v);c+=vec3(.05)*pow(1.-v.y,3.)*(1.-m);}
 gl_FragColor=vec4(c*a*show,a*show);}`;
const WALL_V = 'attribute vec2 g;varying vec2 v;void main(){v=g;gl_Position=vec4(g*2.-1.,0.,1.);}';
// "open" pulls the wall up and the floor down, away from the horizon, with a soft uneven edge.
const WALL_F = `precision highp float;varying vec2 v;uniform vec3 room;uniform float line,r,t,open;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){float y=1.-v.y;vec2 q=vec2((v.x-.5)*r,y-line*.55);float light=exp(-dot(q,q)*1.5);
 float f=smoothstep(line-.05,line+.10,y);vec3 c=room*mix(.97,1.03,f);c=mix(c,vec3(1.),light*.20*(1.-f*.4));c*=1.-.10*smoothstep(line+.02,1.25,y);
 c+=(hash(v*917.+t)-.5)*.012;
 float far=y<line?(line-y)/line:(y-line)/(1.-line);far+=.035*sin(v.x*7.+open*5.)+.02*sin(v.x*17.-open*8.);
 float a=open<=0.?1.:smoothstep(open*1.75-.6,open*1.75,far);
 gl_FragColor=vec4(c*a,a);}`;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (t: number) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const SKY: [number, number, number] = [0.62, 0.79, 0.96];

export function createRoom(canvas: HTMLCanvasElement, films: string[], onReady: () => void): Room | null {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
    }
    gl.bindAttribLocation(p, 0, 'g'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const seen: Record<string, WebGLUniformLocation | null> = {};
    return { p, u: (n: string) => (n in seen ? seen[n] : (seen[n] = gl.getUniformLocation(p, n))) };
  };
  const wall = program(WALL_V, WALL_F), panel = program(PANEL_V, PANEL_F);
  if (!wall || !panel) return null;
  const N = 40, grid: number[] = [];
  for (let i = 0; i <= N; i++) grid.push(i / N, 0, i / N, 1);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

  const phone = matchMedia('(max-width: 700px)').matches;
  const texture = () => {
    const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([40, 34, 48]));
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    return t;
  };
  const put = (t: WebGLTexture, src: TexImageSource) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); };
  let dead = false, ready = 0, begun = 0;
  const rise = () => { if (free && !begun && ready === films.length && !dead) { begun = performance.now(); onReady(); } };
  begin = rise;
  const all = films.map((id, i) => {
    const o = { id, i, ta: texture(), tb: texture(), own: null as HTMLVideoElement | null, seenA: -1, seenB: -1, s: 0, w: 1, h: 1, big: 0, lift: 0, go: 0 };
    const im = new Image(), done = () => { ready++; rise(); };
    im.onload = () => { if (!dead && o.seenA < 0) put(o.ta, im); done(); };
    im.onerror = done;
    im.src = `/film/${id}-tall.webp`;
    return o;
  });

  const upright = () => !!stage.sea?.tall;
  /** On upright screens the sea shows the same films, so the room borrows its players instead of running five more. */
  const film = (f: (typeof all)[number]) => {
    if (upright()) return stage.sea!.clip(f.i);
    if (!f.own) { const v = f.own = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = `/film/${f.id}-${phone ? 'phone' : fast() ? 'tall' : 'tall-lite'}.mp4`; }
    return f.own;
  };

  // A film counts as arrived once it can play without stopping, or its first two seconds are here
  opening.parts = () => all.map((f) => {
    const v = film(f), have = v.buffered.length ? v.buffered.end(v.buffered.length - 1) / Math.min(2, v.duration || 2) : 0;
    return v.readyState > 3 || v.error ? 1 : Math.min(v.readyState > 2 ? 1 : 0.9, Math.max(have, v.readyState * 0.15));
  });

  const pace = governor(0.6, () => size());
  let W = 1, H = 1, on = false, raf = 0, last = 0, target = 0, p = 0, mx = 0, ex = 0, hot = -1;
  let R = 1, D = 1, floorY = 0, eye = 0, cx = 0;
  const size = () => {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    const k = density(W, H, 2, 5.2e6) * pace.q;
    canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
  };
  const ro = new ResizeObserver(size); ro.observe(canvas); size();

  const place = (now: number) => {
    const top = phone ? 70 : 74;
    const h0 = phone ? H * 0.4 : Math.min(H * 0.47, W * 0.36, H * 0.6 - 84), w0 = phone ? h0 * 0.58 : Math.min(h0 * 0.58, W * 0.155), g0 = phone ? 10 : W * 0.012;
    R = phone ? W * 1.5 : W * 0.74; D = phone ? W * 1.8 : W * 0.66;
    floorY = phone ? top + H * 0.5 : H * 0.6;
    eye = floorY - h0 * (phone ? 0.5 : 0.42);
    let x = 0; const mid: number[] = [];
    all.forEach((f, i) => {
      f.big += ((hot === i && p < 0.02 ? 1 : 0) - f.big) * 0.12;
      f.h = h0 * (1 + f.big * 0.05); f.w = w0 * (1 + f.big * 0.28);
      x += f.w / 2; mid[i] = x; x += f.w / 2 + g0;
      f.go = soft((p - 0.03 - Math.abs(i - 2) * 0.03) / 0.42); // The middle film leaves first
    });
    const centre = (mid[0] - all[0].w / 2 + mid[4] + all[4].w / 2) / 2, drift = phone ? Math.sin(now / 5200) * (w0 + g0) * 1.35 : 0;
    all.forEach((f, i) => {
      f.s = mid[i] - centre - drift;
      const t = begun ? (now - begun) / 1000 - 0.1 - Math.abs(i - 2) * 0.13 : 0;
      f.lift = -Math.pow(1 - clamp(t / 1.25), 4) * (h0 + 40);
    });
    cx = ex * (phone ? 0 : 34);
  };

  // Borrowed players belong to the sea as soon as it is drawing
  const playAll = (yes: boolean) => all.forEach((f) => { if (yes || !upright() || stage.covered) wake(film(f), yes); });
  const seen = (f: (typeof all)[number]) => p > 0.015 || (project(f.s + f.w / 2, 0)[0] > -20 && project(f.s - f.w / 2, 0)[0] < W + 20);
  const feed = () => {
    playAll(on && p < 0.8);
    for (const f of all) {
      const own = film(f);
      if (own.readyState > 1 && own.currentTime !== f.seenA && seen(f)) { f.seenA = own.currentTime; put(f.ta, own); }
      if (upright()) continue;
      // The same frames the sea is showing, so a film does not change when it lands
      const v = stage.sea?.clip(f.i);
      if (v && v.readyState > 1 && v.currentTime !== f.seenB && (p > 0.01 || f.seenB < 0)) { f.seenB = v.currentTime; put(f.tb, v); }
    }
  };

  const draw = (now: number) => {
    if (dead || !on) return;
    raf = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000); pace.tick(now - last); last = now;
    if (stage.paused) { playAll(false); return; }
    p += (target - p) * (1 - Math.exp(-dt * 9)); if (Math.abs(target - p) < 1e-4) p = target;
    ex += (mx - ex) * (1 - Math.exp(-dt * 4));
    stage.covered = !free || (ready === films.length && p < 0.015);
    place(now); feed();
    const view = stage.sea?.screens(), open = clamp((p - 0.33) / 0.5), leave = 1 - soft((p - 0.84) / 0.15);
    const line = mix(floorY, view ? view.horizon : floorY, soft((p - 0.03) / 0.42));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (open < 1) {
      gl.useProgram(wall.p);
      gl.uniform3fv(wall.u('room'), SKY); gl.uniform1f(wall.u('line'), line / H); gl.uniform1f(wall.u('r'), W / H); gl.uniform1f(wall.u('t'), now % 1000); gl.uniform1f(wall.u('open'), open);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, grid.length / 2);
    }
    if (leave <= 0) return;
    gl.useProgram(panel.p);
    const one = (n: string, x: number) => gl.uniform1f(panel.u(n), x);
    gl.uniform2f(panel.u('view'), W, H); gl.uniform1i(panel.u('ta'), 0); gl.uniform1i(panel.u('tb'), 1);
    one('R', R); one('D', D); one('floorY', floorY); one('eye', eye); one('cx', cx); one('ra', 692 / 1152); one('rb', view?.ratio ?? 1);
    gl.enable(gl.SCISSOR_TEST);
    for (const flip of [1, 0]) for (const f of all) {
      const go = view ? f.go : 0, fade = flip ? 1 - soft(p / 0.3) : leave;
      if (fade <= 0) continue;
      if (view) { // Corners come from the sea in its own height, which can be taller than ours on phones
        const box = view.films[f.i].map(([x, y, w]) => [x, w - (w - y) * view.height / H, w]);
        box.forEach((c, n) => gl.uniform3fv(panel.u(`c${n}`), c));
        const px = (c: number[]) => [c[0] / c[2] * W / 2, c[1] / c[2] * H / 2], [a, b, d] = [px(box[0]), px(box[1]), px(box[2])];
        one('w', mix(f.w, Math.hypot(a[0] - b[0], a[1] - b[1]), go)); one('h', mix(f.h, Math.hypot(a[0] - d[0], a[1] - d[1]), go));
      } else { one('w', f.w); one('h', f.h); }
      one('flip', flip); one('s', f.s); one('lift', f.lift); one('go', flip ? 0 : go);
      if (flip) { one('w', f.w); one('h', f.h); }
      one('m', f.seenB >= 0 || upright() ? soft((go - 0.1) / 0.6) : 0); one('zoom', 1 + f.big * 0.05); one('show', fade);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, upright() ? f.ta : f.tb); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, f.ta);
      // Films rise out of the floor, so nothing is drawn below it while they do.
      const k = canvas.height / H;
      if (flip) gl.scissor(0, 0, canvas.width, Math.max(0, Math.round((H - floorY) * k))); else gl.scissor(0, f.lift < -1 && go < 0.01 ? Math.max(0, Math.round((H - floorY) * k)) : 0, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, grid.length / 2);
    }
    gl.disable(gl.SCISSOR_TEST);
  };

  const project = (s: number, up: number) => {
    const an = s / R, q = (D - R * (1 - Math.cos(an))) / D;
    return [(R * Math.sin(an) - cx) / q + cx + W / 2, (floorY - up - eye) / q + eye];
  };
  return {
    to: (x) => { target = x; },
    point: (x) => { mx = x; },
    hover: (i) => { hot = i; },
    hit: (x, y) => {
      for (const f of all) {
        const [l, t] = project(f.s - f.w / 2, f.h), [r] = project(f.s + f.w / 2, f.h), [, b] = project(f.s, 0);
        if (x > l && x < r && y > t && y < b) return f.i;
      }
      return -1;
    },
    run: (yes) => {
      if (yes === on) return;
      on = yes; cancelAnimationFrame(raf);
      if (on) { last = performance.now(); raf = requestAnimationFrame(draw); } else { playAll(false); stage.covered = false; }
    },
    dispose: () => {
      dead = true; on = false; if (begin === rise) { begin = null; opening.parts = () => []; } stage.covered = false; cancelAnimationFrame(raf); ro.disconnect();
      all.forEach((f) => { if (f.own) { f.own.pause(); f.own.removeAttribute('src'); f.own.load(); } gl.deleteTexture(f.ta); gl.deleteTexture(f.tb); });
    },
  };
}
