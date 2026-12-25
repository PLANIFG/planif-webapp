// Permet d'ajouter PLANIF à l'écran d'accueil du téléphone, comme une application.
export default function manifest() {
  return {
    id: "/",
    name: "PLANIF",
    short_name: "PLANIF",
    description: "Votre planificateur d'activités en service de garde.",
    lang: "fr-CA",
    start_url: "/",
    display: "standalone",
    background_color: "#E1E9D8",
    theme_color: "#E1E9D8",
    icons: [
      { src: "/app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
