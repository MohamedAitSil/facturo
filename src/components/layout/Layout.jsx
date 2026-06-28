// ============================================================
// Layout.jsx — Structure principale de l'application
// Combine la Sidebar + Navbar + zone de contenu.
// Toutes les pages connectées utilisent ce layout.
// ============================================================

import React from "react";
import { Box } from "@mui/material";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

// ----------------------------------------------------------
// Props :
//   - children : le contenu de la page à afficher
//   - titre    : titre affiché dans la Navbar
// ----------------------------------------------------------
const Layout = ({ children, titre }) => {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh", backgroundColor: "#f4f6f8" }}>
      {/* Barre latérale de navigation */}
      <Sidebar />

      {/* Zone principale : Navbar + contenu */}
      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
        {/* Barre supérieure avec titre et menu utilisateur */}
        <Navbar titre={titre} />

        {/* Espace sous la Navbar (hauteur fixe de 64px) */}
        <Box sx={{ mt: "64px", p: 3, flexGrow: 1 }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;
