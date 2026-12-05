"use client";
import { useEffect, useState } from "react";
import AuthGate from "@/components/AuthGate";
import { sb } from "@/lib/supabase";
import { PADRAO, type Config, horasMes, valorHora, custoFixoHora } from "@/lib/engenharia/parametros";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const num = (s: string) => {
  const t = s.trim();
  if (t === "") return 0;
  const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t);
  return Number.isFinite(n) ? n : NaN;
};

const SECOES: { titulo: string; campos: [keyof Config, string][] }[] = [
  { titulo: "Chapa e corte", campos: [
    ["chapa_comprimento_mm", "Chapa padrão: comprimento (mm)"], ["chapa_largura_mm", "Chapa padrão: largura (mm)"],
    ["serra_mm", "Espessura da serra (mm)"], ["perda_pct", "Perda padrão (%)"]] },
  { titulo: "Mão de obra", campos: [
    ["salario_mensal", "Salário mensal do funcionário (R$)"], ["encargos_pct", "Encargos (%), 0 se não tiver registro"],
    ["dias_produtivos_mes", "Dias produtivos por mês"], ["horas_produtivas_dia", "Horas produtivas por dia"],
    ["horas_peca", "Horas por peça"], ["horas_porta", "Horas por porta (somadas às horas por peça)"], ["horas_gaveta", "Horas por gaveta"]] },
  { titulo: "Custos fixos mensais (sem produzir)", campos: [
    ["energia_mensal", "Energia (R$)"], ["amolacao_mensal", "Amolação de serra (R$)"],
    ["outros_fixos_mensal", "Outros fixos: contador, seguro, manutenção (R$)"]] },
  { titulo: "Indiretos, impostos e margem", campos: [
    ["indiretos_pct", "Indiretos sobre materiais (%)"], ["impostos_pct", "Impostos sobre o preço de venda (%)"],
    ["despesas_comerciais_pct", "Despesas comerciais sobre o preço (%)"], ["margem_alvo_pct", "Margem bruta alvo sobre o preço (%)"]] },
  { titulo: "Transporte e instalação", campos: [
    ["transporte_carreto", "Transporte por carreto (R$)"], ["instalacao_valor", "Instalação por terceiro, por dia (R$)"]] },
];

export default function Parametros() {
  return <AuthGate><Tela /></AuthGate>;
}

function Tela() {
  const [c, setC] = useState<Config>(PADRAO);
  const [texto, setTexto] = useState<Record<string, string>>({});
  const [admin, setAdmin] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    sb.rpc("is_admin").then((r) => setAdmin(r.data === true));
    sb.from("system_settings").select("value").eq("key", "eng_fabricacao").maybeSingle().then(({ data, error }) => {
      if (error) { setMsg(error.message); return; }
      if (data?.value) setC({ ...PADRAO, ...(data.value as Partial<Config>) });
    });
  }, []);

  function set(k: keyof Config, v: string) {
    setTexto({ ...texto, [k]: v });
    const n = num(v);
    if (!Number.isNaN(n)) setC({ ...c, [k]: n });
  }

  async function salvar() {
    if (Object.values(texto).some((v) => Number.isNaN(num(v)))) { setMsg("Confira os números. Use vírgula para decimais, ex.: 8,67."); return; }
    const { error } = await sb.from("system_settings").upsert({ key: "eng_fabricacao", value: c, updated_at: new Date().toISOString() });
    setMsg(error ? "Não foi possível salvar. Só o administrador altera estes parâmetros." : "Parâmetros salvos.");
  }

  const hm = horasMes(c);
  return (
    <>
      <h2>Parâmetros de fabricação e preço</h2>
      {!admin && <p className="note">Modo de leitura. Somente o administrador altera os parâmetros.</p>}
      {msg && <p className="note">{msg}</p>}

      <div className="kpis">
        <div className="kpi"><span className="note">Horas produtivas por mês</span><b>{hm.toFixed(1).replace(".", ",")}</b></div>
        <div className="kpi"><span className="note">Mão de obra por hora</span><b>{brl(valorHora(c))}</b></div>
        <div className="kpi"><span className="note">Custo fixo por hora</span><b>{brl(custoFixoHora(c))}</b></div>
        <div className="kpi"><span className="note">Custo por hora trabalhada</span><b>{brl(valorHora(c) + custoFixoHora(c))}</b></div>
      </div>

      <div className="two">
        {SECOES.map((s) => (
          <div key={s.titulo}>
            <h3>{s.titulo}</h3>
            {s.campos.map(([k, t]) => (
              <div className="f" key={k}><label>{t}</label>
                <input disabled={!admin} value={texto[k] ?? String(c[k]).replace(".", ",")} onChange={(e) => set(k, e.target.value)} /></div>
            ))}
            {s.titulo === "Transporte e instalação" && (
              <div className="f"><label>Instalação</label>
                <select disabled={!admin} value={c.instalacao_modo} onChange={(e) => setC({ ...c, instalacao_modo: e.target.value as "equipe" | "terceiro" })}>
                  <option value="terceiro">Feita por terceiro (entra o valor por dia)</option>
                  <option value="equipe">Feita pela equipe (entram só as horas)</option>
                </select></div>
            )}
          </div>
        ))}
      </div>

      {admin && <button className="btn small" onClick={salvar}>Salvar parâmetros</button>}
      <p className="note">Como o preço será formado: preço de venda = custo ÷ (1 − margem − impostos − despesas comerciais). Assim a margem é calculada sobre o preço de venda, e não como acréscimo sobre o custo.</p>
    </>
  );
}
