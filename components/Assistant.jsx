"use client";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send } from "lucide-react";

const COURRIEL = "planif.net@gmail.com";
const ACCUEIL = "Bonjour ! Avez-vous une question sur PLANIF ?";

export default function Assistant() {
  const [ouvert, setOuvert] = useState(false);
  const [messages, setMessages] = useState([]);
  const [texte, setTexte] = useState("");
  const [attente, setAttente] = useState(false);
  const fin = useRef(null);

  useEffect(() => { fin.current?.scrollIntoView({ block: "nearest" }); }, [messages, attente, ouvert]);

  const envoyer = async (e) => {
    e.preventDefault();
    const question = texte.trim();
    if (!question || attente) return;
    const suite = [...messages, { role: "user", content: question }];
    setMessages(suite);
    setTexte("");
    setAttente(true);
    let reponse;
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: suite }) });
      const data = await res.json();
      reponse = data.reponse || data.error;
    } catch (err) {
      reponse = null;
    }
    setMessages([...suite, { role: "assistant", content: reponse || "Connexion impossible. Réessayez." }]);
    setAttente(false);
  };

  const questions = messages.filter((m) => m.role === "user").map((m) => m.content).join("\n");
  const mailto = `mailto:${COURRIEL}?subject=${encodeURIComponent("Question sur PLANIF")}&body=${encodeURIComponent(`Bonjour Geneviève,\n\n${questions.slice(-800)}`)}`;

  return (
    <div className="assistant-planif">
      <style>{`
        .assistant-planif{ position:fixed; right:14px; bottom:calc(14px + env(safe-area-inset-bottom)); z-index:70; font-family:'Balsamiq Sans', 'Nunito', sans-serif; color:#2F3B28; }
        .assistant-planif .bouton{ display:flex; align-items:center; justify-content:center; width:56px; height:56px; margin-left:auto; border-radius:999px; background:#B85C32; color:#fff; border:2px solid #2F3B28; border-bottom-width:5px; cursor:pointer; }
        .assistant-planif .fenetre{ width:min(340px, calc(100vw - 28px)); margin-bottom:10px; background:#fff; border:2px solid #8FA37E; border-radius:22px; overflow:hidden; box-shadow:0 20px 40px -18px rgba(47,59,40,.45); }
        .assistant-planif .entete{ background:#5E7350; color:#fff; padding:12px 16px; font-weight:700; }
        .assistant-planif .fil{ max-height:min(320px, 45vh); overflow-y:auto; padding:12px; display:flex; flex-direction:column; gap:8px; font-size:14px; line-height:1.45; }
        .assistant-planif .bulle{ padding:8px 12px; border-radius:16px; background:#E1E9D8; max-width:88%; white-space:pre-wrap; }
        .assistant-planif .moi{ align-self:flex-end; background:#5E7350; color:#fff; }
        .assistant-planif form{ display:flex; gap:8px; padding:0 12px 8px; }
        .assistant-planif input{ flex:1; min-width:0; border:1px solid #8FA37E; border-radius:999px; padding:9px 14px; font:inherit; font-size:16px; }
        .assistant-planif form button{ border:0; border-radius:999px; background:#5E7350; color:#fff; width:42px; display:flex; align-items:center; justify-content:center; cursor:pointer; }
        .assistant-planif .ecrire{ display:block; text-align:center; padding:4px 12px 12px; font-size:13px; font-weight:700; color:#B85C32; }
        @media print{ .assistant-planif{ display:none !important; } }
      `}</style>
      {ouvert && (
        <div className="fenetre" role="dialog" aria-label="Questions sur PLANIF">
          <div className="entete">Questions sur PLANIF<div style={{ fontSize: 11, fontWeight: 400 }}>Assistant automatique (IA), il peut se tromper</div></div>
          <div className="fil" aria-live="polite">
            <div className="bulle">{ACCUEIL}</div>
            {messages.map((m, i) => <div key={i} className={m.role === "user" ? "bulle moi" : "bulle"}>{m.content}</div>)}
            {attente && <div className="bulle">…</div>}
            <div ref={fin} />
          </div>
          <form onSubmit={envoyer}>
            <input value={texte} onChange={(e) => setTexte(e.target.value)} maxLength={600} placeholder="Votre question" aria-label="Votre question" />
            <button type="submit" aria-label="Envoyer" disabled={attente}><Send size={16} /></button>
          </form>
          <a className="ecrire" href={mailto}>Écrire à Geneviève</a>
        </div>
      )}
      <button className="bouton" onClick={() => setOuvert(!ouvert)} aria-label={ouvert ? "Fermer l'assistant" : "Poser une question"}>
        {ouvert ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
}
