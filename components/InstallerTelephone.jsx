"use client";
// Mode d'emploi : mettre PLANIF sur l'écran d'accueil du téléphone.
import React from "react";

const ETAPES = [
  ["Sur iPhone (Safari)", [
    "Ouvrez planif.net dans Safari.",
    "Touchez le bouton de partage : un carré avec une flèche vers le haut. S'il n'est pas visible, touchez d'abord le bouton à côté de l'adresse.",
    "Choisissez « Sur l'écran d'accueil », puis « Ajouter ».",
  ]],
  ["Sur Android (Chrome)", [
    "Ouvrez planif.net dans Chrome.",
    "Touchez les trois points, en haut à droite.",
    "Choisissez « Ajouter à l'écran d'accueil », puis confirmez.",
  ]],
];

export default function InstallerTelephone({ onFermer }) {
  return (
    <div className="no-print" role="dialog" aria-modal="true" aria-label="PLANIF sur votre téléphone" onClick={onFermer} style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(47,59,40,.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", color: "#2F3B28", borderRadius: 26, border: "2px solid #8FA37E", padding: 22, width: "100%", maxWidth: 420, maxHeight: "88vh", overflowY: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img src="/app-192.png" alt="" width={58} height={58} style={{ borderRadius: 14 }} />
          <h2 style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>PLANIF sur votre téléphone</h2>
        </div>
        <p style={{ fontSize: 14, marginTop: 12 }}>Ajoutez l'icône à votre écran d'accueil : PLANIF s'ouvrira comme une application. C'est gratuit.</p>
        {ETAPES.map(([titre, etapes]) => (
          <div key={titre} style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#B85C32" }}>{titre}</h3>
            <ol style={{ listStyle: "decimal", paddingLeft: 22, marginTop: 6, fontSize: 14, lineHeight: 1.45 }}>
              {etapes.map((e) => <li key={e} style={{ marginTop: 4 }}>{e}</li>)}
            </ol>
          </div>
        ))}
        <p style={{ fontSize: 13, marginTop: 16, color: "#7A7362" }}>La première fois, il faudra peut-être vous connecter de nouveau.</p>
        <button autoFocus onClick={onFermer} style={{ marginTop: 16, width: "100%", background: "#5E7350", color: "#fff", fontWeight: 700, borderRadius: 999, padding: "12px 0" }}>J'ai compris</button>
      </div>
    </div>
  );
}
