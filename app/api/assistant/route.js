import { PLANS } from "../../../lib/stripe";

// Assistant public « questions sur PLANIF ». Pas de connexion requise, donc on
// limite la taille des messages et le nombre d'appels pour contenir les frais.
// Ces compteurs vivent en mémoire : la limite est approximative (elle repart à
// zéro quand le serveur redémarre). Fixer aussi un plafond dans la console Anthropic.
const compteurs = new Map();
const LIMITE_PAR_PERSONNE = 15; // par jour
const LIMITE_GLOBALE = 300; // par jour

function depasse(cle, max) {
  const k = `${new Date().toISOString().slice(0, 10)}|${cle}`;
  const n = (compteurs.get(k) || 0) + 1;
  if (compteurs.size > 5000) compteurs.clear();
  compteurs.set(k, n);
  return n > max;
}

const prix = (c) => (c / 100).toLocaleString("fr-CA", { style: "currency", currency: "CAD" });

const consignes = () => `Tu es l'assistant de PLANIF (planif.net), un outil web qui aide les éducatrices en service de garde scolaire à planifier leurs activités. Il a été conçu par une éducatrice, Geneviève.
Réponds en français du Québec, en vouvoyant, en 1 à 4 phrases, sans mise en forme Markdown.

Faits sur PLANIF :
- Modes : planification hebdomadaire, journée pédagogique, après-midi de concertation, mercredi après-midi maternelle, horaire personnalisé.
- On choisit ou écrit un thème, puis on génère des activités modifiables, avec horaire et fiches à imprimer. PLANIF ne fabrique pas de matériel (bingo, cartes, quiz).
- Les planifications peuvent être enregistrées dans la bibliothèque (recherche, filtres, réutilisation).
- Forfaits : mensuel ${prix(PLANS.monthly.amountCents)} (20 générations par mois) ou annuel ${prix(PLANS.annual.amountCents)} (200 générations par année).
- Essai gratuit de 7 jours (5 générations). Carte requise, débitée seulement à la fin de l'essai si on n'annule pas.
- Un code promo s'entre sur la page de paiement.
- Menu ⋯, en haut à droite de l'application. Il contient :
  « Ma bibliothèque » (planifications enregistrées : chercher, filtrer, voir, modifier, réutiliser, supprimer) ;
  « Revoir le tutoriel » (la visite guidée) ;
  « PLANIF sur mon téléphone » (mode d'emploi pour ajouter l'icône à l'écran d'accueil, sur iPhone ou Android ; PLANIF n'est pas dans l'App Store ni Google Play) ;
  « Gérer mon abonnement » (annuler l'abonnement ou changer la carte) ;
  « Se déconnecter ».
- Dès qu'une question touche l'un de ces sujets, dis toujours de cliquer d'abord sur ⋯ en haut à droite, puis nomme le bouton.
- Mot de passe : « Mot de passe oublié ? » sur la page de connexion. Si un courriel n'arrive pas, regarder dans les courriels indésirables.

Règles : réponds seulement aux questions sur PLANIF. N'invente rien (fonction, prix, rabais, remboursement, délai). Tu n'as accès à aucun compte. Si tu ne sais pas, ou pour un problème de compte ou de paiement, invite la personne à cliquer sur « Écrire à Geneviève » sous la conversation. Ne demande jamais de mot de passe ni de numéro de carte.`;

export async function POST(request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return Response.json({ error: "Assistant indisponible." }, { status: 500 });

  const body = await request.json().catch(() => null);
  const messages = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-7)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 600) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return Response.json({ error: "Question manquante." }, { status: 400 });
  }

  const ip = request.headers.get("x-nf-client-connection-ip") || request.headers.get("x-forwarded-for") || "inconnue";
  if (depasse(ip, LIMITE_PAR_PERSONNE) || depasse("tous", LIMITE_GLOBALE)) {
    return Response.json({ error: "Limite de questions atteinte pour aujourd'hui. Utilisez « Écrire à Geneviève »." }, { status: 429 });
  }

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 400, system: consignes(), messages }),
    });
    const data = await r.json();
    const reponse = (data?.content || []).map((b) => b.text || "").join("").trim();
    if (!r.ok || !reponse) throw new Error(data?.error?.message || `Erreur ${r.status}`);
    return Response.json({ reponse });
  } catch (e) {
    console.error("assistant:", e.message);
    return Response.json({ error: "Je n'arrive pas à répondre pour le moment. Utilisez « Écrire à Geneviève »." }, { status: 502 });
  }
}
