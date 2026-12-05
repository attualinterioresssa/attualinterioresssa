// Motor de cálculo do módulo Engenharia e Orçamentos (etapa 4).
// Funções puras e determinísticas: não usam IA, banco nem tela.
// Medidas em milímetros; consumo de fita em metros; custos em reais.

export type Peca = {
  nome: string;
  id?: string;                        // identificador da peça (usa o nome se não houver)
  sentido_veio?: "comprimento" | "largura" | "sem_veio";
  tipo: string;                       // porta, gaveta_frente, lateral, base, tampo, fundo, prateleira...
  comprimento_mm: number;
  largura_mm: number;
  quantidade: number;
  material_id: string;                // chapa
  fita_frontal: boolean;              // borda ao longo do COMPRIMENTO
  fita_traseira: boolean;             // borda ao longo do COMPRIMENTO
  fita_lateral_esq: boolean;          // borda ao longo da LARGURA
  fita_lateral_dir: boolean;          // borda ao longo da LARGURA
  fita_material_id: string | null;
  conferida: boolean;
  confianca: "alta" | "media" | "baixa";
};

export type Material = {
  id: string;
  nome: string;
  categoria: string;                  // chapa, fita, ferragem, insumo, embalagem, ferramenta
  unidade: string;
  preco: number;                      // preço por unidade de compra
  comprimento_mm?: number | null;     // só chapa
  largura_mm?: number | null;         // só chapa
  metragem_rolo_m?: number | null;    // só fita
};

export type Regra = {
  componente: string;                 // dobradica, corredica, puxador, parafuso, cola...
  por: "peca" | "porta" | "gaveta" | "area_chapa" | "projeto";
  fator: number;                      // quantidade por unidade da base
  minimo?: number;
  material_id: string;
};

// Saldo disponível em estoque de um material, com o custo atribuído a ele
export type Estoque = { quantidade: number; custo_unit: number };

export type Parametros = {
  perda_pct: number;                  // ex.: 10 significa 10% de perda
  horas_por_peca: number;
  horas_por_porta: number;
  horas_por_gaveta: number;
  valor_hora_mao_obra: number;
  custo_fixo_hora: number;            // energia, manutenção e despesas operacionais por hora
  indiretos_pct: number;              // % sobre o custo de materiais e ferragens
  serra_mm?: number;                  // espessura de corte da serra (usada no plano de corte)
};

export type Linha = {
  categoria: string;
  descricao: string;
  quantidade: number;
  unidade: string;
  custo_unit: number;
  custo_reposicao: number;            // quanto custaria comprar tudo
  custo_estoque: number;              // quanto sai do estoque (sobras com custo atribuído)
  aviso?: string;
};

export type Resultado = {
  bloqueado: boolean;
  motivo?: string;
  linhas: Linha[];
  custo_reposicao: number;
  custo_estoque: number;
  horas: number;
  m2_chapa: number;                   // área de peças com perda (informativo)
  avisos: string[];
};

const r2 = (v: number) => Math.round(v * 100) / 100;
const m2de = (a_mm: number, b_mm: number) => (a_mm * b_mm) / 1_000_000;

function custoComEstoque(material: Material, qtd: number, est?: Estoque) {
  const repo = qtd * material.preco;
  if (!est || est.quantidade <= 0) return { repo, estoque: repo };
  const usa = Math.min(qtd, est.quantidade);
  return { repo, estoque: usa * est.custo_unit + (qtd - usa) * material.preco };
}

export function calcularOrcamento(
  pecas: Peca[],
  materiais: Record<string, Material>,
  regras: Regra[],
  p: Parametros,
  estoque: Record<string, Estoque> = {}
): Resultado {
  const avisos: string[] = [];
  const vazio = (motivo: string, bloqueado: boolean): Resultado => ({
    bloqueado, motivo, linhas: [], custo_reposicao: 0, custo_estoque: 0, horas: 0, m2_chapa: 0, avisos,
  });

  if (pecas.length === 0) return vazio("Sem peças no projeto.", true);
  const incertas = pecas.filter((x) => !x.conferida && x.confianca !== "alta");
  if (incertas.length) return vazio(`${incertas.length} peça(s) com leitura incerta e não conferida.`, true);
  for (const x of pecas) {
    if (x.comprimento_mm <= 0 || x.largura_mm <= 0 || x.quantidade <= 0) return vazio(`Medida ou quantidade inválida em "${x.nome}".`, true);
  }

  const linhas: Linha[] = [];
  const fator = 1 + p.perda_pct / 100;

  // 1) Chapas: plano de corte real (serra e veio), por material
  const porChapa: Record<string, Peca[]> = {};
  for (const x of pecas) (porChapa[x.material_id] ??= []).push(x);
  let m2_chapa = 0;
  for (const [id, lista] of Object.entries(porChapa)) {
    const mat = materiais[id];
    if (!mat) { avisos.push(`Material ${id} não cadastrado.`); continue; }
    const m2uso = lista.reduce((s, x) => s + m2de(x.comprimento_mm, x.largura_mm) * x.quantidade, 0);
    m2_chapa += m2uso * fator;
    if (!mat.comprimento_mm || !mat.largura_mm) { avisos.push(`"${mat.nome}" sem medida da chapa.`); continue; }
    const plano = planoDeCorte(
      lista.map((x) => ({ id: x.id ?? x.nome, comprimento_mm: x.comprimento_mm, largura_mm: x.largura_mm, quantidade: x.quantidade, sentido_veio: x.sentido_veio })),
      { comprimento_mm: mat.comprimento_mm, largura_mm: mat.largura_mm },
      p.serra_mm ?? 0
    );
    if (plano.nao_cabe.length) avisos.push(`Peça(s) maior(es) que a chapa em "${mat.nome}": ${plano.nao_cabe.join(", ")}.`);
    const n = plano.chapas;
    const c = custoComEstoque(mat, n, estoque[id]);
    linhas.push({ categoria: "chapa", descricao: `${mat.nome} (plano de corte: ${n} chapa(s), ${plano.aproveitamento_pct}% de aproveitamento)`,
      quantidade: n, unidade: "chapa", custo_unit: mat.preco, custo_reposicao: r2(c.repo), custo_estoque: r2(c.estoque) });
  }

  // 2) Fita de borda: metros por material de fita, com perda; compra em rolos inteiros
  const metrosFita: Record<string, number> = {};
  for (const x of pecas) {
    if (!x.fita_material_id) continue;
    const comp = x.comprimento_mm / 1000, larg = x.largura_mm / 1000;
    let m = 0;
    if (x.fita_frontal) m += comp;
    if (x.fita_traseira) m += comp;
    if (x.fita_lateral_esq) m += larg;
    if (x.fita_lateral_dir) m += larg;
    metrosFita[x.fita_material_id] = (metrosFita[x.fita_material_id] ?? 0) + m * x.quantidade;
  }
  for (const [id, m] of Object.entries(metrosFita)) {
    const mat = materiais[id];
    if (!mat) { avisos.push(`Fita ${id} não cadastrada.`); continue; }
    if (!mat.metragem_rolo_m) { avisos.push(`"${mat.nome}" sem metragem de rolo.`); continue; }
    const rolos = Math.ceil((m * fator) / mat.metragem_rolo_m);
    const c = custoComEstoque(mat, rolos, estoque[id]);
    linhas.push({ categoria: "fita", descricao: `${mat.nome} (${r2(m)} m de borda)`, quantidade: rolos, unidade: "rolo",
      custo_unit: mat.preco, custo_reposicao: r2(c.repo), custo_estoque: r2(c.estoque) });
  }

  // 3) Contagens para regras e mão de obra
  const totalPecas = pecas.reduce((s, x) => s + x.quantidade, 0);
  const totalPortas = pecas.filter((x) => x.tipo === "porta").reduce((s, x) => s + x.quantidade, 0);
  const totalGavetas = pecas.filter((x) => x.tipo === "gaveta_frente").reduce((s, x) => s + x.quantidade, 0);
  const base = { peca: totalPecas, porta: totalPortas, gaveta: totalGavetas, area_chapa: m2_chapa, projeto: 1 };

  // 4) Ferragens, insumos e embalagens, pelas regras configuradas
  for (const rg of regras) {
    const mat = materiais[rg.material_id];
    if (!mat) { avisos.push(`Regra de ${rg.componente} sem material cadastrado.`); continue; }
    const qtd = Math.max(rg.minimo ?? 0, Math.ceil(base[rg.por] * rg.fator));
    if (qtd <= 0) continue;
    const c = custoComEstoque(mat, qtd, estoque[rg.material_id]);
    linhas.push({ categoria: mat.categoria, descricao: `${mat.nome} (${rg.componente})`, quantidade: qtd, unidade: mat.unidade,
      custo_unit: mat.preco, custo_reposicao: r2(c.repo), custo_estoque: r2(c.estoque) });
  }

  // 5) Mão de obra e custos fixos por hora
  const horas = totalPecas * p.horas_por_peca + totalPortas * p.horas_por_porta + totalGavetas * p.horas_por_gaveta;
  if (horas > 0) {
    const mo = horas * p.valor_hora_mao_obra;
    linhas.push({ categoria: "mao_de_obra", descricao: "Mão de obra (fabricação e montagem)", quantidade: r2(horas), unidade: "h",
      custo_unit: p.valor_hora_mao_obra, custo_reposicao: r2(mo), custo_estoque: r2(mo) });
    const fixo = horas * p.custo_fixo_hora;
    if (fixo > 0) linhas.push({ categoria: "indireto", descricao: "Energia, manutenção e despesas operacionais", quantidade: r2(horas), unidade: "h",
      custo_unit: p.custo_fixo_hora, custo_reposicao: r2(fixo), custo_estoque: r2(fixo) });
  }

  // 6) Percentual de indiretos sobre materiais, ferragens e insumos
  const materiaisRepo = linhas.filter((l) => l.categoria !== "mao_de_obra" && l.categoria !== "indireto").reduce((s, l) => s + l.custo_reposicao, 0);
  const materiaisEst = linhas.filter((l) => l.categoria !== "mao_de_obra" && l.categoria !== "indireto").reduce((s, l) => s + l.custo_estoque, 0);
  if (p.indiretos_pct > 0 && materiaisRepo > 0) {
    linhas.push({ categoria: "indireto", descricao: `Despesas indiretas (${p.indiretos_pct}% sobre materiais)`, quantidade: 1, unidade: "vb",
      custo_unit: r2(materiaisRepo * p.indiretos_pct / 100), custo_reposicao: r2(materiaisRepo * p.indiretos_pct / 100),
      custo_estoque: r2(materiaisEst * p.indiretos_pct / 100) });
  }

  for (const l of linhas) if (l.custo_reposicao === 0 && l.categoria !== "indireto") avisos.push(`"${l.descricao}" está com custo zero: confira o preço cadastrado.`);

  const custo_reposicao = r2(linhas.reduce((s, l) => s + l.custo_reposicao, 0));
  const custo_estoque = r2(linhas.reduce((s, l) => s + l.custo_estoque, 0));
  return { bloqueado: false, linhas, custo_reposicao, custo_estoque, horas: r2(horas), m2_chapa: r2(m2_chapa), avisos };
}


// ----- Plano de corte (etapa 6, versão 1) -----
// Plano de corte (etapa 6, versão 1): organiza as peças em faixas (prateleiras) dentro da chapa.
// Cada faixa é cortada no sentido do comprimento e depois dividida; por isso o layout é guilhotina,
// ou seja, pode ser cortado de verdade numa serra de painel. A serra consome K mm em cada corte.
// Algoritmo: first-fit em faixas, peças em ordem decrescente de altura, rotação permitida quando não há veio.

export type PecaCorte = {
  id: string;
  comprimento_mm: number;
  largura_mm: number;
  quantidade: number;
  sentido_veio?: "comprimento" | "largura" | "sem_veio";
};

export type ChapaCorte = { comprimento_mm: number; largura_mm: number };

export type Colocada = { id: string; chapa: number; x: number; y: number; w: number; h: number; girada: boolean };

export type PlanoCorte = {
  chapas: number;
  aproveitamento_pct: number;
  colocadas: Colocada[];
  nao_cabe: string[];
  algoritmo: string;
};

type Item = { id: string; a: number; b: number; girar: boolean; w0: number; h0: number };
type Faixa = { y: number; h: number; x: number };
type Chapa = { faixas: Faixa[]; topo: number; colocadas: Colocada[] };

export function planoDeCorte(pecas: PecaCorte[], chapa: ChapaCorte, serra_mm: number): PlanoCorte {
  const K = Math.max(0, serra_mm);
  const W = chapa.comprimento_mm + K;
  const H = chapa.largura_mm + K;
  const itens: Item[] = [];
  const nao_cabe: string[] = [];

  for (const p of pecas) {
    const c = p.comprimento_mm + K, l = p.largura_mm + K;
    const veio = p.sentido_veio ?? "sem_veio";
    // Com veio, a peça não gira: o veio fica alinhado ao comprimento ("comprimento") ou à largura ("largura") da chapa.
    const a = veio === "largura" ? l : c;
    const b = veio === "largura" ? c : l;
    const girar = veio === "sem_veio";
    if (Math.min(a, b) > Math.min(W, H) || Math.max(a, b) > Math.max(W, H) || (!girar && (a > W || b > H))) {
      nao_cabe.push(p.id);
      continue;
    }
    for (let i = 0; i < p.quantidade; i++) itens.push({ id: p.id, a, b, girar, w0: p.comprimento_mm, h0: p.largura_mm });
  }

  // maiores primeiro, por altura
  itens.sort((x, y) => (y.b - x.b) || (y.a - x.a));

  const chapas: Chapa[] = [];
  for (const it of itens) {
    let feito = false;
    for (let n = 0; n < chapas.length && !feito; n++) {
      const ch = chapas[n];
      // 1) cabe numa faixa existente
      for (const f of ch.faixas) {
        const cand = opcoes(it, W, f.h, true);
        const ok = cand.find((o) => f.x + o.w <= W && o.h <= f.h);
        if (ok) { ch.colocadas.push({ id: it.id, chapa: n + 1, x: f.x, y: f.y, w: ok.w - K, h: ok.h - K, girada: ok.girada }); f.x += ok.w; feito = true; break; }
      }
      if (feito) break;
      // 2) abre nova faixa nesta chapa
      const cand2 = opcoes(it, W, H - ch.topo, false);
      const ok2 = cand2.find((o) => o.h <= H - ch.topo && o.w <= W);
      if (ok2) {
        ch.faixas.push({ y: ch.topo, h: ok2.h, x: ok2.w });
        ch.colocadas.push({ id: it.id, chapa: n + 1, x: 0, y: ch.topo, w: ok2.w - K, h: ok2.h - K, girada: ok2.girada });
        ch.topo += ok2.h;
        feito = true;
      }
    }
    if (!feito) {
      // 3) nova chapa
      const n = chapas.length;
      const ch: Chapa = { faixas: [], topo: 0, colocadas: [] };
      const cand = opcoes(it, W, H, false).find((o) => o.w <= W && o.h <= H);
      if (!cand) { nao_cabe.push(it.id); continue; }
      ch.faixas.push({ y: 0, h: cand.h, x: cand.w });
      ch.colocadas.push({ id: it.id, chapa: n + 1, x: 0, y: 0, w: cand.w - K, h: cand.h - K, girada: cand.girada });
      ch.topo = cand.h;
      chapas.push(ch);
    }
  }

  const area = (chapa.comprimento_mm * chapa.largura_mm) / 1e6;
  const usada = itens.reduce((s, it) => s + (it.w0 * it.h0) / 1e6, 0);
  const aproveitamento = chapas.length ? (usada / (chapas.length * area)) * 100 : 0;
  return {
    chapas: chapas.length,
    aproveitamento_pct: Math.round(aproveitamento * 10) / 10,
    colocadas: chapas.flatMap((c) => c.colocadas),
    nao_cabe: Array.from(new Set(nao_cabe)),
    algoritmo: "faixas-guilhotina-v1",
  };
}

// Orientações possíveis de uma peça (já com a serra somada): a peça pode ficar como está ou girada, se não tiver veio.
function opcoes(it: Item, W: number, hMax: number, dentroDeFaixa: boolean) {
  const lista = [{ w: it.a, h: it.b, girada: false }];
  if (it.girar) lista.push({ w: it.b, h: it.a, girada: true });
  return lista.filter((o) => o.w <= W && (dentroDeFaixa ? o.h <= hMax : o.h <= hMax));
}
