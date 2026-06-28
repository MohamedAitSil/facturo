// ============================================================
// jsonService.js — Service Firebase (remplace JSON Server)
// Ce fichier gere les memes donnees (Articles, Categories,
// Parametres) mais via Firebase Realtime Database, pour que
// le site fonctionne en ligne sans serveur local.
// Les noms de fonctions sont identiques a l'ancienne version,
// donc aucun autre fichier du projet n'a besoin d'etre modifie.
// ============================================================

import {
  ref,
  get,
  set,
  push,
  update,
  remove
} from "firebase/database";
import { database } from "../firebase";

// ===========================================================
// SECTION ARTICLES
// ===========================================================

export const getArticles = async () => {
  const refArticles = ref(database, "articles");
  const snapshot = await get(refArticles);
  if (!snapshot.exists()) return [];
  const donnees = snapshot.val();
  return Object.keys(donnees).map((cle) => ({ id: cle, ...donnees[cle] }));
};

export const getArticlesActifs = async () => {
  const tous = await getArticles();
  return tous.filter((a) => a.actif === true);
};

export const getArticleParId = async (id) => {
  const refArticle = ref(database, `articles/${id}`);
  const snapshot = await get(refArticle);
  if (!snapshot.exists()) return null;
  return { id, ...snapshot.val() };
};

export const ajouterArticle = async (donnees) => {
  const refArticles = ref(database, "articles");
  const nouvelleRef = await push(refArticles, {
    ...donnees,
    actif: true
  });
  return { id: nouvelleRef.key, ...donnees, actif: true };
};

export const modifierArticle = async (id, donnees) => {
  const refArticle = ref(database, `articles/${id}`);
  await update(refArticle, donnees);
  return { id, ...donnees };
};

export const supprimerArticle = async (id) => {
  const refArticle = ref(database, `articles/${id}`);
  await remove(refArticle);
};

// ===========================================================
// SECTION CATEGORIES
// ===========================================================

export const getCategories = async () => {
  const refCategories = ref(database, "categories");
  const snapshot = await get(refCategories);
  if (!snapshot.exists()) return [];
  const donnees = snapshot.val();
  return Object.keys(donnees).map((cle) => ({ id: cle, ...donnees[cle] }));
};

export const getCategorieParId = async (id) => {
  const refCategorie = ref(database, `categories/${id}`);
  const snapshot = await get(refCategorie);
  if (!snapshot.exists()) return null;
  return { id, ...snapshot.val() };
};

export const ajouterCategorie = async (donnees) => {
  const refCategories = ref(database, "categories");
  const nouvelleRef = await push(refCategories, donnees);
  return { id: nouvelleRef.key, ...donnees };
};

export const modifierCategorie = async (id, donnees) => {
  const refCategorie = ref(database, `categories/${id}`);
  await update(refCategorie, donnees);
  return { id, ...donnees };
};

export const supprimerCategorie = async (id) => {
  const refCategorie = ref(database, `categories/${id}`);
  await remove(refCategorie);
};

// ===========================================================
// SECTION PARAMETRES
// ===========================================================

export const getParametres = async () => {
  const refParametres = ref(database, "parametres/config");
  const snapshot = await get(refParametres);
  if (!snapshot.exists()) return null;
  return { id: "config", ...snapshot.val() };
};

export const modifierParametres = async (donnees) => {
  const refParametres = ref(database, "parametres/config");
  await set(refParametres, donnees);
  return { id: "config", ...donnees };
};
