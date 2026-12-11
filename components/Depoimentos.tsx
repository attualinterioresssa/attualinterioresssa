import { DEPOIMENTOS } from "@/lib/depoimentos";

export default function Depoimentos() {
  if (DEPOIMENTOS.length === 0) return null;
  return (
    <section>
      <h2>O que dizem nossos clientes</h2>
      <div className="grid3">
        {DEPOIMENTOS.map((d, i) => (
          <div key={i}>
            <p>“{d.texto}”</p>
            <p className="note">{d.nome} · {d.bairro} · {d.projeto}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
