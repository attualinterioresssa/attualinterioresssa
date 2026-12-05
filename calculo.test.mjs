// Testes do motor de cálculo. Rodar: node --experimental-strip-types --test tests/calculo.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularOrcamento } from "../lib/engenharia/calculo.ts";

const P0 = { perda_pct: 0, horas_por_peca: 0, horas_por_porta: 0, horas_por_gaveta: 0, valor_hora_mao_obra: 0, custo_fixo_hora: 0, indiretos_pct: 0 };
const base = { material_id: "mdf", fita_frontal: false, fita_traseira: false, fita_lateral_esq: false, fita_lateral_dir: false, fita_material_id: null, conferida: true, confianca: "alta" };
const MAT = {
  mdf: { id: "mdf", nome: "MDF teste", categoria: "chapa", unidade: "chapa", preco: 200, comprimento_mm: 2750, largura_mm: 1840 },
  fita: { id: "fita", nome: "Fita teste", categoria: "fita", unidade: "rolo", preco: 80, metragem_rolo_m: 50 },
  dob: { id: "dob", nome: "Dobradiça teste", categoria: "ferragem", unidade: "un", preco: 10 },
  cor: { id: "cor", nome: "Corrediça teste", categoria: "ferragem", unidade: "un", preco: 20 },
};

test("fita: 720x560 com frontal e lateral esquerda, 2 peças = 2,56 m = 1 rolo", () => {
  const r = calcularOrcamento([{ ...base, nome: "lateral", tipo: "lateral", comprimento_mm: 720, largura_mm: 560, quantidade: 2,
    fita_frontal: true, fita_lateral_esq: true, fita_material_id: "fita" }], MAT, [], P0);
  const fita = r.linhas.find((l) => l.categoria === "fita");
  assert.equal(fita.quantidade, 1);
  assert.equal(fita.custo_reposicao, 80);
  assert.equal(fita.descricao.includes("2.56") || fita.descricao.includes("2,56"), true);
});

test("chapa: 2 peças de 720x560 = 0,8064 m2 => 1 chapa de 2750x1840 (5,06 m2)", () => {
  const r = calcularOrcamento([{ ...base, nome: "lateral", tipo: "lateral", comprimento_mm: 720, largura_mm: 560, quantidade: 2 }], MAT, [], P0);
  assert.equal(r.linhas[0].categoria, "chapa");
  assert.equal(r.linhas[0].quantidade, 1);
  assert.equal(r.custo_reposicao, 200);
});

test("perda de 10% sobe a área de chapa: 0,8064 x 1,1 = 0,887 m2 (ainda 1 chapa)", () => {
  const r = calcularOrcamento([{ ...base, nome: "lateral", tipo: "lateral", comprimento_mm: 720, largura_mm: 560, quantidade: 2 }], MAT, [], { ...P0, perda_pct: 10 });
  assert.equal(r.m2_chapa, 0.89);
  assert.equal(r.linhas[0].quantidade, 1);
});

test("dobradiça: 2 portas x fator 2 = 4 unidades x R$ 10 = R$ 40", () => {
  const pecas = [{ ...base, nome: "porta", tipo: "porta", comprimento_mm: 700, largura_mm: 400, quantidade: 2 }];
  const regras = [{ componente: "dobradica", por: "porta", fator: 2, material_id: "dob" }];
  const r = calcularOrcamento(pecas, MAT, regras, P0);
  const d = r.linhas.find((l) => l.descricao.includes("dobradica"));
  assert.equal(d.quantidade, 4);
  assert.equal(d.custo_reposicao, 40);
});

test("corrediça: 3 gavetas x fator 1 = 3 x R$ 20 = R$ 60", () => {
  const pecas = [{ ...base, nome: "gaveta", tipo: "gaveta_frente", comprimento_mm: 500, largura_mm: 150, quantidade: 3 }];
  const regras = [{ componente: "corredica", por: "gaveta", fator: 1, material_id: "cor" }];
  const r = calcularOrcamento(pecas, MAT, regras, P0);
  assert.equal(r.linhas.find((l) => l.descricao.includes("corredica")).custo_reposicao, 60);
});

test("mão de obra: 10 peças x 0,5 h = 5 h x R$ 50 = R$ 250", () => {
  const pecas = [{ ...base, nome: "lateral", tipo: "lateral", comprimento_mm: 720, largura_mm: 560, quantidade: 10 }];
  const r = calcularOrcamento(pecas, MAT, [], { ...P0, horas_por_peca: 0.5, valor_hora_mao_obra: 50 });
  assert.equal(r.horas, 5);
  assert.equal(r.linhas.find((l) => l.categoria === "mao_de_obra").custo_reposicao, 250);
});

test("sobra com custo atribuído: 4 dobradiças = 3 do estoque a R$ 6 + 1 comprada a R$ 10 = R$ 28 (reposição R$ 40)", () => {
  const pecas = [{ ...base, nome: "porta", tipo: "porta", comprimento_mm: 700, largura_mm: 400, quantidade: 2 }];
  const regras = [{ componente: "dobradica", por: "porta", fator: 2, material_id: "dob" }];
  const r = calcularOrcamento(pecas, MAT, regras, P0, { dob: { quantidade: 3, custo_unit: 6 } });
  const d = r.linhas.find((l) => l.descricao.includes("dobradica"));
  assert.equal(d.custo_reposicao, 40);
  assert.equal(d.custo_estoque, 28);
});

test("bloqueio: peça de leitura baixa e não conferida não gera orçamento", () => {
  const r = calcularOrcamento([{ ...base, nome: "x", tipo: "lateral", comprimento_mm: 700, largura_mm: 400, quantidade: 1, confianca: "baixa", conferida: false }], MAT, [], P0);
  assert.equal(r.bloqueado, true);
  assert.equal(r.linhas.length, 0);
});

test("bloqueio: projeto sem peças", () => {
  assert.equal(calcularOrcamento([], MAT, [], P0).bloqueado, true);
});

test("indiretos: 10% sobre materiais de R$ 200 = R$ 20", () => {
  const pecas = [{ ...base, nome: "lateral", tipo: "lateral", comprimento_mm: 720, largura_mm: 560, quantidade: 2 }];
  const r = calcularOrcamento(pecas, MAT, [], { ...P0, indiretos_pct: 10 });
  assert.equal(r.linhas.find((l) => l.descricao.includes("indiretas")).custo_reposicao, 20);
});
