"use client";
import { useEffect, useState } from "react";

// Neige décorative sur tout l'écran : ne bloque aucun clic et ne s'imprime pas.
export default function Neige() {
  const [flocons, setFlocons] = useState([]);
  useEffect(() => {
    // Tirés au hasard dans le navigateur seulement (évite un écart avec le rendu serveur).
    setFlocons(Array.from({ length: 35 }, (_, i) => ({
      id: i,
      taille: 5 + Math.round(Math.random() * 6),
      gauche: (i / 35) * 100 + Math.random() * 2,
      duree: 9 + Math.random() * 9,
      delai: -Math.random() * 18,
    })));
  }, []);
  return (
    <div className="neige-ecran" aria-hidden="true">
      <style>{`
        .neige-ecran{ position:fixed; inset:0; overflow:hidden; pointer-events:none; z-index:60; }
        .neige-ecran span{ position:absolute; top:-12px; border-radius:50%; background:#fff; opacity:.9;
          box-shadow:0 0 3px rgba(47,59,40,.35); animation:neige-tombe linear infinite; }
        @keyframes neige-tombe{ 0%{ transform:translate(0,0); } 50%{ transform:translate(20px,52vh); } 100%{ transform:translate(0,105vh); } }
        @media print{ .neige-ecran{ display:none !important; } }
        @media (prefers-reduced-motion: reduce){ .neige-ecran{ display:none; } }
      `}</style>
      {flocons.map((f) => (
        <span key={f.id} style={{ left: `${f.gauche}%`, width: f.taille, height: f.taille, animationDuration: `${f.duree}s`, animationDelay: `${f.delai}s` }} />
      ))}
    </div>
  );
}
