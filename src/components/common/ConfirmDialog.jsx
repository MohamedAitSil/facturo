// ============================================================
// ConfirmDialog.jsx — Boite de dialogue de confirmation
// Affiché avant toute suppression pour éviter les erreurs.
// Utilisation :
//   <ConfirmDialog
//     ouvert={ouvert}
//     titre="Supprimer ce client ?"
//     message="Cette action est irréversible."
//     onConfirmer={handleSupprimer}
//     onAnnuler={() => setOuvert(false)}
//   />
// ============================================================

import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button
} from "@mui/material";

const ConfirmDialog = ({ ouvert, titre, message, onConfirmer, onAnnuler }) => {
  return (
    <Dialog open={ouvert} onClose={onAnnuler} maxWidth="xs" fullWidth>
      <DialogTitle>{titre}</DialogTitle>
      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onAnnuler} color="inherit">
          Annuler
        </Button>
        <Button onClick={onConfirmer} color="error" variant="contained">
          Confirmer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
