// ============================================================
// FactureFormPage.jsx — Formulaire de création d'une facture
// Permet de :
//   - Sélectionner un client
//   - Choisir une méthode de calcul (4 méthodes disponibles)
//   - Ajouter des articles depuis JSON Server
//   - Calculer automatiquement les totaux
//   - Enregistrer la facture dans Firebase
// ============================================================

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { getClients, creerFacture } from "../../services/firebaseService";
import { getArticlesActifs, getCategories, getParametres } from "../../services/jsonService";
import { calculerFacture } from "../../utils/calculFacture";
import { useNotification } from "../../contexts/NotificationContext";
import Layout from "../../components/layout/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import {
  Box, Card, CardContent, Grid, TextField, Button, Typography,
  Select, MenuItem, FormControl, InputLabel, Table, TableBody,
  TableCell, TableHead, TableRow, IconButton, Divider, Alert
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { formaterMontant } from "../../utils/formatters";

const FactureFormPage = () => {
  const navigate = useNavigate();
  const { utilisateur } = useAuth();
  const { notifier } = useNotification();

  // États de chargement des données de référence
  const [chargement, setChargement] = useState(true);
  const [clients, setClients] = useState([]);
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [parametres, setParametres] = useState({});

  // Champs de la facture
  const [clientId, setClientId] = useState("");
  const [methodeCalcul, setMethodeCalcul] = useState("methode1");
  const [typeVirement, setTypeVirement] = useState("virement_bancaire");
  const [dateDepot, setDateDepot] = useState(new Date().toISOString().split("T")[0]);
  const [dateEcheance, setDateEcheance] = useState("");
  const [remiseGlobale, setRemiseGlobale] = useState(0);
  const [notes, setNotes] = useState("");

  // Lignes de la facture (articles ajoutés)
  const [lignes, setLignes] = useState([]);

  // Résultat du calcul automatique
  const [totaux, setTotaux] = useState(null);

  // Charger les données au montage
  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        const [c, a, cat, p] = await Promise.all([
          getClients(),
          getArticlesActifs(),
          getCategories(),
          getParametres()
        ]);
        setClients(c);
        setArticles(a);
        setCategories(cat);
        setParametres(p);
      } catch (err) {
        notifier("Erreur lors du chargement des données", "error");
      } finally {
        setChargement(false);
      }
    };
    chargerDonnees();
  }, []);

  // Recalculer les totaux chaque fois que les lignes, la méthode ou la remise changent
  useEffect(() => {
    if (lignes.length > 0) {
      const resultat = calculerFacture(lignes, methodeCalcul, {
        remiseGlobale: Number(remiseGlobale),
        categories
      });
      setTotaux(resultat);
    } else {
      setTotaux(null);
    }
  }, [lignes, methodeCalcul, remiseGlobale, categories]);

  // Ajouter une ligne vide (l'utilisateur choisira l'article)
  const ajouterLigne = () => {
    setLignes([
      ...lignes,
      {
        articleId: "",
        designation: "",
        quantite: 1,
        prixUnitaire: 0,
        categorieId: "",
        remiseLigne: 0
      }
    ]);
  };

  // Modifier un champ d'une ligne
  const modifierLigne = (index, champ, valeur) => {
    const nouvelles = [...lignes];
    nouvelles[index] = { ...nouvelles[index], [champ]: valeur };

    // Si l'utilisateur change l'article, remplir auto les autres champs
    if (champ === "articleId") {
      const article = articles.find((a) => a.id === valeur);
      if (article) {
        nouvelles[index].designation = article.designation;
        nouvelles[index].prixUnitaire = article.prixUnitaire;
        nouvelles[index].categorieId = article.categorieId;
      }
    }

    setLignes(nouvelles);
  };

  // Supprimer une ligne
  const supprimerLigne = (index) => {
    setLignes(lignes.filter((_, i) => i !== index));
  };

  // Enregistrer la facture dans Firebase
  const handleSauvegarder = async () => {
    if (!clientId) {
      notifier("Veuillez sélectionner un client", "warning");
      return;
    }
    if (lignes.length === 0) {
      notifier("Ajoutez au moins un article", "warning");
      return;
    }
    if (!totaux) return;

    const clientSelectionne = clients.find((c) => c.id === clientId);

    try {
      const donnees = {
        clientId,
        nomClient: clientSelectionne?.nom || "",
        methodeCalcul,
        typeVirement,
        dateDepot,
        dateEcheance: dateEcheance || null,
        lignes,
        remiseGlobale: Number(remiseGlobale),
        totalHT: totaux.totalHT,
        tva: totaux.tva,
        tauxTVA: totaux.tauxTVA || 20,
        remise: totaux.remise || 0,
        totalTTC: totaux.totalTTC,
        notes,
        creePar: utilisateur?.uid
      };

      const { numero } = await creerFacture(donnees, parametres.prefixeFacture);
      notifier(`Facture ${numero} créée avec succès`, "success");
      navigate("/factures");
    } catch (err) {
      notifier("Erreur lors de la création de la facture", "error");
    }
  };

  if (chargement) return <Layout titre="Nouvelle facture"><LoadingSpinner /></Layout>;

  return (
    <Layout titre="Nouvelle facture">
      <Grid container spacing={3}>
        {/* Colonne gauche : informations générales */}
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2, mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Informations générales
              </Typography>
              <Grid container spacing={2}>
                {/* Sélection du client */}
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Client *</InputLabel>
                    <Select
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      label="Client *"
                    >
                      {clients.map((c) => (
                        <MenuItem key={c.id} value={c.id}>{c.nom}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Méthode de calcul */}
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Méthode de calcul</InputLabel>
                    <Select
                      value={methodeCalcul}
                      onChange={(e) => setMethodeCalcul(e.target.value)}
                      label="Méthode de calcul"
                    >
                      <MenuItem value="methode1">Méthode 1 — HT + TVA 20%</MenuItem>
                      <MenuItem value="methode2">Méthode 2 — Remise par ligne</MenuItem>
                      <MenuItem value="methode3">Méthode 3 — Remise globale</MenuItem>
                      <MenuItem value="methode4">Méthode 4 — TVA par catégorie</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Date de dépôt */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Date de dépôt"
                    type="date"
                    value={dateDepot}
                    onChange={(e) => setDateDepot(e.target.value)}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                {/* Date d'échéance */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Date d'échéance"
                    type="date"
                    value={dateEcheance}
                    onChange={(e) => setDateEcheance(e.target.value)}
                    fullWidth
                    size="small"
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>

                {/* Type de virement */}
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Type de virement</InputLabel>
                    <Select
                      value={typeVirement}
                      onChange={(e) => setTypeVirement(e.target.value)}
                      label="Type de virement"
                    >
                      <MenuItem value="virement_bancaire">Virement bancaire</MenuItem>
                      <MenuItem value="cheque">Chèque</MenuItem>
                      <MenuItem value="especes">Espèces</MenuItem>
                      <MenuItem value="carte">Carte bancaire</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Remise globale (visible uniquement méthode 3) */}
                {methodeCalcul === "methode3" && (
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Remise globale (%)"
                      type="number"
                      value={remiseGlobale}
                      onChange={(e) => setRemiseGlobale(e.target.value)}
                      fullWidth
                      size="small"
                      inputProps={{ min: 0, max: 100 }}
                    />
                  </Grid>
                )}

                {/* Notes */}
                <Grid item xs={12}>
                  <TextField
                    label="Notes / Observations"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    fullWidth
                    size="small"
                    multiline
                    rows={2}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Tableau des articles */}
          <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="subtitle1" fontWeight={600}>
                  Articles
                </Typography>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={ajouterLigne}
                >
                  Ajouter une ligne
                </Button>
              </Box>

              {lignes.length === 0 ? (
                <Alert severity="info" variant="outlined">
                  Cliquez sur "Ajouter une ligne" pour commencer.
                </Alert>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Article</TableCell>
                      <TableCell width={80}>Qté</TableCell>
                      <TableCell width={120}>P.U. (MAD)</TableCell>
                      {/* Colonne remise visible seulement en méthode 2 */}
                      {methodeCalcul === "methode2" && (
                        <TableCell width={100}>Remise %</TableCell>
                      )}
                      <TableCell width={120}>Total</TableCell>
                      <TableCell width={50}></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lignes.map((ligne, index) => {
                      const sousTotal = ligne.quantite * ligne.prixUnitaire;
                      const remise = methodeCalcul === "methode2"
                        ? sousTotal * (ligne.remiseLigne / 100)
                        : 0;
                      const totalLigne = sousTotal - remise;

                      return (
                        <TableRow key={index}>
                          <TableCell>
                            <Select
                              value={ligne.articleId}
                              onChange={(e) => modifierLigne(index, "articleId", e.target.value)}
                              size="small"
                              fullWidth
                              displayEmpty
                            >
                              <MenuItem value="" disabled>Choisir un article</MenuItem>
                              {articles.map((a) => (
                                <MenuItem key={a.id} value={a.id}>{a.designation}</MenuItem>
                              ))}
                            </Select>
                          </TableCell>
                          <TableCell>
                            <TextField
                              type="number"
                              value={ligne.quantite}
                              onChange={(e) => modifierLigne(index, "quantite", Number(e.target.value))}
                              size="small"
                              inputProps={{ min: 1 }}
                            />
                          </TableCell>
                          <TableCell>
                            <TextField
                              type="number"
                              value={ligne.prixUnitaire}
                              onChange={(e) => modifierLigne(index, "prixUnitaire", Number(e.target.value))}
                              size="small"
                            />
                          </TableCell>
                          {methodeCalcul === "methode2" && (
                            <TableCell>
                              <TextField
                                type="number"
                                value={ligne.remiseLigne}
                                onChange={(e) => modifierLigne(index, "remiseLigne", Number(e.target.value))}
                                size="small"
                                inputProps={{ min: 0, max: 100 }}
                              />
                            </TableCell>
                          )}
                          <TableCell sx={{ fontWeight: 600 }}>
                            {formaterMontant(totalLigne)}
                          </TableCell>
                          <TableCell>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => supprimerLigne(index)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Colonne droite : récapitulatif des totaux */}
        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
            <CardContent>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Récapitulatif
              </Typography>

              {totaux ? (
                <Box>
                  <Box display="flex" justifyContent="space-between" py={1}>
                    <Typography color="text.secondary">Total HT</Typography>
                    <Typography>{formaterMontant(totaux.totalHT)}</Typography>
                  </Box>

                  {totaux.remise > 0 && (
                    <Box display="flex" justifyContent="space-between" py={1}>
                      <Typography color="error">Remise ({totaux.remiseGlobale}%)</Typography>
                      <Typography color="error">- {formaterMontant(totaux.remise)}</Typography>
                    </Box>
                  )}

                  <Box display="flex" justifyContent="space-between" py={1}>
                    <Typography color="text.secondary">
                      TVA ({totaux.tauxTVA || 20}%)
                    </Typography>
                    <Typography>{formaterMontant(totaux.tva)}</Typography>
                  </Box>

                  <Divider sx={{ my: 1 }} />

                  <Box display="flex" justifyContent="space-between" py={1}>
                    <Typography variant="subtitle1" fontWeight={700}>
                      Total TTC
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={700} color="primary">
                      {formaterMontant(totaux.totalTTC)}
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Typography color="text.secondary" fontSize={14}>
                  Ajoutez des articles pour voir le calcul.
                </Typography>
              )}

              <Box mt={3} display="flex" flexDirection="column" gap={1}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSauvegarder}
                  fullWidth
                  disabled={!totaux}
                >
                  Enregistrer la facture
                </Button>
                <Button
                  startIcon={<ArrowBackIcon />}
                  onClick={() => navigate("/factures")}
                  fullWidth
                  color="inherit"
                >
                  Annuler
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Layout>
  );
};

export default FactureFormPage;
