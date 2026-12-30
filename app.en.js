import * as THREE from 'three';
import {EffectComposer} from './lib/postprocessing/EffectComposer.js';
import {RenderPass} from './lib/postprocessing/RenderPass.js';
import {UnrealBloomPass} from './lib/postprocessing/UnrealBloomPass.js';
import {OutputPass} from './lib/postprocessing/OutputPass.js';
import {Line2} from './lib/lines/Line2.js';
import {LineGeometry} from './lib/lines/LineGeometry.js';
import {LineMaterial} from './lib/lines/LineMaterial.js';


const $ = i => document.getElementById(i), R = .6371, V3 = THREE.Vector3, UP = new V3(0, 1, 0);
const COL = {A: '#8fd0ff', B: '#ffe0a0', C: '#ff8a5c', X: '#ff8a5c'};
const NAME = {A: "Earth-616", B: "Fantastic Four Earth", C: "X-Men Earth", X: "X-Men Earth"};
const BLAST = 34.2;



export const wide = (k, az, el, spin = 0, set = 'all') => (c, f) => {
  const ids = set === 'pair' || !c.alive[0] ? c.pair : [0, 1, 2], m = mean(c.q, ids);
  const ext = Math.max(...ids.map(i => c.q[i].distanceTo(m))) + R * 1.6;
  if (tall()) { az = 90 + (az - 90) * .5; el = Math.max(el, set === 'pair' ? 30 : 44); spin *= .7; }
  const d = k * ext / (Math.tan(FOV / 2) * Math.min(1 - (1 - room) * ss(25, 60, el), cam.aspect * .92)), a = (az + spin * f) * Math.PI / 180, e = el * Math.PI / 180;
  return {t: m, p: new V3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(d).add(m)};
};
export const over = (i, j, d, side, up, keep) => (c, f) => {
  if (tall() && !keep) return wide(1.3, 90, 60)(c, f);
  if (cam.aspect < .9) { side *= .5; up = .95; }
  const o = c.q[j].clone(), u = o.clone().sub(c.q[i]).normalize(), s = u.clone().cross(UP), n = Math.min(1, cam.aspect);
  return {t: c.q[i].clone().lerp(o, .5).addScaledVector(s, side * n * .1), p: c.q[i].clone().addScaledVector(u, -d / Math.sqrt(n)).addScaledVector(s, side * n).addScaledVector(UP, up)};
};

const closeX = k => (c, f) => { const m = mean(c.q, [1, 2]), t = c.q[0].clone().lerp(m, .22), d = k * 2.5 / (Math.tan(FOV / 2) * Math.min(1, cam.aspect * .92)), a = (70 + 1.2 * f) * Math.PI / 180, e = .32; return {t, p: new V3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(d).add(t)}; };

const push = (c, f) => wide(tall() ? 1.7 : 1.45, 90, 72)(c, f);
let room = 1;
const tall = () => cam.aspect < .9 || H < 500;
const mean = (q, ids) => ids.reduce((s, i) => s.add(q[i]), new V3()).divideScalar(ids.length);


export const S = [
{id: 'film', n: "In the film", nm: 'XAB', hit: 36.149, end: "Two collide", en: [],
 seg: [[0, 9, 0, 30], [9, 15.5, 30, 34], [15.5, 18.5, 34, BLAST], [18.5, 24, BLAST, BLAST + .13], [24, 33, BLAST + .13, 36.149], [33, 38, 36.149, 36.149]],
 ev: [[0, "36 hours left"], [30, "6 hours left"], [BLAST, "X-Men Earth destroyed"], [36.149, "Impact"]],
 shots: [[0, over(1, 2, 2.3, .95, .35, 1)], [3.4, wide(1.2, 118, 26, 1.5)], [11, over(0, 2, 2.6, -1.1, .7)], [14.6, closeX(1.15)], [18.9, wide(1.3, 78, 14, 1), 3], [25.5, over(1, 2, 2.3, 1.1, .45)], [29.4, wide(1.6, 40, 12, 1)]],
 cap: [[0, "Three Earths, each 254,000 km from the other two. Reed says 36 hours are left."], [8, "The fall starts slowly. After 22 hours the gap has closed by only about a quarter."], [31, "The closer they get, the faster they fall. Less than half the distance remains."], [BLAST - .6, "Doom turns the cannon around, and the X-Men Earth breaks apart from inside."], [BLAST, "Three become two, now 62,000 km apart. One less Earth is pulling, but the speed they have built up is still there."], [35.1, "The other two keep closing. The blast bought them 8 minutes."], [36.12, "They hit at 11.4 km/s."]]},
{id: 'day', n: "Cheapest rescue", nm: 'ABC', h: 'helio', intro: 6, end: "All three survive", en: [[0, .92], [127.35, .96], [137.63, 1.2], ['h', .25, 1.37], ['h', 6.45, 1.9]],
 seg: [[0, 6, 0, 1.5], [6, 17, 1.5, 26], [17, 27, 26, 40], [27, 32, 40, 126], [32, 41, 126, 175], [41, 46, .25, .27, 'h'], [46, 62, .27, 9.4, 'h']],
 ev: [[0, "First push"], [30, "Closest pass"], [127.35, "Round off"], ['h', .25, "Send off"], ['h', 6.45, "Parked"]],
 shots: [[0, push], [6.4, wide(1.15, 105, 46, .8)], [16.5, wide(1.25, 100, 28, 1.5)], [24.5, wide(2.1, 100, 30, 1, 'pair')], [32, wide(1.35, 75, 22, 1.2, 'pair')]],
 cap: [[0, "All three get one push at the same moment, about 1 km/s each."], [.75, "Each push is aimed slightly off. The thin lines show the paths ahead: close, but no head-on collision."], [2.5, "Nothing more to do for now. Gravity pulls them in."], [26.5, "Hour 30: all three swing past each other, 36,000 km apart at the closest."], [31.5, "Earth-616 and the Fantastic Four Earth pair up, and the X-Men Earth is flung out by the slingshot."], [44, "The pair circles on a stretched ellipse while the X-Men Earth keeps flying away."], [126, "One push at the near point and one at the far point round out the ellipse."], [139, "They settle 53,100 km apart, one lap a day. From now on there is always another Earth in the sky."],
  ['h', .25, "Zooming out to the Solar System. The view turns with the pair, so the pair looks still. At three months the X-Men Earth gets a push."], ['h', 1.4, "It circles the Sun faster than the pair, pulls ahead, and goes most of the way around to a parking spot behind them."], ['h', 6.45, "Year 6.5: it reaches the stable point 60° behind the pair, and one last push parks it."], ['h', 7.3, "Three Earths now share one orbit around the Sun."]]},
{id: 'push', n: "Blast outward", nm: 'ABC', h: 'helio3', intro: 6, v: 1.77, out: 1, end: "All three survive", en: [[0, 2.81], ['h', 4.05, 2.85], ['h', 4.75, 2.9]],
 seg: [[0, 6, 0, 1.5], [6, 17, 1.5, 60], [17, 23, 60, 600], [23, 28, .25, .27, 'h'], [28, 45, .27, 7.7, 'h']],
 ev: [[0, "All three cannons"], [48, "650,000 km apart"], ['h', .25, "Trim"], ['h', 4.75, "All parked"]],
 shots: [[0, push], [6.4, wide(1.25, 100, 50, .6)], [17, wide(1.3, 100, 40, .6)]],
 cap: [[0, "All three are pushed straight out at 1.77 km/s, just enough to escape each other."], [1.6, "Pushed this hard they will not fall back, though gravity slows them all the way."], [48, "After two days they are more than 650,000 km apart and still separating."], [240, "After a month they are almost 3 million km apart. From here on the Sun is in charge."],
  ['h', .25, "Zooming out to the Solar System. The view turns with Earth-616, so it looks still. Each Earth gets a small trim."], ['h', 1, "The Fantastic Four Earth drifts ahead, the X-Men Earth drifts behind. No more pushing, just a few years of waiting."], ['h', 4.05, "Year 4: the X-Men Earth parks 60° behind Earth-616."], ['h', 4.75, "Some eight months later the Fantastic Four Earth parks 60° ahead."], ['h', 5.6, "Three Earths on one orbit, neighbors 150 million km apart. Same climate, no giant tides."]]},
{id: 'save', n: "Rescue after the blast", nm: 'XAB', from: BLAST, intro: 5, v: 2.1, end: "Two survive", en: [[0, 1.84], [4.04, 3.46], [12.05, 4.15]],
 seg: [[0, 5, 0, .5], [5, 14, .5, 4.2], [14, 22, 4.2, 12.4], [22, 35, 12.4, 84]],
 ev: [[0, "Emergency push"], [4.04, "Closest pass"], [12.05, "Round off"]],
 shots: [[0, wide(1.75, 90, 66)], [5.4, wide(1.4, 70, 34, 1)], [12.6, wide(1.35, 60, 26, 1.6)], [23, wide(1.45, 60, 18, 1.2)]],
 cap: [[0, "Push! Part braking, part sideways, 2.1 km/s each."], [.5, "Far enough off line that they slide past each other."], [4.04, "28,000 km between centers at the closest. A second push here lowers the far side of the orbit."], [6, "Swinging out to the far side for the last push."], [12.05, "The orbit is round: the same 53,100 km pair, at more than twice the energy of the cheapest rescue."]]},
{id: 'spin', n: "Set them orbiting", nm: 'ABC', hit: 1244.431, intro: 6, v: 1.25, end: "Two collide", en: [[0, 1.4]],
 seg: [[0, 6, 0, 3], [6, 15, 3, 205], [15, 29, 205, 520], [29, 43, 520, 1225], [43, 48, 1225, 1244.431], [48, 52, 1244.431, 1244.431]],
 ev: [[0, "Sideways push"], [205, "One lap done"], [420, "Triangle breaks up"], [1244.431, "Impact"]],
 shots: [[0, push], [6.4, wide(1.2, 112, 48, .6)], [17, wide(1.12, 118, 54, .4)], [44, wide(1.5, 118, 30, .4, 'near')]],
 cap: [[0, "Each one is pushed sideways at 1.25 km/s so all three circle the center."], [60, "The first lap is beautiful and takes eight and a half days."], [205, "But three equal masses circling like this are unstable. A slight tug from the Sun and the triangle tilts."], [330, "The formation is gone. This is now a chaotic three-body problem."], [900, "Two of them draw closer."], [1244.4, "Day 52: the Fantastic Four Earth and the X-Men Earth collide."]]}];


const LEAD = 6.2;
const lead = (id, shot, a, b) => { const s = S.find(x => x.id === id), t = s.seg[0][2]; s.t0 = LEAD; s.intro += LEAD; s.seg = [[0, LEAD, t, t], ...s.seg.map(([p, q, ...z]) => [p + LEAD, q + LEAD, ...z])]; s.shots = [[0, shot], [2.6, s.shots[0][1], 3.2], ...s.shots.slice(1).map(([p, ...z]) => [p + LEAD, ...z])]; s.cap = [['f', 0, a], ['f', 3.2, b], ...s.cap]; };
const still3 = "Three Earths, 254,000 km apart. We start beside Earth-616, looking at the Fantastic Four Earth in the distance.", up3 = "From straight above, the three form an equilateral triangle.";
lead('day', over(0, 1, 2.3, .95, .35, 1), still3, up3); lead('push', over(0, 1, 2.3, .95, .35, 1), still3, up3); lead('spin', over(0, 1, 2.3, .95, .35, 1), still3, up3);
lead('save', closeX(1.6), "The X-Men Earth has just been destroyed. The other two are 62,000 km apart and closing at 5.4 km/s.", "Up above, ready to push.");


const D = {};
let cur, ft = 0, on = false, last = 0, free = null, dirty = true, visible = true;
const film = () => cur.seg.at(-1)[1];
const sim = f => { const q = cur.seg.find(s => f <= s[1]) || cur.seg.at(-1), u = Math.min(1, Math.max(0, (f - q[0]) / (q[1] - q[0]))); return {h: q[4] === 'h', t: q[2] + u * (q[3] - q[2])}; };
const toFilm = e => { if (cur.t0 && e[0] === 0) return cur.t0; const h = e[0] === 'h', t = h ? e[1] : e[0], q = cur.seg.find(s => (s[4] === 'h') === h && t <= s[3] + 1e-6) || cur.seg.at(-1); return q[0] + (q[3] > q[2] ? (t - q[2]) / (q[3] - q[2]) : 0) * (q[1] - q[0]); };
const pass = (e, s) => e[0] === 'f' ? ft >= e[1] : cur.t0 && e[0] === 0 && ft < cur.t0 ? false : e[0] === 'h' ? s.h && s.t >= e[1] - 1e-6 : s.h || s.t >= e[0] - 1e-6;
function at(d, t) {
  const T = d.t, P = d.p; let a = 0, b = T.length - 1;
  if (t >= T[b]) return P[b]; if (t <= T[0]) return P[0];
  while (b - a > 1) { const m = (a + b) >> 1; T[m] <= t ? a = m : b = m; }
  const h = T[b] - T[a], u = (t - T[a]) / h, p1 = P[a], p2 = P[b], A = Math.max(0, a - 1), B = Math.min(P.length - 1, b + 1), p0 = P[A], p3 = P[B], u2 = u * u, u3 = u2 * u;

  const cut = (d.burns || []).some(x => x > T[A] && x < T[B]);
  if (cut) return p1.map((v, i) => v + (p2[i] - v) * u);
  return p1.map((v, i) => { const m1 = a ? (p2[i] - p0[i]) / (T[b] - T[A]) * h : p2[i] - v, m2 = b < P.length - 1 ? (p3[i] - v) / (T[B] - T[a]) * h : p2[i] - v; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * p2[i] + (u3 - u2) * m2; });
}
const vec = (p, i) => new V3(p[2 * i] / 1000, 0, -p[2 * i + 1] / 1000);
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };


const cv = $('cv'), FOV = 36 * Math.PI / 180, cam = new THREE.PerspectiveCamera(36, 1, .05, 6000);
let gl; try { gl = new THREE.WebGLRenderer({canvas: cv, antialias: true, powerPreference: 'high-performance'}); } catch (e) { $('cap').textContent = "This device cannot show the 3D view. The text and figures below still work."; throw e; }
gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
const scene = new THREE.Scene(), sky = new THREE.Group(), local = new THREE.Group(), helio = new THREE.Group(); scene.add(sky, local, helio);
const comp = new EffectComposer(gl), bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), .55, .7, .82);
comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());

const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+1.7;a*=.5;}return s;}`;


function stars(list) {
  const n = list.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), z = new Float32Array(n), eps = 23.44 * Math.PI / 180;
  list.forEach(([ra, de, mag, bv], i) => {
    const a = ra * Math.PI / 180, d = de * Math.PI / 180, x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), w = Math.sin(d);
    p.set([x * 3000, (-y * Math.sin(eps) + w * Math.cos(eps)) * 3000, -(y * Math.cos(eps) + w * Math.sin(eps)) * 3000], i * 3);
    const k = Math.min(1, Math.max(0, (bv + .2) / 1.8)), b = Math.min(2.2, .34 + Math.pow(2.512, 1.6 - mag) * .6);
    c.set([b * (.75 + .3 * k), b * (.86 - .06 * k), b * (1.1 - .55 * k)], i * 3); z[i] = 1.1 + Math.max(0, 3.4 - mag) * .55;
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('s', new THREE.BufferAttribute(z, 1));
  sky.add(new THREE.Points(g, new THREE.ShaderMaterial({uniforms: {k: {value: 1}}, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float s;varying vec3 vC;uniform float k;void main(){vC=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=s*1.7*${Math.min(2, devicePixelRatio || 1).toFixed(2)};}`,
    fragmentShader: `varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC,smoothstep(1.,.1,r));}`})));
  const gp = new V3(-.8677, .4970, -.0114 * -1).normalize();
  sky.add(new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: {g: {value: gp}}, vertexShader: `varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 d;uniform vec3 g;${NOISE}void main(){vec3 v=normalize(d);float b=dot(v,g),w=exp(-b*b*26.),f=fbm(v*5.),dust=smoothstep(.42,.66,fbm(v*9.+3.));gl_FragColor=vec4(vec3(.042,.043,.056)*w*(.35+1.3*f)*(1.-.75*dust*exp(-b*b*160.))+vec3(.0012,.0014,.002),1.);}`})));
}


const tex = {}; const EARTH = {
vertexShader: `varying vec2 vU;varying vec3 vN,vP,vO;void main(){vU=uv;vO=normalize(position);vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader: `uniform sampler2D day,night,brc;uniform vec3 sun,tint,hotDir;uniform float crack,hot,cloud,bp;uniform vec3 bpos;varying vec2 vU;varying vec3 vN,vP,vO;${NOISE}
void main(){vec3 N=normalize(vN),E=normalize(cameraPosition-vP),L=normalize(sun);vec3 q=texture2D(brc,vU).rgb;
 float hx=texture2D(brc,vU+vec2(.001,0.)).r-q.r,hy=texture2D(brc,vU+vec2(0.,.0016)).r-q.r;vec3 T=normalize(cross(vec3(0.,1.,0.),N)),B=cross(N,T);vec3 Nb=normalize(N-(T*hx+B*hy)*1.6);
 float c=smoothstep(.18,.95,texture2D(brc,vU+vec2(cloud,0.)).b),nl=dot(N,L),nb=dot(Nb,L),lit=smoothstep(-.09,.22,nl),d=max(nb,0.)*lit;
 vec3 sfc=texture2D(day,vU).rgb;sfc=pow(sfc,vec3(1.08))*1.25;float sea=1.-smoothstep(.25,.6,q.g);
 vec3 H=normalize(L+E);float sp=pow(max(dot(Nb,H),0.),70.)*sea*(1.-c)*1.1;
 vec3 col=mix(sfc,vec3(.93),c)*(d*1.55+.004)+sp*vec3(1.,.86,.66)*lit;
 col*=mix(vec3(1.,.55,.32),vec3(1.),smoothstep(-.02,.3,nl));
 vec3 ng=texture2D(night,vU).rgb;col+=pow(ng,vec3(1.5))*vec3(1.9,1.35,.75)*(1.-smoothstep(-.12,.08,nl))*(1.-c*.75);
 float fr=pow(1.-max(dot(N,E),0.),2.6);col+=vec3(.20,.46,1.)*fr*(.02+1.05*smoothstep(-.25,.5,nl));
 col+=tint*pow(1.-max(dot(N,E),0.),4.)*.10;
 if(crack>0.){float w=fbm(vO*3.2),v=abs(fbm(vO*5.+w*2.)-.5),e=1.-smoothstep(0.,.012+.075*crack,v);float g=smoothstep(1.05-crack*1.15,1.35-crack*.9,fbm(vO*2.+7.)+.35);
  col=mix(col,vec3(.03,.015,.012),g*.55*crack);col+=vec3(4.2,1.15,.18)*e*g*crack+vec3(1.4,.25,.03)*crack*crack*g*.5;}
 if(hot>0.){float a=acos(clamp(dot(N,normalize(hotDir)),-1.,1.)),r=hot*1.5,f=fbm(vO*7.);col=mix(col,vec3(5.,1.7,.35)*(.5+f),smoothstep(r,r*.35,a+f*.25)*min(1.,hot*3.));}
 if(bp>0.){vec3 D=bpos-vP;float bl=max(dot(N,normalize(D)),0.);col+=mix(sfc,vec3(.93),c)*vec3(2.6,1.15,.42)*bl*bp;col+=vec3(1.,.45,.15)*fr*bl*bp;}
 gl_FragColor=vec4(col,1.);}`};
const ATM = {vertexShader: `varying vec3 vN,vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader: `uniform vec3 sun;uniform float dim;varying vec3 vN,vP;void main(){vec3 N=normalize(vN),E=normalize(cameraPosition-vP);float x=max(dot(-N,E),0.),r=pow(smoothstep(0.,.275,x),2.6),nl=dot(N,normalize(sun));vec3 c=mix(vec3(1.,.42,.18),vec3(.26,.56,1.),smoothstep(-.18,.22,nl));gl_FragColor=vec4(c*r*smoothstep(-.32,.32,nl)*1.05*dim,1.);}`};
const ball = new THREE.SphereGeometry(1, 128, 64);
function earth(phase) {
  const g = new THREE.Group(), sun = {value: new V3(1, 0, 0)}, u = {day: {value: tex.day}, night: {value: tex.night}, brc: {value: tex.brc}, sun, tint: {value: new THREE.Color('#fff')}, crack: {value: 0}, hot: {value: 0}, hotDir: {value: new V3(1, 0, 0)}, cloud: {value: 0}, dim: {value: 1}, bp: {value: 0}, bpos: {value: new V3()}};
  const axis = new THREE.Group(), m = new THREE.Mesh(ball, new THREE.ShaderMaterial({uniforms: u, ...EARTH})), a = new THREE.Mesh(ball, new THREE.ShaderMaterial({uniforms: u, ...ATM, side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false}));
  a.scale.setScalar(1.04); axis.rotation.z = -23.44 * Math.PI / 180; axis.add(m); g.add(axis, a); g.scale.setScalar(R);
  return {g, m, u, phase, spin(h) { m.rotation.y = phase + h / 23.934 * 2 * Math.PI; u.cloud.value = h * .0004; }};
}


const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(.45, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const glow = (col, par = local) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: dot, color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false})); par.add(s); return s; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function burst(n, flat) {
  const p = new Float32Array(n * 3), v = new Float32Array(n), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { const z = 2 * rnd() - 1, a = rnd() * 2 * Math.PI, r = Math.sqrt(1 - z * z); p.set([z * flat, r * Math.cos(a), r * Math.sin(a)], i * 3); const k = Math.sin(a * 5 + z * 6) * .5 + .5; v[i] = (.12 + Math.pow(rnd(), 1.7)) * (.65 + .6 * k); s[i] = rnd(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('v', new THREE.BufferAttribute(v, 1)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({uniforms: {age: {value: 0}, sp: {value: 1}, life: {value: 6}, px: {value: 1}}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float v,s;uniform float age,sp,life,px;varying vec3 c;varying float a;void main(){float r=${R.toFixed(4)}*(.25+.75*s)+sp*v*(1.-exp(-age*.55))/.55;vec4 w=modelViewMatrix*vec4(position*r,1.);gl_Position=projectionMatrix*w;float T=exp(-age*(.35+.9*s));c=mix(vec3(.55,.10,.03),mix(vec3(2.2,.75,.16),vec3(3.,2.3,1.5),smoothstep(.55,1.,T)),smoothstep(.02,.6,T));a=(1.-smoothstep(life*.35,life*(.6+.4*s),age))*(.16+.84*smoothstep(0.,1.6,age));gl_PointSize=clamp(px*(.010+.030*s*s*s)*(1.+.6*T)/-w.z,1.,9.);}`,
    fragmentShader: `varying vec3 c;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c,a*smoothstep(1.,.0,r)*.9);}`}));
  m.frustumCulled = false; local.add(m); return m;
}
const TN = 260, FN = 200;
function line(n, w, dash, par = local) {
  const g = new LineGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3); g.setPositions(pos); g.setColors(col);
  const m = new LineMaterial({linewidth: w, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, dashed: !!dash, dashSize: .1, gapSize: .1}), l = new Line2(g, m); l.frustumCulled = false; par.add(l);
  return {l, set(P, c, fade) { const a = g.attributes.instanceStart.data.array, b = g.attributes.instanceColorStart.data.array;
    for (let i = 0; i < n - 1; i++) { const p = P[i], q = P[i + 1], k = fade(i / (n - 1)), k2 = fade((i + 1) / (n - 1)), o = i * 6; a[o] = p.x; a[o + 1] = p.y; a[o + 2] = p.z; a[o + 3] = q.x; a[o + 4] = q.y; a[o + 5] = q.z; b[o] = c.r * k; b[o + 1] = c.g * k; b[o + 2] = c.b * k; b[o + 3] = c.r * k2; b[o + 4] = c.g * k2; b[o + 5] = c.b * k2; }
    g.attributes.instanceStart.data.needsUpdate = g.attributes.instanceColorStart.data.needsUpdate = true; if (dash) { l.computeLineDistances(); } }};
}
const ringPts = (r, n = 200) => Array.from({length: n}, (_, i) => new V3(Math.cos(i / (n - 1) * 2 * Math.PI) * r, 0, Math.sin(i / (n - 1) * 2 * Math.PI) * r));


let arrows = [];
function makeArrow() { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({transparent: true, depthTest: false, depthWrite: false}), a = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16).translate(0, .5, 0), m), b = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 24).translate(0, .5, 0), m); a.renderOrder = b.renderOrder = 20; g.add(a, b); g.visible = false; scene.add(g); return {g, m, a, b}; }
const unit = p => 2 * Math.tan(FOV / 2) * p.distanceTo(cam.position) / H;
function arrow(j, p, v, r, len, col, grow, op, txt) { const o = arrows[j], u = unit(p), L = len * grow; if (op <= .01 || L < 12) return; o.g.visible = true; o.m.color.set(col); o.m.opacity = op; v = v.clone().normalize(); o.g.position.copy(p).addScaledVector(v, r + 5 * u); o.g.quaternion.setFromUnitVectors(UP, v); o.a.scale.set(1.3 * u, (L - 9) * u, 1.3 * u); o.b.position.y = (L - 11) * u; o.b.scale.set(4.6 * u, 12 * u, 4.6 * u); if (txt && op > .5) { const e = p.clone().addScaledVector(v, r + (L + 8) * u), a = e.clone().project(cam), b = p.clone().project(cam), x = (a.x - b.x) * W, y = (b.y - a.y) * H, n = Math.hypot(x, y) || 1; label('v' + j, txt, e, col, y / n * 14, 0, x / n * 36); } }


let fx; const calm0 = matchMedia('(prefers-reduced-motion: reduce)').matches;
function makeFx() {
  const vs = `varying vec3 o,n,e;uniform float age,s;${NOISE}void main(){o=normalize(position);vec3 p=position*(1.+s*(fbm(o*2.6+age*.25)-.5));vec4 w=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*normal);e=normalize(-w.xyz);gl_Position=projectionMatrix*w;}`;
  const fire = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({uniforms: {age: {value: 0}, s: {value: .9}}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: vs,
    fragmentShader: `uniform float age;varying vec3 o,n,e;${NOISE}void main(){float f=fbm(o*3.4+vec3(0.,age*.35,0.)+fbm(o*6.-age*.3)),m=max(dot(n,e),0.),T=clamp(1.25-age*.27+(f-.5)*1.5,0.,1.3);vec3 c=mix(vec3(.5,.05,.01),vec3(1.25,.36,.05),smoothstep(.15,.65,T));c=mix(c,vec3(1.7,1.15,.62),smoothstep(.75,1.25,T));float a=smoothstep(.16+age*.13,.5+age*.13,f+.35)*pow(m,1.1)*(1.-smoothstep(3.,5.6,age));gl_FragColor=vec4(c*(.35+1.1*f),a);}`}));
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({uniforms: {a: {value: 0}, s: {value: 0}, age: {value: 0}}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: vs,
    fragmentShader: `uniform float a;varying vec3 o,n,e;void main(){float f=pow(1.-abs(dot(n,e)),5.);gl_FragColor=vec4(vec3(.75,.88,1.25)*f*a,1.);}`}));
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: {a: {value: 0}}, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float a;varying vec2 u;${NOISE}void main(){float r=length(u),t=atan(u.y,u.x),k=pow(smoothstep(.55,.97,r),5.)*(1.-smoothstep(.97,1.,r));k*=.45+.9*n3(vec3(cos(t)*7.,sin(t)*7.,r*3.));gl_FragColor=vec4(mix(vec3(.9,.28,.06),vec3(1.,.8,.6),smoothstep(.88,.98,r))*k*a,1.);}`}));
  disc.rotation.set(-1.15, .35, 0);
  const st = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 6, 1, true).translate(0, -.5, 0), new THREE.MeshBasicMaterial({color: '#ffa04a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}), 110); st.frustumCulled = false;
  st.userData = Array.from({length: 110}, () => { const z = 2 * rnd() - 1, a = rnd() * 6.283, q = Math.sqrt(1 - z * z); return {d: new V3(q * Math.cos(a), z, q * Math.sin(a)), v: .5 + Math.pow(rnd(), 2) * 2.1, s: .008 + rnd() * .017}; });
  const g = new THREE.Group(); g.add(fire, shell, disc, st); local.add(g); return {g, fire, shell, disc, st};
}
function explode(p, age, k) {
  fx.g.visible = age >= 0 && age < 7; if (!fx.g.visible) return 0; fx.g.position.copy(p); fx.g.scale.setScalar(k);
  const u = fx.fire.material.uniforms; u.age.value = age; fx.fire.scale.setScalar(R * (1 + 2.3 * (1 - Math.exp(-age * .95))));
  fx.shell.scale.setScalar(R + 3.4 * age + .01); fx.shell.material.uniforms.a.value = 1.5 * Math.exp(-age * 1.05); fx.disc.scale.setScalar(R + 4.4 * (1 - Math.exp(-age * .7)) * 1.6 + .01); fx.disc.material.uniforms.a.value = 1.3 * ss(0, .12, age) * Math.exp(-age * .85);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), far = (r, a) => R * .5 + r.v * 2.6 * (1 - Math.exp(-Math.max(0, a) * .55)) / .55; fx.st.userData.forEach((r, i) => { const a = far(r, age), L = Math.max(.02, a - far(r, age - .45)), w = r.s * (1 - ss(3.5, 6.5, age)); Q.setFromUnitVectors(UP, r.d); M.compose(r.d.clone().multiplyScalar(a), Q, new V3(w, L, w)); fx.st.setMatrixAt(i, M); }); fx.st.instanceMatrix.needsUpdate = true; fx.st.material.opacity = Math.exp(-age * .35);
  bloom.strength = .5 + .3 * Math.exp(-age * 2.6);
  if (!calm0 && !free) { const a = .006 * Math.exp(-age * 2.4) * cam.position.distanceTo(p); cam.position.add(new V3(Math.sin(age * 41), Math.sin(age * 53 + 1), Math.sin(age * 47 + 2)).multiplyScalar(a)); cam.updateMatrixWorld(); }
  return 1.7 * Math.exp(-age * 1.3) + .5 * Math.exp(-age * .35);
}

let ghost, E = [], trail = [], ahead = [], sunG, sunH, boom, hitB, flash, ring, plume = [], rocks, HO = {};
function build() {
  E = [0, 1, 2].map(i => { const e = earth([.6, 2.7, 4.4][i]); local.add(e.g); return e; });
  arrows = [0, 1, 2].map(makeArrow);
  trail = [0, 1, 2].map(() => line(TN, 2.6)); ahead = [0, 1, 2].map(() => line(FN, 1.1)); ghost = line(4, 1.3); fx = makeFx();
  sunG = glow('#fff1d8'); sunG.scale.setScalar(520); sunG.material.depthTest = true;
  boom = burst(26000, 1); hitB = burst(16000, .3); flash = glow('#ffd9a8'); ring = glow('#ff9a5a');
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 48, 20, true).translate(0, -.5, 0), new THREE.ShaderMaterial({uniforms: {a: {value: 0}, k: {value: 0}}, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: `varying float y;varying vec3 n,e;void main(){y=-position.y;vec4 w=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-w.xyz);gl_Position=projectionMatrix*w;}`,
      fragmentShader: `uniform float a,k;varying float y;varying vec3 n,e;void main(){float f=pow(abs(dot(n,e)),1.6),s=.8+.2*sin(y*46.-k*30.);gl_FragColor=vec4(mix(vec3(1.6,2.4,3.4),vec3(.25,.6,1.8),y)*a*f*s*pow(1.-y,1.7),1.);}`})); local.add(m); plume.push(m); }
  rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({color: '#5a4438', roughness: 1, emissive: '#ff4a12', emissiveIntensity: 1, flatShading: true}), 260); rocks.frustumCulled = false;
  rocks.userData = Array.from({length: 260}, () => { const z = 2 * rnd() - 1, a = rnd() * 6.283, r = Math.sqrt(1 - z * z); return {d: new V3(r * Math.cos(a), z, r * Math.sin(a)), v: .1 + rnd() * .75, s: .012 + Math.pow(rnd(), 4) * .08, w: rnd() * 6}; }); local.add(rocks);
  const lamp = new THREE.DirectionalLight('#fff4e2', 3.2); lamp.position.set(-10, 0, 0); local.add(lamp);

  HO.sun = new THREE.Mesh(new THREE.SphereGeometry(.62, 64, 32), new THREE.ShaderMaterial({uniforms: {t: {value: 0}}, vertexShader: `varying vec3 p,n,e;void main(){p=position;vec4 w=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-w.xyz);gl_Position=projectionMatrix*w;}`, fragmentShader: `uniform float t;varying vec3 p,n,e;${NOISE}void main(){float f=fbm(p*9.+t),m=max(dot(n,e),0.);gl_FragColor=vec4(mix(vec3(2.6,.9,.2),vec3(3.6,2.6,1.4),f*1.1)*(.45+.75*m),1.);}`}));
  sunH = glow('#ffb765', helio); sunH.scale.setScalar(7); helio.add(HO.sun);
  HO.ring = line(200, 1.1, false, helio); HO.ring.set(ringPts(10), new THREE.Color('#8b93a3'), () => .4);
  HO.tr = [0, 1, 2].map(() => line(TN, 2.4, false, helio)); HO.ray = [0, 1, 2].map(() => line(2, 1.2, false, helio));
  const rc = document.createElement('canvas'); rc.width = rc.height = 96; const rx = rc.getContext('2d'); rx.strokeStyle = '#fff'; rx.lineWidth = 5; rx.setLineDash([12, 9]); rx.beginPath(); rx.arc(48, 48, 42, 0, 7); rx.stroke(); const rt = new THREE.CanvasTexture(rc);
  HO.goal = [0, 1].map(() => { const g = new THREE.Sprite(new THREE.SpriteMaterial({map: rt, transparent: true, opacity: .8, depthTest: false})); helio.add(g); return g; });
  HO.e = [0, 1, 2].map(i => { const e = earth(i * 2); e.g.scale.setScalar([.24, .24, .27][i]); helio.add(e.g); return e; });
}


const lab = {}; let safe = [0, 1e4];

function tidy() { const L = Object.values(lab).filter(e => e.used && !e.hidden), done = []; for (const e of L) { const w = e.w || 60, h = 17; let y = e.y, dir = 0; for (let n = 0; n < 6; n++) { const o = done.find(o => Math.abs(o.x - e.x) < (o.w + w) / 2 + 4 && Math.abs(o.yy - y) < h); if (!o) break; dir = dir || (e.y < o.yy ? -1 : 1); y = o.yy + dir * h; } e.yy = y; done.push({x: e.x, w, yy: y}); e.style.transform = `translate(${e.x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }
function label(k, html, p, c, dy = 0, dx = 0, sx = 0) { let e = lab[k]; if (!e) { e = lab[k] = document.createElement('span'); $('labs').append(e); }
  if (e.dataset.h !== html) { e.dataset.h = html; e.textContent = html; e.hidden = false; e.w = e.offsetWidth; } const v = p.clone().project(cam), off = v.z > 1 || Math.abs(v.x) > .97 || Math.abs(v.y) > .97; e.hidden = off; e.used = 1; if (off) return false; e.style.color = c; const hw = (e.w || 60) / 2 + 6; e.x = Math.max(hw, Math.min(W - hw, (v.x + 1) / 2 * W + dx * (hw + 6) + sx)); e.y = Math.max(safe[0], Math.min(safe[1], (1 - v.y) / 2 * H + dy)); return true; }
const wan = u => (+(u * 1e4).toPrecision(3)).toLocaleString('en-US') + ' km';
let W = 1, H = 1;
const px = (p, r) => r / (Math.tan(FOV / 2) * p.distanceTo(cam.position)) * H / 2;


const hidden = (p, q, self, alive) => q.some((o, i) => { if (i === self || !alive[i]) return false; const d = p.clone().sub(cam.position), L = d.length(), k = o.clone().sub(cam.position).dot(d.divideScalar(L)); return k > 0 && k < L && cam.position.clone().addScaledVector(d, k).distanceTo(o) < R; });


function drawLocal(t) {
  const d = D[cur.id], P = at(d, t), q = [0, 1, 2].map(i => vec(P, i)), X = cur.nm[0] === 'X', gone = cur.id === 'save' || X && t >= BLAST, alive = [!gone, true, true];
  const pairs = [[0, 1], [0, 2], [1, 2]].filter(z => alive[z[0]]), dd = pairs.map(([a, b]) => q[a].distanceTo(q[b])), mi = dd.indexOf(Math.min(...dd)), near = pairs[mi];
  const pair = X ? [1, 2] : cur.id === 'day' ? [0, 1] : near, c = {q, alive, pair, t};
  const hours = t + (cur.from || 0), sa = Math.PI + hours / 8766 * 2 * Math.PI, sun = new V3(Math.cos(sa), 0, -Math.sin(sa));
  sunG.position.copy(sun).multiplyScalar(2600); local.children.find(o => o.isDirectionalLight).position.copy(sun).multiplyScalar(10);

  let i = cur.shots.findLastIndex(s => ft >= s[0]); const now = cur.shots[i][1](c, ft); let {p: cp, t: ct} = now;
  const dur = cur.shots[i][2] || 2.4; if (i && ft < cur.shots[i][0] + dur) {
    const old = cur.shots[i - 1][1](c, ft), w = ss(0, dur, ft - cur.shots[i][0]);
    if (cur.shots[i][2]) {
      const o = q.filter((_, n) => alive[n]).sort((a, b) => a.distanceTo(old.p) - b.distanceTo(old.p))[0], d0 = o.distanceTo(old.p), a = old.t.clone().sub(old.p).normalize(), t0 = old.p.clone().addScaledVector(a, d0), v1 = now.p.clone().sub(now.t), g = v1.length() / d0, k = (g ** w - 1) / (g - 1);
      const dir = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(a.clone().negate(), v1.clone().normalize()), ss(0, .8, w)); ct = t0.lerp(now.t, k); cp = a.negate().applyQuaternion(dir).multiplyScalar(d0 * g ** w).add(ct);
    } else { const g = now.p.distanceTo(now.t) / old.p.distanceTo(old.t), k = Math.abs(g - 1) < .05 ? w : (g ** w - 1) / (g - 1); ct = old.t.lerp(now.t, k); cp = old.p.lerp(now.p, k); }
  }
  view(cp, ct, c);
  const kickUp = j => { const u = vec(d.p[0], j); return d.k ? d.k[j][1] > 0 : cur.out ? u.z < 0 : UP.clone().cross(u).z < 0; };
  const intro = cur.intro ? 1 - ss(cur.intro, cur.intro + 2, ft) : 0, least = (tall() ? 7 : 6) + (tall() ? 5 : 8) * intro, show = q.map(() => R);

  const w = X ? (gone ? 1 : 0) : cur.id === 'day' ? ss(31, 60, t) : 0, cen = z => vec(z, pair[0]).add(vec(z, pair[1])).multiplyScalar(.5 * w), m0 = cen(P);
  const span = {film: t < BLAST ? 30 : 1.9, day: t < 40 ? 26 : 40, save: 10, push: 1e4, spin: 130}[cur.id], fwd = {film: 5, day: t < 40 ? 14 + 16 * intro : 26, save: 14, push: 30, spin: 60 + 100 * intro}[cur.id], end = cur.hit || d.t.at(-1);
  const t0 = X && gone && cur.id === 'film' ? BLAST : 0, back = Array.from({length: TN}, (_, k) => { const z = at(d, Math.max(t0, t - span * (1 - k / (TN - 1)))); return [z, cen(z)]; }), next = Array.from({length: FN}, (_, k) => { const z = at(d, Math.min(end, t + fwd * k / (FN - 1))); return [z, cen(z)]; });
  for (let j = 0; j < 3; j++) {
    const col = new THREE.Color(COL[cur.nm[j]]), e = E[j], rel = z => vec(z[0], j).sub(z[1]).add(m0); e.g.visible = trail[j].l.visible = ahead[j].l.visible = alive[j];
    if (!alive[j]) continue;
    e.g.position.copy(q[j]); e.spin(hours); e.u.sun.value.copy(sun); e.u.tint.value.copy(col); e.u.crack.value = j === 0 && cur.id === 'film' ? ss(BLAST - 1.1, BLAST, t) : 0; e.u.hot.value = 0;
    trail[j].set(back.map(rel), col, u => u * u * 1.15); ahead[j].set(next.map(rel), col, u => (.26 + .5 * intro) * (1 - u) * (cur.t0 ? ss(cur.t0, cur.t0 + 1, ft) : 1)); ahead[j].l.material.linewidth = 1.1 + .7 * intro;

    show[j] = Math.max(R, Math.min(least * unit(q[j]), dd[mi] * .25)); e.g.scale.setScalar(show[j]); const r = px(q[j], show[j]); if (r < H * .19 && !(cur.hit && t >= cur.hit - .001) && !hidden(q[j], q, j, alive)) label('b' + j, NAME[cur.nm[j]], q[j], COL[cur.nm[j]], (intro > .5 && kickUp(j) ? 1 : -1) * (Math.max(r, 5) + 16), intro > .5 && alive[0] ? Math.max(-.45, Math.min(.45, (q[j].x - mean(q, [0, 1, 2]).x) / 14)) : 0);
  }
  const [a, b] = near, dist = dd[mi], hit = cur.hit && t >= cur.hit - .001;

  const tf = cur.t0 ? [3.6, 4.6, cur.t0, cur.t0 + 1] : [4.6, 5.6, 7.4, 8.4], tri = cur.id === 'film' && ft > 9 ? 0 : ss(tf[0], tf[1], ft) * (1 - ss(tf[2], tf[3], ft)), mark = cur.id === 'push' ? Math.max(tri, .55 * ss(tf[2], tf[3], ft) * (1 - ss(60, 200, t))) : tri;
  ghost.l.visible = mark > .01; if (ghost.l.visible) { const p0 = cur.id === 'film' ? P : d.p[0], ids = gone ? [1, 2, 1, 2] : [0, 1, 2, 0]; ghost.set(ids.map(n => vec(p0, n)), new THREE.Color('#ffffff'), () => (gone ? .2 : .6) * mark); if (tri > .4) label('d', wan(dist), mean(q, gone ? [1, 2] : [0, 1, 2]), '#fff', gone ? 18 : 0); else if (cur.id === 'push' && intro < .5 && px(new V3(), q[0].distanceTo(q[1])) > 52 && mark > .3 && px(new V3(), vec(p0, 0).length()) > 52) label('gh', "Starting point", new V3(), '#c3cad6'); }

  const kick = d.k || (cur.v ? q.map((_, j) => { const u = vec(d.p[0], j).normalize(), v = (cur.out ? u : UP.clone().cross(u)).multiplyScalar(cur.v); return [v.x, -v.z]; }) : null), times = [0, ...(d.burns || [])].filter((x, k) => !k || x > .01);
  plume.forEach((m, j) => { m.visible = false; if (!kick || !alive[j]) return;
    times.forEach((tb, k) => { const age = ft - toFilm([tb]), last = k ? 3 : cur.intro + 1 - (cur.t0 || 0); if (age < 0 || age > last || k && !pair.includes(j)) return; let v;
      if (!k) v = new V3(kick[j][0], 0, -kick[j][1]); else { const o = pair[0] === j ? pair[1] : pair[0], z = at(d, t + .03), y = at(d, t - .03); v = vec(z, j).sub(vec(z, o)).sub(vec(y, j)).add(vec(y, o)); if (k === 1) v.negate(); }
      if (v.lengthSq() < 1e-12) return; v.normalize(); const I = (k ? ss(0, .4, age) : 1) * (1 - ss(last - 1.2, last, age)), z = show[j];
      m.visible = true; m.position.copy(q[j]).addScaledVector(v, -z * .92); m.quaternion.setFromUnitVectors(UP, v); m.scale.set(z * .62, z * (k ? 3 : 4) * (.6 + .4 * I), z * .62); m.material.uniforms.a.value = I * 1.3 * Math.min(1, (cam.position.distanceTo(q[j]) / 6) ** 2); m.material.uniforms.k.value = ft;
      arrow(j, q[j], v, z, tall() ? 40 : 52, COL[cur.nm[j]], ss(0, .7, age), I * .7, ''); }); });

  const fb = cur.id === 'film' ? toFilm([BLAST]) : cur.id === 'save' ? -.35 : 1e9, age = ft - fb; boom.visible = rocks.visible = age >= 0 && age < 9; flash.visible = ring.visible = false;
  if (boom.visible) { boom.position.copy(q[0]); Object.assign(boom.material.uniforms.age, {value: age}); boom.material.uniforms.sp.value = 2.1; boom.material.uniforms.life.value = 9; boom.material.uniforms.px.value = H * gl.getPixelRatio() / Math.tan(FOV / 2);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(); rocks.userData.forEach((r, k) => { Q.setFromAxisAngle(r.d, r.w + age * 1.4); M.compose(r.d.clone().multiplyScalar(R * .6 + r.v * 2.3 * (1 - Math.exp(-age * .5)) / .5).add(q[0]), Q, new V3(1, .8, .65).multiplyScalar(r.s * (1 - ss(6, 9, age)))); rocks.setMatrixAt(k, M); }); rocks.instanceMatrix.needsUpdate = true; rocks.material.emissiveIntensity = 1.6 * Math.exp(-age * .8);
    flash.visible = true; flash.position.copy(q[0]); flash.scale.setScalar(3 + 8 * Math.exp(-age * 2.4)); flash.material.opacity = Math.min(1, age * 14 + .3) * .8 * Math.exp(-age * 2.1); }
  else if (cur.id === 'film' && age > -3 && age < 0) { flash.visible = true; flash.position.copy(q[0]); flash.scale.setScalar(2.4 + 1.4 * ss(-3, 0, age)); flash.material.opacity = .55 * ss(-3, 0, age); }
  let lit = 0, lp = q[0]; if (boom.visible) lit = explode(q[0], age, 1); else fx.g.visible = false;

  hitB.visible = !!hit; if (hit) { const ha = ft - toFilm([cur.hit]) + .05, M = mean(q, near), u = q[b].clone().sub(q[a]).normalize(); hitB.position.copy(M); hitB.quaternion.setFromUnitVectors(new V3(1, 0, 0), u); hitB.material.uniforms.age.value = ha; hitB.material.uniforms.sp.value = 1.1; hitB.material.uniforms.life.value = 8; hitB.material.uniforms.px.value = H * gl.getPixelRatio() / Math.tan(FOV / 2);
    const hh = 1 - Math.exp(-ha * .5); E[a].u.hot.value = E[b].u.hot.value = hh; E[a].u.hotDir.value.copy(u); E[b].u.hotDir.value.copy(u).negate();
    flash.visible = true; flash.position.copy(hitB.position); flash.scale.setScalar(2 + 5 * Math.exp(-ha * 2.2)); flash.material.opacity = .12 + .7 * Math.exp(-ha * 2.4); lp = M; lit = .5 * explode(M, ha, .8); }
  E.forEach(x => { x.u.bp.value = lit; x.u.bpos.value.copy(lp); });

  const e = Math.min(.05, Math.max(.02, span * 1e-3)), z0 = at(d, t - e), z1 = at(d, Math.min(t + e, end)), g = z => vec(z, a).sub(vec(z, b)), v = hit ? impactV() : ft < (cur.t0 || 0) ? (cur.id === 'save' ? 5.43 : 0) : g(z1).sub(g(z0)).length() * 1e4 / ((Math.min(t + e, end) - Math.max(0, t - e)) * 3600);
  gauge('g1', dist / 40, (+(dist * 1e4).toPrecision(3)).toLocaleString('en-US'), 'km', "Closest pair"); gauge('g2', v / 14, v.toFixed(1), 'km/s', "Closing speed");
  $('clk').textContent = clock(hours);
}
const impactV = () => { const d = D[cur.id], n = d.t.length, i = [[0, 1], [0, 2], [1, 2]].filter(z => cur.nm[0] !== 'X' || z[0]).sort((x, y) => gap(d.p[n - 1], x) - gap(d.p[n - 1], y))[0]; const d0 = gap(d.p[n - 1], i) * 1e7, d1 = gap(d.p[n - 2], i) * 1e7, v1 = (d1 - d0) / ((d.t[n - 1] - d.t[n - 2]) * 3600), dm = (d0 + d1) / 2; return Math.sqrt(v1 * v1 + 4 * 3.986e14 * (1 / d0 - 1 / dm)) / 1e3; };
const gap = (p, [a, b]) => vec(p, a).distanceTo(vec(p, b));
const clock = h => { const m = Math.round(h * 60), dy = Math.floor(m / 1440), hh = Math.floor(m / 60); return m < 4320 ? `T+ ${String(hh).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` : `T+ ${dy} d ${String(hh % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };


function drawHelio(t) {
  const d = D[cur.h], n = cur.h === 'helio3' ? 3 : 2, az = Math.PI / 2, el = tall() ? 1.12 : .8, dist = (tall() ? 41 : 32) / Math.min(room, cam.aspect * .92);
  const pt = (tt, i) => { const p = at(d, tt), a = Math.atan2(p[2 * i + 1], p[2 * i]) - Math.atan2(p[1], p[0]) + Math.PI / 2, r = Math.hypot(p[2 * i], p[2 * i + 1]) / 1e4; return new V3(r * Math.cos(a), 0, -r * Math.sin(a)); };
  const ang = (p, q) => Math.acos(Math.min(1, p.dot(q) / p.length() / q.length())) * 180 / Math.PI;
  const b = Array.from({length: n}, (_, i) => pt(t, i)), cols = n === 3 ? [COL.A, COL.B, COL.C] : ['#d7e9f5', COL.C], names = n === 3 ? [NAME.A, NAME.B, NAME.C] : ["616 + Fantastic Four", NAME.C];
  const pw = ss(.3, 3.1, ft - cur.seg.find(z => z[4] === 'h')[0]), zoom = .16 ** (1 - pw), near0 = b[0].clone().multiplyScalar((1 - zoom) / .84);
  view(new V3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).multiplyScalar(dist * zoom).add(near0), near0, {q: b, alive: b.map(() => 1), pair: [0, 1], helio: 1});
  HO.sun.material.uniforms.t.value = ft * .15; let used = 0;
  HO.tr.forEach((l, i) => { l.l.visible = HO.ray[i].l.visible = i < n; if (i >= n) return; const span = Math.min(t - .25, 5); if (i) l.set(Array.from({length: TN}, (_, k) => pt(t - span * (1 - k / (TN - 1)), i)), new THREE.Color(cols[i]), u => .1 + .9 * u * u); else l.l.visible = false; HO.ray[i].set([new V3(), b[i]], new THREE.Color('#fff'), () => .22); });
  const place = (p, size, col) => { const e = HO.e[used++]; e.g.visible = true; e.g.position.copy(p); e.g.scale.setScalar(size); e.spin(ft * 5); e.u.sun.value.copy(p).negate(); }; HO.e.forEach(e => { e.g.visible = false; });
  b.forEach((p, i) => { const z = Math.max(.26, (tall() ? 9 : 11) * unit(p)); if (n === 2 && !i) { const o = new V3(Math.cos(ft * 2), 0, Math.sin(ft * 2)).multiplyScalar(z * 1.7); place(p.clone().add(o), z, 0); place(p.clone().sub(o), z, 0); } else place(p, z, 0); const close = i && ang(b[0], p) < 24, sd = i === 1 ? -1 : 1, duo = n === 2 && !i; label('h' + i, names[i], p, cols[i], duo ? -8 : close ? 22 : -30, duo ? 1.25 : close ? sd : 0); });
  label('sun', "Sun", new V3(), '#ffd9a0', 34);
  const goal = n === 3 ? [Math.PI / 3, -Math.PI / 3] : [-Math.PI / 3]; goal.forEach((g, i) => { const p = new V3(10 * Math.cos(Math.PI / 2 + g), 0, -10 * Math.sin(Math.PI / 2 + g)), far = p.distanceTo(b[i + 1]) > 1.8; HO.goal[i].visible = far; HO.goal[i].position.copy(p); HO.goal[i].scale.setScalar(26 * unit(p)); if (far) label('g' + i, "Parking spot", p, '#c3cad6', 26); }); if (n === 2) HO.goal[1].visible = false;
  for (let i = 1; i < n; i++) { const m = b[0].clone().normalize().add(b[i].clone().normalize()); if (m.length() > .3 && ang(b[0], b[i]) > 14) label('an' + i, ang(b[0], b[i]).toFixed(0) + '°', m.normalize().multiplyScalar(4), '#fff', 0); }

  const rot = Math.PI / 2 - Math.atan2(at(d, t)[1], at(d, t)[0]);
  for (const [T, i, v] of d.hb) { const age = ft - toFilm(['h', T]); const late = T < .3 ? 1.6 : 0, a2 = age - late; if (a2 < 0 || a2 > 3) continue; const x = v[0] * Math.cos(rot) - v[1] * Math.sin(rot), y = v[0] * Math.sin(rot) + v[1] * Math.cos(rot); arrow(i, b[i], new V3(x, 0, -y), 12 * unit(b[i]), tall() ? 36 : 50, cols[i], ss(0, .6, a2), .7 * (1 - ss(2.2, 3, a2)), ''); }
  let near = 1e9, am = 999; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { near = Math.min(near, b[i].distanceTo(b[j])); am = Math.min(am, ang(b[i], b[j])); }
  gauge('g1', near / 20, (near / 10 * 149.6).toFixed(0), 'M km', n === 3 ? "Closest pair" : "Third to the pair"); gauge('g2', am / 180, am.toFixed(0), "degrees", "Angle seen from Sun"); $('clk').textContent = `T+ ${t.toFixed(1)} years`;
}
function view(p, t, c) {
  if (free) { const m = c.helio ? new V3() : mean(c.q, c.alive[0] && (cur.id !== 'day' || c.t < 31) ? [0, 1, 2].filter(i => c.alive[i]) : c.pair), ext = c.helio ? 11 : Math.max(...c.q.filter((_, i) => c.alive[i]).map(x => Math.min(40, x.distanceTo(m)))) + R; if (free.d === null) { const v = p.clone().sub(m); free.d = v.length() / ext; free.a = Math.atan2(v.z, v.x); free.e = Math.asin(v.y / v.length()); } const r = Math.max(R * 2.2, free.d * ext); p = new V3(Math.cos(free.a) * Math.cos(free.e), Math.sin(free.e), Math.sin(free.a) * Math.cos(free.e)).multiplyScalar(r).add(m); t = m; }
  cam.position.copy(p); cam.lookAt(t); cam.updateMatrixWorld(); sky.position.copy(p);
}
const gauge = (id, k, n, u, s) => { const e = $(id); e.querySelector('.v').style.strokeDashoffset = 100 - 100 * Math.min(1, Math.max(0, k)); e.querySelector('b').textContent = n; e.querySelector('small').textContent = u; e.querySelector('span').textContent = s; };
function draw() {
  if (!cur || !D.film || !E.length) return; const s = sim(ft); for (const k in lab) lab[k].used = 0; arrows.forEach(a => { a.g.visible = false; }); local.visible = !s.h; helio.visible = s.h; bloom.strength = s.h ? .7 : .55;
  s.h ? drawHelio(s.t) : drawLocal(s.t); for (const k in lab) if (!lab[k].used) lab[k].hidden = true; tidy();
  let c = ''; for (const e of cur.cap) if (pass(e, s)) c = e.at(-1); if ($('cap').textContent !== c) $('cap').textContent = c;
  let e = 0; for (const q of cur.en) if (pass(q, s)) e = q.at(-1); $('re').textContent = e ? e.toFixed(2) : '0'; $('ro').textContent = ft >= film() - .01 || cur.hit && s.t >= cur.hit ? cur.end : "Under way";
  $('seek').value = ft / film() * 1000; $('fill').style.width = ft / film() * 100 + '%'; let n = -1; cur.ev.forEach((v, i) => { if (pass(v, s)) n = i; }); [...$('evs').children].forEach((x, i) => { x.className = i < n ? 'past' : i === n ? 'now' : ''; });
  comp.render();
}
function loop(n) { requestAnimationFrame(loop); if (!visible) { last = n; return; } if (on) { ft = Math.min(film(), ft + Math.min(.1, (n - last) / 1000) * $('spd').value); dirty = true; if (ft >= film()) set(false); } last = n; if (dirty) { dirty = false; draw(); } }
function set(v) { on = v; $('play').textContent = v ? "Pause" : ft >= film() ? "Replay" : "Play"; dirty = true; }
function pick(id, go) { cur = S.find(s => s.id === id); ft = 0; follow(); for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.id === id); const tb = $('tab-' + id), bx = $('tabs'); bx.scrollLeft = tb.offsetLeft - (bx.clientWidth - tb.offsetWidth) / 2;
  $('evs').innerHTML = cur.ev.map(e => { const p = toFilm(e) / film() * 100; return `<li style="left:${p}%${p > 88 ? ';--x:-100%' : p < 6 ? ';--x:0%' : ''}"><span>${e.at(-1)}</span></li>`; }).join(''); set(go); }
function follow() { free = null; $('auto').className = 'off'; dirty = true; }
const grab = () => { if (!free) { free = {d: null, a: 0, e: 0}; draw(); $('auto').className = ''; } };


$('tabs').innerHTML = S.map(s => `<button data-id="${s.id}" id="tab-${s.id}">${s.n}</button>`).join('');
const EMBED = location.hash === '#embed'; if (EMBED) document.documentElement.className = 'embed';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b && D.film && E.length) pick(b.dataset.id, !calm); };
$('play').onclick = () => { if (!cur) return; if (ft >= film()) ft = 0; set(!on); };
$('seek').oninput = e => { if (!cur) return; ft = e.target.value / 1000 * film(); set(false); };
$('auto').onclick = follow;
$('zin').onclick = () => { if (cur) { grab(); free.d *= .8; dirty = true; } }; $('zout').onclick = () => { if (cur) { grab(); free.d *= 1.25; dirty = true; } };
let ptr = null; cv.onpointerdown = e => { ptr = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch {} };
cv.onpointermove = e => { if (!ptr || !cur) return; const dx = e.clientX - ptr[0], dy = e.clientY - ptr[1]; if (!free && (e.pointerType === 'touch' ? Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) : Math.hypot(dx, dy) < 5)) return; grab(); free.a += dx * .006; free.e = Math.min(1.5, Math.max(-1.5, free.e + dy * .006)); ptr = [e.clientX, e.clientY]; dirty = true; };
cv.onpointerup = cv.onpointercancel = () => { ptr = null; };
const size = new ResizeObserver(() => { const r = $('stage').getBoundingClientRect(); W = r.width; H = r.height; gl.setPixelRatio(Math.min(W < 700 ? 2 : 1.75, devicePixelRatio || 1)); gl.setSize(W, H, false); comp.setPixelRatio(gl.getPixelRatio()); comp.setSize(W, H); cam.aspect = W / H; const top = $('tabs').getBoundingClientRect().bottom - r.top, bot = $('hud').offsetHeight - (H < 500 ? 8 : W < 700 ? 46 : 20); room = Math.min(1, Math.max(.34, (H - top - bot) / H)); safe = [top + 12, H - bot + 20]; const f = Math.min(.25, Math.max(0, (bot - top) / 2 / H)); cam.setViewOffset(W, H, 0, H * f, W, H); cam.updateProjectionMatrix(); dirty = true; }); size.observe($('stage'));
const seen = new IntersectionObserver(e => { visible = e[0].isIntersecting; dirty = true; }); seen.observe($('stage'));


let got = 0; const need = 5, ok = v => { got++; $('cap').textContent = `Loading images and orbits, ${got}/${need}`; return v; };

const PACK = window.DATA;
const json = u => PACK ? Promise.resolve(PACK[u]).then(ok) : fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json(); }).then(ok);
const src = k => PACK ? Promise.resolve(PACK[k]) : fetch(`tex/${k}.jpg`).then(r => { if (!r.ok) throw Error(k); return r.blob(); }).then(b => URL.createObjectURL(b));
const img = (k, srgb) => src(k).then(u => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = u; })).then(i => { const t = new THREE.Texture(i); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; tex[k] = t; ok(); });
Promise.all([json('tracks.json'), json('stars.json'), img('day', 1), img('night', 1), img('brc', 0)]).then(([a, s]) => { for (const x of a) D[x.id] = x; stars(s); build(); pick(EMBED ? 'day' : 'film', !calm); requestAnimationFrame(loop); }).catch(e => { console.error(e); $('cap').textContent = "The data did not load. Please refresh the page."; });
