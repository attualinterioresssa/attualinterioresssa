"use client";
import { useEffect, useState } from "react";
import { eventoWhatsApp } from "@/components/CookieConsent";

const WA = process.env.NEXT_PUBLIC_WHATSAPP ?? "5571981858720";

export default function WhatsAppFlutuante() {
  const [origem, setOrigem] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const utm = q.get("utm_source");
    const src = utm || (q.get("gclid") ? "Google" : q.get("fbclid") ? "Instagram/Meta" : "");
    setOrigem(src);
  }, []);
  const msg = "Olá! Vi o site da Attual Interiores e quero um orçamento de móveis planejados." + (origem ? ` (origem: ${origem})` : "");
  return (
    <a className="flut" href={`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer"
      onClick={() => eventoWhatsApp()} aria-label="Falar no WhatsApp">
      WhatsApp
    </a>
  );
}
