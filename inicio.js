"use strict";
(() => {
const $ = i => document.getElementById(i), T = (s, c) => [...(c || document).querySelectorAll(s)], calmo = matchMedia("(prefers-reduced-motion:reduce)").matches, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), R = document.documentElement;

/* idioma: o mesmo dos painéis */
let en = false; try { const q = new URLSearchParams(location.search).get("lang"); if (q) localStorage.setItem("idioma", q); en = (q || localStorage.getItem("idioma") || (/^pt/i.test(navigator.language || "pt") ? "pt" : "en")) === "en"; } catch (e) {}
T("[data-en]").forEach(e => e._pt = e.textContent);
function lingua() { R.lang = en ? "en" : "pt-BR"; T("[data-en]").forEach(e => e.textContent = en ? e.dataset.en : e._pt); T(".topo .lg button").forEach(b => b.setAttribute("aria-pressed", (b.dataset.l === "en") === en)); }
T(".topo .lg button").forEach(b => b.onclick = () => { en = b.dataset.l === "en"; try { localStorage.setItem("idioma", en ? "en" : "pt"); } catch (e) {} lingua(); corrida(true); rodadas(); });

/* topo: some descendo, volta subindo */
const topo = $("topo"), palco = $("palco"); let y0 = 0;
function barra() { const y = scrollY, d = y - y0; if (Math.abs(d) > 5) { topo.classList.toggle("foge", d > 0 && y > innerHeight * .6); y0 = y; } topo.classList.toggle("on", y > innerHeight * .8); topo.classList.toggle("cheio", y > palco.offsetHeight - 60); }

/* palco */
const caps = T(".cap", palco), arts = caps.slice(1), CAM = ["central", "recebimento", "secagem", "reservas", "estimado", "classificacao", "planejamento"]; let P = null, alvo = 0, vis = true, sobre = -1, lista = -1, vid = [], suja = 0;
/* posição na sequência: 0 é a abertura, 1 a 7 são as telas; parada enquanto o texto está preso, andando entre uma e outra */
function posicao() { const y = scrollY - palco.offsetTop, H = innerHeight, pt = [[0, 0], [H * .04, 0]]; arts.forEach((a, i) => { pt.push([a.offsetTop, i + 1], [a.offsetTop + a.offsetHeight - H, i + 1]); }); if (y <= 0) return 0; for (let i = 1; i < pt.length; i++) if (y <= pt[i][0]) return pt[i - 1][1] + (pt[i][1] - pt[i - 1][1]) * lim((y - pt[i - 1][0]) / Math.max(1, pt[i][0] - pt[i - 1][0])); return arts.length; }
const imagem = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = no; i.src = s; });
function video(i) { if (vid[i] || calmo) return vid[i]; const v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "auto"; v.src = `video/${CAM[i]}.mp4`; v._novo = false; const q = () => { v._novo = true; v.requestVideoFrameCallback && v.requestVideoFrameCallback(q); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(q); else v._sempre = true; return vid[i] = v; }
function liga() {
  if (/[?&]plano/.test(location.search)) throw 0; P = new PALCO.Palco($("cv"), {dpr: matchMedia("(pointer:coarse)").matches ? 1.45 : 1.5, calmo}); R.classList.add("g3d"); const ace = Array(7).fill(0), t0 = performance.now(); let qs = posicao(), ult = t0, ta = 0, ms = [], pronto = 0, frame = 0;
  const carrega = async () => { const [a, b] = await Promise.all([imagem("img/piso.webp"), imagem("img/nome.webp")]); P.poe(7, a, a.naturalWidth, a.naturalHeight); P.poe(8, b, b.naturalWidth, b.naturalHeight); pronto = performance.now(); suja = 9;
    const o = lim(Math.round(qs) - 1, 0, 6), ordem = [...CAM.keys()].sort((x, y) => Math.abs(x - o) - Math.abs(y - o)); for (const i of ordem) { try { const im = await imagem(`img/${CAM[i]}.webp`); P.poe(i, im, im.naturalWidth, im.naturalHeight); ace[i] = Math.max(performance.now(), pronto + 250 + ordem.indexOf(i) * (calmo ? 0 : 170)); suja = 9; } catch (e) {} } }; carrega();
  const mov = e => { const r = P.cv.getBoundingClientRect(); if (e.pointerType === "mouse") { P.mx = (e.clientX / innerWidth - .5) * 2; P.my = (e.clientY / innerHeight - .5) * 2; } if (!P.cam || e.pointerType !== "mouse") return; sobre = P.em(e.clientX - r.left, e.clientY - r.top); P.cv.style.cursor = sobre >= 0 ? "pointer" : ""; }; P.cv.addEventListener("pointermove", mov); palco.addEventListener("pointermove", mov); P.cv.addEventListener("pointerleave", () => { sobre = -1; });
  P.cv.addEventListener("click", e => { const r = P.cv.getBoundingClientRect(), i = P.em(e.clientX - r.left, e.clientY - r.top); if (i < 0) return; if (Math.abs(alvo - 1 - i) < .35) entra(i); else scrollTo({top: arts[i].offsetTop + palco.offsetTop, behavior: calmo ? "auto" : "smooth"}); });
  T(".ini .lista a[data-i]").forEach(a => { const i = +a.dataset.i; a.onpointerenter = a.onfocus = () => { lista = i; }; a.onpointerleave = a.onblur = () => { lista = -1; }; });
  T(".cap .bt[data-i]").forEach(a => a.addEventListener("click", e => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); entra(+a.dataset.i); }));
  let indo = false; function entra(i) { const h = arts[i].querySelector(".bt").href; if (indo) return; if (calmo) { location.href = h; return; } indo = true; P.entra = {i, t: 0, t0: performance.now()}; palco.classList.add("indo"); setTimeout(() => location.href = h, 760); }
  addEventListener("pageshow", e => { if (e.persisted) { indo = false; P.entra = null; $("veu").style.opacity = 0; palco.classList.remove("indo"); caps.forEach(c => c.firstElementChild.style.opacity = ""); } });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (!vis) vid.forEach(v => v && v.pause()); else requestAnimationFrame(quadro); }).observe(palco); let rodando = false;
  function quadro(t) {
    if (!vis || document.hidden) { rodando = false; return; } if (rodando === t) return; rodando = t; requestAnimationFrame(quadro); const dt = Math.min(80, t - ta || 16); alvo = posicao(); const antes = qs; qs += (alvo - qs) * (calmo ? 1 : 1 - Math.exp(-dt / 95)); if (Math.abs(alvo - qs) < 5e-4) qs = alvo; const anda = Math.abs(qs - antes) > 1e-5; frame++;
    /* vídeo só na tela em foco */
    const foco = qs < .5 ? 1 : lim(Math.round(qs) - 1, 0, 6); if (pronto && t - pronto > 1500) CAM.forEach((_, i) => { const liga = i === foco && !P.entra; if (liga) { const v = video(i); if (v && v.paused) v.play().catch(() => {}); } else if (vid[i] && !vid[i].paused && Math.abs(qs - 1 - i) > .7) vid[i].pause(); }); if (pronto && t - pronto > 4000 && foco < 6 && qs > .4) video(foco + 1);
    vid.forEach((v, i) => { if (v && !v.paused && v.readyState > 2 && (v._novo || v._sempre && frame % 2)) { v._novo = false; try { P.poe(i, v, v.videoWidth, v.videoHeight); suja = Math.max(suja, 1); } catch (e) {} } });
    const cap = lim((qs - .35) / .45), quem = lista >= 0 ? lista : qs < .3 ? sobre : -1; let mexe = false;
    for (let i = 0; i < 7; i++) { const lig = ace[i] && t > ace[i] ? lim((t - ace[i]) / 420) : 0, ini = quem < 0 ? 1 : quem === i ? 1.12 : .34, foc = Math.max(.05, 1 - Math.max(0, Math.abs(qs - 1 - i) - .25) * 1.6), g = lig * (ini + (foc - ini) * cap); P.Ga[i] += (g - P.Ga[i]) * (calmo ? 1 : 1 - Math.exp(-dt / 110)); if (!(P._f)) P.Ga[i] = g; if (Math.abs(P.G[i] - P.Ga[i]) > .002) mexe = true; P.G[i] = P.Ga[i]; } P._f = 1;
    const l = pronto ? .42 + .58 * lim((t - pronto) / 1300) : 0; if (Math.abs(l - P.luz) > .002) mexe = true; P.luz = l; P.nl = pronto ? lim((t - pronto) / 900) : 0; P.q = qs;
    if (P.entra) { const u = lim((t - P.entra.t0) / 700); P.entra.t = u * u * (3 - 2 * u); $("veu").style.opacity = lim((u - .78) / .22); $("veu").style.background = P.entra.i ? "" : "#0b0b0c"; mexe = true; }
    caps.forEach((c, i) => { const d = Math.abs(qs - i), o = P.entra ? 0 : lim(1.25 - d * 3.6); const x = c.firstElementChild; if (x._o !== o) { x._o = o; x.style.opacity = o; x.style.visibility = o > .02 ? "" : "hidden"; } });
    const mouse = Math.abs(P.mx - P.ax) + Math.abs(P.my - P.ay) > .004; ta = t; if (anda || mexe || mouse) ult = t; if (!(anda || mexe || mouse || suja > 0 || (!calmo && frame % 2 === 0 && t - ult < 25000))) return; if (suja > 0) suja--; P.desenha((t - t0) / 1000);
    /* se a placa de vídeo não acompanha, desenha com menos pontos */
    if (pronto && t - pronto > 700 && (anda || mexe)) { ms.push(dt); if (ms.length >= 16) { const m = ms.sort((a, b) => a - b)[8]; ms = []; if (m > 27 && P.esc > .6) { P.esc = Math.max(.58, P.esc * (m > 48 ? .7 : .82)); P.mede(); suja = 2; } } } }
  requestAnimationFrame(quadro); document.addEventListener("visibilitychange", () => { if (!document.hidden) requestAnimationFrame(quadro); }); addEventListener("resize", () => { P.mede(); suja = 3; }); P.cv.addEventListener("webglcontextlost", e => { e.preventDefault(); plano(); }); window._palco = P;
}
function plano() { R.classList.remove("g3d"); palco.classList.add("plano"); vis = false; caps.forEach(c => { const x = c.firstElementChild; x.style.opacity = x.style.visibility = ""; }); }
lingua(); try { liga(); } catch (e) { plano(); }

/* À mão e com a automação, no mesmo relógio: 1 segundo aqui são 30 no SAP */
const L1 = $("l1"), L2 = $("l2"), rel = $("rel"), NL = 11, linha = (n, i) => `<li${i ? ' class="fila"' : ""}><b>LF-${7001 + n}</b>${(en ? ["Characteristics", "Discs", "Shelf life", "Linking"] : ["Características", "Discos", "Validade", "Vinculação"]).map(x => `<span><i></i><em>${x}</em></span>`).join("")}</li>`; let cr = 0, cvis = false, ct = 0;
function corrida(refaz) { if (refaz || !L1.firstChild) { L1.innerHTML = Array.from({length: NL}, (_, i) => linha(i, i)).join(""); L2.innerHTML = Array.from({length: NL}, (_, i) => linha(i, i)).join(""); } pinta(calmo ? 330 : cr); }
function pinta(s) { cr = s; const v = Math.min(330, s), z = n => String(n).padStart(2, "0"); rel.textContent = `${z(Math.floor(v / 60))}:${z(Math.floor(v % 60))}`; [[L1, 330, "n1"], [L2, 30, "n2"]].forEach(([l, d, n]) => { const f = v / d; [...l.children].forEach((li, i) => { const p = lim(f - i); if (li._p === p) return; li._p = p; li.classList.toggle("fila", p <= 0); T("span", li).forEach((sp, k) => { const q = lim(p * 4 - k); sp.firstChild.style.setProperty("--f", q); sp.classList.toggle("ok", q > .55); }); }); $(n).textContent = Math.floor(f + 1e-6); }); }
function anda(t) { if (!cvis || document.hidden) { ct = 0; return; } requestAnimationFrame(anda); const d = ct ? Math.min(60, t - ct) : 0; ct = t; let s = cr + d * .03; if (s > 330 + 105) s = 0; pinta(s); }
corrida(); if (!calmo) { new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !cvis) { cvis = true; requestAnimationFrame(anda); } cvis = v; }, {threshold: .15}).observe(document.querySelector(".duas")); document.addEventListener("visibilitychange", () => { if (!document.hidden && cvis) requestAnimationFrame(anda); }); }

/* rodadas reais da automação: só data e quantidade de lotes */
const RD = [["2026-09-03", 20], ["2026-09-10", 14], ["2026-09-15", 15], ["2026-09-16", 20], ["2026-09-28", 22], ["2026-09-29", 6], ["2026-10-02", 9], ["2026-10-06", 18], ["2026-10-08", 25], ["2026-10-14", 22], ["2026-10-21", 7], ["2026-10-22", 44]];
function rodadas() { const M = en ? {9: "Sep", 10: "Oct"} : {9: "set", 10: "out"}, dt = s => en ? `${M[+s.slice(5, 7)]} ${+s.slice(8)}` : `${s.slice(8)}/${s.slice(5, 7)}`, bs = $("bs"); bs.innerHTML = RD.map(([d, n], i) => `<button type="button" style="--h:${n / 44 * 88};--d:${i}" title="${dt(d)}: ${n} ${en ? "lots" : "lotes"}, ${(n * 5 / 60).toLocaleString(en ? "en-US" : "pt-BR", {maximumFractionDigits: 1})} ${en ? "h saved" : "h a menos"}" aria-label="${dt(d)}: ${n} ${en ? "lots" : "lotes"}">${n}<i></i></button>`).join(""); let x = bs.nextElementSibling; if (!x) { x = document.createElement("div"); x.className = "dx"; bs.after(x); } x.innerHTML = RD.map(([d]) => `<span>${dt(d)}</span>`).join(""); }
rodadas(); new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { $("bs").classList.add("vai"); o.disconnect(); } }, {threshold: .4}).observe($("bs"));

/* sites: a página de cada um rola dentro da janela */
const sts = T(".st"); function sites() { const H = innerHeight; sts.forEach((s, k) => { const r = s.getBoundingClientRect(); if (r.top > H * 1.2 || r.bottom < -H * .2) return; const im = s.querySelector("img"), jan = s.firstElementChild, sobra = Math.max(0, im.offsetHeight - jan.offsetHeight), curso = s.offsetHeight - H, u = curso > 0 ? lim((-r.top - H * .12) / (curso - H * .12)) : 0; im.style.setProperty("--y", `${-(calmo ? 0 : Math.min(sobra, H * 1.15) * u).toFixed(1)}px`); }); }
let pd = 0; const rola = () => { if (pd) return; pd = requestAnimationFrame(() => { pd = 0; barra(); sites(); }); }; addEventListener("scroll", rola, {passive: true}); addEventListener("resize", rola); barra(); sites();

/* contato */
$("copia").onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText("x.oyama11@gmail.com"); b.textContent = en ? "Copied" : "Copiado"; } catch (x) { b.textContent = "x.oyama11@gmail.com"; } setTimeout(() => b.textContent = en ? b.dataset.en : b._pt, 2200); };
})();
