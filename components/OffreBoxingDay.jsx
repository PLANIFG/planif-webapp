"use client";
import { useEffect, useState } from "react";

// Affichée d'elle-même du 26 décembre au 2 janvier inclus (heure du Québec),
// puis disparaît sans qu'on ait à toucher au site.
const DEBUT = Date.parse("2026-12-26T00:00:00-05:00");
const FIN = Date.parse("2027-01-03T00:00:00-05:00");

export default function OffreBoxingDay() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const maintenant = Date.now();
    setActive(maintenant >= DEBUT && maintenant < FIN);
  }, []);
  if (!active) return null;
  return (
    <section style={{ padding: "24px 20px 0", textAlign: "center" }}>
      <a href="/subscribe" style={{ display: "inline-block", width: "100%", maxWidth: 430 }}>
        <img
          src="/accueil/boxing-day.jpg"
          width={1080}
          height={1350}
          alt="Offre du Boxing Day : 50 % de rabais pendant 12 mois avec le code BOXING50, jusqu'au 2 janvier. 7,50 $ par mois au lieu de 15 $, ou 75 $ par année au lieu de 150 $."
          style={{ width: "100%", height: "auto", display: "block", borderRadius: 28, boxShadow: "0 14px 34px rgba(47,59,40,.22)" }}
        />
      </a>
    </section>
  );
}
