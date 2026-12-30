"use strict";
/* Base fictícia dos painéis. Uma safra inventada, gerada com semente fixa: as mesmas lavouras passam por
   recebimento, secagem, classificação e ensaque, então os totais de um painel fecham com os dos outros. */
const BASE = (() => {
  let s = 90417;
  const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const nor = (m, d) => m + d * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283185 * rnd());
  const ent = (v, a, b) => Math.max(a, Math.min(b, v)), int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), esc = xs => xs[Math.floor(rnd() * xs.length)];
  const DIA = 864e5, INI = Date.UTC(2026, 2, 2), HOJE = Date.UTC(2026, 7, 21);                       /* 02/03/2026 (segunda) e 21/08/2026 */
  const seg = d => INI + Math.floor((d - INI) / (7 * DIA)) * 7 * DIA;

  const UN = ["Unidade 1", "Unidade 2", "Unidade 3"], OPS = ["Unidade 1", "Unidade 2", "Unidade 3", "Unidade 1 - Granel"], LOCAIS = ["Campo Norte", "Campo Sul", "Campo Leste"];
  /* material: participação, umidade típica na colheita, kg por saco */
  const MAT = {A: [.2, 32.5, 16.1], B: [.16, 30.4, 15.4], C: [.14, 33.8, 14.6], D: [.12, 31.2, 16.8], E: [.1, 29.6, 15.9], F: [.08, 34.6, 14.2], G: [.07, 30.9, 15.1], H: [.06, 32.0, 16.4], I: [.04, 28.8, 14.9], J: [.03, 35.2, 15.6]};
  const PEN = {R1: [.11, 1.1], R2: [.16, 1.05], C1: [.14, 1.03], C2: [.27, .98], R3: [.1, .95], C3: [.14, .9], C4: [.08, .84]};
  const sorteia = o => { let r = rnd() * Object.values(o).reduce((a, v) => a + v[0], 0); for (const k in o) { r -= o[k][0]; if (r <= 0) return k; } return Object.keys(o)[0]; };

  /* lavouras */
  const lavouras = [], TRANSP = [[1.6, 3.4, 5.2], [4.1, 1.9, 2.8], [3.0, 4.6, 1.4]];
  [[0, 22, 4], [1, 18, 0], [2, 14, 0]].forEach(([u, n, granel]) => { for (let i = 0; i < n; i++) {
    const g = i >= n - granel, mat = g ? ["A", "D"][i % 2] : sorteia(MAT), loc = g ? 1 : [u, u, (u + 1) % 3, (u + 2) % 3][int(0, 3)];
    const sem = ent(Math.round(nor(5.6 + u * .5, 2.3)), 0, 11);
    lavouras.push({id: `L-${u + 1}${String(i + 1).padStart(2, "0")}`, un: UN[u], op: g ? OPS[3] : UN[u], u, granel: g, local: LOCAIS[loc], loc, mat: "Material " + mat, m: mat, ini: INI + (sem * 7 + int(0, 4)) * DIA,
      n: g ? int(20, 32) : int(11, 33), um: ent(nor(MAT[mat][1] - (sem - 5) * .35, 1.7), 23.5, 40)}); } });
  lavouras.sort((a, b) => a.ini - b.ini || (a.id < b.id ? -1 : 1));

  /* cargas */
  let cargas = [];
  lavouras.forEach(l => { const porDia = int(4, 9); for (let c = 0; c < l.n; c++) { const dia = l.ini + Math.floor(c / porDia) * DIA, h = 6 + (c % porDia) * 14 / porDia + rnd() * 1.6;
    cargas.push({lav: l, t: dia + h * 36e5, dia, peso: Math.round(ent(nor(l.granel ? 31400 : 26900, 1500), 21000, 36500) / 20) * 20 / 1000, um: Math.round(ent(nor(l.um, 1.5), 20.4, 44.6) * 10) / 10, ref: ent(nor(5.4, 1.3), 1.6, 11.5)}); } });
  cargas.sort((a, b) => a.t - b.t);
  const fila = {}; cargas.forEach(c => { const k = c.lav.u + "|" + c.dia; fila[k] = (fila[k] || 0) + 1; });
  cargas = cargas.map((c, i) => { const l = c.lav, q = fila[l.u + "|" + c.dia], transp = ent(nor(TRANSP[l.u][l.loc], .45), .6, 8), patio = ent(nor(2.1 + Math.max(0, q - 7) * .62, 1.5), .25, 17), desc = ent(nor(1.02 + Math.max(0, c.um - 24) * .035, .16), .55, 3.1);
    return {ticket: String(7300001 + i * 3 + (i % 2)), un: l.un, op: l.op, local: l.local, mat: l.mat, lav: l.id, granel: l.granel, dia: c.dia, sem: seg(c.dia), peso: c.peso, um: c.um, ref: Math.round(c.ref * 100) / 100, transp, patio, desc}; });

  /* secagem e debulha: a carga de cada lavoura ocupa câmaras de cerca de 80 t */
  const camaras = [];
  lavouras.forEach(l => { const ts = cargas.filter(c => c.lav === l.id), ton = ts.reduce((a, c) => a + c.peso, 0), um = ts.reduce((a, c) => a + c.um * c.peso, 0) / ton, n = Math.max(1, Math.round(ton / 80)); l.ton = ton; l.deb = 0;
    const sg = rnd() < .86 ? "00" : esc(["S1", "S2", "S3"]);
    for (let i = 0; i < n; i++) { const ui = ent(nor(um, 1.1), 21.5, 40), inv = ent(nor(19.9, 1.1), 16.4, 23.6), uf = ent(nor(11.9, .42), 10.6, 13.4), ft = ent(nor(1, .13), .72, 1.62), p1 = ent(nor(5.6 - (ui - 31) * .1, .9) * ft, 2.9, 10.4), p2 = ent(nor(3.45, .5) * ft, 2.1, 6.4);
      const h1 = p1 * (ui - inv), h2 = p2 * (inv - uf), deb = ton / n * ent(nor(.545, .012), .5, .58); l.deb += deb;
      camaras.push({id: `C${String(camaras.length + 1).padStart(4, "0")}`, un: l.un, mat: l.mat, lav: l.id, seg: sg, ui, inv, uf, p1, p2, fin: (h1 + h2) / (ui - uf), hInv: h1, hDev: ent(nor(4.9, .1) * (ui - inv), 5, 90), horas: h1 + h2, deb, re: rnd() < .062}); } });

  /* classificação: cada unidade trabalha com uma capacidade semanal; o que não coube até hoje ainda não aconteceu */
  const lotes = [], cap = [27500, 15000, 15200], ritmo = Array.from({length: 60}, () => ent(nor(1, .34), .42, 1.6));
  UN.forEach((_, u) => { let t = INI + (4 + u * .6) * 7 * DIA; lavouras.filter(l => l.u === u).forEach(l => {
    let kg = l.deb * 1000 * ent(nor(.955, .008), .93, .98); l.pot = 0; const qt = Math.max(3, Math.round(kg / 14300)), base = MAT[l.m][2];
    for (let i = 0; i < qt; i++) { const p = sorteia(PEN), k = kg / qt * ent(nor(1, .13), .6, 1.4), kgs = base * PEN[p][1], sacos = Math.round(k / kgs / 5) * 5, r = rnd();
      t += sacos / (cap[u] * ritmo[(Math.floor((t - INI) / (7 * DIA)) + u * 17) % 60]) * 7 * DIA * ent(nor(1, .35), .3, 2.2); const dia = INI + Math.floor((t - INI) / DIA) * DIA; l.pot += sacos;
      lotes.push({id: `CL-${10001 + lotes.length}`, u, un: l.un, op: l.op, local: l.local, lav: l.id, mat: l.mat, pen: p, sacos, kg: sacos * kgs, kgs, dia, sem: seg(dia), desc: r < .021, feito: dia <= HOJE}); } }); });
  lotes.forEach(x => { if (x.feito && !x.desc && HOJE - x.dia < 13 * DIA) x.proc = rnd() < .3; });

  /* ensaque: lotes aprovados entram na linha de ensaque da unidade, um a três dias de cada vez */
  const pa = [], capE = [29500, 15600, 16000];
  UN.forEach((_, u) => { let t = INI + (5.2 + u * .5) * 7 * DIA; lotes.filter(x => x.u === u && x.feito && !x.desc && !x.proc).forEach(x => {
    t = Math.max(t, x.dia + int(3, 12) * DIA * .6); const ganho = 1 + (rnd() < .035 ? nor(-.026, .006) : nor(-.0015, .0045)), total = Math.round(x.kg * ganho / x.kgs), np = total > 1050 ? 2 : 1;
    for (let i = 0; i < np; i++) { const q = i === np - 1 ? total - Math.floor(total / np) * (np - 1) : Math.floor(total / np); t += q / (capE[u] * ritmo[(Math.floor((t - INI) / (7 * DIA)) + 29 + u * 11) % 60]) * 7 * DIA * ent(nor(1, .4), .25, 2.4); const dia = INI + Math.floor((t - INI) / DIA) * DIA; if (dia > HOJE) return;
      const big = rnd() < (x.op === OPS[3] ? .86 : [.44, .58, .3][u]);
      pa.push({id: `PA-${20001 + pa.length}`, lote: x.id, un: x.un, op: x.op, local: x.local, lav: x.lav, mat: x.mat, pen: x.pen, sacos: q, kg: q * x.kgs, dia, sem: seg(dia), tipo: big ? "Big bag" : "Saco", marca: big ? "Big bag" : ["Saco padrão", "Saco padrão", "Saco padrão", "Saco linha 2", "Saco linha 2", "Saco exportação"][int(0, 5)], enc: rnd() < .03}); } }); });
  const ens = {}; pa.forEach(p => { const e = ens[p.lote] || (ens[p.lote] = {sacos: 0, kg: 0}); e.sacos += p.sacos; e.kg += p.kg; });
  lotes.forEach(x => { x.ens = ens[x.id] ? ens[x.id].sacos : 0; x.ensKg = ens[x.id] ? ens[x.id].kg : 0; });

  /* estimativa por lavoura e o que a planilha de estimativas diz que já foi feito */
  const FIM = ["Finalizado", "Em processo", "Não iniciado"];
  lavouras.forEach(l => { const xs = lotes.filter(x => x.lav === l.id), f = xs.filter(x => x.feito), so = (a, k) => a.reduce((q, x) => q + x[k], 0);
    l.est = Math.round(l.pot / nor(1.032, .052) / 10) * 10; l.cl = so(f, "sacos"); l.dc = so(f.filter(x => x.desc), "sacos"); l.en = so(f, "ens"); const boas = f.filter(x => !x.desc);
    l.stC = !f.length ? FIM[2] : f.length === xs.length ? FIM[0] : FIM[1]; l.stE = !l.en ? FIM[2] : l.stC === FIM[0] && boas.every(x => x.ens > x.sacos * .9) ? FIM[0] : FIM[1];
    const dif = (v, p) => !v ? 0 : rnd() < p ? Math.max(0, v + int(-18, 18) * 15) : v; l.clE = dif(l.cl, .2); l.enE = dif(l.en, .16); l.dcE = dif(l.dc, .1); });

  /* reservas: contrato por operação e por semana */
  const semanasR = [...new Set(cargas.map(c => c.sem))].sort((a, b) => a - b), curva = i => Math.exp(-((i - 5.9) ** 2) / 11), somaC = semanasR.reduce((a, _, i) => a + curva(i), 0);
  const CONTR = {"Unidade 1": 1.035, "Unidade 2": .93, "Unidade 3": 1.075, "Unidade 1 - Granel": .82}, CONTR2 = {"Unidade 1": .9, "Unidade 2": .97, "Unidade 3": .88, "Unidade 1 - Granel": .79};
  const reservas = OPS.map(op => { const real = cargas.filter(c => c.op === op).reduce((a, c) => a + c.peso, 0), pot = lavouras.filter(l => l.op === op).reduce((a, l) => a + l.est, 0), total = Math.round(real * CONTR[op] / 250) * 250;
    let ac = 0; const rs = semanasR.map(sem => cargas.reduce((a, c) => a + (c.op === op && c.sem === sem ? c.peso : 0), 0)), porSem = semanasR.map((sem, i) => { ac += total * (.34 * curva(i) / somaC + .66 * rs[i] / real); return [sem, ac]; }).map(([sem, a], i, xs) => ({sem, ton: Math.round(a / 50) * 50 - (i ? Math.round(xs[i - 1][1] / 50) * 50 : 0)}));
    return {op, ton: total, porSem, sacos: Math.round(pot * CONTR2[op] / 5000) * 5000}; });

  return {UN, OPS, LOCAIS, MATS: Object.keys(MAT).map(m => "Material " + m), PENS: Object.keys(PEN), INI, HOJE, lavouras, cargas, camaras, lotes, pa, reservas, semanasR, FIM};
})();
if (typeof module !== "undefined") module.exports = BASE;
