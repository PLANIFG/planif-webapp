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
const NB_CARTES = 10;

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

const FLOCONS = `<span class="f f1">❄</span><span class="f f2">❄</span><span class="f f3">❄</span><span class="f f4">❄</span>`;

function page(sousTitre, contenu, pied) {
  return `<section><div class="cadre">${FLOCONS}
<h1>Bingo d'hiver</h1><p class="sous">${sousTitre}</p>
${contenu}
<p class="pied">${pied}</p></div></section>`;
}

function bingoHtml() {
  const pages = cartes.map((carte, i) => page(
    "Coche l'image quand tu l'entends · 4 en ligne = BINGO !",
    `<div class="grille">${carte.map(([e, mot]) => `<div class="case"><span class="img">${e}</span><span class="mot">${mot}</span></div>`).join("")}</div>`,
    `⛄ Carte ${i + 1} ⛄`
  )).join("");
  const liste = page(
    "Feuille de l'éducatrice · nommez les images dans l'ordre de votre choix et cochez-les.",
    `<div class="liste">${HIVER.map(([e, mot]) => `<div><i></i><span>${e}</span>${mot}</div>`).join("")}</div>`,
    "PLANIF · planif.net"
  );
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bingo d'hiver - PLANIF</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Balsamiq+Sans:wght@400;700&display=swap">
<style>@page{size:letter;margin:9mm;}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}
body{font-family:'Balsamiq Sans',-apple-system,sans-serif;color:#2F3B28;margin:12px;text-align:center;}
section{page-break-after:always;break-after:page;max-width:720px;margin:0 auto 24px;}section:last-of-type{page-break-after:auto;break-after:auto;}
.cadre{position:relative;background:#E1E9D8;border:6px solid #5E7350;border-radius:34px;padding:4% 4% 3%;}
h1{display:inline-block;margin:0;padding:6px 30px 9px;background:#B85C32;color:#fff;border-radius:999px;font-size:clamp(24px,7vw,44px);box-shadow:0 5px 0 #8a4222;}
.sous{margin:16px 0 14px;font-size:clamp(12px,3.4vw,17px);font-weight:700;}
.f{position:absolute;color:#fff;line-height:1;font-size:clamp(20px,6vw,40px);}.f1{top:2%;left:4%;}.f2{top:7%;left:11%;font-size:clamp(12px,3vw,20px);}.f3{top:2%;right:4%;}.f4{top:7%;right:11%;font-size:clamp(12px,3vw,20px);}
.grille{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;}
.case{aspect-ratio:1/1.12;background:#fff;border:3px solid #8FA37E;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:3px;}
.case:nth-child(4n+1),.case:nth-child(4n+3){border-color:#D97F52;}
.case:nth-child(n+5):nth-child(-n+8),.case:nth-child(n+13){border-color:#8FA37E;}
.case:nth-child(6),.case:nth-child(8),.case:nth-child(14),.case:nth-child(16){border-color:#D97F52;}
.img{font-size:clamp(30px,10vw,70px);line-height:1;}.mot{font-size:clamp(9px,2.5vw,14px);font-weight:700;line-height:1.1;}
.pied{margin:14px 0 0;font-size:15px;font-weight:700;color:#5E7350;}
.liste{display:grid;grid-template-columns:1fr 1fr;gap:9px;text-align:left;}
.liste div{display:flex;align-items:center;gap:10px;background:#fff;border-radius:999px;padding:8px 14px;font-size:clamp(12px,3.4vw,17px);font-weight:700;}
.liste i{width:18px;height:18px;border:2px solid #5E7350;border-radius:5px;flex:none;}.liste span{font-size:1.4em;}
@media print{body{margin:0;}section{margin:0 auto;width:186mm;max-width:none;}.img{font-size:52pt;}.mot{font-size:11pt;}h1{font-size:32pt;box-shadow:none;}.sous{font-size:12pt;}.case{height:47mm;aspect-ratio:auto;}.liste div{font-size:12.5pt;}.f{font-size:28pt;}.f2,.f4{font-size:14pt;}}</style></head><body>${pages}${liste}</body></html>`;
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
