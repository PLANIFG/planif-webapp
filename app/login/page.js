"use client";
import { useState, useEffect, useRef } from "react";
import Turnstile, { CLE_TURNSTILE } from "../../components/Turnstile";
import { supabase } from "../../lib/supabaseClient";
import Neige from "../../components/Neige";
import ChampMotDePasse from "../../components/ChampMotDePasse";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null); // forfait choisi avant l'inscription
  // Anti-robots : un champ invisible (seul un robot le remplit) et l'heure
  // d'affichage du formulaire d'inscription (un robot l'envoie aussitôt).
  const [piege, setPiege] = useState("");
  const [jeton, setJeton] = useState(""); // preuve anti-robots, valable une seule fois
  const [essai, setEssai] = useState(0);
  const attendVerification = () => {
    if (!CLE_TURNSTILE || jeton) return false;
    setError("La vérification anti-robots se termine. Attendez quelques secondes, puis réessayez.");
    return true;
  };
  const nouvelleVerification = () => { setJeton(""); setEssai((n) => n + 1); };
  const afficheDepuis = useRef(0);
  useEffect(() => { afficheDepuis.current = Date.now(); }, [mode]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("inscription")) setMode("signup");
    const p = params.get("plan");
    if (p === "monthly" || p === "annual") setPlan(p);
  }, []);

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (attendVerification()) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
        captchaToken: jeton || undefined,
      });
      if (error) throw error;
      setMessage("Un lien de réinitialisation a été envoyé à votre courriel. Vous ne le voyez pas ? Regardez dans vos courriels indésirables.");
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
      nouvelleVerification();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (mode === "signup") {
      if (piege) {
        setError("L'inscription n'a pas fonctionné. Écrivez-nous à planif.net@gmail.com et on vous aide.");
        return;
      }
      if (Date.now() - afficheDepuis.current < 4000) {
        setError("Un instant ! Attendez quelques secondes, puis réessayez.");
        return;
      }
    }
    if (attendVerification()) return;
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken: jeton || undefined } });
        if (error) throw error;
        window.location.href = plan ? `/subscribe?plan=${plan}` : "/";
      } else {
        const suite = plan ? `/subscribe?plan=${plan}` : "/subscribe";
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}${suite}`, captchaToken: jeton || undefined },
        });
        if (error) throw error;
        // Si aucune confirmation par courriel n'est exigée, on continue tout de suite.
        if (data.session) {
          window.location.href = suite;
          return;
        }
        setMessage("Compte créé ! Cliquez sur le lien envoyé à votre courriel. Si on vous le demande, connectez-vous ensuite. Vous ne le voyez pas ? Regardez dans vos courriels indésirables.");
      }
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
      nouvelleVerification();
    }
  };

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        href="https://fonts.googleapis.com/css2?family=Balsamiq+Sans:wght@400;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        .planif-login-root{
          --papier: #E1E9D8;
          --carte: #FFFFFF;
          --encre: #5E7350;
          --encre-claire: #7E9270;
          --dore: #5E7350;
          --dore-fonce: #2F3B28;
          font-family: 'Balsamiq Sans', sans-serif;
          color: var(--encre);
          display:flex;
          flex-direction: column;
          min-height:100vh;
          position: relative;
        }
        .planif-login-root *{ box-sizing: border-box; }
        .planif-login-root .logo-titre{ filter: brightness(.6); }
        .planif-login-root .carte{ border-radius: 26px !important; }
        .planif-login-root .champ input{ border-radius: 999px !important; }
        .planif-login-root .btn-connexion{ border-radius: 999px !important; border: 2px solid #2F3B28 !important; border-bottom-width: 5px !important; }
        .panneau-marque{
          background: var(--encre);
          background-image:
            linear-gradient(var(--encre), var(--encre)),
            repeating-linear-gradient(180deg, transparent 0px, transparent 43px, rgba(246,241,231,0.06) 44px);
          color: var(--papier);
          display:flex;
          flex-direction:column;
          align-items: center;
          text-align: center;
          padding: 40px 28px 44px;
          position: relative;
          overflow: hidden;
        }
        .contenu-marque{
          max-width: 460px;
          position: relative;
        }
        .contenu-marque h1{
          font-family:'Balsamiq Sans', sans-serif;
          font-weight:700;
          font-size: clamp(26px, 5vw, 34px);
          line-height: 1.2;
        }
        .beneficies{
          display:inline-flex;
          flex-direction:column;
          gap: 14px;
          margin-top: 28px;
          text-align: left;
        }
        .beneficies .item{
          font-size: 14px;
          line-height: 1.45;
          color: rgba(246,241,231,0.92);
          max-width: 340px;
        }
        .panneau-form{
          flex: 1;
          background: var(--papier);
          display:flex;
          align-items:flex-start;
          justify-content:center;
          padding: 32px 20px 130px;
        }
        .carte{
          width: 100%;
          max-width: 380px;
          background: var(--carte);
          border-radius: 4px;
          padding: 40px 32px;
          box-shadow: 0 20px 50px -22px rgba(36,56,74,0.25);
          border: 1px solid rgba(36,56,74,0.08);
          border-top: 3px solid var(--dore);
          margin-top: -28px;
        }
        .titre-connexion{
          display:flex;
          align-items:center;
          justify-content:center;
          gap: 8px;
          margin-bottom: 10px;
        }
        .titre-connexion h2{
          font-family:'Balsamiq Sans', sans-serif;
          font-weight:500;
          font-size: 26px;
          color: var(--encre);
        }
        .titre-connexion .logo-titre{
          height: 30px;
          width: auto;
        }
        .carte .sous-titre{
          font-size: 14px;
          color: #7A7166;
          margin-bottom: 28px;
          text-align: center;
        }
        .champ{
          margin-bottom: 18px;
        }
        .champ label{
          display:block;
          font-size: 12.5px;
          font-weight:600;
          letter-spacing: 0.02em;
          text-transform: uppercase;
          color: var(--encre-claire);
          margin-bottom: 7px;
        }
        .champ input{
          width:100%;
          padding: 12px 14px;
          border-radius: 6px;
          border: 1.5px solid #E4DDCC;
          background: #FFFFFF;
          font-family:'Balsamiq Sans', sans-serif;
          font-size: 14px;
          color: var(--encre);
          outline: none;
          transition: border-color 0.15s ease;
        }
        .champ input:focus{
          border-color: var(--dore);
        }
        .ligne-oubli{
          display:flex;
          justify-content:flex-end;
          margin-bottom: 24px;
        }
        .ligne-oubli button{
          font-size: 12.5px;
          color: var(--encre-claire);
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          font-family: 'Balsamiq Sans', sans-serif;
        }
        .ligne-oubli button:hover{ text-decoration: underline; }
        .ligne-oubli button:disabled{ opacity: 0.5; cursor: default; }
        .btn-connexion{
          width:100%;
          padding: 14px;
          border-radius: 6px;
          border:none;
          background: var(--dore);
          color: var(--papier);
          font-family:'Balsamiq Sans', sans-serif;
          font-weight:600;
          font-size: 15px;
          cursor:pointer;
          transition: background 0.15s ease;
        }
        .btn-connexion:hover{ background: var(--dore-fonce); }
        .btn-connexion:disabled{ opacity: 0.6; cursor: default; }
        .creer-compte{
          text-align:center;
          margin-top: 22px;
          font-size: 13.5px;
          color: #7A7166;
        }
        .creer-compte button{
          color: var(--dore);
          font-weight: 600;
          text-decoration: none;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 13.5px;
          font-family: 'Balsamiq Sans', sans-serif;
          padding: 0;
        }
        .creer-compte button:hover{ text-decoration: underline; }
        .msg-erreur{
          font-size: 13px;
          color: #C4523A;
          margin-bottom: 16px;
          text-align: center;
        }
        .msg-succes{
          font-size: 13px;
          color: var(--encre);
          margin-bottom: 16px;
          text-align: center;
        }
        .logo-bas-wrap{
          position: fixed;
          left: 8px;
          bottom: calc(45px + env(safe-area-inset-bottom));
          width: 60px;
          height: 130px;
          display:flex;
          align-items:flex-end;
          justify-content:center;
          overflow: visible;
          z-index: 2147483647;
          pointer-events: none;
          -webkit-transform: translateZ(0);
          transform: translateZ(0);
        }
        .logo-bas-wrap img{
          height: 34px;
          width: 111px;
          object-fit: contain;
          display:block;
          transform: rotate(90deg);
          transform-origin: center center;
        }
      `}</style>

      <Neige />
      <div className="planif-login-root">
        <div className="panneau-marque">
          <div className="contenu-marque">
            <h1>Planificateur d&apos;activités</h1>

            <div className="beneficies">
              <div className="item">Conception d&apos;activités complètes</div>
              <div className="item">Horaire créé en quelques clics</div>
              <div className="item">Contenu pédagogique prêt à imprimer</div>
              <div className="item">Un outil simple et efficace pour rentabiliser votre temps</div>
            </div>
          </div>
        </div>

        <div className="panneau-form">
          <div className="carte">
            <div className="titre-connexion">
              <h2>{mode === "login" ? "Connexion à" : "Inscription à"}</h2>
              <img src="/planif-logo-vert-sauge.png" alt="PLANIF" className="logo-titre" />
            </div>
            <div className="sous-titre">
              {mode === "login"
                ? "Votre allié pour des journées éducatives bien pensées."
                : "Vos données seront sauvegardées pour vous seule."}
            </div>

            <form onSubmit={handleSubmit}>
              <div className="champ">
                <label>Courriel</label>
                <input
                  type="email"
                  required
                  placeholder="nom@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="champ">
                <label>Mot de passe</label>
                <ChampMotDePasse
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {mode === "signup" && (
                <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
                  <label htmlFor="precision-inscription">Laissez ce champ vide</label>
                  <input id="precision-inscription" name="precision_inscription" type="text" tabIndex={-1} autoComplete="off" value={piege} onChange={(e) => setPiege(e.target.value)} />
                </div>
              )}

              {mode === "login" && (
                <div className="ligne-oubli">
                  <button type="button" onClick={handleForgotPassword} disabled={loading || !email}>
                    Mot de passe oublié ?
                  </button>
                </div>
              )}

              {error && <p className="msg-erreur">{error}</p>}
              {message && <p className="msg-succes">{message}</p>}

              {CLE_TURNSTILE && (
                <Turnstile
                  essai={essai}
                  onJeton={setJeton}
                  onPanne={() => setError("La vérification anti-robots ne s'affiche pas. Rechargez la page ou écrivez-nous à planif.net@gmail.com.")}
                />
              )}

              <button type="submit" className="btn-connexion" disabled={loading}>
                {loading ? "..." : mode === "login" ? "Se connecter" : "Créer mon compte"}
              </button>
            </form>

            <div className="creer-compte">
              {mode === "login" ? (
                <>Pas encore de compte ?{" "}
                  <button type="button" onClick={() => { setMode("signup"); setError(""); setMessage(""); }}>
                    Créez-en un
                  </button>
                </>
              ) : (
                <>Déjà un compte ?{" "}
                  <button type="button" onClick={() => { setMode("login"); setError(""); setMessage(""); }}>
                    Connectez-vous
                  </button>
                </>
              )}
            </div>

            <div style={{ textAlign: "center", marginTop: 20, fontSize: 12, color: "#B3A990" }}>
              <a href="/a-propos" style={{ color: "#B3A990", textDecoration: "underline", margin: "0 6px" }}>À propos</a>
              ·
              <a href="/politique-confidentialite" style={{ color: "#B3A990", textDecoration: "underline", margin: "0 6px" }}>Politique de confidentialité</a>
              ·
              <a href="/conditions-utilisation" style={{ color: "#B3A990", textDecoration: "underline", margin: "0 6px" }}>Conditions d'utilisation</a>
            </div>
          </div>
        </div>

        <div className="logo-bas-wrap">
          <img src="/planif-logo-vert-sauge.png" alt="PLANIF" />
        </div>
      </div>
    </>
  );
}
