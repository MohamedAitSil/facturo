// ============================================================
// jsonService.js — Service JSON Server
// Ce fichier gère les appels vers JSON Server (port 3001).
// JSON Server simule une vraie API REST.
// On utilise axios pour faire les requêtes HTTP.
// Données gérées : Articles, Catégories, Paramètres
// ============================================================

import axios from "axios";

// URL de base de JSON Server (lancé avec : npx json-server db.json --port 3001)
const BASE_URL = "http://localhost:3001";

// Instance axios avec l'URL de base configurée
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// ===========================================================
// SECTION ARTICLES
// ===========================================================

// ----------------------------------------------------------
// Récupérer tous les articles
// GET /articles
// ----------------------------------------------------------
export const getArticles = async () => {
  const reponse = await api.get("/articles");
  return reponse.data;
};

// ----------------------------------------------------------
// Récupérer uniquement les articles actifs
// ----------------------------------------------------------
export const getArticlesActifs = async () => {
  const reponse = await api.get("/articles?actif=true");
  return reponse.data;
};

// ----------------------------------------------------------
// Récupérer un article par son id
// GET /articles/:id
// ----------------------------------------------------------
export const getArticleParId = async (id) => {
  const reponse = await api.get(`/articles/${id}`);
  return reponse.data;
};

// ----------------------------------------------------------
// Ajouter un nouvel article
// POST /articles
// ----------------------------------------------------------
export const ajouterArticle = async (donnees) => {
  const reponse = await api.post("/articles", {
    ...donnees,
    actif: true
  });
  return reponse.data;
};

// ----------------------------------------------------------
// Modifier un article existant
// PUT /articles/:id  (remplace tout l'objet)
// ----------------------------------------------------------
export const modifierArticle = async (id, donnees) => {
  const reponse = await api.put(`/articles/${id}`, donnees);
  return reponse.data;
};

// ----------------------------------------------------------
// Supprimer un article
// DELETE /articles/:id
// ----------------------------------------------------------
export const supprimerArticle = async (id) => {
  await api.delete(`/articles/${id}`);
};

// ===========================================================
// SECTION CATÉGORIES
// ===========================================================

// ----------------------------------------------------------
// Récupérer toutes les catégories
// GET /categories
// ----------------------------------------------------------
export const getCategories = async () => {
  const reponse = await api.get("/categories");
  return reponse.data;
};

// ----------------------------------------------------------
// Récupérer une catégorie par son id
// ----------------------------------------------------------
export const getCategorieParId = async (id) => {
  const reponse = await api.get(`/categories/${id}`);
  return reponse.data;
};

// ----------------------------------------------------------
// Ajouter une nouvelle catégorie
// POST /categories
// ----------------------------------------------------------
export const ajouterCategorie = async (donnees) => {
  const reponse = await api.post("/categories", donnees);
  return reponse.data;
};

// ----------------------------------------------------------
// Modifier une catégorie
// PUT /categories/:id
// ----------------------------------------------------------
export const modifierCategorie = async (id, donnees) => {
  const reponse = await api.put(`/categories/${id}`, donnees);
  return reponse.data;
};

// ----------------------------------------------------------
// Supprimer une catégorie
// DELETE /categories/:id
// ----------------------------------------------------------
export const supprimerCategorie = async (id) => {
  await api.delete(`/categories/${id}`);
};

// ===========================================================
// SECTION PARAMÈTRES
// ===========================================================

// ----------------------------------------------------------
// Récupérer les paramètres de l'entreprise
// Il n'y a qu'un seul enregistrement avec id="config"
// ----------------------------------------------------------
export const getParametres = async () => {
  const reponse = await api.get("/parametres/config");
  return reponse.data;
};

// ----------------------------------------------------------
// Modifier les paramètres de l'entreprise
// PUT /parametres/config
// ----------------------------------------------------------
export const modifierParametres = async (donnees) => {
  const reponse = await api.put("/parametres/config", donnees);
  return reponse.data;
};
