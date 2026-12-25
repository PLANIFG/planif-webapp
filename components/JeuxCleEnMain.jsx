"use client";
// Jeux préparés d'avance : aucun appel à l'IA, aucun crédit, rien à découper.
import React from "react";
import { ArrowLeft, Printer } from "lucide-react";

const HIVER = [
  ["⛄", "Bonhomme de neige"], ["❄️", "Flocon"], ["🧤", "Mitaines"], ["🧣", "Foulard"],
  ["🥾", "Bottes"], ["🧥", "Manteau"], ["🎄", "Sapin"], ["🎁", "Cadeau"],
  ["🛷", "Traîneau"], ["⛸️", "Patins"], ["🎿", "Skis"], ["☕", "Chocolat chaud"],
  ["🦌", "Renne"], ["🐧", "Manchot"], ["🦉", "Hibou"], ["⭐", "Étoile"],
  ["🌙", "Lune"], ["🔔", "Cloche"], ["🕯️", "Chandelle"], ["🍪", "Biscuit"],
  ["🔥", "Feu de foyer"], ["🏔️", "Montagne"], ["🏒", "Hockey"], ["🐿️", "Écureuil"],
];
const NB_CARTES = 8;

// Mélange reproductible : la carte 3 est la même à chaque impression.
function melange(liste, graine) {
  const a = liste.slice();
  let x = graine * 7919 + 13;
  for (let i = a.length - 1; i > 0; i--) {
    x = (x * 48271) % 2147483647;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const cartes = Array.from({ length: NB_CARTES }, (_, i) => melange(HIVER, i + 1).slice(0, 16));

function bingoHtml() {
  const pages = cartes.map((carte, i) => `<section>
<h1>Bingo d'hiver</h1><p class="sous">Carte ${i + 1} · Coche l'image quand tu l'entends. 4 en ligne = BINGO !</p>
<p class="nom">Mon nom : ______________________</p>
<div class="grille">${carte.map(([e, mot]) => `<div class="case"><span class="img">${e}</span><span>${mot}</span></div>`).join("")}</div>
</section>`).join("");
  const liste = `<section><h1>Feuille de l'éducatrice</h1><p class="sous">Nommez les images dans l'ordre de votre choix et cochez-les au fur et à mesure.</p>
<div class="liste">${HIVER.map(([e, mot]) => `<div>☐ ${e} ${mot}</div>`).join("")}</div></section>`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bingo d'hiver - PLANIF</title>
<style>@page{size:letter;margin:12mm;}body{font-family:-apple-system,Nunito,sans-serif;color:#2F3B28;margin:16px;text-align:center;}
section{page-break-after:always;break-after:page;margin-bottom:32px;}section:last-of-type{page-break-after:auto;break-after:auto;}
h1{margin:0 0 4px;font-size:30px;color:#5E7350;}.sous{margin:0 0 10px;font-size:14px;}.nom{text-align:left;font-size:15px;margin:0 auto 10px;max-width:680px;}
.grille{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:680px;margin:0 auto;}
.case{aspect-ratio:1;border:2px solid #5E7350;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:13px;font-weight:700;padding:2px;}
.img{font-size:clamp(30px,9vw,62px);line-height:1;}
.liste{display:grid;grid-template-columns:1fr 1fr;gap:10px;text-align:left;max-width:560px;margin:16px auto;font-size:18px;}
@media print{body{margin:0;}section{margin:0;}.case{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}</style></head><body>${pages}${liste}</body></html>`;
}

export default function JeuxCleEnMain({ onBack, onImprimer }) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-5">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-semibold text-[#7A7362]"><ArrowLeft size={14} /> Retour</button>
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "#2F3B28" }}>Jeux clé en main</h1>
        <p className="text-sm text-[#7A7362] mt-1">Tout est prêt : on imprime et on joue. Sans découpage et sans compter de génération.</p>
      </div>
      <div className="bg-white border-2 border-[#8FA37E] p-4" style={{ borderRadius: 26 }}>
        <h2 className="text-lg font-bold" style={{ color: "#5E7350" }}>❄️ Bingo d'hiver</h2>
        <p className="text-sm mt-1">{NB_CARTES} cartes différentes et la feuille de l'éducatrice · 4 à 12 ans · 20 minutes</p>
        <div className="grid grid-cols-4 gap-1 mt-3" aria-hidden="true">
          {cartes[0].slice(0, 8).map(([e, mot]) => (
            <div key={mot} className="border border-[#8FA37E] flex items-center justify-center text-2xl py-2" style={{ borderRadius: 10 }}>{e}</div>
          ))}
        </div>
        <button onClick={() => onImprimer(bingoHtml(), "Bingo-d-hiver.html")} className="mt-4 w-full flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl text-sm font-semibold text-white" style={{ background: "#5E7350" }}>
          <Printer size={14} /> Imprimer / PDF
        </button>
      </div>
    </div>
  );
}
