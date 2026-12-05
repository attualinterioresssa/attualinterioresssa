// Parâmetros de fabricação e de preço, guardados em system_settings (chave "eng_fabricacao").
// Só o administrador altera (a regra de escrita já existe no banco). A equipe lê.
import type { Parametros } from "@/lib/engenharia/calculo";

export type Config = {
  chapa_comprimento_mm: number;
  chapa_largura_mm: number;
  serra_mm: number;
  perda_pct: number;
  salario_mensal: number;
  encargos_pct: number;               // 0 enquanto o funcionário não tem registro
  dias_produtivos_mes: number;
  horas_produtivas_dia: number;
  horas_peca: number;
  horas_porta: number;
  horas_gaveta: number;
  energia_mensal: number;
  amolacao_mensal: number;
  outros_fixos_mensal: number;
  indiretos_pct: number;              // % sobre materiais e ferragens (custos indiretos)
  impostos_pct: number;               // % sobre o preço de venda (definido pelo contador)
  despesas_comerciais_pct: number;    // % sobre o preço de venda (tráfego, comissões, taxas)
  margem_alvo_pct: number;            // margem bruta sobre o preço de venda
  transporte_carreto: number;         // R$ por carreto
  instalacao_modo: "equipe" | "terceiro";
  instalacao_valor: number;           // R$ por dia quando feita por terceiro
};

export const PADRAO: Config = {
  chapa_comprimento_mm: 2750, chapa_largura_mm: 1850, serra_mm: 4, perda_pct: 10,
  salario_mensal: 3000, encargos_pct: 0, dias_produtivos_mes: 24, horas_produtivas_dia: 8.67,
  horas_peca: 0.5, horas_porta: 1.5, horas_gaveta: 0.75,
  energia_mensal: 500, amolacao_mensal: 75, outros_fixos_mensal: 0,
  indiretos_pct: 0, impostos_pct: 0, despesas_comerciais_pct: 0, margem_alvo_pct: 35,
  transporte_carreto: 100, instalacao_modo: "terceiro", instalacao_valor: 425,
};

export const horasMes = (c: Config) => c.dias_produtivos_mes * c.horas_produtivas_dia;

export const valorHora = (c: Config) =>
  horasMes(c) > 0 ? (c.salario_mensal * (1 + c.encargos_pct / 100)) / horasMes(c) : 0;

export const custoFixoHora = (c: Config) =>
  horasMes(c) > 0 ? (c.energia_mensal + c.amolacao_mensal + c.outros_fixos_mensal) / horasMes(c) : 0;

// Converte a configuração para os parâmetros que o motor de cálculo usa
export function paraCalculo(c: Config): Parametros {
  return {
    perda_pct: c.perda_pct,
    horas_por_peca: c.horas_peca,
    horas_por_porta: c.horas_porta,
    horas_por_gaveta: c.horas_gaveta,
    valor_hora_mao_obra: valorHora(c),
    custo_fixo_hora: custoFixoHora(c),
    indiretos_pct: c.indiretos_pct,
    serra_mm: c.serra_mm,
  };
}
