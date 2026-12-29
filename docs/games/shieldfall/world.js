// The arena: sky, canyon, buildings, and everything needed to walk, shoot and find a path in it.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE } from './tex.js';
const { PI, abs, min, max, floor, hypot, sin, cos, pow, sqrt } = Math;
export const SUN = new THREE.Vector3(-.62, .46, .52).normalize();
const HAZE = new THREE.Color(.62, .43, .36);
const sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const hs = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const vn = (x, y) => { const i = floor(x), j = floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hs(i, j) * (1 - f) + hs(i + 1, j) * f) * (1 - g) + (hs(i, j + 1) * (1 - f) + hs(i + 1, j + 1) * f) * g; };
const fb = (x, y, o = 5) => { let a = .5, s = 0, t = 0; for (let i = 0; i < o; i++) { s += a * vn(x + i * 9.1, y - i * 4.7); t += a; a *= .5; x *= 2.03; y *= 2.03; } return s / t; };

// Mist that is thicker near the ground and glows towards the sun
const G3 = v => `vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`;
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogV;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvFogV=mvPosition.xyz;\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vFogV;uniform float fogDensity;\n#endif';
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
{vec3 wv=transpose(mat3(viewMatrix))*vFogV;float D=length(wv);vec3 wd=wv/D;float ky=.075*wv.y;float od=fogDensity*exp(-.075*max(0.,cameraPosition.y))*D*(abs(ky)<.001?1.:(1.-exp(-ky))/ky);
float ff=1.-exp(-od);float sg=pow(max(dot(wd,${G3(SUN)}),0.),5.);vec3 fc=mix(fogColor,vec3(1.5,.86,.5),sg*.75);
#ifdef FOG_ADD
gl_FragColor.rgb*=1.-ff;
#else
gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);
#endif
}
#endif`;

/* ---------- sky ---------- */
function skyMesh() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform float t;${NOISE}
float f3(vec2 u){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(u,4096.);u=u*2.03+7.1;a*=.5;}return s;}
void main(){vec3 v=normalize(d),S=${G3(SUN)};float y=max(v.y,0.),sd=dot(v,S);
vec3 c=mix(vec3(.82,.47,.33),vec3(.3,.31,.42),smoothstep(0.,.26,y));c=mix(c,vec3(.05,.1,.2),smoothstep(.16,.85,y));
c+=vec3(1.2,.55,.24)*pow(max(sd,0.),7.)*.65+vec3(1.5,.9,.5)*pow(max(sd,0.),60.)*.8;
vec2 q=v.xz/(abs(v.y)+.15);
{vec2 st=v.xz/(.4+abs(v.y))*150.;vec2 i=floor(st),f=fract(st)-.5;float h=h1(i,4096.);c+=step(.985,h)*smoothstep(.16,.0,length(f-(h2(i+3.,4096.)-.5)*.6))*smoothstep(.25,.8,y)*vec3(.7,.8,1.)*.7;}
// the giant planet and its moon
{vec3 P=normalize(vec3(.78,.36,-.6));float R=.43;vec3 X=normalize(cross(P,vec3(.25,1.,.1))),Y=cross(X,P);vec2 p=vec2(dot(v,X),dot(v,Y))/R;float r=length(p);
if(dot(v,P)>0.){float atm=exp(-max(r-1.,0.)*16.);
if(r<1.){vec3 n=X*p.x+Y*p.y-P*sqrt(1.-r*r);float li=smoothstep(-.12,.75,dot(n,normalize(S+vec3(0.,.12,0.))));float la=p.y*7.+f3(vec2(asin(clamp(p.x/sqrt(1.-p.y*p.y+1e-4),-1.,1.))*2.4+9.,p.y*9.))*1.7;
vec3 b=mix(vec3(.62,.42,.36),vec3(.9,.78,.64),.5+.5*sin(la*2.1));b=mix(b,vec3(.35,.36,.5),smoothstep(.45,.75,f3(vec2(p.x*1.6+20.,p.y*13.))));
float rim=pow(r,7.);vec3 pc=b*li*.82+vec3(.45,.5,.75)*rim*li*.5;float edge=smoothstep(1.,.985,r);c=mix(c,pc+c*.52,edge*smoothstep(-.02,.2,v.y));}
else c+=vec3(.4,.38,.5)*atm*.16*smoothstep(0.,.2,v.y);}
vec3 M=normalize(vec3(.3,.52,-.8));vec3 mx=normalize(cross(M,vec3(0,1,0))),my=cross(mx,M);vec2 k=vec2(dot(v,mx),dot(v,my))/.042;float mr=length(k);if(mr<1.&&dot(v,M)>0.){vec3 n=mx*k.x+my*k.y-M*sqrt(1.-mr*mr);c=mix(c,vec3(.75,.7,.68)*(.6+.6*f3(k*3.+30.))*max(0.,dot(n,S))+c*.6,smoothstep(1.,.92,mr));}}
// clouds, thin and lit from below
float cl=f3(q*vec2(1.1,2.2)+vec2(t*.004,0.)+f3(q*2.+3.)*.6);float cd=smoothstep(.5,.78,cl)*smoothstep(.02,.2,v.y);c=mix(c,mix(vec3(.5,.34,.36),vec3(1.5,.86,.58),pow(max(sd*.5+.5,0.),2.5))*(.65+.5*cl),cd*.62);
float sn=smoothstep(.9991,.9996,sd);c+=vec3(30.,20.,11.)*sn;
if(v.y<0.)c=mix(c,vec3(.27,.18,.14),smoothstep(0.,-.12,v.y));gl_FragColor=vec4(c,1.);}` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}

export function buildWorld(renderer, T) {
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(HAZE, .0062);
  const sky = skyMesh();
  { const e = new THREE.Scene(); e.add(sky); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(e, .02, .1, 1000).texture; scene.environmentIntensity = .62; pm.dispose(); }
  { const rt = new THREE.WebGLCubeRenderTarget(1024, { generateMipmaps: false }), cc = new THREE.CubeCamera(.1, 1000, rt), e = new THREE.Scene(); sky.material.fragmentShader = sky.material.fragmentShader.replace('gl_FragColor=vec4(c,1.);}', 'c=sqrt(clamp(c/6.,0.,1.))+(h1(gl_FragCoord.xy,4096.)-.5)/255.;gl_FragColor=vec4(c,1.);}').replace('c+=vec3(30.,20.,11.)*sn;', ''); sky.material.needsUpdate = true; e.add(sky); cc.update(renderer, e);
    sky.material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { m: { value: rt.texture } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `varying vec3 d;uniform samplerCube m;void main(){vec3 v=normalize(d);vec3 c=textureCube(m,vec3(-v.x,v.yz)).rgb;gl_FragColor=vec4(c*c*6.+vec3(30.,20.,11.)*smoothstep(.9991,.9996,dot(v,${G3(SUN)})),1.);}` }); sky.renderOrder = 10; sky.geometry = new THREE.SphereGeometry(500, 16, 12); }
  scene.add(sky);
  const sun = new THREE.DirectionalLight('#ffd0a0', 4.6); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0003; sun.shadow.normalBias = .035; sun.shadow.radius = 2.2;
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 52, bottom: -52, near: 1, far: 190 }); scene.add(sun, sun.target); sun.position.copy(SUN).multiplyScalar(90); sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true; // nothing solid moves, so this is drawn once

  /* ----- solid things are tilted boxes, kept in a grid so checks stay quick ----- */
  const solids = [], CELL = 4, GW = 34, GD = 26, cells = Array.from({ length: GW * GD }, () => []);
  const cx = x => min(GW - 1, max(0, floor(x / CELL + GW / 2))), cz = z => min(GD - 1, max(0, floor(z / CELL + GD / 2)));
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _m = new THREE.Matrix4();
  function solid(x, y, z, w, h, d, q, kind) {
    const s = { x, y, z, w: w / 2, h: h / 2, d: d / 2, a: new Float64Array(9), kind, i: solids.length, seen: 0 };
    _m.makeRotationFromQuaternion(q); const e = _m.elements; s.a.set([e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]]);
    const ex = abs(e[0]) * s.w + abs(e[4]) * s.h + abs(e[8]) * s.d, ez = abs(e[2]) * s.w + abs(e[6]) * s.h + abs(e[10]) * s.d;
    for (let i = cx(x - ex - .6); i <= cx(x + ex + .6); i++) for (let j = cz(z - ez - .6); j <= cz(z + ez + .6); j++) cells[j * GW + i].push(s);
    solids.push(s); return s;
  }
  const bins = { panel: [], deck: [], glow: [], rock: [] };
  // B: a box you can see and bump into. o: {ry, rx, rz, q, mat, c, no (no collision), hide}
  function B(x, y, z, w, h, d, o = {}) {
    const q = o.q || _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')).clone(), mat = o.mat || 'panel';
    if (!o.no) solid(x, y, z, w, h, d, q, mat);
    if (o.hide) return;
    const g0 = new RoundedBoxGeometry(w, h, d, 1, min(o.b ?? .05, w / 2.2, h / 2.2, d / 2.2)), g = g0.index ? g0.toNonIndexed() : g0;
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, col = new Float32Array(p.count * 3), c = new THREE.Color(o.c || '#ffffff').multiplyScalar(o.k || 1), sc = mat === 'deck' ? 2.6 : 4.2, ox = hs(x, z) * 3, oy = hs(z, y) * 3;
    for (let i = 0; i < p.count; i += 3) { // each triangle takes its texture direction from the way it faces
      const nx = abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2)), ny = abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2)), nz = abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2));
      for (let k = i; k < i + 3; k++) { const a = p.getX(k), b = p.getY(k), e = p.getZ(k); if (ny >= nx && ny >= nz) uv.setXY(k, (a + ox) / sc, (e + oy) / sc); else if (nx > nz) uv.setXY(k, (e + ox) / sc, (b + oy) / sc); else uv.setXY(k, (a + ox) / sc, (b + oy) / sc); col.set([c.r, c.g, c.b], k * 3); }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.applyMatrix4(_m.compose(_v.set(x, y, z), q, new THREE.Vector3(1, 1, 1))); bins[mat].push(g);
  }
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  function ramp(x0, y0, z0, x1, y1, z1, w, o = {}) { // top surface runs between the two points
    Z.set(x1 - x0, y1 - y0, z1 - z0); const L = Z.length(); Z.normalize(); X.crossVectors(new THREE.Vector3(0, 1, 0), Z).normalize(); Y.crossVectors(Z, X);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)), th = .4;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2;
    B(mx - Y.x * th / 2, my - Y.y * th / 2, mz - Y.z * th / 2, w, th, L + .3, { q, mat: 'deck', ...o });
    for (const s of [-1, 1]) B(mx + X.x * s * (w / 2 + .09) - Y.x * .08, my - Y.y * .08, mz + X.z * s * (w / 2 + .09) - Y.z * .08, .2, .62, L + .3, { q, c: '#8d9296' });
  }
  const GREY = '#a4a9ad', DK = '#6d747b', OR = '#c86a2a', WH = '#d5d6d2';
  const both = f => { f(1); f(-1); }; // the map is the same from both ends, turned half way round

  // middle: a raised deck round the relay tower
  B(0, 3.72, 0, 18, .56, 12, { mat: 'deck', c: '#b9bcbe' }); B(0, 3.7, 0, 18.3, .34, 12.3, { c: DK, no: 1 });
  B(0, 1.7, 0, 3.4, 3.6, 3.4, { c: GREY }); B(0, 6.0, 0, 2.6, 4.2, 2.6, { c: WH }); B(0, 8.3, 0, 3.2, .5, 3.2, { c: DK }); B(0, 11.5, 0, 1.3, 6.4, 1.3, { c: GREY }); B(0, 17.5, 0, .5, 7, .5, { c: DK, no: 1 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2; B(cos(a) * 1.35, 6, sin(a) * 1.35, .16, 3.2, .16, { mat: 'glow', c: '#4fd0ff', k: 3, no: 1 }); B(cos(a + .785) * 1.55, 7, sin(a + .785) * 1.55, .42, 7, .42, { c: DK, ry: -a, no: 1 }); }
  for (const h of [13.2, 15.6, 18]) B(0, h, 0, 2.6 - (h - 13) * .3, .12, 2.6 - (h - 13) * .3, { c: DK, no: 1, ry: h });
  B(0, 21.1, 0, .22, .22, .22, { mat: 'glow', c: '#ff3a20', k: 8, no: 1 });
  both(s => both(k => {
    B(s * 7.4, 1.7, k * 4.6, 1.2, 3.6, 1.2, { c: GREY }); B(s * 7.4, .35, k * 4.6, 1.7, .9, 1.7, { c: DK }); B(s * 7.4, 3.2, k * 4.6, 1.7, .5, 1.7, { c: DK, no: 1 });
    B(s * 6.0, 4.42, k * 5.75, 5.6, .95, .26, { c: WH }); B(s * 6.0, 4.86, k * 5.75, 5.7, .12, .36, { c: OR, no: 1 });
    B(s * 8.75, 4.42, k * 3.9, .26, .95, 3.8, { c: WH }); B(s * 8.75, 4.86, k * 3.9, .36, .12, 3.9, { c: OR, no: 1 });
    B(s * 4.4, 3.38, k * 3, .5, .06, 2.2, { mat: 'glow', c: '#ffd9a8', k: 3, no: 1 });
  }));
  both(s => { ramp(0, 4, s * 5.8, 0, -.05, s * 15.4, 4.4); B(s * 5.6, 4.6, 0, .9, 1.2, 1.6, { c: DK }); B(s * 5.6, 5.24, 0, 1, .1, 1.7, { c: OR, no: 1 }); });

  // the two bases, joined to the middle by bridges
  both(s => {
    const R = (x, y, z, w, h, d, o = {}) => B(x * s, y, z * s, w, h, d, { ...o, ry: (o.ry || 0) });
    R(16.6, 3.8, 0, 15.6, .4, 3.4, { mat: 'deck' }); R(16.6, 3.5, 0, 15.6, .3, 1, { c: DK, no: 1 });
    for (const z of [-1.62, 1.62]) { for (const x of [11.5, 16.5, 21.5]) R(x, 4.45, z, .12, .95, .12, { c: DK, no: 1 }); R(16.6, 4.92, z, 14.4, .1, .12, { c: OR, no: 1 }); R(16.6, 4.5, z, 14.4, .06, .06, { c: DK, no: 1 }); B(16.6 * s, 4.45, z * s, 14.4, .95, .1, { hide: 1 }); }
    R(16.6, 1.8, 0, .9, 3.7, 1.6, { c: GREY });
    R(31, .01, 0, 13.6, .12, 15.8, { mat: 'deck', b: .01 });
    R(31, 3.75, 0, 14.6, .5, 16.6, { mat: 'deck', c: '#b9bcbe' }); R(31, 3.66, 0, 15, .5, 17, { c: DK, no: 1 });
    R(24.2, 1.75, 0, .6, 3.6, 5.4, { c: GREY }); R(24.2, 1.75, 7.1, .6, 3.6, 2.2, { c: GREY }); R(24.2, 1.75, -7.1, .6, 3.6, 2.2, { c: GREY }); R(24.2, 3.2, 0, .5, .7, 16, { c: DK });
    R(37.8, 1.75, 0, .6, 3.6, 16.4, { c: GREY });
    for (const z of [-7.9, 7.9]) { R(26.3, 1.75, z, 4, 3.6, .6, { c: GREY }); R(35, 1.75, z, 6, 3.6, .6, { c: GREY }); R(30, 3.2, z, 4, .7, .5, { c: DK }); }
    R(31, 1.75, 0, .9, 3.6, 3.2, { c: GREY }); R(34.6, .6, 4.8, 2, 1.2, 1, { c: DK }); R(34.8, .55, -4.6, 1.1, 1.1, 2, { c: OR }); R(27.4, .5, -1, .9, 1, 1.6, { c: DK });
    for (const x of [27.5, 34.5]) for (const z of [-4, 4]) { R(x, 3.44, z, .3, .08, 3, { mat: 'glow', c: '#ffdfb5', k: 4, no: 1 }); }
    for (const z of [-4.5, 4.5]) { R(23.86, 3.0, z, .06, .1, 2.6, { mat: 'glow', c: s > 0 ? '#4fd0ff' : '#ff9a4a', k: 4, no: 1 }); for (const e of [-1.7, 1.7]) R(24.1, 1.5, z + e, .9, 3.2, .3, { c: OR, no: 1 }); }
    // roof edge, roof hut, radar mast
    for (const z of [-5.4, 5.4]) R(23.9, 4.45, z, .3, .95, 6, { c: WH }); R(38.1, 4.45, 0, .3, .95, 16.8, { c: WH });
    R(28.3, 4.45, -8.2, 9, .95, .3, { c: WH }); R(37.6, 4.45, -8.2, 1.2, .95, .3, { c: WH }); R(28.2, 4.45, 8.2, 8.8, .95, .3, { c: WH }); R(37.7, 4.45, 8.2, 1, .95, .3, { c: WH });
    for (const z of [-5.4, 5.4]) R(23.9, 4.95, z, .4, .1, 6.1, { c: OR, no: 1 });
    R(32.4, 5.05, 0, 3, 2.1, 3.4, { c: WH }); R(32.4, 6.2, 0, 3.4, .25, 3.8, { c: DK }); R(30.86, 5.1, 0, .06, .3, 2, { mat: 'glow', c: '#4fd0ff', k: 3, no: 1 }); R(33, 8.4, 0, .18, 4.4, .18, { c: DK, no: 1 }); R(33, 9.6, 0, 1.6, .9, .12, { c: WH, no: 1, rx: -.5 }); R(28, 4.55, -4.6, 1.6, 1.1, .8, { c: DK }); R(27.4, 4.55, 4.2, .8, 1.1, 2, { c: DK });
    ramp(35.4 * s, 4, 8.3 * s, 35.4 * s, -.05, 17.6 * s, 3); ramp(35.4 * s, 4, -8.3 * s, 35.4 * s, -.05, -17.6 * s, 3);
    // cover in the open: containers, barriers, crates
    R(15, 1.35, 13.5, 2.6, 2.7, 6.4, { c: s > 0 ? '#4f93b5' : '#c05a35', ry: .3 * s }); R(20.5, 1.3, 21, 6.4, 2.6, 2.6, { c: '#7d8486', ry: .12 }); R(19.4, 3.45, 21.2, 2.6, 1.7, 2.3, { c: OR, ry: -.3 });
    R(12, 1.3, -21.5, 6.2, 2.6, 2.5, { c: s > 0 ? '#a9793b' : '#7b9a7e', ry: -.4 });
    for (const [x, z, r] of [[19, 6.6, .1], [12.5, 7.4, 1.4], [6, 20, .2], [9, -14.5, .5], [19.5, -8.8, 1.5], [24, -16, .7], [2.6, 25.5, 1.3], [-5, 24, 0], [29, 24.5, .2], [40.5, 6, 1.5]]) { R(x, .5, z, 2.8, 1.05, .5, { c: WH, ry: r * 1 }); R(x, .13, z, 2.9, .3, .86, { c: DK, ry: r, no: 1 }); R(x, 1.0, z, 2.82, .1, .54, { c: OR, ry: r, no: 1 }); }
    for (const [x, z, w, r] of [[16.8, -14.6, 1.3, .3], [18.1, -15.3, 1, .8], [17.2, -14.8, 1.0, 1.2, 1.3], [7.5, 12.4, 1.2, .5], [28, 13.4, 1.3, .2], [29.4, 13, 1, .9], [42, -9, 1.3, .4], [3.4, -21, 1.2, .9], [42.5, 13.5, 1.5, .1]].map(a => a)) R(x, w / 2 + (r > 1.1 ? 1.25 : 0), z, w, w, w, { c: hs(x, z) > .5 ? '#6f7b64' : '#8a8377', ry: r });
    for (const [x, y, z, a, b2, r, c] of [[15, 1.35, 13.5, 2.6, 6.4, .3 * s, s > 0 ? '#4f93b5' : '#c05a35'], [20.5, 1.3, 21, 6.4, 2.6, .12, '#7d8486'], [12, 1.3, -21.5, 6.2, 2.5, -.4, s > 0 ? '#a9793b' : '#7b9a7e']]) { // ribs
      const lng = max(a, b2), n = floor(lng / .42); for (let i = 1; i < n; i++) for (const k of [-1, 1]) { const u = -lng / 2 + i * lng / n, v = (min(a, b2) / 2 + .03) * k, lx = a > b2 ? u : v, lz = a > b2 ? v : u; B(x * s + lx * cos(r) + lz * sin(r), y, z * s - lx * sin(r) + lz * cos(r), a > b2 ? .2 : .1, 2.25, a > b2 ? .1 : .2, { c, ry: r, no: 1, b: .04 }); }
    }
    // pipes along the canyon side
    for (const y of [.5, .95]) R(20, y, 28.6, 26, .3, .3, { c: y > .6 ? OR : GREY, b: .14 }); for (let i = 0; i < 6; i++) R(9 + i * 4.6, .5, 28.6, .3, 1.3, .7, { c: DK, no: 1 });
    // lamp posts
    for (const [x, z] of [[10.5, 17.5], [27, -20.5], [41.5, 0]]) { R(x, 2.4, z, .2, 4.8, .2, { c: DK }); R(x, 4.8, z, .9, .16, .4, { c: DK, no: 1 }); R(x, 4.69, z, .7, .06, .28, { mat: 'glow', c: '#ffe0b0', k: 7, no: 1 }); }
  });

  /* ----- ground and cliffs ----- */
  const flat = (x, z) => { x = abs(x); const a = sm(3, 0, max(x - 10, abs(z) - 16.5)), b = sm(3, 0, max(abs(x - 31) - 8.5, abs(z) - 18.5)), c = sm(3, 0, max(x - 26, abs(z) - 3)); return max(a, b, c); };
  const edge = (x, z) => pow(pow(abs(x) / 47, 4) + pow(abs(z) / 32.5, 4), .25);
  function Hraw(x, z) {
    let h = (fb(x * .09 + 5, z * .09, 4) - .5) * 1.3 * (1 - flat(x, z)); const d = edge(x, z);
    if (d > .93) {
      const a = Math.atan2(z, x * .7), t = .32 + .95 * sm(.3, .72, fb(cos(a) * 1.7 + 4, sin(a) * 1.7 + 8, 3)), dd = d + (fb(x * .07, z * .07 + 40, 4) - .5) * .22;
      let c = 19 * t * sm(1.0, 1.15, dd) + 13 * t * sm(1.24, 1.5, dd) + 15 * t * sm(1.8, 2.5, dd); c += (fb(x * .13 + 60, z * .13, 5) - .5) * 9 * sm(1, 1.2, dd); const q = c / 3.1, f = q - floor(q); c = (floor(q) + sm(.25, .95, f)) * 3.1 * .55 + c * .45; h += max(0, c) * sm(.97, 1.05, dd);
    }
    return h;
  }
  const HN = 241, HM = 181, HS = .5, hg = new Float32Array(HN * HM); for (let j = 0; j < HM; j++) for (let i = 0; i < HN; i++) hg[j * HN + i] = Hraw((i - 120) * HS, (j - 90) * HS);
  const H = (x, z) => { let u = x / HS + 120, v = z / HS + 90; u = min(HN - 1.001, max(0, u)); v = min(HM - 1.001, max(0, v)); const i = floor(u), j = floor(v), f = u - i, g = v - j, k = j * HN + i; return (hg[k] * (1 - f) + hg[k + 1] * f) * (1 - g) + (hg[k + HN] * (1 - f) + hg[k + HN + 1] * f) * g; };

  /* ----- bumping into things ----- */
  let stamp = 0;
  // Push a standing body (feet at p) out of walls. Returns true when it stands on something.
  function collide(p, r, h, vel) {
    let ground = false; stamp++;
    const c = cells[cz(p.z) * GW + cx(p.x)], ys = [r, h * .5, h - r];
    for (let it = 0; it < 2; it++) for (const s of c) {
      if (abs(p.y + h / 2 - s.y) > h / 2 + s.h + s.w + s.d) continue; const A = s.a;
      for (const y of ys) {
        const dx = p.x - s.x, dy = p.y + y - s.y, dz = p.z - s.z;
        const a = dx * A[0] + dy * A[1] + dz * A[2], b = dx * A[3] + dy * A[4] + dz * A[5], e = dx * A[6] + dy * A[7] + dz * A[8];
        const qa = min(s.w, max(-s.w, a)), qb = min(s.h, max(-s.h, b)), qe = min(s.d, max(-s.d, e)); let na = a - qa, nb = b - qb, ne = e - qe, d = na * na + nb * nb + ne * ne;
        if (d >= r * r) continue; let push;
        if (d > 1e-9) { d = sqrt(d); na /= d; nb /= d; ne /= d; push = r - d; }
        else { const pa = s.w - abs(a), pb = s.h - abs(b), pe = s.d - abs(e); na = nb = ne = 0; if (pb <= pa && pb <= pe) { nb = b < 0 ? -1 : 1; push = pb + r; } else if (pa < pe) { na = a < 0 ? -1 : 1; push = pa + r; } else { ne = e < 0 ? -1 : 1; push = pe + r; } }
        const nx = na * A[0] + nb * A[3] + ne * A[6], ny = na * A[1] + nb * A[4] + ne * A[7], nz = na * A[2] + nb * A[5] + ne * A[8];
        if (ny > .62) { p.y += push / ny; ground = true; if (vel && vel.y < 0) vel.y = 0; }
        else { p.x += nx * push; p.y += ny * push * (ny < 0 ? 1 : .3); p.z += nz * push; if (vel) { const vd = vel.x * nx + vel.y * ny + vel.z * nz; if (vd < 0) { vel.x -= nx * vd; vel.y -= ny * vd; vel.z -= nz * vd; } } }
      }
    }
    const d = edge(p.x, p.z); if (d > .965) { p.x *= .965 / d; p.z *= .965 / d; }
    const g = H(p.x, p.z); if (p.y <= g + .3) { const gx = (H(p.x + .3, p.z) - g) / .3, gz = (H(p.x, p.z + .3) - g) / .3, sl = hypot(gx, gz); if (sl > .8) { const k = min(.3, (sl - .7) * .16) / sl; p.x -= gx * k; p.z -= gz * k; if (vel) { const vd = (vel.x * gx + vel.z * gz) / sl; if (vd > 0) { vel.x -= gx / sl * vd; vel.z -= gz / sl * vd; } } } } // too steep to climb
    if (p.y <= g + .02) { p.y = g; ground = true; if (vel && vel.y < 0) vel.y = 0; }
    return ground;
  }
  // First thing a straight line hits
  const hit = { t: 0, x: 0, y: 0, z: 0, nx: 0, ny: 1, nz: 0, kind: '' };
  function ray(o, d, far = 200) {
    let best = far, bs = null, bn = 0, bg = 1; stamp++;
    // step through the grid
    let i = floor(o.x / CELL + GW / 2), j = floor(o.z / CELL + GD / 2); const si = d.x > 0 ? 1 : -1, sj = d.z > 0 ? 1 : -1, ix = 1 / (d.x || 1e-9), iz = 1 / (d.z || 1e-9);
    let tx = ((i + (si > 0 ? 1 : 0) - GW / 2) * CELL - o.x) * ix, tz = ((j + (sj > 0 ? 1 : 0) - GD / 2) * CELL - o.z) * iz, t = 0;
    for (let n = 0; n < 80 && t < best; n++) {
      if (i >= 0 && j >= 0 && i < GW && j < GD) for (const s of cells[j * GW + i]) {
        if (s.seen === stamp) continue; s.seen = stamp; const A = s.a, dx = o.x - s.x, dy = o.y - s.y, dz = o.z - s.z; let lo = 0, hi = best, ax = -1, sg = 1, ok = true;
        for (let k = 0; k < 3; k++) { const e = k === 0 ? s.w : k === 1 ? s.h : s.d, p = dx * A[k * 3] + dy * A[k * 3 + 1] + dz * A[k * 3 + 2], v = d.x * A[k * 3] + d.y * A[k * 3 + 1] + d.z * A[k * 3 + 2]; if (abs(v) < 1e-9) { if (abs(p) > e) { ok = false; break; } continue; } let a = (-e - p) / v, b = (e - p) / v, f = -1; if (a > b) { const q = a; a = b; b = q; f = 1; } if (a > lo) { lo = a; ax = k; sg = f; } if (b < hi) hi = b; if (lo > hi) { ok = false; break; } }
        if (ok && ax >= 0 && lo < best) { best = lo; bs = s; bn = ax; bg = sg; }
      }
      if (tx < tz) { t = tx; tx += CELL * abs(ix); i += si; } else { t = tz; tz += CELL * abs(iz); j += sj; }
    }
    // ground
    let g = false, pt = 0, py = o.y - H(o.x, o.z); if (py > 0) for (let s = .4; s < best + .5; s += max(.35, min(4, py * .5))) { const u = min(s, best), y = o.y + d.y * u - H(o.x + d.x * u, o.z + d.z * u); if (y < 0) { let a = pt, b = u; for (let k = 0; k < 9; k++) { const m = (a + b) / 2; if (o.y + d.y * m < H(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; } best = a; g = true; break; } pt = u; py = y; if (u >= best || (d.y > 0 && o.y + d.y * u > 45)) break; }
    if (!g && !bs) return null; hit.t = best; hit.x = o.x + d.x * best; hit.y = o.y + d.y * best; hit.z = o.z + d.z * best;
    if (g) { const e = .3; hit.nx = H(hit.x - e, hit.z) - H(hit.x + e, hit.z); hit.nz = H(hit.x, hit.z - e) - H(hit.x, hit.z + e); hit.ny = 2 * e; const l = hypot(hit.nx, hit.ny, hit.nz); hit.nx /= l; hit.ny /= l; hit.nz /= l; hit.kind = 'dirt'; }
    else { const A = bs.a; hit.nx = A[bn * 3] * bg; hit.ny = A[bn * 3 + 1] * bg; hit.nz = A[bn * 3 + 2] * bg; hit.kind = bs.kind; }
    return hit;
  }
  const rd = new THREE.Vector3(); const clear = (a, b) => { rd.subVectors(b, a); const l = rd.length(); if (l < .01) return true; rd.divideScalar(l); return !ray(a, rd, l - .05); };

  /* ----- rocks ----- */
  const rockG = [0, 1, 2, 3].map(k => { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position; const v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = fb(v.x * 1.3 + k * 7 + 9, v.y * 1.3 + v.z * 1.1 + 5, 4), m = fb(v.z * 2.6 + 30, v.x * 2.6 + v.y * 2 + k * 3, 3); let r = .62 + n * .62 + (m - .5) * .3; const c = v.y; r *= 1 - .12 * floor(abs(c) * 3) * .3; v.multiplyScalar(r); if (v.y > .62) v.y = .62 + (v.y - .62) * .35; p.setXYZ(i, v.x, v.y, v.z); } g.deleteAttribute('uv'); g.computeVertexNormals(); return g; });
  const rocks = [[14.5, -8.6, 1.5], [24.5, 14.5, 1.7], [38.5, 24, 2.6], [42.3, -19.5, 2.4], [21, -26.5, 2.5], [8.5, 27, 2.2], [31.5, -25.5, 1.9], [-3, -27.5, 2], [33, 21, 1.1], [13.2, -27.8, 1.7], [44, 4, 1.4]];
  both(s => rocks.forEach(([x, z, r], i) => {
    const X = x * s, Z2 = z * s, y = H(X, Z2) + r * .12, g = rockG[i % 4].clone(), a = i * 2.4 + s; g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(X, y, Z2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), new THREE.Vector3(r * 1.15, r, r * 1.05))); bins.rock.push(g);
    for (const k of [0, .785]) solid(X, y, Z2, r * 1.42, r * 1.25, r * 1.36, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a + k, 0)), 'rock');
  }));

  /* ----- materials and meshes ----- */
  const std = t => new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.orm, metalnessMap: t.orm, metalness: 1, roughness: 1, vertexColors: true });
  const mats = { panel: std(T.panel), deck: std(T.deck), glow: new THREE.MeshBasicMaterial({ vertexColors: true, fog: true }) };
  const land = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: true });
  land.onBeforeCompile = s => {
    Object.assign(s.uniforms, { rA: { value: T.rock.map }, rN: { value: T.rock.normalMap }, sA: { value: T.sand.map }, sN: { value: T.sand.normalMap } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;vWN=mat3(modelMatrix)*normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWN;uniform sampler2D rA,rN,sA,sN;vec3 gN;float gK;')
      .replace('#include <map_fragment>', `vec3 N0=normalize(vWN);vec3 w=pow(abs(N0),vec3(6.));w=max(w-.04,0.);w/=w.x+w.y+w.z;vec3 P=vWP*.105,Px=dFdx(P),Py=dFdy(P);vec2 q=vWP.xz,qx=dFdx(q),qy=dFdy(q);
vec4 m1=textureGrad(sN,q*.19,qx*.19,qy*.19);gK=smoothstep(.72,.86,N0.y+(m1.a-.5)*.3);vec3 rc=vec3(0.),rn=N0,sc=vec3(0.),sn=N0;
if(gK<.995){rn=N0*.9;
if(w.x>0.){rc+=textureGrad(rA,P.zy,Px.zy,Py.zy).rgb*w.x;vec3 a=textureGrad(rN,P.zy,Px.zy,Py.zy).xyz*2.-1.;rn+=vec3(0.,a.y,a.x)*w.x;}
if(w.y>0.){rc+=textureGrad(rA,P.xz,Px.xz,Py.xz).rgb*w.y;vec3 b=textureGrad(rN,P.xz,Px.xz,Py.xz).xyz*2.-1.;rn+=vec3(b.x,0.,b.y)*w.y;}
if(w.z>0.){rc+=textureGrad(rA,P.xy,Px.xy,Py.xy).rgb*w.z;vec3 c=textureGrad(rN,P.xy,Px.xy,Py.xy).xyz*2.-1.;rn+=vec3(c.x,c.y,0.)*w.z;}
vec2 bq=vec2(P.x+P.z,P.y)*.27;rc*=.55+1.75*textureGrad(rA,bq,vec2(Px.x+Px.z,Px.y)*.27,vec2(Py.x+Py.z,Py.y)*.27).r;}
if(gK>.005){vec3 s2=textureGrad(sA,q*.043+.3,qx*.043,qy*.043).rgb;vec4 m2=textureGrad(sN,q.yx*.061,qx.yx*.061,qy.yx*.061);sc=textureGrad(sA,q*.19,qx*.19,qy*.19).rgb*mix(.62,1.45,s2.r*1.7);sn=N0+vec3(m1.x+m2.x-1.,0.,m1.y+m2.y-1.)*1.3;}
gN=normalize(mix(normalize(rn),normalize(sn),gK));diffuseColor.rgb*=mix(rc,sc,gK);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.84,.95,gK);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);');
  };
  for (const k of ['panel', 'deck', 'glow']) { const m = new THREE.Mesh(mergeGeometries(bins[k].map(g => { g.deleteAttribute('tangent'); return g; })), mats[k]); m.castShadow = m.receiveShadow = k !== 'glow'; scene.add(m); }
  { const g = mergeGeometries(bins.rock); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const m = new THREE.Mesh(g, land); m.castShadow = m.receiveShadow = true; scene.add(m); }
  { // land: fine near the middle, coarse far away, darker where a roof hides the sky
    const NX = 184, NZ = 150, pos = [], col = [], idx = [], mp = (u, a, b) => { u = u * 2 - 1; const k = abs(u); return Math.sign(u) * (k < .72 ? k / .72 * a : a + pow((k - .72) / .28, 1.8) * b); }; const o = new THREE.Vector3(), d = new THREE.Vector3();
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = mp(i / NX, 58, 150), z = mp(j / NZ, 43, 150), y = Hraw(x, z); pos.push(x, y, z); let a = 1;
      if (abs(x) < 47 && abs(z) < 32) { let n = 0; o.set(x, y + .12, z); for (let k = 0; k < 9; k++) { const an = k * 2.4, e = k === 0 ? 1.5 : k < 5 ? .95 : .4; d.set(cos(an) * cos(e), sin(e), sin(an) * cos(e)); let c = 0; for (const s of cells[cz(z) * GW + cx(x)]) { const q = s.y - s.h - y; if (q > -9) { c = 1; break; } } if (c && ray(o, d, k < 5 ? 5 : 2.4)) n++; } a = 1 - .72 * n / 9; }
      col.push(a, a, a);
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, e = c + 1; idx.push(a, c, b, b, c, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, land); m.receiveShadow = true; m.castShadow = true; scene.add(m);
  }

  /* ----- grass that moves in the wind ----- */
  const wind = { value: 0 };
  { const blade = []; for (let k = 0; k < 7; k++) { const a = k * 2.4, r = .05 + .09 * hs(k, 2), h = .28 + .34 * hs(k, 5), lx = cos(a) * .16, lz = sin(a) * .16, wx = -sin(a) * .018, wz = cos(a) * .018, bx = cos(a) * r, bz = sin(a) * r; blade.push(bx - wx, 0, bz - wz, bx + wx, 0, bz + wz, bx + lx * .5 - wx * .7, h * .6, bz + lz * .5 - wz * .7, bx + wx, 0, bz + wz, bx + lx * .5 + wx * .7, h * .6, bz + lz * .5 + wz * .7, bx + lx * .5 - wx * .7, h * .6, bz + lz * .5 - wz * .7, bx + lx * .5 - wx * .7, h * .6, bz + lz * .5 - wz * .7, bx + lx * .5 + wx * .7, h * .6, bz + lz * .5 + wz * .7, bx + lx * 1.25, h, bz + lz * 1.25); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(blade, 3)); const nn = new Float32Array(blade.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
    const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8, metalness: 0 });
    m.onBeforeCompile = s => { s.uniforms.uT = wind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;varying float vHt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHt=position.y*1.7;vec2 ip=instanceMatrix[3].xz;float wv=sin(uT*1.7+ip.x*.35+ip.y*.2)+.5*sin(uT*4.1+ip.x*1.3);transformed.xz+=position.y*position.y*vec2(.32,.16)*wv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHt;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.35+.95*vHt;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'); };
    const N = 3600, im = new THREE.InstancedMesh(g, m, N), M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let n = 0;
    for (let k = 0; k < 90000 && n < N; k++) { const x = (hs(k, 1.7) - .5) * 100, z = (hs(k, 9.2) - .5) * 70; if (fb(x * .11 + 90, z * .11, 3) < .56 || flat(x, z) > .3 || edge(x, z) > 1.03) continue; const y = H(x, z); if (abs(H(x + .4, z) - y) > .25) continue; let bad = false; for (const s of cells[cz(z) * GW + cx(x)]) if (hypot(s.x - x, s.z - z) < max(s.w, s.d) * .95 && s.y - s.h < 1) { bad = true; break; } if (bad) continue; const s = .65 + hs(k, 4) * .85; im.setMatrixAt(n, M.compose(new THREE.Vector3(x, y - .02, z), q.setFromEuler(new THREE.Euler(0, k, 0)), new THREE.Vector3(s, s, s))); im.setColorAt(n++, c.setHSL(.13 + hs(k, 6) * .08, .36, .2 + hs(k, 8) * .13)); }
    im.count = n; im.receiveShadow = true; scene.add(im); im.frustumCulled = false; }

  /* ----- lift pads ----- */
  const pads = [], padMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: wind }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;void main(){float r=smoothstep(.75,1.,fract(u.y*3.-t*1.4))*(1.-u.y);float s=.35+.65*smoothstep(.4,1.,sin(u.x*50.+t*2.)*.5+.5);gl_FragColor=vec4(vec3(.25,.8,1.3)*(r*1.4+.16*(1.-u.y)*(1.-u.y))*s,1.);}' });
  both(s => { const x = 15.5 * s, z = -18 * s, y = H(x, z); const to = new THREE.Vector3(28 * s, 4.1, -3.5 * s);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, .22, 32), new THREE.MeshStandardMaterial({ color: '#555b61', metalness: .8, roughness: .4 })); base.position.set(x, y + .06, z); base.receiveShadow = true; const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, .05, 8, 40).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(.6, 2.6, 4) })); ring.position.set(x, y + .18, z); const col = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.05, 3.4, 32, 1, true), padMat); col.position.set(x, y + 1.85, z); scene.add(base, ring, col);
    pads.push({ x, y: y + .15, z, to }); });

  /* ----- paths: a net of points on every floor ----- */
  const SP = 1.5, NW = 63, ND = 43, cols = Array.from({ length: NW * ND }, () => []), nodes = [];
  { const o = new THREE.Vector3(), d = new THREE.Vector3(0, -1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3();
    for (let j = 0; j < ND; j++) for (let i = 0; i < NW; i++) { const x = (i - 31) * SP, z = (j - 21) * SP; if (edge(x, z) > .95) continue; let y = 7.2; for (let k = 0; k < 4; k++) { o.set(x, y, z); const h = ray(o, d, 20); if (!h) break; const fy = h.y; y = fy - .75; if (h.ny > .7 && fy < 5.6) { t.set(x, fy + .02, z); collide(t, .42, 1.9); if (hypot(t.x - x, t.z - z) < .3 && abs(t.y - fy) < .3) { const n = { x: t.x, y: t.y, z: t.z, i: nodes.length, l: [], g: 0, f: 0, from: null, open: 0, done: 0 }; nodes.push(n); cols[j * NW + i].push(n); } } if (y < -1) break; } }
    for (let j = 0; j < ND; j++) for (let i = 0; i < NW; i++) for (const n of cols[j * NW + i]) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { if ((!u && !v) || i + u < 0 || j + v < 0 || i + u >= NW || j + v >= ND) continue; for (const m of cols[(j + v) * NW + i + u]) { const dy = m.y - n.y, D = hypot(m.x - n.x, m.z - n.z); if (dy > 1.0 || dy < -4.6) continue; a.set(n.x, n.y + .7, n.z); b.set(m.x, m.y + .7, m.z); if (dy < -1) b.y = a.y; if (!clear(a, b)) continue; a.y += .8; b.y += .8; if (!clear(a, b)) continue; if (dy < -1) { a.set(m.x, m.y + .5, m.z); if (!clear(b, a)) continue; } else { a.set((n.x + m.x) / 2, max(n.y, m.y) + .45, (n.z + m.z) / 2); o.copy(a); collide(o, .3, 1.7); if (hypot(o.x - a.x, o.z - a.z) > .22) continue; } n.l.push([m, D + (dy < -1 ? 4 : abs(dy))]); } }
    // keep only points that can be reached from the middle and can reach it back
    const flood = (st, f) => { const s = new Set([st]), q = [st]; while (q.length) for (const m of f(q.pop())) if (!s.has(m)) { s.add(m); q.push(m); } return s; }; const st = cols[21 * NW + 31 + 4].at(-1) || nodes[0], back = new Map(nodes.map(n => [n, []])); nodes.forEach(n => n.l.forEach(([m]) => back.get(m).push(n))); const A = flood(st, n => n.l.map(l => l[0])), Bk = flood(st, n => back.get(n)); nodes.forEach(n => { n.ok = A.has(n) && Bk.has(n); n.l = n.l.filter(l => A.has(l[0]) && Bk.has(l[0])); }); }
  const good = nodes.filter(n => n.ok);
  const near = p => { let b = null, bd = 1e9; const ci = Math.round(p.x / SP) + 31, cj = Math.round(p.z / SP) + 21; for (let r = 0; r < 5 && !b; r++) for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) if (i >= 0 && j >= 0 && i < NW && j < ND) for (const n of cols[j * NW + i]) if (n.ok) { const d = hypot(n.x - p.x, n.z - p.z) + abs(n.y - p.y) * 2.5; if (d < bd) { bd = d; b = n; } } return b; };
  let run = 0;
  function path(from, to) { // shortest way, A*
    const s = from.l ? from : near(from), e = to.l ? to : near(to); if (!s || !e) return null; run++; const heap = [s]; s.g = 0; s.f = 0; s.open = run; s.from = null; const h = n => hypot(n.x - e.x, n.y - e.y, n.z - e.z);
    const up = i => { while (i) { const p = (i - 1) >> 1; if (heap[p].f <= heap[i].f) break;[heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, dn = i => { for (; ;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[i].f <= heap[c].f) break;[heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } };
    while (heap.length) { const n = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; dn(0); } if (n === e) { const r = []; for (let k = e; k; k = k.from) r.push(k); return r.reverse(); } if (n.done === run) continue; n.done = run; for (const [m, c] of n.l) { const g = n.g + c; if (m.open !== run || g < m.g) { m.open = run; m.g = g; m.f = g + h(m); m.from = n; heap.push(m); up(heap.length - 1); } } }
    return null;
  }

  function update(dt, t) {
    wind.value = t;
  }
  return { scene, sun, sky, H, edge, ray, clear, collide, path, near, nodes: good, pads, update, solids, wind, mats };
}
