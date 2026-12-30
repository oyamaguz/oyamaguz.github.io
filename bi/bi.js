"use strict";
/* Peças comuns dos painéis: idioma, filtros em lista suspensa, dica, gráficos em SVG com transição e tabelas. */
const EN = (() => { const q = new URLSearchParams(location.search).get("lang"); let g = null; try { if (q) localStorage.setItem("idioma", q); g = localStorage.getItem("idioma"); } catch (e) {} return (q || g || (/^pt/i.test(navigator.language || "pt") ? "pt" : "en")) === "en"; })();
const T = (p, e) => EN ? e : p, LOC = EN ? "en-US" : "pt-BR", $ = id => document.getElementById(id);
document.documentElement.lang = EN ? "en" : "pt-BR";
const nf = (v, d = 0) => (v || 0).toLocaleString(LOC, {minimumFractionDigits: d, maximumFractionDigits: d}), pct = (v, d = 0) => isFinite(v) ? nf(v * 100, d) + "%" : "–", sinal = (v, d = 0) => (v > 0 ? "+" : "") + nf(v, d);
const p2 = n => String(n).padStart(2, "0"), hm = h => { const m = Math.round((h || 0) * 60); return `${p2(Math.floor(m / 60))}:${p2(m % 60)}`; };
const MES = EN ? "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ") : "jan fev mar abr mai jun jul ago set out nov dez".split(" ");
const dt = (t, ano) => { const d = new Date(t), D = d.getUTCDate(), M = d.getUTCMonth(), Y = d.getUTCFullYear(); return EN ? `${MES[M]} ${D}${ano ? ", " + Y : ""}` : `${p2(D)}/${p2(M + 1)}${ano ? "/" + Y : ""}`; };
const mesDe = t => new Date(t).toISOString().slice(0, 7), mesNome = m => `${MES[+m.slice(5) - 1]}/${m.slice(2, 4)}`;
const soma = (xs, f) => { let s = 0; for (const x of xs) s += f(x); return s; }, media = (xs, f) => xs.length ? soma(xs, f) / xs.length : 0;
const grupo = (xs, f) => { const m = new Map(); for (const x of xs) { const k = f(x); (m.get(k) || m.set(k, []).get(k)).push(x); } return m; };
const NOMES = {"Unidade 1": "Unit 1", "Unidade 2": "Unit 2", "Unidade 3": "Unit 3", "Unidade 1 - Granel": "Unit 1 - Bulk", "Campo Norte": "North farm", "Campo Sul": "South farm", "Campo Leste": "East farm", "Finalizado": "Finished", "Em processo": "In progress", "Não iniciado": "Not started",
  "Saco": "Bag", "Saco padrão": "Standard bag", "Saco linha 2": "Line 2 bag", "Saco exportação": "Export bag", "Final": "Final", "Passe 1": "Pass 1", "Passe 2": "Pass 2", "Aprovado": "Approved", "Descarte": "Discarded", "Ensacado": "Bagged", "Ok": "OK", "Alerta": "Alert"};
const nome = x => EN ? NOMES[x] || x : x, esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const COR = {azul: "#257de0", laranja: "#f47230", agua: "#00b894", rosa: "#ee7fac", folhagem: "#008a17", violeta: "#6a4ce2", rubro: "#ec4647", amarelo: "#f2a600", grafite: "#2B2C2E", verde: "#6F9A48", verdeE: "#5F8F36", verdeC: "#C3DAAE", ambar: "#E9A100", cinza: "#8A9099", trilho: "#ECECEA"};
const COR_UN = {"Unidade 1": COR.azul, "Unidade 2": COR.laranja, "Unidade 3": COR.agua, "Unidade 1 - Granel": COR.violeta};
const COR_MAT = {"Material A": COR.azul, "Material B": COR.laranja, "Material C": COR.agua, "Material D": COR.amarelo, "Material E": COR.rosa, "Material F": COR.folhagem, "Material G": COR.violeta, "Material H": COR.rubro, "Material I": "#8A9099", "Material J": "#C2C6CA"};

/* ---------- dica ---------- */
const TIP = document.createElement("div"); TIP.className = "tip"; TIP.setAttribute("role", "status"); document.body.appendChild(TIP);
const tl = (cor, n, v, tr) => `<div>${cor ? `<i ${tr ? 'class="tr"' : `style="background:${cor}"`}></i>` : ""}<span>${n}</span><span>${v}</span></div>`;
const tt = (t, ls, total, nota) => `<b>${t}</b>${ls.join("")}${total ? `<div class="to"><span>${total[0]}</span><span>${total[1]}</span></div>` : ""}${nota ? `<small>${nota}</small>` : ""}`;
function dica(e, h) { if (!h) return semDica(); if (TIP._h !== h) { TIP.innerHTML = h; TIP._h = h; } TIP.classList.add("on"); const r = TIP.getBoundingClientRect(); let x = e.clientX + 16, y = e.clientY + 16; if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14; if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14; TIP.style.transform = `translate(${Math.max(8, x)}px,${Math.max(8, y)}px)`; }
function semDica() { TIP.classList.remove("on"); }
addEventListener("scroll", semDica, {passive: true, capture: true});

/* ---------- filtros ---------- */
const SEL = {}, DEFS = [], SETA = '<svg viewBox="0 0 12 12"><path d="M2 4l4 4 4-4"/></svg>';
let _pinta = () => {}, _ped = 0;
const atualiza = () => { if (_ped) return; _ped = requestAnimationFrame(() => { _ped = 0; DEFS.forEach(d => d.rotulo()); const b = $("limpar"); if (b) b.disabled = !Object.values(SEL).some(s => s.size); _pinta(); }); };
const passa = (x, menos) => { for (const k in SEL) if (k !== menos && SEL[k].size && k in x && !SEL[k].has(x[k])) return false; return true; };
const alterna = (k, v, mais) => { const s = SEL[k]; if (!s) return; if (mais) s.has(v) ? s.delete(v) : s.add(v); else if (s.size === 1 && s.has(v)) s.clear(); else { s.clear(); s.add(v); } atualiza(); };
const apaga = (k, v) => SEL[k] && SEL[k].size && !SEL[k].has(v);
function filtros(cx, defs, linhas) {
  defs.forEach(d => { SEL[d.k] = SEL[d.k] || new Set(); const f = d.fmt || nome, el = document.createElement("div"); el.className = "fl"; el.innerHTML = `<span class="rot" id="r_${d.k}">${d.rot}</span><button type="button" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="r_${d.k} b_${d.k}"><span id="b_${d.k}"></span>${SETA}</button>`; cx.appendChild(el);
    const bt = el.querySelector("button"); let ls = null;
    d.rotulo = () => { const s = SEL[d.k]; $("b_" + d.k).textContent = !s.size ? T("Todos", "All") : s.size === 1 ? f([...s][0]) : `${s.size} ${T("selecionados", "selected")}`; el.classList.toggle("tem", s.size > 0); };
    const fecha = () => { if (ls) { ls.remove(); ls = null; bt.setAttribute("aria-expanded", "false"); } }; el._fecha = fecha;
    const abre = () => { document.querySelectorAll(".fl").forEach(x => x._fecha && x._fecha()); semDica(); const src = d.linhas || linhas; let vs = d.vals || [...new Set(src.filter(x => passa(x, d.k)).map(x => x[d.k]))].sort((a, b) => a < b ? -1 : 1); [...SEL[d.k]].forEach(v => { if (!vs.includes(v)) vs = [...vs, v]; });
      ls = document.createElement("div"); ls.className = "lista"; const marca = () => { const n = SEL[d.k].size; ls.querySelector(".tudo input").checked = !n; ls.querySelectorAll(".ops input").forEach(i => i.checked = SEL[d.k].has(i._v)); };
      ls.innerHTML = `${vs.length > 9 ? `<input type="search" placeholder="${T("Pesquisar", "Search")}" aria-label="${T("Pesquisar", "Search")}">` : ""}<label class="tudo"><input type="checkbox">${T("Todos", "All")}</label><div class="ops"></div>`;
      const ops = ls.querySelector(".ops"); vs.forEach(v => { const l = document.createElement("label"), i = document.createElement("input"); i.type = "checkbox"; i._v = v; i.onchange = () => { i.checked ? SEL[d.k].add(v) : SEL[d.k].delete(v); marca(); atualiza(); }; l.append(i, f(v)); ops.appendChild(l); });
      ls.querySelector(".tudo input").onchange = () => { SEL[d.k].clear(); marca(); atualiza(); }; const q = ls.querySelector("[type=search]"); if (q) q.oninput = () => ops.querySelectorAll("label").forEach(l => l.style.display = l.textContent.toLowerCase().includes(q.value.toLowerCase()) ? "" : "none");
      el.appendChild(ls); marca(); bt.setAttribute("aria-expanded", "true"); if (q && matchMedia("(hover:hover)").matches) q.focus({preventScroll: true}); };
    bt.onclick = () => ls ? fecha() : abre(); el.onkeydown = e => { if (e.key === "Escape") { fecha(); bt.focus(); } }; DEFS.push(d); });
}
/* escolha única, também em lista suspensa */
function escolha(cx, rot, vals, atual, muda) {
  const el = document.createElement("div"); el.className = "fl"; el.innerHTML = `<span class="rot">${rot}</span><button type="button" aria-haspopup="listbox"><span></span>${SETA}</button>`; cx.appendChild(el); const bt = el.querySelector("button"), tx = bt.querySelector("span"); let ls = null; tx.textContent = nome(atual); el.fecha = null;
  const fecha = () => { if (ls) { ls.remove(); ls = null; } }; el._fecha = fecha;
  bt.onclick = () => { if (ls) return fecha(); document.querySelectorAll(".fl").forEach(x => x._fecha && x._fecha()); ls = document.createElement("div"); ls.className = "lista"; vals.forEach(v => { const l = document.createElement("label"), i = document.createElement("input"); i.type = "radio"; i.name = rot; i.checked = v === atual; i.onchange = () => { atual = v; tx.textContent = nome(v); fecha(); muda(v); }; l.append(i, nome(v)); ls.appendChild(l); }); el.appendChild(ls); };
  el.onkeydown = e => { if (e.key === "Escape") { fecha(); bt.focus(); } };
}
document.addEventListener("pointerdown", e => { const f = e.target.closest(".fl"); document.querySelectorAll(".fl").forEach(x => { if (x !== f && x._fecha) x._fecha(); }); });

/* ---------- cena: marcas com chave, que se movem do valor antigo para o novo ---------- */
const NS = "http://www.w3.org/2000/svg", CALMO = matchMedia("(prefers-reduced-motion:reduce)").matches, vivas = new Set(); let _raf = 0, _dur = 560;
const quadro = () => { _raf = 0; const t = performance.now(); vivas.forEach(c => c.passo(t)); if (vivas.size) _raf = requestAnimationFrame(quadro); };
const anima = c => { vivas.add(c); if (!_raf) _raf = requestAnimationFrame(quadro); };
const N = v => Math.round(v * 100) / 100, polar = (x, y, r, a) => `${N(x + r * Math.sin(a))} ${N(y - r * Math.cos(a))}`;
const FORMA = {
  col: a => { const h = Math.max(0, a.height), w = Math.max(0, a.width), r = Math.min(3.5, w / 2, h); return `M${N(a.x)} ${N(a.y + h)}V${N(a.y + r)}q0 ${-N(r)} ${N(r)} ${-N(r)}H${N(a.x + w - r)}q${N(r)} 0 ${N(r)} ${N(r)}V${N(a.y + h)}Z`; },
  bar: a => { const h = Math.max(0, a.height), w = Math.max(0, a.width), r = Math.min(3.5, h / 2, w); return `M${N(a.x)} ${N(a.y)}H${N(a.x + w - r)}q${N(r)} 0 ${N(r)} ${N(r)}V${N(a.y + h - r)}q0 ${N(r)} ${-N(r)} ${N(r)}H${N(a.x)}Z`; },
  arc: a => { const g = Math.min(a.a1 - a.a0, 6.28318), A = a.a0, B = a.a0 + Math.max(0.0001, g), L = g > Math.PI ? 1 : 0; return `M${polar(a.cx, a.cy, a.r1, A)}A${N(a.r1)} ${N(a.r1)} 0 ${L} 1 ${polar(a.cx, a.cy, a.r1, B)}L${polar(a.cx, a.cy, a.r0, B)}A${N(a.r0)} ${N(a.r0)} 0 ${L} 0 ${polar(a.cx, a.cy, a.r0, A)}Z`; }};
class Cena {
  constructor(cx) { this.cx = cx; this.el = document.createElementNS(NS, "svg"); cx.appendChild(this.el); this.m = new Map(); const acha = e => { const g = e.target.closest && e.target.closest("[data-k]"); return g && this.m.get(g.dataset.k); };
    this.el.addEventListener("pointermove", e => { const o = acha(e); o && o.d.tip ? dica(e, typeof o.d.tip === "function" ? o.d.tip() : o.d.tip) : semDica(); }); this.el.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") { const o = acha(e); if (o && o.d.tip) setTimeout(() => dica(e, typeof o.d.tip === "function" ? o.d.tip() : o.d.tip), 30); } });
    this.el.addEventListener("pointerleave", semDica); this.el.addEventListener("click", e => { const o = acha(e); if (o && o.d.ir) o.d.ir(e.ctrlKey || e.metaKey); }); this.el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { const o = acha(e); if (o && o.d.ir) { e.preventDefault(); o.d.ir(); } } }); }
  mede() { this.w = this.cx.clientWidth; this.h = this.cx.clientHeight; this.el.setAttribute("width", this.w); this.el.setAttribute("height", this.h); return this; }
  pinta(ms, dur) { const v = new Set(); this.t0 = performance.now(); this.dur = CALMO || this.seco ? 0 : dur ?? _dur; this.seco = false;
    for (const d of ms) { let o = this.m.get(d.k); v.add(d.k); if (o && o.d.t !== d.t) { o.el.remove(); this.m.delete(d.k); o = null; }
      if (!o) { const tag = d.t in FORMA ? "path" : d.t; o = {el: document.createElementNS(NS, tag), at: {...d.a, ...(d.e || {})}}; o.el.dataset.k = d.k; this.m.set(d.k, o); }
      o.d = d; o.de = {...o.at}; o.para = {op: 1, ...d.a}; if (o.at.op == null) o.at.op = o.de.op = d.e && d.e.op != null ? d.e.op : 1; o.sai = false; const el = o.el;
      for (const k in d.s || {}) if (el.getAttribute(k) !== String(d.s[k])) el.setAttribute(k, d.s[k]); if (d.t === "text" && el.textContent !== String(d.x)) el.textContent = d.x;
      if (d.ir) { el.classList.add("cl"); if (d.nome) { el.setAttribute("tabindex", "0"); el.setAttribute("role", "button"); el.setAttribute("aria-label", d.nome); } } if (!d.tip && !d.ir) el.style.pointerEvents = "none"; else el.style.pointerEvents = ""; this.el.appendChild(el); }
    this.m.forEach((o, k) => { if (!v.has(k)) { o.sai = true; o.de = {...o.at}; o.para = {...o.at, op: 0}; } }); this.dur ? anima(this) : this.passo(Infinity); }
  passo(t) { const u = this.dur ? Math.min(1, (t - this.t0) / this.dur) : 1, q = 1 - Math.pow(1 - u, 3);
    this.m.forEach((o, k) => { const a = o.at; for (const g in o.para) { const de = o.de[g]; a[g] = de == null ? o.para[g] : de + (o.para[g] - de) * q; } if (o.sai && u >= 1) { o.el.remove(); this.m.delete(k); return; } const e = o.el, f = FORMA[o.d.t]; if (f) e.setAttribute("d", f(a)); else for (const g in a) if (g !== "op") e.setAttribute(g, g === "width" || g === "height" || g === "r" ? Math.max(0, N(a[g])) : N(a[g])); e.style.opacity = a.op ?? 1; });
    if (u >= 1) vivas.delete(this); }
}
const cena = el => (el._c || (el._c = new Cena(el))).mede();
const nada = (el, on) => { let n = el.querySelector(".nada"); if (on && !n) { n = document.createElement("div"); n.className = "nada"; n.textContent = T("Nenhum dado com esses filtros. Limpe algum filtro para voltar a ver.", "No data for these filters. Clear a filter to see it again."); el.appendChild(n); } if (n) n.style.display = on ? "" : "none"; return on; };
const passoEixo = (max, n) => { const b = max / n, e = Math.pow(10, Math.floor(Math.log10(b || 1))), f = b / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; };
const eixo = (max, n = 4) => { const p = passoEixo(max || 1, n), t = []; for (let v = 0; v < (max || 1) + p * .999; v += p) t.push(v); return t; };
const curto = v => v >= 1e6 ? nf(v / 1e6, 1) + " mi" : v >= 1e4 ? nf(v / 1e3) + T(" mil", "K") : nf(v, v && v < 10 && v % 1 ? 1 : 0);
const larg = (s, px = 12) => String(s).length * px * .56, claro = c => { const n = parseInt(c.slice(1), 16), l = (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)); return l > 150; };
const tx = (k, x, y, s, o = {}) => ({k, t: "text", a: {x, y}, e: {op: 0, ...(o.e || {})}, x: s, s: {"text-anchor": o.an || "middle", class: o.c || "", ...(o.s || {})}, tip: o.tip, ir: o.ir});
const ln = (k, x1, y1, x2, y2, cor = COR.trilho, w = 1, dash = "") => ({k, t: "line", a: {x1, y1, x2, y2}, s: {stroke: cor, "stroke-width": w, "stroke-dasharray": dash}});

/* colunas agrupadas ou empilhadas. cats: [{k, rot, v: {serie: valor}, pc, marca}], series: [{k, nome, cor}] */
function colunas(el, o) {
  const C = cena(el), {w, h} = C, S = o.series, ms = [], cima = [], hits = [], cats = o.cats, pil = o.pilha; if (nada(el, !cats.length || !soma(cats, c => soma(S, s => c.v[s.k] || 0)))) return C.pinta([]);
  const mL = o.eixo === false ? 6 : 52, mR = o.mR ?? 8, mT = o.mT ?? 24, mB = o.mB ?? 24, H = h - mT - mB, W = w - mL - mR, alt = c => pil ? soma(S, s => c.v[s.k] || 0) : Math.max(...S.map(s => c.v[s.k] || 0));
  const mx = Math.max(...cats.map(alt), ...(o.linhas || []).map(l => l.v), ...cats.map(c => c.marca || 0)), ts = o.ticks || eixo(mx * (o.eixo === false ? 1.02 : 1), h < 220 ? 3 : 5), top = o.max || (o.eixo === false ? mx * 1.04 : ts[ts.length - 1]), min = o.min || 0, y = v => mT + H * (1 - (v - min) / (top - min)), bw = W / cats.length;
  if (o.eixo !== false) ts.filter(t => t <= top && t >= min).forEach(t => { ms.push(ln("g" + t, mL, y(t), w - mR, y(t), t === min ? "#CFCFCB" : COR.trilho), tx("t" + t, mL - 8, y(t) + 4, o.fEixo ? o.fEixo(t) : curto(t), {an: "end", c: "p"})); }); else ms.push(ln("g0", mL, y(min), w - mR, y(min), "#CFCFCB"));
  (o.faixas || []).forEach((f, i) => ms.push({k: "fx" + i, t: "rect", a: {x: mL, y: y(f.b), width: W, height: y(f.a) - y(f.b)}, s: {fill: f.cor || "rgba(198,59,59,.08)"}}));
  const nS = S.length, cw = pil ? Math.min(o.larg || 38, bw * .64) : Math.min(o.larg || 46, (bw * (o.enche || .78) - (nS - 1) * 2) / nS), passoR = Math.max(1, Math.ceil(Math.max(...cats.map(c => larg(c.rot, 11.5))) / (bw - 6)));
  cats.forEach((c, i) => { const cx = mL + bw * (i + .5), ap = c.ap ? .3 : 1; let ac = min; const tip = c.tip;
    if (pil) { const vs = S.filter(s => (c.v[s.k] || 0) > 0), ult = vs[vs.length - 1]; vs.forEach(s => { const v = c.v[s.k], y1 = y(ac + v), y0 = y(ac); ac += v; const gap = s === ult ? 0 : Math.min(2, (y0 - y1) * .4); ms.push({k: `b${c.k}|${s.k}`, t: s === ult ? "col" : "rect", a: {x: cx - cw / 2, y: y1 + gap, width: cw, height: Math.max(.5, y0 - y1 - gap), op: ap}, e: {y: y(min), height: 0}, s: {fill: s.cor}}); });
      if (o.rotulos !== false && bw > larg(o.fV ? o.fV(ac) : nf(ac), 11.5) * .96) cima.push(tx("v" + c.k, cx, y(ac) - 7, o.fV ? o.fV(ac) : nf(ac), {c: "v", s: {"font-size": 11.5, style: "font-size:11.5px"}, e: {y: y(min)}})); }
    else S.forEach((s, j) => { const v = c.v[s.k] || 0, x = cx - (cw * nS + 2 * (nS - 1)) / 2 + j * (cw + 2), rot = o.fV ? o.fV(v, s) : nf(v), cor = c.cor && nS === 1 ? c.cor : s.cor; ms.push({k: `b${c.k}|${s.k}`, t: "col", a: {x, y: y(v), width: cw, height: Math.max(0, y(min) - y(v)), op: ap}, e: {y: y(min), height: 0}, s: {fill: cor}});
      const tem = o.pc && o.pc(c, s), fs = Math.min(12, Math.max(10, cw / larg(rot, 1) * .98)); if (cw * 1.25 > larg(rot, 10)) { cima.push(tx(`v${c.k}|${s.k}`, x + cw / 2, y(v) - (tem ? 19 : 7), rot, {c: "v", s: {style: `font-size:${N(fs)}px`}, e: {y: y(min)}})); if (tem) cima.push(tx(`p${c.k}|${s.k}`, x + cw / 2, y(v) - 6, tem, {c: "p", s: {style: "paint-order:stroke;stroke:#fff;stroke-width:3px"}, e: {y: y(min)}})); } });
    if (c.marca != null) ms.push({k: "m" + c.k, t: "line", a: {x1: cx - cw * nS / 2 - 3, x2: cx + cw * nS / 2 + 3, y1: y(c.marca), y2: y(c.marca)}, s: {stroke: "#C63B3B", "stroke-width": 2, "stroke-dasharray": "5 3"}});
    if (i % passoR === 0) ms.push(tx("c" + c.k, cx, h - mB + 16, c.rot, {s: {style: "font-size:11.5px" + (c.ap ? ";opacity:.5" : "")}}));
    hits.push({k: "h" + c.k, t: "rect", a: {x: mL + bw * i, y: mT - 14, width: bw, height: H + mB + 12}, s: {fill: "transparent"}, tip, ir: c.ir, nome: c.rot}); });
  (o.linhas || []).forEach((l, i) => { ms.push(ln("l" + i, mL, y(l.v), w - mR, y(l.v), "#3E4144", 1.5, "6 4")); if (l.nome) ms.push(o.fora ? tx("ln" + i, w - mR + 5, y(l.v) + 4, l.nome, {an: "start", c: "p"}) : tx("ln" + i, w - mR - 2, y(l.v) - 5, l.nome, {an: "end", c: "p", s: {style: "font-size:11.5px;paint-order:stroke;stroke:#fff;stroke-width:3px"}})); });
  C.pinta([...ms, ...cima, ...hits]);
}
/* barras deitadas. itens: [{k, rot, v, cor, tip}] */
function barras(el, o) {
  const C = cena(el), {w, h} = C, xs = o.itens, ms = []; if (nada(el, !xs.length)) return C.pinta([]); const mL = o.mL || Math.min(w * .34, Math.max(...xs.map(x => larg(x.rot, 12.5))) + 16), mR = o.mR ?? 56, mT = o.mT ?? 8, mB = o.mB ?? 8, bh = (h - mT - mB) / xs.length, e = Math.min(o.esp || 24, bh * .68), mx = Math.max(...xs.map(x => x.v), ...(o.linhas || []).map(l => l.v)) * 1.02 || 1, X = v => (w - mL - mR) * v / mx;
  xs.forEach((x, i) => { const y = mT + bh * i + (bh - e) / 2, f = o.f(x.v, x), dentro = o.dentro && X(x.v) > larg(f, 12) + 18; ms.push(tx("r" + x.k, mL - 10, y + e / 2 + 4.5, x.rot, {an: "end", s: {style: `font-size:12.5px${x.ap ? ";opacity:.5" : ""}`}}), {k: "b" + x.k, t: "bar", a: {x: mL, y, width: X(x.v), height: e, op: x.ap ? .3 : 1}, e: {width: 0}, s: {fill: x.cor}},
    tx("v" + x.k, mL + X(x.v) + (dentro ? -9 : 8), y + e / 2 + 4.5, f, {an: dentro ? "end" : "start", c: "v", e: {x: mL}, s: {style: `fill:${dentro ? claro(x.cor) ? "#1F2022" : "#fff" : "#1F2022"}${dentro ? ";stroke:none" : ""}`}}), {k: "h" + x.k, t: "rect", a: {x: 0, y: mT + bh * i, width: w, height: bh}, s: {fill: "transparent"}, tip: x.tip, ir: x.ir, nome: x.rot}); });
  (o.linhas || []).forEach((l, i) => { const x = mL + X(l.v), cabe = x + larg(l.nome, 11.5) + 8 < w; ms.push(ln("l" + i, x, mT - 12, x, h - mB + 2, "#3E4144", 1.5, "6 4"), tx("ln" + i, x + (cabe ? 6 : -6), mT - 4, l.nome, {an: cabe ? "start" : "end", c: "p", s: {style: "font-size:11.5px"}})); }); C.pinta(ms);
}
/* faixa de 100%. itens: [{k, rot, v, cor, tip}] */
function faixa(el, o) {
  const C = cena(el), {w, h} = C, xs = o.itens.filter(x => x.v > 0), tot = soma(xs, x => x.v), ms = []; if (nada(el, !tot)) return C.pinta([]); const mX = 14, e = Math.min(o.esp || 74, h * .62), y = (h - e) / 2; let x = mX; const W = w - mX * 2;
  xs.forEach((it, i) => { const l = W * it.v / tot, cor = claro(it.cor) ? "#1F2022" : "#fff"; ms.push({k: "s" + it.k, t: "rect", a: {x: x + (i ? 1 : 0), y, width: Math.max(1, l - (i ? 1 : 0) - 1), height: e, op: it.ap ? .3 : 1}, e: {width: 0}, s: {fill: it.cor, rx: 3}, tip: it.tip, ir: it.ir, nome: it.rot}); if (l > larg(o.f(it.v), 13) + 14) ms.push(tx("a" + it.k, x + l / 2, y + e / 2 - 2, o.f(it.v), {s: {style: `fill:${cor};font-weight:650;font-size:13.5px`}}), tx("p" + it.k, x + l / 2, y + e / 2 + 15, pct(it.v / tot), {s: {style: `fill:${cor};font-size:12px`}})); x += l; }); C.pinta(ms);
}
/* rosca com a lista ao lado, que faz o papel de legenda e de tabela */
function rosca(el, o) {
  if (!el._l) { el._l = document.createElement("div"); el._l.className = "lgv"; el._d = document.createElement("div"); el._d.className = "rsv"; el.classList.add("rs"); el.append(el._d, el._l); } const xs = o.itens.filter(x => x.v > 0), tot = soma(xs, x => x.v), C = cena(el._d), {w, h} = C, ms = [];
  el._l.innerHTML = ""; if (nada(el, !tot)) return C.pinta([]); const R = Math.min(w, h) / 2 - 6, cx = w / 2, cy = h / 2; let a = 0; const gap = xs.length > 1 ? 2.2 / R : 0;
  xs.forEach(it => { const g = 6.28318 * it.v / tot; ms.push({k: "s" + it.k, t: "arc", a: {cx, cy, r0: R * .62, r1: R, a0: a + gap / 2, a1: a + Math.max(gap * .6, g - gap / 2), op: it.ap ? .28 : 1}, e: {a0: a, a1: a}, s: {fill: it.cor}, tip: it.tip, ir: it.ir, nome: it.rot}); a += g; });
  ms.push(tx("t", cx, cy + 3, o.f(tot), {s: {style: `fill:#1F2022;font-weight:650;font-size:${N(Math.min(26, R * .3))}px`}}), tx("t2", cx, cy + 20, o.un, {c: "p"})); C.pinta(ms);
  xs.slice(0, o.max || 10).forEach(it => { const l = document.createElement("button"); l.type = "button"; l.className = it.ap ? "ap" : ""; l.innerHTML = `<i style="background:${it.cor}"></i><span>${esc(it.rot)}</span><b>${o.f(it.v)}</b><em>${pct(it.v / tot)}</em>`; l.onclick = e => it.ir && it.ir(e.ctrlKey || e.metaKey); el._l.appendChild(l); });
}
/* meia-lua: valor contra o total esperado, com marca opcional */
function medidor(el, o) {
  const C = cena(el), {w, h} = C, ms = [], R = Math.min(w / 2 - (o.folga ?? 54), h - 32), cx = w / 2, cy = h - (h - R) / 2 + 2, A = -Math.PI / 2, f = v => A + Math.PI * Math.max(0, Math.min(1, v / (o.max || 1)));
  ms.push({k: "tr", t: "arc", a: {cx, cy, r0: R * .66, r1: R, a0: A, a1: -A}, s: {fill: "#E9E9E6"}}, {k: "v", t: "arc", a: {cx, cy, r0: R * .66, r1: R, a0: A, a1: f(o.v)}, e: {a1: A}, s: {fill: o.cor}, tip: o.tip}, tx("n", cx, cy - R * .1, o.f(o.v), {s: {style: `fill:#1F2022;font-weight:650;font-size:${N(Math.max(16, Math.min(34, R * .27)))}px;letter-spacing:-.02em`}}));
  if (o.sub) ms.push(tx("sb", cx, cy + 13, o.sub, {c: "p"})); if (o.ir) ms.forEach(m => m.ir = o.ir);
  if (o.marca) { const a = f(o.marca), s = Math.sin(a), c = Math.cos(a); ms.push({k: "mk", t: "line", a: {x1: cx + s * R * .62, y1: cy - c * R * .62, x2: cx + s * (R + 7), y2: cy - c * (R + 7)}, s: {stroke: "#C63B3B", "stroke-width": 2.5}}, tx("mt", cx + s * (R + 11), cy - c * (R + 11) + 3, o.fMarca || o.f(o.marca), {an: s > 0 ? "start" : "end", c: "v", s: {style: "font-size:12px"}})); }
  if (o.pontas !== false) ms.push(tx("mx", cx + R * .83, cy + 16, o.f(o.max), {c: "p"})); C.pinta(ms);
}
/* tabela com ordenação pelo cabeçalho. cols: [{k, rot, f, cls, num}] */
function tabela(el, o) {
  const st = el._o || (el._o = {k: o.ord, d: true}), xs = [...o.linhas].sort((a, b) => { const x = a[st.k], y = b[st.k], r = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), LOC, {numeric: true}); return st.d ? -r : r; }), td = (c, r) => { const v = r[c.k], q = c.cls ? c.cls(v, r) : ""; return `<td${q ? ` class="${q}"` : ""}>${c.f ? c.f(v, r) : esc(nome(v))}</td>`; };
  const sc = el.scrollTop; el.innerHTML = `<table><thead><tr>${o.cols.map(c => `<th scope="col" ${st.k === c.k ? `aria-sort="${st.d ? "descending" : "ascending"}"` : ""}><button type="button" data-k="${c.k}">${c.rot}</button></th>`).join("")}</tr></thead><tbody>${xs.slice(0, o.max || 400).map(r => `<tr>${o.cols.map(c => td(c, r)).join("")}</tr>`).join("")}${o.total ? `<tr class="tot">${o.cols.map(c => td(c, o.total)).join("")}</tr>` : ""}</tbody></table>`; el.scrollTop = sc;
  el.onclick = e => { const b = e.target.closest("th button"); if (!b) return; const k = b.dataset.k; if (st.k === k) st.d = !st.d; else { st.k = k; st.d = typeof (o.linhas[0] || {})[k] === "number"; } tabela(el, o); }; if (!xs.length) { nada(el, true); } 
}
/* número que anda do valor antigo para o novo */
class Num { constructor(el) { this.el = el; this.v = 0; } vai(v, f) { this.f = f; this.de = this.v; this.para = v || 0; this.t0 = performance.now(); if (CALMO || _dur === 0) { this.v = this.para; this.el.textContent = f(this.v); } else anima(this); } passo(t) { const u = Math.min(1, (t - this.t0) / 560), q = 1 - Math.pow(1 - u, 3); this.v = this.de + (this.para - this.de) * q; this.el.textContent = this.f(this.v); if (u >= 1) vivas.delete(this); } }
function kpi(id, v, f, cls) { const el = $(id); (el._n || (el._n = new Num(el))).vai(v, f); if (cls !== undefined) el.className = "n " + cls; }

/* ---------- moldura da página ---------- */
const lingua = l => { const u = new URL(location); u.searchParams.set("lang", l); location.replace(u); };
function moldura(o) {
  document.title = o.titulo + " | Gustavo Oyama"; const tp = document.createElement("header"); tp.className = "topo";
  tp.innerHTML = `<a class="volta" href="../"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg>Gustavo Oyama</a><div class="tit"><h1 id="tit">${o.titulo}</h1><div class="sub" id="sub">${o.sub}</div></div><div class="fim">${o.abas ? `<nav class="abas" aria-label="${T("Páginas", "Pages")}"></nav>` : ""}<div class="lg" role="group" aria-label="Idioma / Language"><button type="button" aria-pressed="${!EN}" onclick="lingua('pt')">PT</button><button type="button" aria-pressed="${EN}" onclick="lingua('en')">EN</button></div></div>`; document.body.prepend(tp);
}
function barraFiltros(defs, linhas, nota) { const f = $("filtros"); filtros(f, defs, linhas); const b = document.createElement("button"); b.type = "button"; b.id = "limpar"; b.className = "limpar"; b.textContent = T("Limpar filtros", "Clear filters"); b.disabled = true; b.onclick = () => { for (const k in SEL) SEL[k].clear(); atualiza(); }; const a = document.createElement("div"); a.className = "ate"; a.textContent = nota || T("Dados fictícios até ", "Fictitious data up to ") + dt(BASE.HOJE, true); f.append(b, a); }
const legenda = xs => xs.map(x => `<span><i ${x.tr ? 'class="tr"' : `style="background:${x.cor}"`}></i>${x.nome}</span>`).join("");
function comeca(f) { _pinta = f; const v = () => { atualiza(); }; v(); let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { document.querySelectorAll("svg").forEach(s => { const c = s.parentNode && s.parentNode._c; if (c) c.seco = true; }); atualiza(); }, 80); }); if (document.fonts) document.fonts.ready.then(v); }
/* régua com duas pontas, para aproximar um eixo */
function regua(el, o) {
  let [a, b] = o.ini || [o.min, o.max]; el.classList.add("rg"); if (o.vert) el.classList.add("ve"); el.innerHTML = `<div class="tk"><div class="fi"></div></div>`; const tk = el.firstChild, fi = tk.firstChild, mk = q => { const t = document.createElement("div"); t.className = "pt"; t.tabIndex = 0; t.setAttribute("role", "slider"); t.setAttribute("aria-label", `${o.nome}, ${q ? T("máximo", "maximum") : T("mínimo", "minimum")}`); t.setAttribute("aria-valuemin", o.min); t.setAttribute("aria-valuemax", o.max); tk.appendChild(t); return t; }, A = mk(0), B = mk(1);
  const fr = v => { const f = (v - o.min) / (o.max - o.min); return o.inv ? 1 - f : f; }, poe = (t, v) => { t.style[o.vert ? "bottom" : "left"] = fr(v) * 100 + "%"; t.setAttribute("aria-valuenow", v); }, ve = () => { poe(A, a); poe(B, b); const i = Math.min(fr(a), fr(b)) * 100, f = Math.max(fr(a), fr(b)) * 100; if (o.vert) { fi.style.bottom = i + "%"; fi.style.height = f - i + "%"; } else { fi.style.left = i + "%"; fi.style.width = f - i + "%"; } };
  const poeV = (t, v) => { const p = o.passo || 1; v = Math.round(v / p) * p; if (t === A) a = Math.max(o.min, Math.min(b - p * 2, v)); else b = Math.min(o.max, Math.max(a + p * 2, v)); ve(); o.muda(a, b); };
  [A, B].forEach(t => { t.onpointerdown = e => { e.preventDefault(); t.setPointerCapture(e.pointerId); t.onpointermove = m => { const r = tk.getBoundingClientRect(); let f = o.vert ? (r.bottom - m.clientY) / r.height : (m.clientX - r.left) / r.width; f = Math.max(0, Math.min(1, f)); if (o.inv) f = 1 - f; poeV(t, o.min + f * (o.max - o.min)); }; }; t.onpointerup = t.onpointercancel = () => t.onpointermove = null; t.onkeydown = e => { const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if (d) { e.preventDefault(); poeV(t, (t === A ? a : b) + d * (o.inv && !o.vert ? -1 : 1) * (o.passo || 1)); } }; }); ve();
}
