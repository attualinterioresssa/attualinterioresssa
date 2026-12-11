"use client";
import { useEffect, useState } from "react";

type Item = [string, string, string];

export default function Galeria({ itens }: { itens: Item[] }) {
  const [i, setI] = useState<number | null>(null);
  const n = itens.length;

  useEffect(() => {
    if (i === null) return;
    const teclas = (e: KeyboardEvent) => {
      if (e.key === "Escape") setI(null);
      if (e.key === "ArrowRight") setI((v) => (v === null ? v : (v + 1) % n));
      if (e.key === "ArrowLeft") setI((v) => (v === null ? v : (v - 1 + n) % n));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", teclas);
    return () => { window.removeEventListener("keydown", teclas); document.body.style.overflow = ""; };
  }, [i, n]);

  const atual = i !== null ? itens[i] : null;

  return (
    <>
      <div className="mas">
        {itens.map(([f, c, a], k) => (
          <figure key={f}>
            <button type="button" className="thumb" onClick={() => setI(k)} aria-label={`Ampliar foto: ${a}`}>
              <img className="ph" loading="lazy" src={`/fotos/${f}.jpg`} alt={a} />
            </button>
            <figcaption>{c}</figcaption>
          </figure>
        ))}
      </div>

      {atual && i !== null && (
        <div className="lb" role="dialog" aria-modal="true" aria-label="Foto ampliada" onClick={() => setI(null)}>
          <button type="button" className="lb-fechar" aria-label="Fechar" onClick={() => setI(null)}>×</button>
          <button type="button" className="lb-seta esq" aria-label="Foto anterior"
            onClick={(e) => { e.stopPropagation(); setI((i - 1 + n) % n); }}>‹</button>
          <figure className="lb-conteudo" onClick={(e) => e.stopPropagation()}>
            <img src={`/fotos/${atual[0]}.jpg`} alt={atual[2]} />
            <figcaption>{atual[1]} · {i + 1} de {n}</figcaption>
          </figure>
          <button type="button" className="lb-seta dir" aria-label="Próxima foto"
            onClick={(e) => { e.stopPropagation(); setI((i + 1) % n); }}>›</button>
        </div>
      )}
    </>
  );
}
