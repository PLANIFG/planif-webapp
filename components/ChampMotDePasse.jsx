"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// Champ mot de passe avec un œil : barré quand le mot de passe est caché, ouvert quand il est visible.
export default function ChampMotDePasse({ style, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div style={{ position: "relative", marginBottom: style?.marginBottom }}>
      <input {...props} type={visible ? "text" : "password"} autoCapitalize="none" autoCorrect="off" style={{ ...style, width: "100%", marginBottom: 0, paddingRight: 46 }} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Cacher le mot de passe" : "Afficher le mot de passe"}
        aria-pressed={visible}
        style={{ position: "absolute", right: 4, top: "50%", transform: "translateY(-50%)", width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", background: "none", border: "none", color: "#7A7362", cursor: "pointer" }}
      >
        {visible ? <Eye size={20} /> : <EyeOff size={20} />}
      </button>
    </div>
  );
}
