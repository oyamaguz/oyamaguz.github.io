"use strict";
/* Palco: um corredor de telas sobre piso polido, desenhado num shader só. As telas são as ferramentas de verdade, em vídeo;
   o reflexo e a luz no piso saem da própria imagem delas. */
const PALCO = (() => {
const N = 7, HW = 1.6, HH = 1, CY = HH + .035;
const FS = `#version 300 es
precision highp float; precision highp int; out vec4 o;
uniform vec2 R, L; uniform vec3 O, X, Z; uniform float fv, luz, NA, NL; uniform vec3 C[${N}], A[${N}], M[${N}]; uniform float G[${N}]; uniform vec4 NB[2]; uniform vec2 NZ, NF;
uniform sampler2D t0, t1, t2, t3, t4, t5, t6, piso, nome;
const vec2 H = vec2(${HW}, ${HH.toFixed(1)}); const float E = .05, PI = 3.14159265;
const vec3 NEV = vec3(.056, .060, .066);
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 tom(vec3 x) { x *= 1.1; x = clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); return pow(x, vec3(.4545)); }
#define ESC(F) (i == 0 ? F(t0) : i == 1 ? F(t1) : i == 2 ? F(t2) : i == 3 ? F(t3) : i == 4 ? F(t4) : i == 5 ? F(t5) : F(t6))
vec3 lod(int i, vec2 u, float l) { u.y = 1. - u.y;
#define FL(t) textureLod(t, u, l).rgb
  return ESC(FL); }
vec3 grad(int i, vec2 u, vec2 a, vec2 b) { u.y = 1. - u.y;
#define FG(t) textureGrad(t, u, a, b).rgb
  return ESC(FG); }
vec3 nrm(int i) { return vec3(-A[i].z, 0., A[i].x); }
float aresta(vec3 a, vec3 b) { float d = clamp(dot(a, b), -.9999, .9999); vec3 c = cross(a, b); return acos(d) * c.y / max(length(c), 1e-5); }
/* fração da luz da tela i que chega a um ponto do piso */
float forma(vec3 p, int i) { vec3 n = nrm(i), c = C[i] - p; float f = dot(-c, n); if (f <= 0.) return 0.; vec3 a = A[i] * H.x, b = vec3(0., H.y, 0.), v0 = normalize(c - a - b), v1 = normalize(c + a - b), v2 = normalize(c + a + b), v3 = normalize(c - a + b); return abs(aresta(v0, v1) + aresta(v1, v2) + aresta(v2, v3) + aresta(v3, v0)) / (2. * PI) * smoothstep(0., .03, f); }
vec3 fundo(vec3 d) { return mix(NEV, vec3(.013, .0145, .017), smoothstep(-.02, .60, d.y)); }
/* duas réguas de luz no teto, só aparecem no reflexo */
vec3 teto(vec3 p, vec3 d, float r) { float t = (4.6 - p.y) / max(d.y, .02); vec3 q = p + d * t; float w = .10 + r * t * 1.1, s = 0.; for (int k = -1; k <= 1; k += 2) s += smoothstep(w, -w, abs(q.x - float(k) * 1.5) - .10); return vec3(.94, .97, 1.) * s * exp(-t * .06) * .8; }
/* nome em pé no piso: campo de distância, uma palavra por linha da imagem */
float campo(int k, vec2 q, float l) { vec2 u = vec2((q.x - NB[k].x) / NB[k].z, (q.y - NB[k].y) / NB[k].w); if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.; return textureLod(nome, vec2(u.x * NF[k], (float(k) + 1. - u.y) * .5), l).r; }
vec3 telas(vec3 p, vec3 n) { vec3 s = vec3(0.); for (int i = 0; i < ${N}; i++) { vec3 v = C[i] - p; float d2 = dot(v, v); v *= inversesqrt(d2); s += M[i] * G[i] * max(dot(-v, nrm(i)), 0.) * max(dot(v, n) * .8 + .2, 0.) * 6.4 / (2.6 + d2) / PI; } return s; }
vec3 chao(vec3 p, vec3 d, float t) {
  vec2 q = p.xz * .21; vec3 tx = mix(texture(piso, q).rgb, texture(piso, q.yx * 2.9 + .31).rgb, .35); float far = smoothstep(3., 18., t); vec2 g = (tx.gb - .5) * mix(1., .1, far); float rg = mix(.040, .175, clamp(tx.r * tx.r * 1.7, 0., 1.));
  vec3 n = normalize(vec3(-g.x * .05, 1., -g.y * .05)), r = reflect(d, n); r.y = max(r.y, .004); r = normalize(r); float c = max(-d.y, 0.), F = .045 + .70 * pow(1. - c, 4.4), alb = .09 + .10 * (1. - tx.r);
  vec3 dif = vec3(.050, .053, .058) * luz, esp = mix(fundo(r), NEV, .35) + teto(p, r, rg) * luz; float tapa = 0.;
  for (int i = 0; i < ${N}; i++) { if (G[i] < .004) continue; vec3 m = nrm(i), w = C[i] - p; float w2 = dot(w, w); dif += (w2 > 30. ? 4. * H.x * H.y * max(-dot(w, m), 0.) * w.y / (PI * w2 * w2) : forma(p, i)) * M[i] * G[i] * 1.6; float dn = dot(r, m), s = dot(w, m) / (abs(dn) < 1e-4 ? 1e-4 : dn); if (s <= 0.) continue; vec3 h = r * s - w; float u = dot(h, A[i]), cr = .004 + s * rg * .5, cv = .006 + s * rg * 1.35, k = smoothstep(cr, -cr, abs(u) - H.x) * smoothstep(cv, -cv, abs(h.y) - H.y); if (k <= 0.) continue;
    vec3 e = vec3(.010); if (dn < 0.) e = lin(lod(i, clamp(vec2(u, h.y) / H * .5 + .5, .01, .99), log2(max(cr, cv * .5) * 500. + 1.))) * G[i]; esp = mix(esp, e, k * (1. - tapa)); tapa = max(tapa, k); }
  if (NA > .01) for (int k = 0; k < 2; k++) { float s = (NZ[k] - p.z) / (abs(r.z) < 1e-4 ? 1e-4 : r.z); if (s > 0.) { vec3 h = p + r * s; float b = clamp(.02 + s * rg * 1.9, .02, .45), a = smoothstep(.5 - b, .5 + b, campo(k, h.xy, 0.)) * NA; esp = mix(esp, vec3(.50, .51, .52) * NL * step(d.z, 0.), a); }
    float dz = p.z - NZ[k], z1 = max(abs(dz + .08) - .08, 0.); float so = smoothstep(.12, .62, campo(k, vec2(p.x, .05 + z1 * .3), 2.)); dif *= 1. - .75 * so * exp(-z1 * 7.) * NA; }
  return dif * alb * 1.9 + esp * F; }
void main() {
  vec2 q = (gl_FragCoord.xy / R * 2. - 1.) - L; float as = R.x / R.y, px = 2. * fv / R.y; vec3 d = normalize(Z + X * q.x * as * fv + vec3(0., 1., 0.) * q.y * fv);
  float T = 1e9, cz = dot(d, Z); int id = -1; vec3 hp = vec3(0.), hn = vec3(0.), halo = vec3(0.);
  for (int i = 0; i < ${N}; i++) { vec3 n = nrm(i), w = O - C[i], l = vec3(dot(w, A[i]), w.y, dot(w, n)), k = vec3(dot(d, A[i]), d.y, dot(d, n)), hb = vec3(H + .02, E * .5), m = 1. / (abs(k) + 1e-6) * sign(k + 1e-9), a = -m * (l + vec3(0., 0., E * .5)), b = abs(m) * hb, p1 = a - b, p2 = a + b; float tn = max(max(p1.x, p1.y), p1.z), tf = min(min(p2.x, p2.y), p2.z);
    if (tn < tf && tn > .02 && tn < T) { T = tn; id = i; hp = l + k * tn; hn = -sign(k) * step(p1.yzx, p1.xyz) * step(p1.zxy, p1.xyz); }
    if (k.z < 0. && l.z > 0.) { float s = -l.z / k.z; vec3 h = l + k * s; vec2 e = max(abs(h.xy) - H, 0.); halo += M[i] * G[i] * exp(-length(e) * 2.6) * .05 * exp(-s * .09); } }
  float tc = d.y < -1e-4 ? -O.y / d.y : 1e9; vec3 bg = fundo(d); if (tc < 70.) bg = mix(NEV, chao(O + d * tc, d, tc), exp(-pow(tc * .062, 1.8))); vec3 cor = tom(bg);
  if (id >= 0 && T < tc) { float z = T * cz; vec3 c2; float bo = 1.;
    if (hn.z > .5) { float ch = max(abs(dot(normalize(vec3(d.x, 0., d.z)), nrm(id))), .05); vec2 pe = vec2(z * px / ch, z * px), uv = hp.xy / H, dd = (1. - abs(uv)) * H / pe; float dentro = clamp(min(dd.x, dd.y) + .5, 0., 1.); vec3 im = grad(id, uv * .5 + .5, vec2(pe.x / H.x * .5, 0.), vec2(0., pe.y / H.y * .5)) * min(G[id], 1.08); vec3 rf = reflect(d, nrm(id)); im += .016 * luz * smoothstep(-.1, .5, rf.y); c2 = mix(vec3(.10, .103, .108), im, dentro); vec2 bb = (H + .02 - abs(hp.xy)) / pe; bo = clamp(min(bb.x, bb.y), 0., 1.); }
    else c2 = tom(vec3(abs(hn.x) > .5 ? .030 + .035 * smoothstep(-1., 1., hp.y) : hn.y > .5 ? .13 : .012) * vec3(.96, .98, 1.) * luz);
    c2 = mix(c2, tom(NEV), 1. - exp(-pow(T * .043, 2.))); cor = mix(cor, c2, bo); } else T = tc;
  if (NA > .01 && d.z < 0.) for (int k = 1; k >= 0; k--) { float s0 = (NZ[k] - O.z) / d.z; if (s0 <= 0. || s0 > min(T, tc) + .001) continue; vec3 h = O + d * s0; float pt = s0 * px, fw = clamp(pt / (NB[k].w * .0945) * .25, .002, .3), c0 = campo(k, h.xy, 0.), fa = smoothstep(.5 - fw, .5 + fw, c0); float lado = 0.; 
    if (fa < 1.) for (int j = 1; j <= 14; j++) { vec3 g = O + d * ((NZ[k] - float(j) * .0115 - O.z) / d.z); if (g.y < 0.) break; lado = max(lado, smoothstep(.47, .53, campo(k, g.xy, 0.))); }
    vec2 ep = vec2(.004, 0.); float gx = campo(k, h.xy + ep.xy, 0.) - campo(k, h.xy - ep.xy, 0.), gy = campo(k, h.xy + ep.yx, 0.) - campo(k, h.xy - ep.yx, 0.), chf = smoothstep(.62, .5, c0); vec3 n = normalize(vec3(-gx * 9. * chf, -gy * 9. * chf, 1.));
    vec3 key = normalize(vec3(-.35, .75, .62)); vec3 face = vec3(.80, .81, .83) * (max(dot(n, key), 0.) * 1.05 + .10 + .10 * smoothstep(0., .5, h.y)) * NL + telas(h, n) * .55; vec3 ln = normalize(vec3(sign(O.x - h.x) * .55, .5, -.65)); vec3 sd = (vec3(.030) + telas(h, ln) * .55) * (.4 + .6 * smoothstep(0., .25, h.y)) * NL;
    cor = mix(cor, tom(sd), lado * NA); cor = mix(cor, tom(face), fa * NA); }
  cor += halo * luz; vec2 vq = gl_FragCoord.xy / R - .5; cor *= 1. - dot(vq, vq) * .30; vec2 g2 = fract(gl_FragCoord.xy * vec2(.1234, .4567)); g2 += dot(g2, g2.yx + 45.32); cor += (fract(g2.x * g2.y * 97.) - .5) * .012; o = vec4(cor, 1.); }
`;
const VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
const LUG = [[2.72, 0, .40], [-2.86, -2.3, .43], [1.96, -6.7, .36], [-1.98, -10, .36], [2.1, -14, .36], [-2.1, -17.6, .36], [2.1, -21.4, .36]];
const lado = i => i % 2 ? -1 : 1, TL = LUG.map(([x, z, g], i) => { const s = lado(i), c = Math.cos(g), n = Math.sin(g); return {c: [x, CY, z], a: [c, 0, s * n], n: [-s * n, 0, c]}; });
const mix = (a, b, t) => a + (b - a) * t, sua = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/* onde a câmera para em cada capítulo: a tela ocupa a fração pedida da janela, no ponto pedido */
function pose(q, m) {
  const as = m.w / m.h; if (q <= 0) { /* o nome fica sempre logo acima do texto de baixo */
    if (m.retrato) { const fv = .60, d = 1.31 / (2 * fv * as * .90); return {o: [.62, 1.42, 5.7], h: .09, L: [0, -1 + 2 * (m.h < 700 ? 160 : 188) / m.h + 1.42 / (d * fv)], fv}; }
    const fv = Math.max(.385, Math.min(.5, .74 / as)), txt = m.h < 480 ? 62 : m.w > 1180 && m.h > 680 ? 148 : 92; return {o: [.02, 1.38, 5.0], h: .012, L: [0, -1 + 2 * txt / m.h + 1.38 / (2.85 * fv)], fv}; }
  const i = Math.min(N, q) - 1, T = TL[i], s = lado(i), fv = m.retrato ? .52 : .40, D = Math.max(HW / (fv * as * m.lx), HH / (fv * m.ly)), g = m.retrato ? .10 : .17, a = Math.atan2(T.n[0], T.n[2]) + s * g, o = [T.c[0] + Math.sin(a) * D, m.retrato ? 1.2 : 1.12, T.c[2] + Math.cos(a) * D], h = Math.atan2(T.c[0] - o[0], -(T.c[2] - o[2])); return {o, h, L: [m.cx * (m.retrato ? 0 : s), m.cy - (CY - o[1]) / (D * fv)], fv};
}
class Palco {
  constructor(cv, op) {
    const gl = this.gl = cv.getContext("webgl2", {antialias: false, alpha: false, powerPreference: "high-performance"}); if (!gl) throw new Error("sem webgl2"); this.cv = cv; this.op = op; const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); this.u = {}; for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(pr, i).name.replace("[0]", ""); this.u[nm] = gl.getUniformLocation(pr, nm); }
    this.an = gl.getExtension("EXT_texture_filter_anisotropic"); this.tx = []; this.M = new Float32Array(N * 3).fill(.4); this.G = new Float32Array(N); this.Ga = new Float32Array(N).fill(1); this.luz = 0; this.nl = 0; this.q = 0; this.mx = this.my = this.ax = this.ay = 0; this.mini = document.createElement("canvas"); this.mini.width = 8; this.mini.height = 5; this.mc = this.mini.getContext("2d", {willReadFrequently: true});
    ["t0", "t1", "t2", "t3", "t4", "t5", "t6", "piso", "nome"].forEach((k, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(k === "nome" ? [0, 0, 0, 255] : [128, 128, 128, 255])); gl.uniform1i(this.u[k], i); this.tx.push({t, w: 1, h: 1}); });
    gl.uniform3fv(this.u.C, TL.flatMap(t => t.c)); gl.uniform3fv(this.u.A, TL.flatMap(t => t.a)); this.esc = 1; this.mede();
  }
  poe(i, im, w, h) { const gl = this.gl, T = this.tx[i]; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T.t); if (T.w === w && T.h === h) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, im); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); T.w = w; T.h = h; const rep = i === 7; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (this.an) gl.texParameterf(gl.TEXTURE_2D, this.an.TEXTURE_MAX_ANISOTROPY_EXT, i < 7 ? 8 : 4); }
    gl.generateMipmap(gl.TEXTURE_2D); T.k = (T.k || 0) + 1; if (i < 7 && (T.k === 1 || T.k % 6 === 0)) { this.mc.drawImage(im, 0, 0, 8, 5); const d = this.mc.getImageData(0, 0, 8, 5).data, s = [0, 0, 0]; for (let j = 0; j < 160; j += 4) for (let c = 0; c < 3; c++) s[c] += Math.pow(d[j + c] / 255, 2.2) / 40; for (let c = 0; c < 3; c++) this.M[i * 3 + c] = s[c]; } }
  mede() { const cv = this.cv, w = cv.clientWidth, h = cv.clientHeight, dp = Math.min(devicePixelRatio || 1, this.op.dpr || 1.5) * this.esc; const nw = Math.max(2, Math.round(w * dp)), nh = Math.max(2, Math.round(h * dp)); if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; } const re = w < h * 1.05; this.m = {w, h, retrato: re, ...(re ? {lx: .93, ly: .62, cx: 0, cy: .30} : w < 1100 ? {lx: .60, ly: .66, cx: .355, cy: .11} : {lx: .665, ly: .70, cx: .275, cy: .13})}; }
  camera(q) { const c = this.anda(q); if (!this.entra) return c; const T = TL[this.entra.i], fv = c.fv, as = this.m.w / this.m.h, D = Math.min(HW / (fv * as), HH / fv) * .985, h = Math.atan2(-T.n[0], T.n[2]), k = this.entra.t, o = [T.c[0] + T.n[0] * D, CY, T.c[2] + T.n[2] * D]; return {o: c.o.map((v, j) => mix(v, o[j], k)), h: mix(c.h, h, k), L: [mix(c.L[0], 0, k), mix(c.L[1], 0, k)], fv}; }
  anda(q) { const i = Math.floor(q), f = q - i, a = pose(i, this.m), b = pose(Math.min(N, i + 1), this.m), t = sua((f - .04) / .92); return {o: a.o.map((v, k) => mix(v, b.o[k], t)), h: mix(a.h, b.h, t), L: [mix(a.L[0], b.L[0], t), mix(a.L[1], b.L[1], t)], fv: mix(a.fv, b.fv, t)}; }
  desenha(tempo) {
    const gl = this.gl, u = this.u, c = this.camera(this.q), m = this.m; this.ax += (this.mx - this.ax) * .06; this.ay += (this.my - this.ay) * .06; const vz = this.op.calmo ? 0 : 1, px = this.ax * .16 + Math.sin(tempo * .23) * .035 * vz, py = -this.ay * .06 + Math.sin(tempo * .31 + 1) * .012 * vz, h = c.h - px * .13, Z = [Math.sin(h), 0, -Math.cos(h)], X = [Math.cos(h), 0, Math.sin(h)], O = [c.o[0] + X[0] * px, c.o[1] + py, c.o[2] + X[2] * px]; this.cam = {O, X, Z, L: c.L, fv: c.fv, as: m.w / m.h};
    gl.viewport(0, 0, this.cv.width, this.cv.height); gl.uniform2f(u.R, this.cv.width, this.cv.height); gl.uniform2fv(u.L, c.L); gl.uniform3fv(u.O, O); gl.uniform3fv(u.X, X); gl.uniform3fv(u.Z, Z); gl.uniform1f(u.fv, c.fv); gl.uniform1f(u.luz, this.luz); gl.uniform3fv(u.M, this.M); gl.uniform1fv(u.G, this.G); gl.uniform1f(u.NA, this.q < .66 ? 1 : 0); gl.uniform1f(u.NL, this.nl);
    /* o nome: uma linha na tela larga, duas fileiras no celular */
    const P = 7.235955, NF = [.97375, .74025]; let hz, x0, x1, z0, z1, alt; const Q = pose(0, m), foge = sua((this.q - .10) / .55); if (m.retrato) { hz = .2; alt = hz / .7945; const w = 2 * Q.fv * m.w / m.h * .90, d0 = hz * 8.70 / w, d1 = hz * 6.55 / w; z0 = Q.o[2] - d0; z1 = Q.o[2] - d1; x0 = Q.o[0] + d0 * Math.tan(Q.h) - alt * P * NF[0] / 2; x1 = Q.o[0] + d1 * Math.tan(Q.h) - alt * P * NF[1] / 2; } else { hz = .254; alt = hz / .7945; z0 = z1 = 2.15; const a = alt * P * NF[0], b = alt * P * NF[1], v = -hz * .02, tot = a + b + v; x0 = -tot * .5 + .05; x1 = x0 + a + v; }
    const by = -alt * .1027 - foge * hz * 1.25; gl.uniform4fv(u.NB, [x0, by, alt * P * NF[0], alt, x1, by, alt * P * NF[1], alt]); gl.uniform2f(u.NZ, z0, z1); gl.uniform2fv(u.NF, NF); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /* cantos da tela i na janela, em pixels */
  cantos(i) { const {O, X, Z, L, fv, as} = this.cam, T = TL[i], r = []; for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const p = [T.c[0] + T.a[0] * a * HW - O[0], T.c[1] + b * HH - O[1], T.c[2] + T.a[2] * a * HW - O[2]], z = p[0] * Z[0] + p[2] * Z[2]; if (z < .05) return null; r.push([((p[0] * X[0] + p[2] * X[2]) / (z * fv * as) + L[0] + 1) / 2 * this.m.w, (1 - (p[1] / (z * fv) + L[1])) / 2 * this.m.h, z]); } return r; }
  em(x, y) { if (!this.cam) return -1; let me = -1, mz = 1e9; for (let i = 0; i < N; i++) { const c = this.cantos(i); if (!c) continue; let d = true; for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) d = false; } if (d && c[0][2] < mz) { mz = c[0][2]; me = i; } } return me; }
}
return {Palco, N, TL};
})();
