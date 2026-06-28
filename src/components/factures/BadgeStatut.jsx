// ============================================================
// BadgeStatut.jsx — Badge coloré pour le statut d'une facture
// Affiche un chip MUI avec la couleur correspondant au statut.
// ============================================================

import React from "react";
import { Chip } from "@mui/material";
import { getLabelStatut, getCouleurStatut } from "../../utils/formatters";

// Props : statut ("en_attente" | "payee" | "rejetee")
const BadgeStatut = ({ statut }) => {
  return (
    <Chip
      label={getLabelStatut(statut)}
      color={getCouleurStatut(statut)}
      size="small"
      sx={{ fontWeight: 500, fontSize: 12 }}
    />
  );
};

export default BadgeStatut;
