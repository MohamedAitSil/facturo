// ============================================================
// KpiCard.jsx — Carte d'indicateur de performance (KPI)
// Affiche un chiffre clé avec son label et une icône.
// Utilisé dans le tableau de bord admin et user.
// ============================================================

import React from "react";
import { Card, CardContent, Box, Typography } from "@mui/material";

// ----------------------------------------------------------
// Props :
//   - titre   : label du KPI (ex: "Total Factures")
//   - valeur  : chiffre affiché (ex: "42" ou "15 200 MAD")
//   - icone   : composant icône MUI
//   - couleur : couleur de fond de l'icône (ex: "#1976d2")
//   - sousTitre : texte secondaire optionnel
// ----------------------------------------------------------
const KpiCard = ({ titre, valeur, icone, couleur = "#1976d2", sousTitre }) => {
  return (
    <Card
      elevation={0}
      sx={{
        border: "1px solid #e0e0e0",
        borderRadius: 2,
        transition: "box-shadow 0.2s",
        "&:hover": { boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between">
          {/* Valeur et label */}
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {titre}
            </Typography>
            <Typography variant="h5" fontWeight={700} color="text.primary">
              {valeur}
            </Typography>
            {sousTitre && (
              <Typography variant="caption" color="text.secondary">
                {sousTitre}
              </Typography>
            )}
          </Box>

          {/* Icône dans un carré coloré */}
          <Box
            sx={{
              backgroundColor: `${couleur}18`,
              borderRadius: 2,
              p: 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: couleur
            }}
          >
            {icone}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default KpiCard;
