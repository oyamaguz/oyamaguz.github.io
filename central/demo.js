"use strict";
/* Central de Operações: dados fictícios e execuções simuladas, tudo no navegador. Recarregar a página volta ao início. */
const DEMO = (() => {
  const UN = ["Unidade 1", "Unidade 2", "Unidade 3"], GR = ["R1/R2", "C1/C2", "R3/R4", "C3/C4"], ETAPAS = ["Características", "Discos", "Validade", "Vinculação"];
  const VEL = Number(new URLSearchParams(location.search).get("vel")) || 1;
  let sem = 27;
  const rnd = () => { sem = (sem + 0x6D2B79F5) | 0; let t = Math.imul(sem ^ (sem >>> 15), 1 | sem); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const inteiro = (a, b) => a + Math.floor(rnd() * (b - a + 1)), passo = (a, b, p) => a + p * Math.floor(rnd() * Math.floor((b - a) / p));
  const p2 = n => String(n).padStart(2, "0"), DIA = 864e5, AG = Date.now();
  const data = x => `${p2(x.getDate())}/${p2(x.getMonth() + 1)}/${x.getFullYear()}`, hm = x => `${p2(x.getHours())}:${p2(x.getMinutes())}`;
  const dhs = x => `${data(x)} ${hm(x)}:${p2(x.getSeconds())}`, ord = x => `${x.getFullYear()}${p2(x.getMonth() + 1)}${p2(x.getDate())}`;
  const atras = dias => new Date(AG - dias * DIA), d = dias => data(atras(dias)), dh = dias => `${d(dias)} ${hm(atras(dias))}`;
  const hora = dias => { const x = atras(Math.max(1, Math.round(dias))); x.setHours(inteiro(8, 16), inteiro(0, 59), inteiro(0, 59)); return dhs(x); };
  const agora = () => dhs(new Date()), agoraC = () => `${data(new Date())} ${hm(new Date())}`;
  const clone = x => JSON.parse(JSON.stringify(x)), milhar = v => Math.round(v).toLocaleString("pt-BR"), r1 = v => Math.round(v * 10) / 10;
  const espera = ms => new Promise(r => setTimeout(r, ms / VEL)), soma = (xs, f) => xs.reduce((a, x) => a + f(x), 0);
  const cnpj = n => `00.000.${String(n).padStart(3, "0")}/0001-00`, lerData = s => { const [a, b] = s.split(" "), [D, M, Y] = a.split("/").map(Number), [h, m, sg] = (b || "0:0:0").split(":").map(Number); return new Date(Y, M - 1, D, h || 0, m || 0, sg || 0); };

  /* lavoura, unidade, material, produtor, cargas, lançadas, situação */
  const LAV = [["L-101", 0, "A", 1, 12, 4, "lancar"], ["L-102", 0, "B", 2, 9, 9, "fim"], ["L-103", 0, "A", 3, 7, 0, "aguarda"], ["L-104", 0, "C", 4, 14, 14, "colheita"], ["L-105", 0, "B", 5, 10, 10, "enc"],
    ["L-201", 1, "D", 6, 11, 6, "lancar"], ["L-202", 1, "D", 7, 8, 0, "ordem"], ["L-203", 1, "E", 8, 13, 13, "enc"], ["L-204", 1, "A", 9, 9, 7, "erro"], ["L-205", 1, "E", 10, 12, 12, "r3"],
    ["L-301", 2, "F", 11, 15, 9, "lancar"], ["L-302", 2, "C", 12, 10, 10, "enc"], ["L-303", 2, "F", 13, 6, 2, "lancar"], ["L-304", 2, "C", 14, 11, 11, "colheita"]];

  function amostras(l, grupos, pcr, ll) {
    const b = {linha: 0, lote: l.lote, u: "", v: "", w: "", matAmo: l.material, unidade: l.unidade, safra: "SAFRA", lavoura: l.lavoura, hibrido: l.material, op_def: l.op_def || l.ordem, inter: "", ll_vinc: ll || ""};
    const out = []; (grupos || []).forEach(g => (g.tipos || []).forEach(t => out.push({...b, grupo: g.grupo, tipo: t, kg: g.kg, sacos: g.sacos})));
    if (pcr) out.push({...b, grupo: "BULK", tipo: "PCR", kg: l.volume, sacos: null});
    return out;
  }
  /* etapa: 0 nada, 1 lote bulk, 2 amostragem, 3 vínculo, 4 lotes controle */
  function lote(i, u, lavs, mat, prod, kg, etapa, o = {}) {
    const {det = true, fisio = false, pcr = false, copiado = false, pend = false} = o, lt = `LT-${i}`, jun = lavs.length > 1, pct = jun ? [.6, .4] : [1], c = p2(i % 100), pc = p => Math.round(p * 100) + "%";
    const prop = [.17, .44, .23, .16], scs = [17.3, 15, 13.4, 11.7], grupos = GR.map((g, k) => ({grupo: g, sacos: Math.round(kg * prop[k] / scs[k]), kg: Math.round(kg * prop[k]), pos: g.split("/")}));
    const li = lavs.map((x, k) => ({lavoura: x, pct: pct[k], seg: "00", no_resumo: true, ordens: [`50${c}${k + 1}0`], lote_lavoura: [`80${c}${k + 5}00`]}));
    const z = jun ? {lavoura: lavs[1], lote_lavoura: li[1].lote_lavoura[0], opcoes: li[1].lote_lavoura} : {};
    const D = {arquivo: `Determinacao_${lt}.xlsx`, data: d(1 + i % 3), situacao: "OK", ok: true, origem: "base", modificado: "", tipo: jun ? "Junção" : "Individual", silo: String(i % 9 + 1), sufixo: "00", segregacao: "00",
      hibrido: `Material ${mat}`, anexado: null, nome_sugerido: `Determinacao_${lt}`, assinatura: lt};
    const l = {lote: lt, unidade: UN[u], ubs_prod: "Matriz", ordem: li[0].ordens[0], lavoura: lavs.join(" / "), lavouras: lavs.map((x, k) => ({lavoura: x, seg: "00", pct: pc(pct[k])})), mistura: jun, pct: pct.map(pc).join(" / "),
      segregacao: "00", hibrido: `Material ${mat}`, material: `Material ${mat}`, lote_orig: `ORIGEM-${String(i % 100).padStart(3, "0")}`, lote_lavoura: li[0].lote_lavoura[0], estado: "", cooperante: `Produtor ${p2(prod)}`,
      peso: Math.round(kg * 1.45), cargas: Math.round(kg * 1.45 / 30000), colheita: "", _ord: "", lote_debulha: "",
      regras: {fisio: Object.fromEntries(GR.map(g => [g, fisio ? "material exige" : ""])), pcr: pcr ? "material exige" : "", snp400: false, marca: "MARCA 1"}, det: det ? D.data : "",
      plano: {fonte: det ? "determinação" : "", lavouras: li, principal: lavs[0], ordem: li[0].ordens[0], ordens: li[0].ordens, vinc: z, peso: det ? kg : null, sacos: det ? soma(grupos, g => g.sacos) : null,
        grupos: det ? grupos : [], pendencias: [], alertas: [], det: det ? D : null, confirmado: null, escolher_principal: false},
      op_def: "", camaras: String(i % 6 + 1), volume: kg, debulhado: pend ? "" : d(3 + i % 4), silo_dias: 3 + i % 4, alertas_sec: i % 4 === 2 ? ["Dias no silo acima do recomendado"] : [], na_secagem: true, op_alerta: "",
      amostras: [], copiado: null, vinc_feito: false, terminou: "", _grupos: grupos, _D: D, _pend: pend};
    if (!etapa) return l;
    l.op_def = l.ordem; l.amostras = amostras(l, grupos.map(g => ({...g, tipos: ["SNP", ...(fisio ? ["FISIO"] : [])]})), pcr, z.lote_lavoura || "");
    const bulk = `90${i}10`; l.amostras.forEach(a => { a.u = bulk; a.inter = `90${i}01`; }); l.lote_debulha = bulk;
    if (etapa > 1) l.amostras.forEach(a => { if (a.grupo !== "BULK") a.v = `91${i}${GR.indexOf(a.grupo) + 1}`; });
    l.vinc_feito = jun && etapa > 2;
    if (etapa > 3) { l.amostras.forEach((a, k) => a.w = `I${i}${p2(fisio ? Math.floor(k / 2) : k + 1)}`); l.terminou = hora(1); }
    if (copiado) l.copiado = {quando: dhs(atras(1)), quem: "Gustavo"};
    return l;
  }
  const lotes1 = () => [lote(1001, 0, ["L-102"], "B", 2, 178000, 0), lote(1002, 0, ["L-104", "L-101"], "C", 4, 206000, 0), lote(1003, 0, ["L-104"], "C", 4, 164000, 1, {fisio: true}), lote(1004, 0, ["L-105"], "B", 5, 151000, 4),
    lote(1005, 0, ["L-103"], "A", 3, 120000, 0, {det: false}), lote(1006, 0, ["L-101"], "A", 1, 142000, 0, {det: false, pend: true}), lote(2001, 1, ["L-203"], "E", 8, 187000, 4, {copiado: true}),
    lote(2002, 1, ["L-205"], "E", 10, 193000, 0, {fisio: true, pcr: true}), lote(2003, 1, ["L-201"], "D", 6, 158000, 2), lote(2004, 1, ["L-204"], "A", 9, 133000, 0, {det: false}), lote(3001, 2, ["L-302"], "C", 12, 171000, 4),
    lote(3002, 2, ["L-301", "L-303"], "F", 11, 214000, 2), lote(3003, 2, ["L-304"], "C", 14, 149000, 0), lote(3004, 2, ["L-303"], "F", 13, 98000, 0, {det: false, pend: true})];
  const lotes2 = () => Array.from({length: 18}, (_, i) => {
    const pend = i < 11, feitas = pend ? ETAPAS.slice(0, [0, 0, 0, 1, 1, 2, 0, 3, 2, 0, 0][i]) : ETAPAS.slice(), u = i % 3;
    return {lote: `LF-${7001 + i}`, unidade: UN[u], receb: UN[u], material: `Material ${"ABCDEF"[i % 6]}`, lote_orig: `ORIGEM-${String(i + 1).padStart(3, "0")}`, lavoura: LAV[(i * 3) % 14][0], peneira: ["R1", "C2", "R3", "C3", "R2"][i % 5],
      tipo: i % 4 === 3 ? "Big bag" : "Saco", sacos: passo(600, 1400, 20), status_q: "APROVADO", at_erp: pend ? "" : "OK", reporte: d(1 + i * .7), _ord: ord(atras(1 + i * .7)), lote_clean: `CL-${300 + i}`, feitas,
      proxima: pend ? ETAPAS[feitas.length] : "", pendente: pend, problemas: i === 9 ? ["validade"] : [], isl_1kg: !pend || i % 3 === 0};
  });

  const tickets = [], lavouras = [], prazos = [], hist = [];
  let n0 = 0;
  LAV.forEach(([lav, u, mat, prod, cargas, lanc, sit], li) => {
    const ini = {enc: 24, r3: 17, fim: 13}[sit] || 6, op = sit === "ordem" ? "" : `50${p2(li)}10`, dias = {}, fechada = ["enc", "r3", "fim"].includes(sit);
    for (let c = 0; c < cargas; c++) {
      n0++; const tk = String(5500001000 + n0), ja = c < lanc, dia = Math.max(.2, fechada ? ini - c * 5 / cargas : ini - c * (ini - 1) / Math.max(1, cargas));
      const bruto = passo(44000, 53000, 20), tara = passo(18600, 19400, 20);
      const t = {ticket: tk, unidade: UN[u], tipo: "Espiga", lavoura: lav, hibrido: `Material ${mat}`, material: `Material ${mat}`, lote_orig: `ORIGEM-${String(li + 1).padStart(3, "0")}`, lote_lavoura: `80${p2(li)}500`, segregacao: "00",
        lote_unid: `LT-${(u + 1) * 1000 + li}`, cooperante: `Produtor ${p2(prod)}`, transportadora: `Transportadora ${"ABC"[(prod + c) % 3]}`, vendor: `90000${(prod + c) % 3 + 1}`, status_erp: "", chegada: d(dia), _ord: ord(atras(dia)),
        peso: bruto - tara, lancado: ja ? "planilha" : "", lancado_em: ja ? hora(dia - .6) : "", ultimo: null, problemas: [], alertas: [], planilha: `${UN[u]} - Planilha Fase I.xlsm`, idx: String(c + 1), liberado: true, aguarda: false,
        conferencia: "travada", na_lct: false, na_planilha: ja, copiado_lct: "", teste: false, pdf: null, portal: null, conferido: null, _b: bruto, _t: tara, _m: `Motorista ${p2(n0 % 23 + 1)}`, _p: `AAA${n0 % 10}A${n0 % 89 + 10}`,
        _nf: String(100200 + n0), _e: dh(dia), _s: dh(dia - .17), _c: cnpj((prod + c) % 3 + 1)};
      if (ja) { t.portal = {situacao: "confere", divergencias: [], status: sit === "enc" ? "erp_ok" : "not_sent"}; hist.push([t.lancado_em, "Lançamento", tk, "lançado e confirmado no Portal", ""]); }
      else if (sit === "aguarda" || (sit === "lancar" && ["L-201", "L-301"].includes(lav) && c >= cargas - 1)) Object.assign(t, {aguarda: true, liberado: false, conferencia: "aguardando a Unidade"});
      else if (sit === "ordem") t.problemas.push("Lavoura sem ordem de processo no Resumo");
      else if (sit === "erro") t.problemas.push(["Tara maior que o peso bruto", "Falta preencher: umidade"][c % 2]);
      else if (c % 5 === 0) t.alertas.push("Intervalo longo entre o carregamento e a descarga");
      tickets.push(t); const k = d(dia).slice(0, 5); dias[k] = (dias[k] || 0) + 1;
    }
    const proj = fechada ? cargas : cargas + inteiro(2, 6), fimd = ini - 5, comFim = sit === "enc" || sit === "r3";
    lavouras.push({unidade: UN[u], lavoura: lav, chave: lav, hibrido: `Material ${mat}`, cooperante: `Produtor ${p2(prod)}`, reportadas: cargas, lancados: lanc, a_lancar: cargas - lanc, y: fechada, op, no_resumo: true,
      data_fim: comFim ? d(fimd) : "", cargas_fim: comFim ? cargas : null, enviado_erp: sit === "enc" ? d(fimd - 3) : "",
      plano: {status: fechada ? "Encerrado" : "Em colheita", colhido: cargas, planejado: proj, projetadas: proj, inicio: d(ini), fim: fechada ? d(fimd) : "", dias: Object.entries(dias).map(([a, b]) => [a, b, true])},
      alertas: [], avisos: [], infos: [], situacao: sit === "enc" ? "encerrada" : fechada ? "fechando" : "colheita", erp_ok: sit === "enc" ? cargas : 0, aguardando_r3: 0, div_portal: 0, com_portal: lanc, lembretes: []});
    if (comFim) [["R3", 5, sit === "enc" ? 3 : null], ["Determinação", 10, 6]].forEach(([tp, pr, fe]) => { const at = fimd - pr;
      prazos.push({tipo: tp, unidade: UN[u], lavoura: lav, hibrido: `Material ${mat}`, fim: d(fimd), prazo: d(at), feito: fe ? d(fimd - fe) : "", status: fe ? "concluído" : at > 0 ? "atrasado" : "no prazo", dias: Math.abs(at)}); });
  });
  const L1 = lotes1(), L2 = lotes2();
  L1.forEach(l => { if (l.terminou) [["Lote bulk", l.lote_debulha], ["Amostragem", l.amostras[0].v], ["ISL", l.amostras[0].w]].forEach(([et, ch]) => hist.push([l.terminou, et, l.lote, `criado ${ch}`, ch])); });
  const HIST = hist.map(([q, et, ch, msg, ref]) => ({data_hora: q, etapa: et, chave: String(ch), status: "OK", mensagem: msg, msg_erp: "", referencia: String(ref), usuario: "Gustavo", exec_id: ""}))
    .map(r => [lerData(r.data_hora).getTime(), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  const REGRAS = {
    tRegraPadrao: [["DEBULHA SNP", "SEMPRE"], ["DEBULHA FISIO", "MATERIAL"], ["DEBULHA PCR", "MATERIAL"], ["LOTE FINAL FISIO 1KG", "SEMPRE"]].map(([bloco, regra]) => ({bloco, regra})),
    tHibPadrao: [["C", "FISIO"], ["E", "FISIO"], ["E", "PCR"]].map(([m, a]) => ({material: `Material ${m}`, "análise": a, grupos: "TODOS"})), tSegPadrao: [1, 2, 3].map(i => ({"segregação": `S${i}`, "análise": "FISIO"})),
    tSNP400: [{tipo: "MATERIAL", "código": "Material B"}], tLabSNP: [..."ABCDEF"].map((m, i) => ({material: `Material ${m}`, "laboratório": `Laboratório ${1 + i % 2}`}))};
  function links() {
    const it = [], a = (nome, tipo, grupo, planta = "geral", desc = "") => it.push({nome, tipo, grupo, planta, desc, url: `demo:${it.length}`});
    UN.forEach(u => { a("Planilha Fase I", "planilha", "Safra 26/27 > Reportes", u, "Recebimento, secagem e resumo"); a("Reservas", "planilha", "Safra 26/27 > Planejamento", u, "Acompanhamento de reservas"); a("Inventário", "planilha", "Safra 26/26 > Reportes", u, "Fechamento da safra"); });
    [["Plano de colheita", "planilha", "Safra 26/27 > Planejamento", "Previsto e realizado"], ["Controle de amostras", "planilha", "Safra 26/27 > Qualidade e amostras", "Envio e resultado"], ["Pasta da safra", "pasta", "Safra 26/27 > Pastas", "Documentos da safra"],
      ["Pasta da safra", "pasta", "Safra 26/26 > Pastas", "Documentos da safra anterior"], ["Procedimentos", "pasta", "Geral > Documentos", "Instruções de trabalho"], ["Treinamentos", "pasta", "Geral > Documentos", "Material de apoio"],
      ["Recebimento", "bi", "Power BI", "Cargas, umidade e refugo"], ["Classificação", "bi", "Power BI", "Rendimento por peneira"], ["Amostras", "bi", "Power BI", "Prazos e resultados"], ["Portal", "sistema", "Sistemas", "Lançamento de tickets"],
      ["Assinatura digital", "sistema", "Sistemas", "Documentos para assinar"], ["Assistente da Central", "assistente", "Assistentes", "Tira dúvidas da operação"], ["Safras anteriores", "pasta", "Histórico", "Arquivo"]].forEach(([n, t, g, ds]) => a(n, t, g, "geral", ds));
    return {safra: "26/27", rev: 1, itens: it};
  }

  const MODULOS = [["tickets", "Lançamento Tickets", [["tickets", "Tickets — Espiga", "Lançamento"], ["tickets_granel", "Tickets — Granel", "Lançamento"]]],
    ["fase1", "Lotes Fase I", [["lote_debulha_fat", "Lote bulk", "Lote bulk"], ["lote_amostra", "Lote de amostragem", "Amostragem"], ["vinc_juncao", "Vinculação da junção", "Vinculação"]]],
    ["amostras", "Amostras · ISL", [["isl_snp", "SNP", "ISL"], ["isl_snp_fisio", "SNP + Fisiológica 500G", "ISL"], ["isl_pcr", "PCR", "ISL"], ["isl_fisio_500g", "Fisiológica 500G", "ISL"], ["isl_fisio_1kg", "Fisiológica 1KG", "ISL"]]],
    ["lotes_pa", "Atualização de Lotes", [["carac", "Características", "Características"], ["discos", "Discos", "Discos"], ["valid", "Validade", "Validade"], ["vinc", "Vinculação", "Vinculação"]]],
    ["fase2", "Criação de Lotes", [["lotes_finais", "Gerar lotes", "Lotes finais"]]],
    ["conferencia", "Conferência", [["conferir_pdf", "Conferir PDFs", "Conferência PDF"], ["conferir_portal", "Conferir Portal", "Conferência Portal"]]]];
  const MOD = MODULOS.map(([id, nome, ops], k) => ({id, num: p2(k + 1), nome, sub: "", aviso: "", ops: ops.map(([a, b, c]) => ({id: a, nome: b, script: "", etapa: c}))}));
  const ETAPA = Object.fromEntries(MOD.flatMap(m => m.ops.map(o => [o.id, o.etapa])));
  const NOME_ISL = {isl_snp: "SNP", isl_snp_fisio: "SNP + Fisio 500G", isl_pcr: "PCR", isl_fisio_500g: "Fisio 500G", isl_fisio_1kg: "Fisio 1KG"};

  let ex = null, parar = false, num = 95000000, quando = AG - 35 * 6e4, pdfUltima = null, conf = {quando: "", arquivo: "", nao_conferidos: []};
  const LF = {campos: {perfil: "Saco", centro: "Unidade 1", material: "Material B", origem: "ORIGEM-002", safra: "26/27", campo: "L-102", ubs: "Unidade 1", marca: "MARCA 1"}, qtd: {R1: 2, R2: 3, C1: 1, C2: 4}, linhas: []};
  const acha = x => L1.find(l => l.lote === x), novo = (p = "") => p + (num += 1 + Math.floor(Math.random() * 4));
  const reg = (etapa, chave, msg, status = "OK", ref = "") => HIST.push({data_hora: agora(), etapa, chave: String(chave), status, mensagem: msg, msg_erp: "", referencia: String(ref), usuario: "Gustavo", exec_id: ex ? ex.exec_id : ""});
  const ev = (tipo, k = {}) => { if (window.onEvento) window.onEvento(clone({...k, tipo})); };
  class Parou extends Error {}
  async function esp(s) { const fim = performance.now() + s * 1000 / VEL; while (performance.now() < fim) { if (parar) throw new Parou(); await new Promise(r => setTimeout(r, Math.min(50, Math.max(0, fim - performance.now())))); } if (parar) throw new Parou(); }

  function status(l) {
    const am = l.amostras;
    if (!am.length) return l._pend ? "pendente" : l.plano.det ? "plano a confirmar" : "aguardando determinação";
    if (am.some(a => !a.u)) return "na fila · criar lote bulk";
    if (am.some(a => a.grupo !== "BULK" && !a.v)) return "criar lote de amostragem";
    return am.some(a => !a.w) ? "criar ISL" : "amostras criadas";
  }
  function filaIsl() {
    const out = [];
    L1.forEach(l => { const vs = new Map();
      l.amostras.forEach(a => { if (a.w) return; if (a.tipo === "PCR" && a.u) vs.set(a.u, ["isl_pcr", a, "PCR bulk"]); else if (a.v) vs.set(a.v, [l.amostras.filter(b => b.v === a.v).length > 1 ? "isl_snp_fisio" : "isl_snp", a, "amostragem"]); });
      vs.forEach(([op, a, o], v) => out.push({lote: v, origem_item: `${o} · ${l.lote} · ${a.grupo}`, op, material: l.material, centro: l.unidade, origem: "01", deposito: "D1", quantidade: String(Math.trunc(a.kg || 0)), observacao: `${NOME_ISL[op]} ${a.grupo}`, safra: "SAFRA", lote_unid: l.lote, editar_material: false})); });
    L2.forEach(l => { if (l.pendente && !l.isl_1kg) out.push({lote: l.lote, origem_item: `Lote final · ${l.tipo}`, op: "isl_fisio_1kg", material: l.material, centro: l.unidade, origem: "01", deposito: "D1", quantidade: "1", observacao: l.lote_clean, safra: "SAFRA", editar_material: false}); });
    return out;
  }
  function panorama() {
    const um = (ts, pl) => {
      if (!ts.length) return {};
      const ton = soma(ts, t => t.peso) / 1000, por = f => { const m = {}; ts.forEach(t => m[f(t)] = r1((m[f(t)] || 0) + t.peso / 1000)); return m; }, ds = [...new Set(ts.map(t => t._ord))].sort(), br = x => `${x.slice(6)}/${x.slice(4, 6)}/${x.slice(0, 4)}`;
      const sg = {}; ts.forEach(t => { const x = lerData(t.chegada); x.setDate(x.getDate() - (x.getDay() + 6) % 7); sg[ord(x)] = r1((sg[ord(x)] || 0) + t.peso / 1000); });
      const k = soma([...pl], c => c.charCodeAt(0)) % 7 / 10;
      return {peso_medio: r1(ton / ts.length), umidade: 31.2 + k, refugo: 6.1 + k, palha: 14.3 + k, temperatura: 27.4 + k, transporte_h: 2.1 + k, lav_descarga_h: 7.4 + k, cargas: ts.length, ton: r1(ton), dias: ds.length, ton_dia: r1(ton / ds.length),
        lavouras: new Set(ts.map(t => t.lavoura)).size, hibridos: Object.entries(por(t => t.hibrido)).sort((a, b) => b[1] - a[1]).map(([nome, t]) => ({nome, ton: t})), tipos: {Espiga: r1(ton)},
        semanas: Object.keys(sg).sort().map(a => ({sem: br(a).slice(0, 5), ton: sg[a]})), plantas: Object.fromEntries(Object.entries(por(t => t.unidade)).sort()), inicio: br(ds[0]), fim: br(ds[ds.length - 1]), lotes: L2.length, aprovados: L2.length, sacos: 0};
    };
    return Object.fromEntries([["TODAS", um(tickets, "TODAS")], ...UN.map(u => [u, um(tickets.filter(t => t.unidade === u), u)])]);
  }
  const pub = xs => xs.map(x => Object.fromEntries(Object.entries(x).filter(([k]) => k[0] !== "_" || k === "_ord")));

  const API = {
    dados() {
      L1.forEach(l => l.status = status(l));
      lavouras.forEach(v => { const ts = tickets.filter(t => t.lavoura === v.lavoura); v.lancados = ts.filter(t => t.lancado).length; v.a_lancar = ts.length - v.lancados; });
      const isl = filaIsl(), passos = [], TX = {"plano a confirmar": "criar o lote bulk", "na fila · criar lote bulk": "criar o lote bulk", "criar lote de amostragem": "criar o lote de amostragem", "criar ISL": "criar o lote controle"};
      L1.forEach(l => { let x = TX[l.status]; if (!x) return; if (l.mistura && !l.vinc_feito && l.status === "criar ISL") x = "fazer a vinculação da junção";
        passos.push({secao: "Lotes Fase I", titulo: `Lote ${l.lote} · ${l.hibrido}`, texto: x, acao: "ir", alvo: "fase1", rotulo: "Abrir o lote", filtro: [l.lote], chave: l.lote}); });
      if (isl.length) { const por = {}; isl.forEach(i => por[i.op] = (por[i.op] || 0) + 1); passos.push({secao: "ISL", titulo: `${isl.length} ISL a criar`, texto: Object.entries(por).map(([o, n]) => `${n} ${NOME_ISL[o]}`).join(" · "), acao: "ir", alvo: "isl", rotulo: "Abrir fila de ISL"}); }
      const execucoes = Array.from({length: 7}, (_, k) => { const x = new Date(); x.setDate(x.getDate() - 6 + k); const rs = HIST.filter(r => r.data_hora.slice(0, 10) === data(x)); return {dia: data(x).slice(0, 5), sem: "dstqqss"[x.getDay()], ok: rs.filter(r => r.status === "OK").length, erro: rs.filter(r => r.status === "ERRO").length}; });
      const h = r1((Date.now() - quando) / 36e5), q = new Date(quando), qd = `${data(q).slice(0, 5)} ${hm(q)}`;
      return clone({ok: true, recuperar: null, carregado_em: agora(), safra: "SAFRA", execucoes, regras_ok: true, bases: Object.fromEntries(["Fase I", "Fase II", "Resumo"].map(n => [n, {quando: qd, tipo: "atualizada", horas: h}])),
        tickets: pub(tickets), lavouras: pub(lavouras), lotes1: pub(L1), lotes2: pub(L2), isl, prazos, lct: tickets.filter(t => t.na_lct).map(t => t.ticket), regras: REGRAS, panorama: panorama(), secagem_ok: true, plano_ok: true, fim_coluna: true,
        exigir_pdf: false, plano_erro: null, plantas_op: UN, conf_portal: conf, pdf_ultima: pdfUltima, falhas_bases: [], lav_ambiguas: [], lav_eq: [], det_base: {ok: true, linhas: 9, erro: null}, det_anexos: [],
        inicio: {passos, resumo: {tickets: tickets.filter(t => !t.lancado && !t.aguarda).length, lotes1: L1.filter(l => ["pendente", "plano a confirmar"].includes(l.status)).length, isl: isl.length, lotes2: L2.filter(l => l.pendente).length}}});
    },
    estado: () => ({versao: "", pasta: "", planilha: "", planilha_existe: true, faltando: [], modulos: MOD, ultimas: {}, executando: ex, usuario: "gustavo", maquina: "", nome: "Gustavo", portal: "producao", tutorial: false}),
    checar_ambiente: () => ({sap: {ok: true, msg: "conectado"}, planilha: {ok: true, msg: "aberta"}}),
    links, tutorial_visto: () => ({ok: true}),
    async atualizar_bases() { await espera(3000); quando = Date.now();
      tickets.forEach(t => { if (t.copiado_lct) t.na_planilha = true; if (t.aguarda && t.lavoura === "L-103") Object.assign(t, {aguarda: false, liberado: true, conferencia: "travada"}); });   /* a unidade liberou a lavoura */
      return {...API.dados(), falhas_atualizacao: []}; },
    gravar_lct(ad, rm) { ad = ad || []; rm = rm || []; tickets.forEach(t => t.na_lct = (t.na_lct || ad.includes(t.ticket)) && !rm.includes(t.ticket)); const l = tickets.filter(t => t.na_lct).map(t => t.ticket); return {ok: true, lct: l, total: l.length, novos: ad.length, retirados: 0}; },
    async confirmar_plano(lt, x) { const l = acha(lt); await espera(500); l.op_def = x.ordem || l.ordem; l.amostras = amostras(l, x.grupos, x.pcr, x.ll_vinc); l.plano.confirmado = {principal: x.principal, ordem: x.ordem, ll_vinc: x.ll_vinc}; return {ok: true, novas: l.amostras.length, removidas: 0}; },
    salvar_amostras(lt, grupos) { const l = acha(lt); (grupos || []).forEach(g => l.amostras.forEach(a => { if (a.grupo === g.grupo) { a.kg = g.kg; a.sacos = g.sacos; } })); return {ok: true, novas: l.amostras.length, removidas: 0}; },
    remover_da_fila(lt) { const l = acha(lt); l.amostras = []; l.op_def = ""; l.plano.confirmado = null; return {ok: true}; },
    gravar_lote_bulk: () => ({ok: true, linhas: 0}),
    async anexar_determinacao(lt) { const l = acha(lt); if (!l) return {cancelado: true}; await espera(800); const D = {...l._D, origem: "anexo", anexado: {quem: "Gustavo", quando: agoraC()}};
      Object.assign(l.plano, {det: D, fonte: "determinação", grupos: l._grupos, peso: l.volume, sacos: soma(l._grupos, g => g.sacos)}); l._pend = false; l.det = D.data; return {ok: true, dados: API.dados(), feitos: [{lote: lt}], erros: []}; },
    marcar_conferido(tk, on = true) { const t = tickets.find(x => x.ticket === String(tk)); if (t) t.conferido = on ? {quem: "Gustavo", quando: agoraC()} : null; return API.dados(); },
    liberar_pdf: tk => API.marcar_conferido(tk),
    async copiar_texto(t) { try { await navigator.clipboard.writeText(t); return {ok: true}; } catch (e) { return {ok: false}; } },
    copiar_lancados(xs) { const q = agora(); let n = 0; tickets.forEach(t => { if ((xs || []).includes(t.ticket)) { t.copiado_lct = q; n++; } }); return {ok: true, linhas: n, copiado: true, texto: "", quando: q}; },
    copiar_controle(lt) { const ls = typeof lt === "string" ? [lt] : [...(lt || [])]; return {ok: true, linhas: soma(ls, x => acha(x) ? acha(x).amostras.length : 0), copiado: true, texto: "", finais: ls, parciais: [], quando: agora()}; },
    confirmar_copia(ls) { const q = agora(); (ls || []).forEach(x => acha(x).copiado = {quando: q, quem: "Gustavo"}); return {ok: true, quando: q}; },
    historico(f = "", et = "", lim = 500) { f = (f || "").trim().toLowerCase(); return clone(HIST.filter(r => (!et || r.etapa === et) && (!f || JSON.stringify(r).toLowerCase().includes(f))).slice(-lim).reverse()); },
    exportar_lancamentos: () => ({ok: false, msg: "A exportação de arquivo está desligada na demonstração."}), exportar_relatorio: () => ({ok: false, msg: "A exportação de arquivo está desligada na demonstração."}),
    abrir_pasta: () => ({ok: true}), abrir_arquivo: () => ({ok: true}), abrir_planilha: () => ({ok: true}), definir_portal: v => ({ok: true, portal: v}), definir_config: () => API.dados(), definir_safra: () => API.dados(), definir_lavoura: () => API.dados(),
    remover_determinacao: () => API.dados(), recuperar_trabalho: () => ({ok: true, linhas: 0, dados: API.dados()}), abrir_link: () => ({ok: false, msg: "Links desligados na demonstração."}),
    lf_ler() { const pens = ["R1", "R2", "R3", "R4", "C1", "C2", "C3", "C4"], defs = [["perfil", "Perfil de geração", ["Saco", "Big bag"]], ["centro", "Centro", UN], ["material", "Material", [..."ABCDEF"].map(m => `Material ${m}`)], ["origem", "Lote de origem", null],
        ["campo", "Lavoura", null], ["ubs", "Unidade de beneficiamento", UN], ["marca", "Marca", ["MARCA 1", "MARCA 2"]], ["safra", "Ano safra", ["26/26", "26/27"]]];
      return clone({ok: true, campos: LF.campos, defs: defs.map(([k, rotulo, opcoes]) => ({k, rotulo, opcoes})), peneiras: pens.map(p => ({peneira: p, qtd: LF.qtd[p] || 0})), por_perfil: {Saco: pens, "Big bag": pens.slice(0, 6)}, package: "Saco", linhas: LF.linhas}); },
    async lf_gerar_linhas(campos, qtd) { await espera(800); campos = {...campos}; delete campos._substituir; LF.campos = campos; LF.qtd = qtd || {}; const ls = [];
      Object.entries(LF.qtd).forEach(([p, n]) => { for (let i = 0; i < Number(n); i++) ls.push({lote: "", material: campos.material || "", centro: campos.centro || "", deposito: "D1", tp_aval: "SAFRA", pen_global: `G-${p}`, peneira: p, package: campos.perfil || "", lote_orig: campos.origem || "", status: "", linha: ls.length + 1}); });
      LF.linhas = ls; return clone({ok: true, linhas: ls, criadas: ls.length}); },
    escolher_pdfs: xs => ({ok: true, arquivos: (xs || []).slice(0, 10).map(t => `${t}.pdf`)}), escolher_export: () => ({ok: true, arquivos: ["Exportacao_Portal.xlsx"]}),
    iniciar(op, modo = "previa", opc = {}) { if (ex) return {ok: false, msg: "Já existe uma execução em andamento."}; const x = new Date(), id = `${ord(x)}_${p2(x.getHours())}${p2(x.getMinutes())}${p2(x.getSeconds())}_${Math.random().toString(16).slice(2, 6)}`;
      ex = {op, modo, exec_id: id, inicio: Date.now() / 1000}; parar = false; rodar(op, modo, opc || {}, id); return {ok: true, exec_id: id}; },
    parar() { if (!ex) return {ok: false, msg: "Nada em execução."}; parar = true; return {ok: true}; }
  };

  async function rodar(op, modo, opc, id) {
    const res = {op, modo, exec_id: id, log: "", resultado: "ok"}, f = opc.filtro || [];
    try {
      await new Promise(r => setTimeout(r, 150)); ev("iniciado", {op, modo, exec_id: id, log: ""}); await esp(1.1);
      if (op === "tickets" || op === "tickets_granel") await xTickets(f, modo);
      else if (op === "conferir_pdf") await xPdf(f);
      else if (op === "conferir_portal") await xPortal(f);
      else if (["lote_debulha_fat", "lote_amostra", "vinc_juncao"].includes(op)) await xFase1(op, f);
      else if (op.startsWith("isl_")) await xIsl(op, (opc.fila || {}).linhas || []);
      else if (op === "lotes_finais") await xFinais();
      else await xEtapa(op, (opc.fila || {}).valores || f);
    } catch (e) { Object.assign(res, e instanceof Parou ? {resultado: "interrompido", msg: "Parado pelo usuário."} : {resultado: "falha", msg: String(e.message || e)}); }
    API.dados(); ex = null; ev("encerrado", res);
  }
  function feito(op, chave, msg, ref = "") { reg(ETAPA[op] || op, chave, msg, "OK", ref); ev("lote", {chave: String(chave), status: "OK", msg, linha: "", msg_erp: "", referencia: ref, etapa: ETAPA[op] || op}); ev("log", {texto: `[OK] ${chave} | ${msg}`}); }
  async function xTickets(ids, modo) {
    ev("total", {n: ids.length});
    for (const tk of ids) { const t = tickets.find(x => x.ticket === String(tk));
      for (const [texto, s] of [["abrindo o ticket", .5], ["preenchendo o transporte", .6], ["preenchendo a pesagem", .6], ["preenchendo a qualidade", .5], ["salvando", .5]]) { ev("agora", {texto, chave: t.ticket}); await esp(s); }
      if (modo === "executar") { Object.assign(t, {lancado: "app", lancado_em: agora(), na_lct: false, na_planilha: false, copiado_lct: "", portal: null}); feito("tickets", t.ticket, "lançado e confirmado no Portal"); } }
  }
  function campos(t, i) {
    const c = [["Peso bruto", milhar(t._b)], ["Tara", milhar(t._t)], ["Peso líquido", milhar(t.peso)], ["Placa carreta", t._p], ["NF", t._nf], ["Entrada balança", t._e], ["Saída balança", t._s], ["Motorista", t._m],
      ["Chave de acesso", ("0000 ".repeat(9) + t._nf.slice(0, 4) + " " + t._nf.slice(4).padStart(4, "0")).trim()], ["CNPJ transportadora", t._c]].map(([campo, v]) => ({campo, planilha: v, pdf: v, st: "ok"}));
    if (i % 8 === 2) Object.assign(c[3], {pdf: "BBB1B23", st: "dif", obs: "a planilha está com a placa do cavalo"});
    else if (i % 8 === 5) { [4, 8, 9].forEach(k => Object.assign(c[k], {pdf: "(não lido)", st: "nao_lido"})); c.push({campo: "Páginas do PDF", planilha: "folha do ticket, DANFE e ticket de pesagem", pdf: "falta DANFE", st: "duvida", obs: "verifique o documento que falta"}); }
    return c;
  }
  async function xPdf(arqs) {
    ev("total", {n: arqs.length}); ev("conf_fila", {tipo_conf: "pdf", itens: arqs, leitores: 2}); ev("conf_etapa", {arquivo: "", texto: "lendo os PDFs"});
    const feitos = [], passos = ["página 1 de 3", "página 2 de 3 · DANFE", "página 3 de 3 · ticket de pesagem"], fila = arqs.map((a, i) => [i, a]);
    const um = async (i, a) => { const t = tickets.find(x => x.ticket === a.split(".")[0]);
      for (let k = 0; k < 3; k++) { ev("conf_etapa", {arquivo: a, i: k, n: 3, texto: passos[k]}); await esp(.6 + Math.random() * .5); }
      const cs = campos(t, i), sit = cs.some(c => c.st === "dif") ? "divergente" : cs.some(c => c.st !== "ok") ? "duvida" : "confere";
      t.pdf = {situacao: sit, arquivo: a, quando: agoraC(), campos: cs, conferir: sit === "duvida" ? "falta DANFE" : "", liberado: null};
      const resumo = {confere: `confere (${cs.length} campos)`, divergente: "diverge da planilha: Placa carreta", duvida: "conferir no PDF: falta DANFE"}[sit];
      feitos.push({ticket: t.ticket, arquivo: a, situacao: sit, como: "número impresso"}); ev("conf_item", {arquivo: a, ticket: t.ticket, situacao: sit, resumo, campos: cs});
      ev("lote", {chave: t.ticket, status: sit === "confere" ? "OK" : "ERRO", msg: resumo, linha: "", msg_erp: "", referencia: a, etapa: "Conferência PDF"}); };
    const leitor = async atraso => { await new Promise(r => setTimeout(r, atraso)); while (fila.length) { const [i, a] = fila.shift(); await um(i, a); } };
    await Promise.all([leitor(0), leitor(250)]);
    pdfUltima = {quando: agoraC(), feitos: feitos.sort((a, b) => a.ticket < b.ticket ? -1 : 1), sem_ticket: [], motivos: {}};
  }
  async function xPortal(arqs) {
    ev("conf_fila", {tipo_conf: "portal", itens: [], arquivo: arqs[0] || ""}); ev("conf_etapa", {arquivo: "", texto: "lendo o arquivo do Portal"}); await esp(1.2);
    const ts = tickets.filter(t => t.lancado), sem = ts.filter(t => !t.portal), novos = sem.length ? sem : ts.slice(-12);
    for (let i = 0; i < novos.length; i++) { const t = novos[i], dif = i === 1 ? [{campo: "Placa carreta", planilha: t._p, portal: "BBB1B23", obs: ""}] : [];
      t.portal = {situacao: dif.length ? "divergente" : "confere", divergencias: dif, status: "not_sent"};
      ev("conf_item", {arquivo: "", ticket: t.ticket, unidade: t.unidade, lavoura: t.lavoura, situacao: t.portal.situacao, status: "not_sent", resumo: dif.length ? "diverge da planilha: Placa carreta" : "confere com a planilha", campos: dif.map(x => ({campo: x.campo, planilha: x.planilha, pdf: x.portal, st: "dif", obs: ""}))});
      await esp(.18); }
    conf = {quando: agoraC(), arquivo: arqs[0] || "", nao_conferidos: []}; ev("conf_fim", {linhas: ts.length, plantas: UN, plantas_fora: [], nao_conferidos: []});
  }
  async function xFase1(op, ids) {
    ev("total", {n: ids.length});
    for (const x of ids) { const l = acha(x), am = l.amostras;
      if (op === "lote_debulha_fat") { let i = 0; for (const [texto, s] of [["Criando o lote intermediário", 1.4], ["Criando o lote bulk", 1.4], ["Gravando na planilha", .8]]) { ev("agora", {texto, chave: x, i: ++i, n: 4}); await esp(s); }
        const inter = novo(), bulk = novo(); am.forEach(a => { a.inter = inter; a.u = bulk; }); l.lote_debulha = bulk; feito(op, x, `lote bulk ${bulk} criado`, bulk); }
      else if (op === "vinc_juncao") { ev("agora", {texto: `Vinculando o lote da segunda lavoura ao ${am[0].inter}`, chave: x, i: 1, n: 2}); await esp(2); l.vinc_feito = true; feito(op, x, "vinculação feita", am[0].inter); }
      else for (const g of new Set(am.filter(a => a.grupo !== "BULK" && !a.v).map(a => a.grupo))) { ev("agora", {texto: `Criando o lote do grupo ${g}`, chave: `${x}|${g}`}); await esp(1.3); const v = novo(); am.forEach(a => { if (a.grupo === g) a.v = v; }); feito(op, `${x}|${g}`, `lote de amostragem ${v} criado`, v); } }
  }
  async function xIsl(op, linhas) {
    ev("total", {n: linhas.length});
    for (const r of linhas) { const lt = String(r.lote || ""); ev("agora", {texto: `Criando o lote controle (${NOME_ISL[op] || ""})`, chave: lt}); await esp(1.2); const w = novo("I");
      L1.forEach(l => l.amostras.forEach(a => { if (lt && lt === (a.grupo === "BULK" ? a.u : a.v) && !a.w) { a.w = w; l.terminou = agora(); } })); L2.forEach(l => { if (l.lote === lt) l.isl_1kg = true; }); feito(op, lt, `ISL ${w}`, w); }
  }
  async function xEtapa(op, lotes) {
    ev("total", {n: lotes.length}); const et = ETAPA[op];
    for (const x of lotes) { const l = L2.find(y => y.lote === String(x)); ev("agora", {texto: `Atualizando ${et.toLowerCase()}`, chave: x}); await esp(1);
      if (l && !l.feitas.includes(et)) { l.feitas.push(et); const prox = ETAPAS.find(e => !l.feitas.includes(e)) || ""; l.proxima = prox; l.pendente = !!prox; if (!prox) l.at_erp = "OK"; } feito(op, x, `${et.toLowerCase()} OK`); }
  }
  async function xFinais() {
    const ls = LF.linhas.filter(r => !r.lote); ev("total", {n: ls.length});
    for (const r of ls) { ev("agora", {texto: `Criando o lote da peneira ${r.peneira}`, chave: `linha ${r.linha}`}); await esp(.9); r.lote = novo("LF-").slice(0, 11); r.status = "criado"; feito("lotes_finais", r.lote, `lote final criado · peneira ${r.peneira}`, r.lote); }
  }
  return {chamar: (n, a) => Promise.resolve().then(() => { if (!API[n]) throw new Error("ação indisponível: " + n); return API[n](...a); }), metodos: Object.keys(API)};
})();
