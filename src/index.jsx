// ============================================================
// index.js — Point d'entrée React
// Monte l'application dans la div #root du fichier public/index.html
// ============================================================

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Monter l'application React dans le DOM
const racine = ReactDOM.createRoot(document.getElementById("root"));
racine.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
