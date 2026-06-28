// ============================================================
// CategoriesPage.jsx — Gestion des catégories (CRUD Admin)
// Permet à l'admin de créer, modifier et supprimer des catégories.
// Chaque catégorie a un taux de TVA associé.
// Données stockées dans JSON Server.
// ============================================================

import React, { useState, useEffect } from "react";
import {
  getCategories,
  ajouterCategorie,
  modifierCategorie,
  supprimerCategorie
} from "../../services/jsonService";
import { useNotification } from "../../contexts/NotificationContext";
import Layout from "../../components/layout/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import {
  Box, Button, Card, CardContent, Table, TableBody, TableCell,
  TableHead, TableRow, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Tooltip
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

const CategoriesPage = () => {
  const { notifier } = useNotification();
  const [categories, setCategories] = useState([]);
  const [chargement, setChargement] = useState(true);

  const [dialogOuvert, setDialogOuvert] = useState(false);
  const [categorieEnEdition, setCategorieEnEdition] = useState(null);
  const [formulaire, setFormulaire] = useState({ nom: "", tauxTVA: "" });

  const [confirmOuvert, setConfirmOuvert] = useState(false);
  const [categorieASupprimer, setCategorieASupprimer] = useState(null);

  useEffect(() => {
    chargerCategories();
  }, []);

  const chargerCategories = async () => {
    try {
      const donnees = await getCategories();
      setCategories(donnees);
    } catch (err) {
      notifier("Erreur lors du chargement", "error");
    } finally {
      setChargement(false);
    }
  };

  const ouvrirAjout = () => {
    setCategorieEnEdition(null);
    setFormulaire({ nom: "", tauxTVA: "" });
    setDialogOuvert(true);
  };

  const ouvrirModification = (cat) => {
    setCategorieEnEdition(cat);
    setFormulaire({ nom: cat.nom, tauxTVA: cat.tauxTVA });
    setDialogOuvert(true);
  };

  const handleSauvegarder = async () => {
    if (!formulaire.nom || formulaire.tauxTVA === "") {
      notifier("Remplissez tous les champs", "warning");
      return;
    }
    try {
      const donnees = { nom: formulaire.nom, tauxTVA: Number(formulaire.tauxTVA) };
      if (categorieEnEdition) {
        await modifierCategorie(categorieEnEdition.id, donnees);
        notifier("Catégorie modifiée", "success");
      } else {
        await ajouterCategorie(donnees);
        notifier("Catégorie ajoutée", "success");
      }
      setDialogOuvert(false);
      chargerCategories();
    } catch (err) {
      notifier("Erreur lors de la sauvegarde", "error");
    }
  };

  const demanderSuppression = (cat) => {
    setCategorieASupprimer(cat);
    setConfirmOuvert(true);
  };

  const confirmerSuppression = async () => {
    try {
      await supprimerCategorie(categorieASupprimer.id);
      notifier("Catégorie supprimée", "success");
      chargerCategories();
    } catch (err) {
      notifier("Erreur lors de la suppression", "error");
    } finally {
      setConfirmOuvert(false);
    }
  };

  if (chargement) return <Layout titre="Catégories"><LoadingSpinner /></Layout>;

  return (
    <Layout titre="Gestion des catégories">
      <Box display="flex" justifyContent="flex-end" mb={3}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={ouvrirAjout}>
          Nouvelle catégorie
        </Button>
      </Box>

      <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
        <CardContent sx={{ p: 0 }}>
          <Table>
            <TableHead sx={{ backgroundColor: "#f9fafb" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Nom de la catégorie</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Taux de TVA</TableCell>
                <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categories.map((cat) => (
                <TableRow key={cat.id} hover>
                  <TableCell>{cat.nom}</TableCell>
                  <TableCell>{cat.tauxTVA} %</TableCell>
                  <TableCell align="center">
                    <Tooltip title="Modifier">
                      <IconButton size="small" color="info" onClick={() => ouvrirModification(cat)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Supprimer">
                      <IconButton size="small" color="error" onClick={() => demanderSuppression(cat)}>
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

      <Dialog open={dialogOuvert} onClose={() => setDialogOuvert(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{categorieEnEdition ? "Modifier la catégorie" : "Nouvelle catégorie"}</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} pt={1}>
            <TextField
              label="Nom *"
              value={formulaire.nom}
              onChange={(e) => setFormulaire({ ...formulaire, nom: e.target.value })}
              fullWidth
              size="small"
            />
            <TextField
              label="Taux de TVA (%) *"
              type="number"
              value={formulaire.tauxTVA}
              onChange={(e) => setFormulaire({ ...formulaire, tauxTVA: e.target.value })}
              fullWidth
              size="small"
              inputProps={{ min: 0, max: 100 }}
              helperText="Exemples : 0, 10, 20"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOuvert(false)} color="inherit">Annuler</Button>
          <Button onClick={handleSauvegarder} variant="contained">
            {categorieEnEdition ? "Enregistrer" : "Ajouter"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        ouvert={confirmOuvert}
        titre="Supprimer cette catégorie ?"
        message={`"${categorieASupprimer?.nom}" sera supprimée définitivement.`}
        onConfirmer={confirmerSuppression}
        onAnnuler={() => setConfirmOuvert(false)}
      />
    </Layout>
  );
};

export default CategoriesPage;
