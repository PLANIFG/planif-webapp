"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const LARGEUR = 290;

// Bulle qui se promène d'une section à l'autre (repères data-tuto="...").
// S'affiche à la première visite ; « Revoir le tutoriel » la relance.
export default function Tutoriel({ nom, etapes }) {
  const [index, setIndex] = useState(null);
  const [pos, setPos] = useState(null);
  const cle = `planif-tuto-${nom}`;

  useEffect(() => {
    try { if (!localStorage.getItem(cle)) setIndex(0); } catch (e) { setIndex(0); }
    const revoir = () => setIndex(0);
    window.addEventListener("planif-tuto", revoir);
    return () => window.removeEventListener("planif-tuto", revoir);
  }, [cle]);

  const etape = index === null ? null : etapes[index];

  useEffect(() => {
    if (!etape) return;
    const cible = document.querySelector(`[data-tuto="${etape.cible}"]`);
    if (!cible) return;
    const placer = () => {
      const r = cible.getBoundingClientRect();
      const largeurPage = document.documentElement.clientWidth;
      const largeur = Math.min(LARGEUR, largeurPage - 24);
      const gauche = Math.min(Math.max(r.left, 12), largeurPage - largeur - 12);
      setPos({ top: r.bottom + window.scrollY + 14, gauche, largeur });
    };
    cible.style.outline = "3px solid #E3A63E";
    cible.style.outlineOffset = "4px";
    placer();
    window.scrollTo({ top: Math.max(cible.getBoundingClientRect().top + window.scrollY - 80, 0), behavior: "smooth" });
    const observateur = new ResizeObserver(placer);
    observateur.observe(document.body);
    window.addEventListener("resize", placer);
    return () => {
      cible.style.outline = "";
      cible.style.outlineOffset = "";
      observateur.disconnect();
      window.removeEventListener("resize", placer);
    };
  }, [etape?.cible]);

  if (!etape || !pos) return null;

  const fermer = () => {
    try { localStorage.setItem(cle, "vu"); } catch (e) {}
    setIndex(null);
    setPos(null);
  };
  const derniere = index === etapes.length - 1;

  return createPortal(
    <div className="no-print" role="dialog" aria-label="Tutoriel" style={{ position: "absolute", top: pos.top, left: pos.gauche, width: pos.largeur, zIndex: 50, background: "#2A4E3B", color: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 8px 24px rgba(0,0,0,.25)", fontFamily: "Balsamiq Sans, Nunito, sans-serif" }}>
      <div style={{ position: "absolute", top: -7, left: 24, width: 14, height: 14, background: "#2A4E3B", transform: "rotate(45deg)" }} />
      <p style={{ fontSize: 12, opacity: 0.75, margin: 0 }}>Étape {index + 1} de {etapes.length}</p>
      <p style={{ fontWeight: 700, margin: "4px 0" }}>{etape.titre}</p>
      <p style={{ fontSize: 14, margin: "0 0 12px" }}>{etape.texte}</p>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button onClick={fermer} style={{ fontSize: 13, textDecoration: "underline", opacity: 0.8 }}>Passer</button>
        <button onClick={() => (derniere ? fermer() : setIndex(index + 1))} style={{ background: "#fff", color: "#2A4E3B", borderRadius: 8, padding: "6px 14px", fontWeight: 700, fontSize: 14 }}>
          {derniere ? "Terminer" : "Suivant"}
        </button>
      </div>
    </div>,
    document.body
  );
}
