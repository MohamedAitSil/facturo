// ============================================================
// AppRoutes.jsx — Définition de toutes les routes
// Ce fichier centralise la configuration du routeur.
// Chaque route est protégée selon le rôle requis.
// ============================================================

import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";

// Pages publiques
import LoginPage from "../pages/LoginPage";

// Pages utilisateur (comptable)
import DashboardPage from "../pages/user/DashboardPage";
import ClientsPage from "../pages/user/ClientsPage";
import ClientFormPage from "../pages/user/ClientFormPage";
import FacturesPage from "../pages/user/FacturesPage";
import FactureFormPage from "../pages/user/FactureFormPage";
import FactureDetailPage from "../pages/user/FactureDetailPage";
import PaiementsPage from "../pages/user/PaiementsPage";

// Pages administrateur
import AdminDashboardPage from "../pages/admin/AdminDashboardPage";
import ArticlesPage from "../pages/admin/ArticlesPage";
import CategoriesPage from "../pages/admin/CategoriesPage";
import ValidationPage from "../pages/admin/ValidationPage";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Route publique : page de connexion */}
      <Route path="/login" element={<LoginPage />} />

      {/* Routes utilisateur — accessibles à tout utilisateur connecté */}
      <Route
        path="/dashboard"
        element={<ProtectedRoute><DashboardPage /></ProtectedRoute>}
      />
      <Route
        path="/clients"
        element={<ProtectedRoute><ClientsPage /></ProtectedRoute>}
      />
      <Route
        path="/clients/nouveau"
        element={<ProtectedRoute><ClientFormPage /></ProtectedRoute>}
      />
      <Route
        path="/clients/:id/modifier"
        element={<ProtectedRoute><ClientFormPage /></ProtectedRoute>}
      />
      <Route
        path="/factures"
        element={<ProtectedRoute><FacturesPage /></ProtectedRoute>}
      />
      <Route
        path="/factures/nouvelle"
        element={<ProtectedRoute><FactureFormPage /></ProtectedRoute>}
      />
      <Route
        path="/factures/:id"
        element={<ProtectedRoute><FactureDetailPage /></ProtectedRoute>}
      />
      <Route
        path="/paiements"
        element={<ProtectedRoute><PaiementsPage /></ProtectedRoute>}
      />

      {/* Routes administrateur — accessibles uniquement aux admins */}
      <Route
        path="/admin/dashboard"
        element={<ProtectedRoute roleRequis="admin"><AdminDashboardPage /></ProtectedRoute>}
      />
      <Route
        path="/admin/articles"
        element={<ProtectedRoute roleRequis="admin"><ArticlesPage /></ProtectedRoute>}
      />
      <Route
        path="/admin/categories"
        element={<ProtectedRoute roleRequis="admin"><CategoriesPage /></ProtectedRoute>}
      />
      <Route
        path="/admin/validation"
        element={<ProtectedRoute roleRequis="admin"><ValidationPage /></ProtectedRoute>}
      />

      {/* Route par défaut : rediriger vers login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Route inconnue : rediriger vers login */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
