// ============================================================
// formatters.js — Fonctions de formatage
// Utilisées dans toute l'application pour afficher
// les dates, montants et statuts de manière cohérente.
// ============================================================

// Formater un montant en MAD
export const formaterMontant = (valeur) => {
  if (valeur === undefined || valeur === null) return "0,00 MAD";
  return new Intl.NumberFormat("fr-MA", {
    style: "currency",
    currency: "MAD",
    minimumFractionDigits: 2
  }).format(valeur);
};

// Formater une date ISO en format français (DD/MM/YYYY)
export const formaterDate = (dateISO) => {
  if (!dateISO) return "—";
  return new Date(dateISO).toLocaleDateString("fr-FR");
};

// Formater une date ISO en format long (ex: 16 juin 2026)
export const formaterDateLongue = (dateISO) => {
  if (!dateISO) return "—";
  return new Date(dateISO).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
};

// Retourner le label français du statut d'une facture
export const getLabelStatut = (statut) => {
  switch (statut) {
    case "en_attente": return "En attente";
    case "payee": return "Payée";
    case "rejetee": return "Rejetée";
    default: return "Inconnu";
  }
};

// Retourner la couleur MUI pour le badge de statut
export const getCouleurStatut = (statut) => {
  switch (statut) {
    case "payee": return "success";
    case "rejetee": return "error";
    case "en_attente": return "warning";
    default: return "default";
  }
};

// Retourner le label du type de virement
export const getLabelVirement = (type) => {
  switch (type) {
    case "virement_bancaire": return "Virement bancaire";
    case "cheque": return "Chèque";
    case "especes": return "Espèces";
    case "carte": return "Carte bancaire";
    default: return type || "Non spécifié";
  }
};

// Retourner le label de la méthode de calcul
export const getLabelMethode = (methode) => {
  switch (methode) {
    case "methode1": return "HT + TVA (20%)";
    case "methode2": return "Remise par ligne";
    case "methode3": return "Remise globale";
    case "methode4": return "TVA par catégorie";
    default: return methode;
  }
};
