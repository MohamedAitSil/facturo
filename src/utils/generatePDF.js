// ============================================================
// generatePDF.js — Génération de factures PDF avec jsPDF
// Ce fichier crée un document PDF professionnel contenant :
// - En-tête avec informations entreprise
// - Informations client
// - Tableau des articles
// - Récapitulatif des totaux
// - Zone de signature
// ============================================================

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// ----------------------------------------------------------
// Fonction principale : genererPDFFacture
// Paramètres :
//   - facture    : objet complet de la facture
//   - client     : objet du client
//   - parametres : paramètres de l'entreprise (nom, adresse, etc.)
// ----------------------------------------------------------
export const genererPDFFacture = (facture, client, parametres) => {
  // Créer un nouveau document PDF au format A4
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margeGauche = 15;
  const margeDroite = pageWidth - 15;

  // --------------------------------------------------------
  // EN-TÊTE : Informations entreprise (côté gauche)
  // --------------------------------------------------------
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(33, 33, 33);
  doc.text(parametres.nomEntreprise || "Facturo SARL", margeGauche, 25);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  doc.text(parametres.adresse || "", margeGauche, 32);
  doc.text(`Tél : ${parametres.telephone || ""}`, margeGauche, 37);
  doc.text(`Email : ${parametres.email || ""}`, margeGauche, 42);
  doc.text(`ICE : ${parametres.ice || ""}`, margeGauche, 47);

  // --------------------------------------------------------
  // EN-TÊTE : Titre FACTURE (côté droit)
  // --------------------------------------------------------
  doc.setFontSize(28);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(25, 118, 210);
  doc.text("FACTURE", margeDroite, 25, { align: "right" });

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(33, 33, 33);
  doc.text(`N° : ${facture.numero || ""}`, margeDroite, 33, { align: "right" });
  doc.text(
    `Date : ${formaterDate(facture.dateCreation)}`,
    margeDroite,
    39,
    { align: "right" }
  );
  if (facture.dateEcheance) {
    doc.text(
      `Echéance : ${formaterDate(facture.dateEcheance)}`,
      margeDroite,
      45,
      { align: "right" }
    );
  }

  // Ligne séparatrice
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(margeGauche, 55, margeDroite, 55);

  // --------------------------------------------------------
  // INFORMATIONS CLIENT
  // --------------------------------------------------------
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(80, 80, 80);
  doc.text("FACTURER À :", margeGauche, 63);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(33, 33, 33);
  doc.text(client.nom || "", margeGauche, 70);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  if (client.adresse) doc.text(client.adresse, margeGauche, 76);
  if (client.email) doc.text(`Email : ${client.email}`, margeGauche, 82);
  if (client.telephone) doc.text(`Tél : ${client.telephone}`, margeGauche, 88);
  if (client.ice) doc.text(`ICE : ${client.ice}`, margeGauche, 94);

  // Badge statut (coin droit)
  const couleurStatut = getCouleurStatut(facture.statut);
  doc.setFillColor(...couleurStatut.fond);
  doc.setTextColor(...couleurStatut.texte);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  const labelStatut = getLabelStatut(facture.statut);
  doc.roundedRect(margeDroite - 35, 60, 35, 10, 2, 2, "F");
  doc.text(labelStatut, margeDroite - 17.5, 66.5, { align: "center" });

  // --------------------------------------------------------
  // TABLEAU DES ARTICLES
  // --------------------------------------------------------
  // Préparer les colonnes et lignes selon la méthode de calcul
  let colonnesFinales = ["Désignation", "Qté", "P.U. (MAD)", "Total (MAD)"];
  let lignesFinales = (facture.lignes || []).map((ligne) => [
    ligne.designation || "",
    ligne.quantite?.toString() || "1",
    formaterMontant(ligne.prixUnitaire),
    formaterMontant(ligne.quantite * ligne.prixUnitaire)
  ]);

  // Si méthode 2 : ajouter colonne remise par ligne
  if (
    facture.methodeCalcul === "methode2" &&
    facture.lignes?.some((l) => l.remiseLigne > 0)
  ) {
    colonnesFinales = ["Désignation", "Qté", "P.U.", "Remise %", "Total"];
    lignesFinales = (facture.lignes || []).map((ligne) => [
      ligne.designation || "",
      ligne.quantite?.toString() || "1",
      formaterMontant(ligne.prixUnitaire),
      `${ligne.remiseLigne || 0}%`,
      formaterMontant(
        ligne.quantite * ligne.prixUnitaire * (1 - (ligne.remiseLigne || 0) / 100)
      )
    ]);
  }

  // Générer le tableau avec jspdf-autotable
  autoTable(doc, {
    startY: 103,
    head: [colonnesFinales],
    body: lignesFinales,
    theme: "grid",
    headStyles: {
      fillColor: [25, 118, 210],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [50, 50, 50]
    },
    alternateRowStyles: {
      fillColor: [245, 248, 255]
    },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { halign: "center", cellWidth: 15 },
      2: { halign: "right", cellWidth: 30 },
      3: { halign: "right", cellWidth: 30 }
    },
    margin: { left: margeGauche, right: 15 }
  });

  // --------------------------------------------------------
  // RÉCAPITULATIF DES TOTAUX (après le tableau)
  // --------------------------------------------------------
  const posY = doc.lastAutoTable.finalY + 10;
  const xLabel = pageWidth - 90;
  const xValeur = margeDroite;

  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.setFont("helvetica", "normal");

  // Total HT
  doc.text("Total HT :", xLabel, posY);
  doc.text(`${formaterMontant(facture.totalHT)} MAD`, xValeur, posY, { align: "right" });

  let yActuel = posY + 7;

  // Remise globale si méthode 3
  if (facture.remiseGlobale > 0) {
    doc.setTextColor(200, 0, 0);
    doc.text(`Remise (${facture.remiseGlobale}%) :`, xLabel, yActuel);
    doc.text(`- ${formaterMontant(facture.remise)} MAD`, xValeur, yActuel, { align: "right" });
    doc.setTextColor(80, 80, 80);
    yActuel += 7;
  }

  // TVA
  doc.text(`TVA (${facture.tauxTVA || 20}%) :`, xLabel, yActuel);
  doc.text(`${formaterMontant(facture.tva)} MAD`, xValeur, yActuel, { align: "right" });
  yActuel += 3;

  // Ligne avant TTC
  doc.setDrawColor(25, 118, 210);
  doc.setLineWidth(0.5);
  doc.line(xLabel, yActuel + 2, margeDroite, yActuel + 2);
  yActuel += 7;

  // Total TTC
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(25, 118, 210);
  doc.text("TOTAL TTC :", xLabel, yActuel);
  doc.text(`${formaterMontant(facture.totalTTC)} MAD`, xValeur, yActuel, { align: "right" });

  // --------------------------------------------------------
  // INFORMATIONS PAIEMENT
  // --------------------------------------------------------
  const yPaiement = yActuel + 20;
  if (yPaiement < 250) {
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(33, 33, 33);
    doc.text("Informations de paiement :", margeGauche, yPaiement);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    doc.text(
      `Mode : ${getLabelVirement(facture.typeVirement)}`,
      margeGauche,
      yPaiement + 6
    );
    doc.text(
      parametres.conditionsPaiement || "Paiement à 30 jours",
      margeGauche,
      yPaiement + 12
    );
  }

  // --------------------------------------------------------
  // ZONE DE SIGNATURE
  // --------------------------------------------------------
  const ySignature = 250;
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(33, 33, 33);
  doc.text("Signature et cachet :", margeGauche, ySignature);
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.rect(margeGauche, ySignature + 3, 60, 25);

  doc.text("Signature client :", pageWidth / 2 + 10, ySignature);
  doc.rect(pageWidth / 2 + 10, ySignature + 3, 60, 25);

  // --------------------------------------------------------
  // PIED DE PAGE
  // --------------------------------------------------------
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(150, 150, 150);
  doc.text(
    "Document généré par Facturo — Merci de votre confiance",
    pageWidth / 2,
    285,
    { align: "center" }
  );

  // Télécharger le PDF
  doc.save(`${facture.numero || "facture"}.pdf`);
};

// ----------------------------------------------------------
// Fonctions utilitaires privées
// ----------------------------------------------------------

const formaterDate = (dateISO) => {
  if (!dateISO) return "";
  return new Date(dateISO).toLocaleDateString("fr-FR");
};

const formaterMontant = (valeur) => {
  if (valeur === undefined || valeur === null) return "0.00";
  return Number(valeur).toFixed(2);
};

const getCouleurStatut = (statut) => {
  switch (statut) {
    case "payee": return { fond: [46, 125, 50], texte: [255, 255, 255] };
    case "rejetee": return { fond: [198, 40, 40], texte: [255, 255, 255] };
    default: return { fond: [245, 124, 0], texte: [255, 255, 255] };
  }
};

const getLabelStatut = (statut) => {
  switch (statut) {
    case "payee": return "PAYÉE";
    case "rejetee": return "REJETÉE";
    default: return "EN ATTENTE";
  }
};

const getLabelVirement = (type) => {
  switch (type) {
    case "virement_bancaire": return "Virement bancaire";
    case "cheque": return "Chèque";
    case "especes": return "Espèces";
    case "carte": return "Carte bancaire";
    default: return type || "Non spécifié";
  }
};
