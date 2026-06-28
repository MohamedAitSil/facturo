// ============================================================
// NotificationContext.jsx — Contexte des notifications
// Gère les messages Snackbar affichés dans toute l'application.
// Utilisation : const { notifier } = useNotification();
//               notifier("Message", "success");
// ============================================================

import React, { createContext, useContext, useState } from "react";
import { Snackbar, Alert } from "@mui/material";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  // État de la notification courante
  const [notification, setNotification] = useState({
    ouverte: false,
    message: "",
    severite: "info" // info | success | warning | error
  });

  // Afficher une notification
  const notifier = (message, severite = "info") => {
    setNotification({ ouverte: true, message, severite });
  };

  // Fermer la notification
  const fermer = () => {
    setNotification((prev) => ({ ...prev, ouverte: false }));
  };

  return (
    <NotificationContext.Provider value={{ notifier }}>
      {children}

      {/* Snackbar global affiché en bas de l'écran */}
      <Snackbar
        open={notification.ouverte}
        autoHideDuration={4000}
        onClose={fermer}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={fermer}
          severity={notification.severite}
          variant="filled"
          sx={{ minWidth: 250 }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const contexte = useContext(NotificationContext);
  if (!contexte) {
    throw new Error("useNotification doit être dans NotificationProvider");
  }
  return contexte;
};
