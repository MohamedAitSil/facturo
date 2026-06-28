// ============================================================
// calculFacture.js — Moteur de calcul des factures
// Ce fichier contient les 4 méthodes de calcul disponibles.
// Chaque fonction prend des lignes d'articles en entrée
// et retourne les totaux calculés.
// ============================================================

// ===========================================================
// MÉTHODE 1 : HT + TVA uniforme (taux fixe 20%)
// Formule :
//   Total HT  = somme(quantite × prixUnitaire)
//   TVA       = Total HT × 20%
//   Total TTC = Total HT + TVA
// ===========================================================
export const calculerMethode1 = (lignes) => {
  // Calculer le total HT en additionnant chaque ligne
  const totalHT = lignes.reduce((somme, ligne) => {
    return somme + ligne.quantite * ligne.prixUnitaire;
  }, 0);

  // TVA fixe à 20%
  const tauxTVA = 0.20;
  const tva = totalHT * tauxTVA;
  const totalTTC = totalHT + tva;

  return {
    methode: "methode1",
    totalHT: arrondir(totalHT),
    tva: arrondir(tva),
    tauxTVA: 20,
    remise: 0,
    remiseGlobale: 0,
    totalTTC: arrondir(totalTTC)
  };
};

// ===========================================================
// MÉTHODE 2 : Remise par ligne
// Chaque ligne peut avoir sa propre remise en pourcentage.
// Formule par ligne :
//   Sous-total = quantite × prixUnitaire
//   Montant remise = Sous-total × (remise% / 100)
//   Total ligne = Sous-total - Montant remise
// Total général = somme des totaux lignes + TVA 20%
// ===========================================================
export const calculerMethode2 = (lignes) => {
  // Calculer le détail de chaque ligne avec remise
  const lignesCalculees = lignes.map((ligne) => {
    const sousTotal = ligne.quantite * ligne.prixUnitaire;
    const remisePourcent = ligne.remiseLigne || 0;
    const montantRemise = sousTotal * (remisePourcent / 100);
    const totalLigne = sousTotal - montantRemise;

    return {
      ...ligne,
      sousTotal: arrondir(sousTotal),
      montantRemise: arrondir(montantRemise),
      totalLigne: arrondir(totalLigne)
    };
  });

  // Total HT après remises sur lignes
  const totalHT = lignesCalculees.reduce((s, l) => s + l.totalLigne, 0);
  const tva = totalHT * 0.20;
  const totalTTC = totalHT + tva;

  return {
    methode: "methode2",
    lignesCalculees,
    totalHT: arrondir(totalHT),
    tva: arrondir(tva),
    tauxTVA: 20,
    remise: 0,
    remiseGlobale: 0,
    totalTTC: arrondir(totalTTC)
  };
};

// ===========================================================
// MÉTHODE 3 : Remise globale sur le total
// Une remise unique appliquée sur l'ensemble du total HT.
// Formule :
//   Total HT brut = somme(quantite × prixUnitaire)
//   Remise        = Total HT × remiseGlobale%
//   Total HT net  = Total HT - Remise
//   TVA           = Total HT net × 20%
//   Total TTC     = Total HT net + TVA
// ===========================================================
export const calculerMethode3 = (lignes, remiseGlobalePourcent = 0) => {
  // Total brut sans remise
  const totalHTBrut = lignes.reduce((somme, ligne) => {
    return somme + ligne.quantite * ligne.prixUnitaire;
  }, 0);

  // Calcul de la remise globale
  const montantRemise = totalHTBrut * (remiseGlobalePourcent / 100);
  const totalHTNet = totalHTBrut - montantRemise;

  const tva = totalHTNet * 0.20;
  const totalTTC = totalHTNet + tva;

  return {
    methode: "methode3",
    totalHTBrut: arrondir(totalHTBrut),
    remiseGlobale: remiseGlobalePourcent,
    remise: arrondir(montantRemise),
    totalHT: arrondir(totalHTNet),
    tva: arrondir(tva),
    tauxTVA: 20,
    totalTTC: arrondir(totalTTC)
  };
};

// ===========================================================
// MÉTHODE 4 : TVA par catégorie
// Chaque article a sa propre TVA selon sa catégorie :
//   - Informatique : 20%
//   - Services     : 10%
//   - Formation    : 0%
// Le taux TVA vient de l'objet categorie passé avec chaque ligne.
// ===========================================================
export const calculerMethode4 = (lignes, categories = []) => {
  // Créer un dictionnaire des catégories pour un accès rapide
  const dictCategories = {};
  categories.forEach((cat) => {
    dictCategories[cat.id] = cat;
  });

  let totalHT = 0;
  let totalTVA = 0;

  // Calculer chaque ligne avec sa TVA spécifique
  const lignesCalculees = lignes.map((ligne) => {
    const sousTotal = ligne.quantite * ligne.prixUnitaire;

    // Trouver la TVA de la catégorie de cet article
    const categorie = dictCategories[ligne.categorieId];
    const tauxTVA = categorie ? categorie.tauxTVA : 20;

    const tveLigne = sousTotal * (tauxTVA / 100);

    totalHT += sousTotal;
    totalTVA += tveLigne;

    return {
      ...ligne,
      sousTotal: arrondir(sousTotal),
      tauxTVALigne: tauxTVA,
      tveLigne: arrondir(tveLigne),
      totalLigne: arrondir(sousTotal + tveLigne)
    };
  });

  const totalTTC = totalHT + totalTVA;

  return {
    methode: "methode4",
    lignesCalculees,
    totalHT: arrondir(totalHT),
    tva: arrondir(totalTVA),
    remise: 0,
    remiseGlobale: 0,
    totalTTC: arrondir(totalTTC)
  };
};

// ----------------------------------------------------------
// Fonction utilitaire : arrondir à 2 décimales
// Évite les problèmes de virgule flottante (ex: 0.1 + 0.2)
// ----------------------------------------------------------
const arrondir = (valeur) => {
  return Math.round(valeur * 100) / 100;
};

// ----------------------------------------------------------
// Fonction principale : dispatcher vers la bonne méthode
// Selon le choix de méthode, appelle la bonne fonction.
// ----------------------------------------------------------
export const calculerFacture = (lignes, methode, options = {}) => {
  switch (methode) {
    case "methode1":
      return calculerMethode1(lignes);
    case "methode2":
      return calculerMethode2(lignes);
    case "methode3":
      return calculerMethode3(lignes, options.remiseGlobale || 0);
    case "methode4":
      return calculerMethode4(lignes, options.categories || []);
    default:
      return calculerMethode1(lignes);
  }
};
