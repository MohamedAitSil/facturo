// ============================================================
// GraphiqueMensuel.jsx — Graphique des factures par mois
// Utilise la bibliothèque Recharts pour afficher un graphique
// en barres des montants facturés par mois.
// Les données viennent directement des vraies factures Firebase.
// ============================================================

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";
import { Card, CardContent, Typography } from "@mui/material";

// ----------------------------------------------------------
// Props :
//   - factures : tableau de toutes les factures Firebase
// ----------------------------------------------------------
const GraphiqueMensuel = ({ factures = [] }) => {
  // Noms des mois en français, utilisés pour afficher l'axe X
  const MOIS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun",
                 "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];

  // Construire les données du graphique à partir des vraies factures
  // On calcule le montant total par mois pour l'année courante
  const construireDonnees = () => {
    const anneeActuelle = new Date().getFullYear();

    // Initialiser un tableau de 12 mois avec montant à 0
    const donneesMois = MOIS.map((nom, index) => ({
      mois: nom,
      "Total TTC": 0,
      "Montant payé": 0
    }));

    // Parcourir chaque facture et ajouter son montant au bon mois
    factures.forEach((facture) => {
      const dateCreation = new Date(facture.dateCreation);
      const anneeFacture = dateCreation.getFullYear();
      const moisFacture = dateCreation.getMonth(); // 0-11

      // Ne garder que les factures de l'année courante
      if (anneeFacture === anneeActuelle) {
        donneesMois[moisFacture]["Total TTC"] += facture.totalTTC || 0;

        // Montant payé : seulement les factures avec statut "payee"
        if (facture.statut === "payee") {
          donneesMois[moisFacture]["Montant payé"] += facture.totalTTC || 0;
        }
      }
    });

    // Arrondir les valeurs pour l'affichage
    return donneesMois.map((d) => ({
      ...d,
      "Total TTC": Math.round(d["Total TTC"]),
      "Montant payé": Math.round(d["Montant payé"])
    }));
  };

  const donnees = construireDonnees();

  // Formater les valeurs sur l'axe Y (ex: 15000 → "15 k")
  const formaterAxeY = (valeur) => {
    if (valeur >= 1000) return `${(valeur / 1000).toFixed(0)}k`;
    return valeur.toString();
  };

  return (
    <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          Evolution mensuelle — {new Date().getFullYear()}
        </Typography>

        {/* Graphique en barres avec Recharts */}
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={donnees} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            {/* Grille de fond */}
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />

            {/* Axe X : noms des mois */}
            <XAxis dataKey="mois" tick={{ fontSize: 12 }} />

            {/* Axe Y : montants */}
            <YAxis tick={{ fontSize: 12 }} tickFormatter={formaterAxeY} />

            {/* Info-bulle au survol */}
            <Tooltip
              formatter={(valeur, nom) => [`${valeur.toLocaleString("fr-FR")} MAD`, nom]}
            />

            <Legend />

            {/* Barre bleue : total facturé */}
            <Bar dataKey="Total TTC" fill="#1976d2" radius={[3, 3, 0, 0]} />

            {/* Barre verte : montant effectivement payé */}
            <Bar dataKey="Montant payé" fill="#2e7d32" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default GraphiqueMensuel;
