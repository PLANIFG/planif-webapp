// Répartit les activités retenues entre les groupes, plage par plage, pour que
// deux groupes ne soient jamais au même lieu en même temps quand c'est possible.
//
// 1) On cherche un horaire parfait : lieux tous différents à chaque plage, et
//    chaque groupe fait toutes les activités avant d'en refaire une.
// 2) Sinon, on évite d'abord les lieux en double, puis les répétitions.
const cleLieu = (l) => String(l || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function repartirRotations(activites, nbGroupes, nbPlages) {
  const n = activites.length;
  if (!n || !nbGroupes || !nbPlages) return Array.from({ length: nbPlages }, () => Array(nbGroupes).fill(null));
  const lieux = activites.map((a) => cleLieu(a.lieu));
  // Ordre d'essai : la rotation habituelle d'abord (A, B, C… décalée d'un cran).
  const ordre = (g, r) => Array.from({ length: n }, (_, k) => (g + r + k) % n);
  const enConflit = (ligne, a) => ligne.some((b) => b === a || (lieux[a] && lieux[b] === lieux[a]));

  const parfait = () => {
    const total = Array(n).fill(0); // pour n'oublier aucune activité retenue
    const faits = Array.from({ length: nbGroupes }, () => Array(n).fill(0));
    const plan = Array.from({ length: nbPlages }, () => []);
    let essais = 10000;
    const placer = (r, g) => {
      if (r === nbPlages) return true;
      if (g === nbGroupes) return placer(r + 1, 0);
      const min = Math.min(...faits[g]);
      for (const a of ordre(g, r).sort((x, y) => total[x] - total[y])) {
        if (--essais < 0) return false;
        if (faits[g][a] > min || enConflit(plan[r], a)) continue;
        plan[r].push(a); faits[g][a]++; total[a]++;
        if (placer(r, g + 1)) return true;
        plan[r].pop(); faits[g][a]--; total[a]--;
      }
      return false;
    };
    return placer(0, 0) ? plan : null;
  };

  const auMieux = () => {
    const total = Array(n).fill(0);
    const faits = Array.from({ length: nbGroupes }, () => Array(n).fill(0));
    const plan = [];
    for (let r = 0; r < nbPlages; r++) {
      let meilleur = null, meilleurCout = Infinity, essais = 10000;
      const explorer = (ligne, cout) => {
        if (cout >= meilleurCout || --essais < 0) return;
        const g = ligne.length;
        if (g === nbGroupes) { meilleur = ligne.slice(); meilleurCout = cout; return; }
        const min = Math.min(...faits[g]);
        const choix = ordre(g, r).map((a, rang) => ({
          a,
          c: (enConflit(ligne, a) ? 1000 : 0) + (faits[g][a] - min) * 20 + (r > 0 && plan[r - 1][g] === a ? 30 : 0) + total[a] * 2 + rang * 0.01,
        })).sort((x, y) => x.c - y.c);
        for (const { a, c } of choix) { ligne.push(a); explorer(ligne, cout + c); ligne.pop(); }
      };
      explorer([], 0);
      plan.push(meilleur);
      meilleur.forEach((a, g) => { faits[g][a]++; total[a]++; });
    }
    return plan;
  };

  return (parfait() || auMieux()).map((ligne) => ligne.map((a) => activites[a]));
}
