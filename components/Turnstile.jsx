"use client";
import { useEffect, useRef } from "react";

// Clé publique du contrôle anti-robots (Cloudflare Turnstile). Elle est visible
// dans la page, c'est normal ; la clé SECRÈTE va seulement dans Supabase.
// Tant que cette clé est vide, rien ne s'affiche et rien n'est exigé.
export const CLE_TURNSTILE = "0x4AAAAAAHJrHO1goE6luj6e";

const ADRESSE = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let chargement = null;
function chargerScript() {
  if (window.turnstile) return Promise.resolve();
  if (!chargement) {
    chargement = new Promise((ok, ko) => {
      const s = document.createElement("script");
      s.src = ADRESSE;
      s.async = true;
      s.onload = ok;
      s.onerror = () => { chargement = null; s.remove(); ko(new Error("Turnstile non chargé")); };
      document.head.appendChild(s);
    });
  }
  return chargement;
}

// `essai` : à augmenter après chaque envoi, car un jeton ne sert qu'une fois.
export default function Turnstile({ onJeton, onPanne, essai }) {
  const boite = useRef(null);
  const id = useRef(null);
  useEffect(() => {
    let actif = true;
    chargerScript().then(() => {
      if (!actif || !boite.current) return;
      id.current = window.turnstile.render(boite.current, {
        sitekey: CLE_TURNSTILE,
        language: "fr",
        theme: "light",
        size: "flexible",
        callback: (jeton) => onJeton(jeton),
        "expired-callback": () => onJeton(""),
        "error-callback": () => { onJeton(""); onPanne(); return true; },
      });
    }).catch(() => actif && onPanne());
    return () => {
      actif = false;
      if (id.current !== null && window.turnstile) window.turnstile.remove(id.current);
      id.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (essai > 0 && id.current !== null && window.turnstile) window.turnstile.reset(id.current);
  }, [essai]);
  return <div ref={boite} style={{ margin: "14px 0", minHeight: 65 }} />;
}
