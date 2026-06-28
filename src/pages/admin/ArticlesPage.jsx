// ============================================================
// ArticlesPage.jsx — Gestion des articles (CRUD Admin)
// Permet à l'admin de créer, modifier et supprimer des articles.
// Les articles sont stockés dans JSON Server.
// ============================================================

import React, { useState, useEffect } from "react";
import {
  getArticles,
  getCategories,
  ajouterArticle,
  modifierArticle,
  supprimerArticle
} from "../../services/jsonService";
import { useNotification } from "../../contexts/NotificationContext";
import Layout from "../../components/layout/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import {
  Box, Button, Card, CardContent, Table, TableBody, TableCell,
  TableHead, TableRow, Typography, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, FormControl, InputLabel,
  Select, MenuItem, Chip, Tooltip
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const ArticlesPage = () => {
  const { notifier } = useNotification();

  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [chargement, setChargement] = useState(true);

  // État du dialog de création/modification
  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [articleEnEdition, setArticleEnEdition] = useState(null); // null = ajout
  const [formulaire, setFormulaire] = useState({
    designation: "", prixUnitaire: "", unite: "pièce", categorieId: "", actif: true
  });

  // État du dialog de confirmation de suppression
  const [confirmOuvert, setConfirmOuvert] = useState(false);
  const [articleASupprimer, setArticleASupprimer] = useState(null);

  useEffect(() => {
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    try {
      const [a, c] = await Promise.all([getArticles(), getCategories()]);
      setArticles(a);
      setCategories(c);
    } catch (err) {
      notifier("Erreur lors du chargement", "error");
    } finally {
      setChargement(false);
    }
  };

  // Ouvrir le dialog pour ajouter
  const ouvrirAjout = () => {
    setArticleEnEdition(null);
    setFormulaire({ designation: "", prixUnitaire: "", unite: "pièce", categorieId: "", actif: true });
    setDialogOuvert(true);
  };

  // Ouvrir le dialog pour modifier
  const ouvrirModification = (article) => {
    setArticleEnEdition(article);
    setFormulaire({
      designation: article.designation,
      prixUnitaire: article.prixUnitaire,
      unite: article.unite,
      categorieId: article.categorieId,
      actif: article.actif
    });
    setDialogOuvert(true);
  };

  // Sauvegarder (ajout ou modification)
  const handleSauvegarder = async () => {
    if (!formulaire.designation || !formulaire.prixUnitaire || !formulaire.categorieId) {
      notifier("Remplissez tous les champs obligatoires", "warning");
      return;
    }
    try {
      const donnees = {
        ...formulaire,
        prixUnitaire: Number(formulaire.prixUnitaire)
      };
      if (articleEnEdition) {
        await modifierArticle(articleEnEdition.id, donnees);
        notifier("Article modifié avec succès", "success");
      } else {
        await ajouterArticle(donnees);
        notifier("Article ajouté avec succès", "success");
      }
      setDialogOuvert(false);
      chargerDonnees();
    } catch (err) {
      notifier("Erreur lors de la sauvegarde", "error");
    }
  };

  // Demander confirmation de suppression
  const demanderSuppression = (article) => {
    setArticleASupprimer(article);
    setConfirmOuvert(true);
  };

  const confirmerSuppression = async () => {
    try {
      await supprimerArticle(articleASupprimer.id);
      notifier("Article supprimé", "success");
      chargerDonnees();
    } catch (err) {
      notifier("Erreur lors de la suppression", "error");
    } finally {
      setConfirmOuvert(false);
    }
  };

  // Trouver le nom d'une catégorie par son id
  const getNomCategorie = (id) => {
    const cat = categories.find((c) => c.id === id);
    return cat ? cat.nom : "—";
  };

  if (chargement) return <Layout titre="Articles"><LoadingSpinner /></Layout>;

  return (
    <Layout titre="Gestion des articles">
      <Box display="flex" justifyContent="flex-end" mb={3}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={ouvrirAjout}>
          Nouvel article
        </Button>
      </Box>

      <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
        <CardContent sx={{ p: 0 }}>
          <Table>
            <TableHead sx={{ backgroundColor: "#f9fafb" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Désignation</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Catégorie</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Prix unitaire</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Unité</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {articles.map((article) => (
                <TableRow key={article.id} hover>
                  <TableCell>{article.designation}</TableCell>
                  <TableCell>{getNomCategorie(article.categorieId)}</TableCell>
                  <TableCell>{article.prixUnitaire?.toLocaleString("fr-FR")} MAD</TableCell>
                  <TableCell>{article.unite}</TableCell>
                  <TableCell>
                    <Chip
                      label={article.actif ? "Actif" : "Inactif"}
                      color={article.actif ? "success" : "default"}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Modifier">
                      <IconButton size="small" color="info" onClick={() => ouvrirModification(article)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Supprimer">
                      <IconButton size="small" color="error" onClick={() => demanderSuppression(article)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog d'ajout/modification */}
      <Dialog open={dialogOuvert} onClose={() => setDialogOuvert(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {articleEnEdition ? "Modifier l'article" : "Nouvel article"}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} pt={1}>
            <TextField
              label="Désignation *"
              value={formulaire.designation}
              onChange={(e) => setFormulaire({ ...formulaire, designation: e.target.value })}
              fullWidth
              size="small"
            />
            <TextField
              label="Prix unitaire (MAD) *"
              type="number"
              value={formulaire.prixUnitaire}
              onChange={(e) => setFormulaire({ ...formulaire, prixUnitaire: e.target.value })}
              fullWidth
              size="small"
            />
            <TextField
              label="Unité"
              value={formulaire.unite}
              onChange={(e) => setFormulaire({ ...formulaire, unite: e.target.value })}
              fullWidth
              size="small"
            />
            <FormControl fullWidth size="small">
              <InputLabel>Catégorie *</InputLabel>
              <Select
                value={formulaire.categorieId}
                onChange={(e) => setFormulaire({ ...formulaire, categorieId: e.target.value })}
                label="Catégorie *"
              >
                {categories.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.nom} (TVA {c.tauxTVA}%)
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOuvert(false)} color="inherit">Annuler</Button>
          <Button onClick={handleSauvegarder} variant="contained">
            {articleEnEdition ? "Enregistrer" : "Ajouter"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        ouvert={confirmOuvert}
        titre="Supprimer cet article ?"
        message={`"${articleASupprimer?.designation}" sera supprimé définitivement.`}
        onConfirmer={confirmerSuppression}
        onAnnuler={() => setConfirmOuvert(false)}
      />
    </Layout>
  );
};

export default ArticlesPage;
