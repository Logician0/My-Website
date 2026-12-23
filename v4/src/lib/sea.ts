import { density, fast, governor, wake } from './smooth';
/** One endless shot over a sea. Five films stand in the water, the camera flies between them and a day goes by.
 *  Everything is traced in a single shader, so the water reflects the films, the letters and the sky for real. */

type V3 = [number, number, number];
export interface Shot { x: number; y: number; z: number; yaw: number; pitch: number; zen: V3; mid: V3; hor: V3; deep: V3; sun: V3; sunC: V3; lit: V3; dim: V3; cover: number; stars: number; glow: number; title: number }
/** Where the five screens stand on the picture: corners (top left, top right, bottom left, bottom right) as x, y, depth. */
export interface Screens { films: V3[][]; horizon: number; height: number; ratio: number }
export interface Sea {
  /** True when the screens show upright films, the same ones as in the room. */
  tall: boolean; screens(): Screens; clip(i: number): HTMLVideoElement; play(a: string, b: string, t: number): void; point(x: number, y: number): void; hit(x: number, y: number): number; run(on: boolean): void; dispose(): void }

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform vec2 view; uniform vec3 ro, fw, rt, up; uniform float vf, time, pix;
uniform vec3 zen, mid, hor, deep, sun, sunC, lit, dim; uniform float cover, stars, glow, titleA, full, titleY; uniform int act;
uniform vec3 sc[5]; uniform vec2 sr[5]; uniform vec3 tint[5]; uniform vec2 sh; uniform float base;
uniform vec4 tq; uniform vec3 fc[3]; uniform vec2 fr[3]; uniform vec2 fh[3]; uniform vec3 figT;
uniform sampler2D noise, t0, t1, t2, t3, t4, big, letters, f0, f1, f2;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}

vec3 sky(vec3 d, float soft){
  float h=max(d.y,0.);
  vec3 c=mix(hor,mid,smoothstep(0.,.2,h)); c=mix(c,zen,smoothstep(.1,.62,h));
  float s=max(dot(d,sun),0.);
  c+=sunC*(pow(s,5.)*.16+pow(s,40.)*.26+pow(s,420.)*.5);
  if(stars>.01&&soft<.5){vec2 g=vec2(atan(d.x,-d.z)*70.,d.y*95.);vec2 id=floor(g);float r=hash(id);vec2 q=fract(g)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.7;
    c+=stars*step(.86,r)*smoothstep(.09*(.4+r*.6),0.,length(q))*(.35+.65*hash(id+11.))*smoothstep(.02,.2,h)*(.75+.25*sin(time*1.7+r*90.));}
  if(cover>.01){
    vec2 p=d.xz/(h+.11)*.105+vec2(time*.0011,time*.0004); float l=soft*2.5;
    vec2 w=(textureLod(noise,p*.5+.3,l).ra-.5)*.075; p+=w;
    float n=textureLod(noise,p,l).r*.68+textureLod(noise,p*2.7+.17,l).a*.32;
    float e=1.-cover*.62; float a=smoothstep(e-.06,e+.30,n);
    vec2 q=p+normalize(sun.xz+1e-4)*.022; float m=textureLod(noise,q,l+1.).r*.68+textureLod(noise,q*2.7+.17,l+1.).a*.32;
    float li=clamp(.55+(n-m)*5.5,0.,1.);
    vec3 cc=mix(dim,lit,li)+sunC*pow(s,10.)*.35*(1.-a*.5);
    c=mix(c,cc,a*.92*smoothstep(.012,.14,h));
  }
  if(soft<.5)c+=sunC*smoothstep(.9992,.99985,s)*.45;
  return c;
}
void over(inout vec3 c, vec3 x, float a){c=mix(c,x,clamp(a,0.,1.));}
float box(vec2 p, vec2 b, float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}

/** Letters stand in the air above the films, with real thickness. */
void lettersAt(vec3 a, vec3 d, float px, bool thin, inout vec3 c){
  if(titleA<.01||d.z>-.05)return;
  int N=thin?1:9;
  for(int k=N-1;k>=0;k--){
    float t=(tq.x-float(k)*.17-a.z)/d.z; if(t<0.)continue; vec3 P=a+d*t;
    vec2 u=vec2(P.x/tq.y*.5+.5,.5-(P.y-titleY)/tq.z*.5);
    if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;
    float al=textureLod(letters,u,0.).a; if(al<.01)continue;
    vec3 face=mix(vec3(1.04),lit,.2), side=mix(mid,sunC,.6)*(.62+.2*(1.-u.y));
    over(c,k==0?face:side,al*titleA);
  }
}
#define FIG(I,T) {vec3 r=vec3(fr[I].x,0.,fr[I].y),n=vec3(-r.z,0.,r.x);float dn=dot(d,n),t=dot(fc[I]-a,n)/dn;if(t>0.&&t<tm){vec3 P=a+d*t;vec2 u=vec2(dot(P-fc[I],r)/fh[I].x,(P.y-fc[I].y)/fh[I].y);if(abs(u.x)<1.&&abs(u.y)<1.){vec4 x=textureLod(T,vec2(u.x,-u.y)*.5+.5,log2(max(t*pix*blur*float(textureSize(T,0).y)/(2.*fh[I].y),1.)));x*=smoothstep(1.,.985,abs(u.x))*smoothstep(1.,.99,abs(u.y));x.rgb*=figT;x.rgb+=sunC*.10*x.a;float wet=smoothstep(1.6,0.,P.y);x.rgb=mix(x.rgb,deep*1.4*x.a,wet*.45);c=mix(c,x.rgb/max(x.a,.001),x.a);}}}
#define SCREEN(I,T) {vec3 r=vec3(sr[I].x,0.,sr[I].y),n=vec3(-r.z,0.,r.x);float dn=dot(d,n),t=dot(sc[I]-a,n)/dn;if(t>0.&&t<tm){vec3 P=a+d*t;vec2 q=vec2(dot(P-sc[I],r),P.y-sc[I].y);float e=box(q,sh,.16),w=t*pix*blur+.004;\
 if(e<9.){c+=tint[I]*glow*exp(-max(e,0.)*.55)*.30;\
  float leg=max(abs(abs(q.x)-sh.x*.62)-.09,q.y+sh.y);over(c,deep*.5,1.-smoothstep(-w,w,leg));\
  over(c,vec3(.035,.04,.055),1.-smoothstep(-w,w,e-.13));\
  if(e<w){vec2 u=vec2(q.x,-q.y)/sh*.5+.5;vec3 m=textureLod(T,u,0.).rgb;if(act==I&&full>.003)m=mix(m,textureLod(big,u,0.).rgb,full);\
   if(dn>0.)m=vec3(.05);over(c,m,1.-smoothstep(-w,w,e));}}}}
void things(vec3 a, vec3 d, float tm, float blur, bool thin, inout vec3 c){
  lettersAt(a,d,pix,thin,c);
  FIG(0,f0) FIG(1,f1) FIG(2,f2)
  SCREEN(0,t0) SCREEN(1,t1) SCREEN(2,t2) SCREEN(3,t3) SCREEN(4,t4)
}
vec2 wave(vec2 p, float l){
  vec2 g=(textureLod(noise,p*.021+time*vec2(.0042,.0031),l-.8).gb-.5)*1.1;
  g+=(textureLod(noise,p*.057+time*vec2(-.0071,.0083),l+.7).gb-.5)*.9;
  g+=(textureLod(noise,p*.19+time*vec2(.017,-.013),l+2.4).gb-.5)*.42;
  return g;
}
void main(){
  vec2 s=(v*2.-1.)*vec2(view.x/view.y,1.)*vf;
  vec3 d=normalize(fw+rt*s.x+up*s.y), c;
  if(d.y>=-.0004){c=sky(d,0.);things(ro,d,1e5,1.,false,c);}
  else{
    float t=-ro.y/d.y; vec3 P=ro+d*t;
    float foot=t*pix/max(-d.y,.02), l=log2(max(foot*.057*512.,1.));
    vec2 g=wave(P.xz,l); float far=1./(1.+t*.016);
    vec3 n=normalize(vec3(-g.x*(.10+.22*far),1.,-g.y*(.10+.22*far)));
    vec3 a=P+vec3(0.,.01,0.), m=vec3(0.), r;
    float wide=.020+.05*far, j=(hash(gl_FragCoord.xy)-.5)*.45;
    for(int k=0;k<6;k++){ // A few slightly different mirrors make the reflection soft, like real water
      vec3 q=normalize(n+vec3(0.,0.,(float(k)-2.5+j)*wide*.62));
      r=reflect(d,q); r.y=abs(r.y)+.002; r=normalize(r);
      vec3 x=sky(r,1.); things(a,r,1e5,6.,true,x); m+=x/6.;
    }
    float f=pow(1.-max(dot(-d,n),0.),3.4); f=mix(.20,1.,f);
    c=mix(deep,m,f);
    c+=sunC*pow(max(dot(r,sun),0.),700.)*1.1;
    c=mix(c,hor,smoothstep(160.,1500.,t)*.9);
    things(ro,d,t,1.,false,c);
  }
  vec2 q=v-.5; c*=1.-dot(q,q)*.22;
  c+=(hash(gl_FragCoord.xy+fract(time)*61.)-.5)/200.;
  o=vec4(c,1.);
}`;

const VERT = '#version 300 es\nin vec2 g;out vec2 v;void main(){v=g;gl_Position=vec4(g*2.-1.,0.,1.);}';
/** Seamless noise: clouds in red and alpha, wave slopes in green and blue. */
const NOISE = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
vec2 h(vec2 p,float m,float s){p=mod(p,m);vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)+s*.137);a+=dot(a,a.yzx+33.33);float x=fract((a.x+a.y)*a.z)*6.2831853;return vec2(cos(x),sin(x));}
float pn(vec2 p,float m,float s){p*=m;vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(dot(h(i,m,s),f),dot(h(i+vec2(1,0),m,s),f-vec2(1,0)),u.x),mix(dot(h(i+vec2(0,1),m,s),f-vec2(0,1)),dot(h(i+1.,m,s),f-1.),u.x),u.y);}
float fbm(vec2 p,float m,float s){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*pn(p,m,s+float(i));a*=.52;m*=2.;}return r;}
float bil(vec2 p,float m,float s){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*abs(pn(p,m,s+float(i)))*2.;a*=.5;m*=2.;}return r;}
float wv(vec2 p){float a=.5,r=0.,m=7.;for(int i=0;i<5;i++){r+=a*pn(p,m,20.+float(i));a*=.5;m=floor(m*2.1);}return r;}
void main(){float e=1./512.;float w=wv(v);vec2 g=vec2(wv(v+vec2(e,0))-w,wv(v+vec2(0,e))-w)/e*.045;
o=vec4(clamp(.5+fbm(v,4.,1.)*1.05,0.,1.),clamp(.5+g,0.,1.),clamp(1.-bil(v,5.,9.)*1.15,0.,1.));}`;

const rgb = (h: string): V3 => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as V3;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rad = Math.PI / 180;

/** [top of the sky, middle, horizon, deep water, sun color, bright cloud, shaded cloud, sun azimuth, sun height, cloud cover, stars, screen glow] */
type Light = [string, string, string, string, string, string, string, number, number, number, number, number];
const light: Record<string, Light> = {
  dawn: ['#2f74ad', '#8fbcd0', '#ffd0a2', '#0e3a52', '#ff9c55', '#fff0e0', '#b995a8', 37, 5, 0.86, 0, 0.25],
  rise: ['#3a6fae', '#e7a79c', '#ffc98a', '#1b3a58', '#ff9440', '#ffe2c4', '#a8809f', -4, 6, 0.66, 0, 0.3],
  mist: ['#7d97a8', '#a9bcc4', '#dcdfd8', '#253d49', '#f3efe2', '#f7f7f3', '#98a9b3', 10, 26, 0.9, 0, 0.12],
  noon: ['#0f5cb4', '#4fa0e0', '#c4e6f5', '#04406a', '#fff3d6', '#ffffff', '#9fc0dc', 20, 40, 0.6, 0, 0.08],
  gold: ['#4b86ab', '#ecbf80', '#ffab55', '#23424c', '#ffb14d', '#fff0cf', '#c08e78', 30, 9, 0.55, 0, 0.3],
  dusk: ['#1d1a58', '#66479f', '#f28a80', '#141544', '#ff7f6a', '#ef9fb4', '#4b3a86', 50, 3, 0.6, 0.15, 0.55],
  ember: ['#4a2464', '#d9553f', '#ffae3a', '#38163a', '#ffa030', '#ffb468', '#7c2f52', 92, 5, 0.66, 0, 0.5],
  teal: ['#083650', '#23828d', '#f4bd80', '#042c38', '#ffb574', '#8fcfc8', '#14596c', 130, 2, 0.5, 0.2, 0.5],
  night: ['#040a22', '#10245c', '#3d61ad', '#040c22', '#b8ccff', '#4767ac', '#0c1b46', 196, 19, 0.5, 1, 0.6],
  deep: ['#02040f', '#081230', '#1c3767', '#02060f', '#c9d8ff', '#24407c', '#081230', 240, 24, 0.38, 1, 0.6],
  before: ['#0f2549', '#36568a', '#b0757f', '#0d2140', '#ff9d78', '#a9a9cc', '#2f4a78', 322, 2, 0.55, 0.3, 0.4],
  moonset: ['#0f2549', '#36568a', '#b0757f', '#0d2140', '#ff9d78', '#a9a9cc', '#2f4a78', 238, -14, 0.55, 0.3, 0.4], // The moon is down before the quotes and Suraj's words arrive
  early: ['#183c68', '#456a9a', '#bd838a', '#17324f', '#ffa27c', '#cdbccf', '#4b6690', 352, 4, 0.6, 0.08, 0.35],
  morning: ['#5fa6d2', '#a5d0e4', '#ffe2bb', '#2f7893', '#ffc27a', '#fffaf0', '#b9c9d6', 394, 8, 0.7, 0, 0.12],
};

const HEIGHT = { knight: 15, can: 17, man: 15 };

export function createSea(canvas: HTMLCanvasElement, films: string[], closing: string[], still: boolean, onReady: () => void): Sea | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const phone = matchMedia('(max-width: 700px), (max-aspect-ratio: 4/5)').matches; // Upright screens get tall films
  const cut = matchMedia('(max-width: 700px)').matches ? 'phone' : phone ? 'tall' : 'wide';
  const program = (fs: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    }
    gl.bindAttribLocation(p, 0, 'g'); gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const made = program(NOISE), main = program(FRAG);
  if (!made || !main) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);

  let dead = false;
  const texture = (wrap: number, min: number) => {
    const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    return t;
  };
  const flat = () => texture(gl.CLAMP_TO_EDGE, gl.LINEAR);

  // Noise is drawn once on the graphics card
  const noise = texture(gl.REPEAT, gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, noise, 0);
  gl.viewport(0, 0, 512, 512); gl.useProgram(made); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, noise); gl.generateMipmap(gl.TEXTURE_2D);

  const put = (t: WebGLTexture, src: TexImageSource, mips = false) => {
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  };
  const picture = (src: string, then: (im: HTMLImageElement) => void) => { const im = new Image(); im.onload = () => { if (!dead) then(im); }; im.onerror = () => then(im); im.src = src; };
  const clip = (src: string, loop: boolean) => { const v = document.createElement('video'); v.muted = true; v.loop = loop; v.playsInline = true; v.preload = 'auto'; v.src = src; return v; };

  /** Letters are drawn with the site's own typeface, then stood up in the scene. */
  const letters = flat();
  let shown = '', ratio = 3;
  const write = (lines: string[]) => {
    const key = lines.join('|'); if (key === shown) return; shown = key;
    const c = document.createElement('canvas'), x = c.getContext('2d')!, size = 420;
    const set = () => { x.font = `640 ${size}px "Archivo Variable"`; (x as unknown as { fontStretch: string }).fontStretch = 'expanded'; x.letterSpacing = `${-size * 0.045}px`; };
    set(); const w = Math.max(...lines.map((l) => x.measureText(l).width));
    c.width = Math.ceil(w + size * 0.12); c.height = Math.ceil(size * (0.92 * lines.length + 0.2));
    set(); x.textAlign = 'center'; x.fillStyle = '#fff';
    lines.forEach((l, i) => x.fillText(l, c.width / 2 - size * 0.02, size * (0.84 + i * 0.92)));
    ratio = c.width / c.height; put(letters, c);
  };

  const FULL = (id: string) => `/film/${id}${!fast() ? '-small' : W * devicePixelRatio > 2200 ? '-sea2k' : '-sea'}.mp4`;
  const step = phone ? 8.2 : 12.3, RING = 66;
  const sw = phone ? 7.7 : 12.8, sh = phone ? 12.8 : 7.2, base = 0.75;
  const ring = (deg: number, r: number) => [Math.sin(deg * rad) * r, -Math.cos(deg * rad) * r];
  const tints: V3[] = [[1, 0.55, 0.4], [0.95, 0.35, 0.2], [0.75, 0.35, 0.75], [0.9, 0.6, 0.45], [0.5, 0.4, 1]];
  const all = films.map((id, i) => {
    const deg = (i - 2) * step, [x, z] = ring(deg, RING);
    const o = { id, i, deg, x, z, tex: flat(), loop: clip(`/film/${id}-${cut}.mp4`, true), full: null as HTMLVideoElement | null, seen: -1 };
    return o;
  });
  let ready = 0;
  const arrive = () => { if (++ready === films.length + 1 && !dead) { size(); onReady(); } };
  for (const f of all) picture(`/film/${f.id}-${phone ? 'tall' : 'wide'}.webp`, (im) => { if (f.seen < 0 && im.naturalWidth) put(f.tex, im); arrive(); });
  document.fonts.load('640 40px "Archivo Variable"').then(() => { if (!dead) { write(closing); arrive(); } }, arrive);

  const figure = [
    { src: '/cut/war.webp', deg: 78, h: HEIGHT.knight, r: 745 / 1238, base: -0.5 },
    { src: '/cut/stand.webp', deg: 124, h: HEIGHT.can, r: 728 / 1397, base: -0.4 },
    { src: '/cut/alive.webp', deg: 170, h: HEIGHT.man, r: 639 / 1254, base: -2.2 },
  ].map((f) => ({ ...f, tex: texture(gl.CLAMP_TO_EDGE, gl.LINEAR_MIPMAP_LINEAR), asked: false }));
  const callFigures = () => figure.forEach((f) => { if (!f.asked) { f.asked = true; picture(f.src, (im) => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); put(f.tex, im, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }); } });

  // Lens and framing
  let W = 1, H = 1;
  const pace = governor(phone ? 0.42 : 0.5, () => size());
  const vf = Math.tan((phone ? 25 : 19) * rad);
  const size = () => {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    const k = density(W, H, 1.5, 3.2e6) * pace.q;
    canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    shots = frame();
  };
  const look = (name: string, x: number, y: number, z: number, yaw: number, pitch: number, title = 0): Shot => {
    const l = light[name], az = l[7] * rad, el = l[8] * rad;
    return { x, y, z, yaw, pitch, zen: rgb(l[0]), mid: rgb(l[1]), hor: rgb(l[2]), deep: rgb(l[3]), sunC: rgb(l[4]), lit: rgb(l[5]), dim: rgb(l[6]),
      sun: [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)], cover: l[9], stars: l[10], glow: l[11], title };
  };
  const frame = (): Record<string, Shot> => {
    const hf = vf * W / H, s: Record<string, Shot> = {};
    // Wide: every film on the horizon, letters filling the sky
    const reach = phone ? sw * 1.62 : Math.sin(2 * step * rad) * RING + sw * 0.52;
    const far = reach / (0.95 * hf), z = far - Math.cos((phone ? 0 : 2 * step) * rad) * RING;
    const tip = Math.atan((phone ? 0.22 : 0.17) * vf);
    s.open = look('dawn', 0, 3, z, 0, tip);
    s.contact = look('morning', 0, 3, 4, 300 * rad, 0.2);
    s.close = look('morning', 0, 3, z, 360 * rad, tip, 1);
    const times = ['rise', 'mist', 'noon', 'gold', 'dusk'];
    all.forEach((f, i) => {
      const d = Math.max(sw / 2 / ((phone ? 0.86 : 0.8) * hf), sh / 2 / ((phone ? 0.62 : 0.655) * vf));
      const [x, cz] = ring(f.deg, RING - d), y = 2.3, cy = base + sh / 2;
      s[`film-${i}`] = look(times[i], x, y, cz, f.deg * rad, Math.atan((cy - y) / d) - Math.atan((phone ? 0.2 : 0.14) * vf));
    });
    // Giants in the water
    ['ember', 'teal', 'night'].forEach((t, i) => {
      const f = figure[i], share = phone ? 0.5 : 0.86, d = f.h / (2 * share * vf), [x, cz] = ring(f.deg, 46 - d);
      const cy = f.base + f.h / 2, y = 2.6, side = phone ? 0 : i === 1 ? -0.42 : 0.44;
      s[['ai', 'hybrid', 'meta'][i]] = look(t, x, y, cz, f.deg * rad - Math.atan(side * hf), Math.atan((cy - y) / d) - Math.atan((phone ? 0.36 : -0.02) * vf));
    });
    s.also = look('night', 4, 3, 6, 212 * rad, 0.10);
    s.work = look('deep', 2, 4, 8, 272 * rad, 0.16); // The moon stays out of the frame, clear of the heading
    s.clients = look('deep', 0, 5, 6, 275 * rad, 0.34);
    s.about = look('moonset', 0, 4, 4, 280 * rad, 0.2);
    s.faq = look('early', 0, 3.4, 4, 288 * rad, 0.21);
    // Inner pages
    s['page-ai'] = look('ember', 0, 3, 4, 60 * rad, 0.2); s['page-ai-end'] = look('ember', 0, 3, 4, 84 * rad, 0.12);
    s['page-meta'] = look('dusk', 0, 3, 4, 58 * rad, 0.2); s['page-meta-end'] = look('dusk', 0, 3, 4, 84 * rad, 0.12);
    s['page-web'] = look('teal', 0, 3, 4, 90 * rad, 0.27); s['page-web-end'] = look('teal', 0, 3, 4, 128 * rad, 0.12);
    s['page-work'] = look('night', 0, 3, 4, 238 * rad, 0.2); s['page-work-end'] = look('night', 0, 3, 4, 256 * rad, 0.12);
    s['page-plain'] = look('before', 0, 3, 4, 292 * rad, 0.2); s['page-plain-end'] = look('before', 0, 3, 4, 310 * rad, 0.12);
    // Behind long text the same light burns lower
    for (const n of Object.keys(s)) if (n.startsWith('page')) { const k = n.endsWith('-end') ? 0.5 : 0.8; for (const c of ['zen', 'mid', 'hor', 'deep', 'sunC', 'lit', 'dim'] as const) s[n][c] = s[n][c].map((v) => v * k) as V3; }
    return s;
  };
  let shots: Record<string, Shot> = {};

  const seen: Record<string, WebGLUniformLocation | null> = {};
  const u = (n: string) => (n in seen ? seen[n] : (seen[n] = gl.getUniformLocation(main, n)));
  const f1 = (n: string, x: number) => gl.uniform1f(u(n), x), f3 = (n: string, x: V3) => gl.uniform3fv(u(n), x);
  const big = flat();
  let now: Shot | null = null, from = 'open', to = 'open', part = 0, on = false, raf = 0, last = 0, start = 0, act = 0, full = 0, bigFor = -1;
  let mx = 0, my = 0, ex = 0, ey = 0;
  let cam: { ro: V3; fw: V3; rt: V3; up: V3; pitch: number } | null = null;

  const between = (a: Shot, b: Shot, t: number): Shot => {
    const r = {} as Record<string, unknown>;
    for (const k of Object.keys(a) as (keyof Shot)[]) { const x = a[k], y = b[k]; r[k] = typeof x === 'number' ? mix(x, y as number, t) : (x as V3).map((n, i) => mix(n, (y as V3)[i], t)); }
    const s = r as unknown as Shot, arc = Math.sin(Math.PI * t);
    if (from.startsWith('film') && to.startsWith('film')) { // Lean back and rise a little on the way to the next film
      const back = phone ? 9 : 11; s.x -= Math.sin(s.yaw) * back * arc; s.z += Math.cos(s.yaw) * back * arc; s.y += 1.6 * arc;
    } else if (from.startsWith('film') || to === 'hybrid' || to === 'meta') s.y += 2.4 * arc;
    s.title = Math.pow(s.title, 3);
    return s;
  };

  const feed = (dt: number) => {
    const name = part > 0.5 ? to : from, home = name === 'open' || name === 'close' || name === 'contact';
    const want = name.startsWith('film') ? Number(name.slice(5)) : -1, near = Math.abs(part - 0.5) * 2;
    for (const f of all) {
      wake(f.loop, on && !still && (home || from === 'open' || (want >= 0 && Math.abs(f.i - want) <= 1 && !(f.i === want && full > 0.99))));
      if (f.loop.readyState > 1 && f.loop.currentTime !== f.seen && !f.loop.paused) { f.seen = f.loop.currentTime; put(f.tex, f.loop); }
    }
    // The film in front plays in full
    if (want >= 0 && near > 0.35 && !phone) {
      const f = all[want];
      if (!f.full) f.full = clip(FULL(f.id), true);
      // Have the next film waiting, so it is sharp the moment the camera arrives
      const next = all[want + 1]; if (next && !next.full && f.full.readyState > 3) next.full = clip(FULL(next.id), true);
      if (bigFor !== want && full < 0.01) { bigFor = want; f.full.currentTime = 0; act = want; }
      wake(f.full, on && !still && bigFor === want);
      const go = bigFor === want && f.full.readyState > 2 && f.full.currentTime > 0.05;
      if (go) put(big, f.full);
      full = clamp(full + (go ? dt * 2.2 : -dt * 4));
    } else full = clamp(full - dt * 4);
    all.forEach((f) => { if (f.full && (f.i !== want || !on)) wake(f.full, false); });
  };

  const draw = (t: number) => {
    if (dead || !on) return;
    raf = requestAnimationFrame(draw);
    const dt = Math.min(0.05, (t - last) / 1000), real = t - last; last = t;
    pace.tick(real);
    if (!start) start = t;
    const a = shots[from], b = shots[to]; if (!a || !b) return;
    now = between(a, b, part);
    // Inner pages drift in. Home opens on the room, so the water is already still behind it.
    const age = from.startsWith('page') ? clamp((t - start) / 2600) : 1, ease = 1 - Math.pow(1 - age, 4);
    ex += (mx - ex) * (1 - Math.exp(-dt * 3)); ey += (my - ey) * (1 - Math.exp(-dt * 3));
    feed(dt);
    const yaw = now.yaw + ex * 0.012, pitch = now.pitch - ey * 0.006 + (1 - ease) * -0.05, cx = now.x + Math.cos(now.yaw) * ex * 0.5, cz = now.z + Math.sin(now.yaw) * ex * 0.5 + (1 - ease) * 16;
    const fw: V3 = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], rt: V3 = [Math.cos(yaw), 0, Math.sin(yaw)];
    const up: V3 = [-Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), Math.cos(yaw) * Math.sin(pitch)];
    const eye: V3 = [cx, now.y + Math.sin(t / 2300) * 0.05, cz]; cam = { ro: eye, fw, rt, up, pitch };
    gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(main);
    gl.uniform2f(u('view'), W, H); f3('ro', eye); f3('fw', fw); f3('rt', rt); f3('up', up);
    f1('vf', vf); f1('time', t / 1000); f1('pix', 2 * vf / canvas.height);
    for (const k of ['zen', 'mid', 'hor', 'deep', 'sunC', 'lit', 'dim'] as const) f3(k, now[k]);
    const sl = Math.hypot(...now.sun) || 1; f3('sun', now.sun.map((n) => n / sl) as V3);
    f1('cover', now.cover); f1('stars', now.stars); f1('glow', now.glow);
    const far = RING + shots.open.z, wide = (phone ? 0.9 : 0.86) * vf * W / H * far, tall = wide / ratio;
    const roof = base + sh + (phone ? 2.2 : 1.6);
    f1('titleA', now.title * ease); f1('titleY', roof + tall); gl.uniform4f(u('tq'), -RING, wide, tall, 0);
    gl.uniform3fv(u('sc'), all.flatMap((f) => [f.x, base + sh / 2, f.z])); gl.uniform2fv(u('sr'), all.flatMap((f) => [Math.cos(f.deg * rad), Math.sin(f.deg * rad)]));
    gl.uniform3fv(u('tint'), tints.flat()); gl.uniform2f(u('sh'), sw / 2, sh / 2); f1('base', base);
    const inner = from.startsWith('page'); // Inner pages keep the horizon clear behind the text
    if (!inner && (from !== 'open' || part > 0.2)) callFigures();
    gl.uniform3fv(u('fc'), figure.flatMap((f) => { const [x, z] = ring(f.deg, 46); return [x, f.base + f.h / 2, z]; }));
    gl.uniform2fv(u('fr'), figure.flatMap((f) => [Math.cos(f.deg * rad), Math.sin(f.deg * rad)])); gl.uniform2fv(u('fh'), figure.flatMap((f) => (inner ? [1e-4, 1e-4] : [f.h * f.r / 2, f.h / 2])));
    f3('figT', now.lit.map((n) => mix(n, 1, 0.72)) as V3);
    f1('full', full * full * (3 - 2 * full)); gl.uniform1i(u('act'), act);
    [noise, ...all.map((f) => f.tex), big, letters, ...figure.map((f) => f.tex)].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); });
    ['noise', 't0', 't1', 't2', 't3', 't4', 'big', 'letters', 'f0', 'f1', 'f2'].forEach((n, i) => gl.uniform1i(u(n), i));
    gl.activeTexture(gl.TEXTURE0 + 12);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  return {
    screens: () => {
      const o = shots.open, c = from === 'open' && cam ? cam : { ro: [o.x, o.y, o.z] as V3, fw: [0, Math.sin(o.pitch), -Math.cos(o.pitch)] as V3, rt: [1, 0, 0] as V3, up: [0, Math.cos(o.pitch), Math.sin(o.pitch)] as V3, pitch: o.pitch };
      const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = RING + o.z;
      const at = (p: V3): V3 => { const d = p.map((n, i) => n - c.ro[i]) as V3; return [dot(d, c.rt) / (vf * W / H) / unit, dot(d, c.up) / vf / unit, dot(d, c.fw) / unit]; };
      return {
        films: all.map((f) => { const x = Math.cos(f.deg * rad) * sw / 2, z = Math.sin(f.deg * rad) * sw / 2; return [at([f.x - x, base + sh, f.z - z]), at([f.x + x, base + sh, f.z + z]), at([f.x - x, base, f.z - z]), at([f.x + x, base, f.z + z])]; }),
        horizon: H / 2 * (1 + Math.tan(c.pitch) / vf), height: H, ratio: sw / sh,
      };
    },
    tall: phone,
    clip: (i) => all[i].loop,
    play: (a, b, t) => { from = a; to = b; part = t; },
    point: (x, y) => { mx = x; my = y; },
    hit: (px, py) => {
      if (!now) return -1;
      const s = now, sx = (px / W * 2 - 1) * vf * W / H, sy = (1 - py / H * 2) * vf;
      const d = [Math.sin(s.yaw) * Math.cos(s.pitch) + Math.cos(s.yaw) * sx - Math.sin(s.yaw) * Math.sin(s.pitch) * sy, Math.sin(s.pitch) + Math.cos(s.pitch) * sy, -Math.cos(s.yaw) * Math.cos(s.pitch) + Math.sin(s.yaw) * sx + Math.cos(s.yaw) * Math.sin(s.pitch) * sy];
      for (const f of all) {
        const c = Math.cos(f.deg * rad), n = Math.sin(f.deg * rad), t = ((f.x - s.x) * -n + (f.z - s.z) * c) / (d[0] * -n + d[2] * c);
        const X = s.x + d[0] * t - f.x, Y = s.y + d[1] * t - base - sh / 2, Z = s.z + d[2] * t - f.z;
        if (t > 0 && Math.abs(X * c + Z * n) < sw / 2 && Math.abs(Y) < sh / 2) return f.i;
      }
      return -1;
    },
    run: (yes) => {
      if (yes === on) return;
      on = yes; cancelAnimationFrame(raf);
      if (on) { last = performance.now(); raf = requestAnimationFrame(draw); } else all.forEach((f) => { f.loop.pause(); f.full?.pause(); });
    },
    dispose: () => {
      dead = true; on = false; cancelAnimationFrame(raf); ro.disconnect();
      all.forEach((f) => { for (const x of [f.loop, f.full]) if (x) { x.pause(); x.removeAttribute('src'); x.load(); } });
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
