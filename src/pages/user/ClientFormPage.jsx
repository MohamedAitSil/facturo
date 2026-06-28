// ============================================================
// ClientFormPage.jsx — Formulaire ajout / modification client
// Ce composant sert à la fois pour :
//   - Ajouter un nouveau client (mode "nouveau")
//   - Modifier un client existant (mode "modifier", via param :id)
// ============================================================

import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  ajouterClient,
  modifierClient,
  getClientParId
} from "../../services/firebaseService";
import { useNotification } from "../../contexts/NotificationContext";
import Layout from "../../components/layout/Layout";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import {
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Typography
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

const ClientFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Présent seulement en mode modification
  const { utilisateur } = useAuth();
  const { notifier } = useNotification();

  // Mode : "nouveau" si pas d'id dans l'URL, "modifier" sinon
  const estModification = Boolean(id);

  // Chargement initial (pour remplir le formulaire en mode modification)
  const [chargement, setChargement] = useState(estModification);

  // État du formulaire — champs du client
  const [formulaire, setFormulaire] = useState({
    nom: "",
    email: "",
    telephone: "",
    adresse: "",
    ice: "",
    rc: ""
  });

  // État des erreurs de validation
  const [erreurs, setErreurs] = useState({});

  // Si modification : charger les données du client existant
  useEffect(() => {
    if (estModification) {
      const charger = async () => {
        try {
          const client = await getClientParId(id);
          if (client) {
            setFormulaire({
              nom: client.nom || "",
              email: client.email || "",
              telephone: client.telephone || "",
              adresse: client.adresse || "",
              ice: client.ice || "",
              rc: client.rc || ""
            });
          }
        } catch (err) {
          notifier("Erreur lors du chargement du client", "error");
        } finally {
          setChargement(false);
        }
      };
      charger();
    }
  }, [id, estModification]);

  // Mettre à jour un champ du formulaire
  const handleChamp = (champ) => (e) => {
    setFormulaire((prev) => ({ ...prev, [champ]: e.target.value }));
    // Effacer l'erreur du champ modifié
    setErreurs((prev) => ({ ...prev, [champ]: "" }));
  };

  // Valider le formulaire avant envoi
  const valider = () => {
    const nouvellesErreurs = {};
    if (!formulaire.nom.trim()) nouvellesErreurs.nom = "Le nom est obligatoire.";
    if (!formulaire.email.trim()) nouvellesErreurs.email = "L'email est obligatoire.";
    if (!formulaire.telephone.trim()) nouvellesErreurs.telephone = "Le téléphone est obligatoire.";
    setErreurs(nouvellesErreurs);
    return Object.keys(nouvellesErreurs).length === 0;
  };

  // Soumettre le formulaire
  const handleSoumettre = async (e) => {
    e.preventDefault();
    if (!valider()) return;

    try {
      if (estModification) {
        await modifierClient(id, formulaire);
        notifier("Client modifié avec succès", "success");
      } else {
        await ajouterClient({ ...formulaire, creePar: utilisateur?.uid });
        notifier("Client ajouté avec succès", "success");
      }
      navigate("/clients");
    } catch (err) {
      notifier("Erreur lors de l'enregistrement", "error");
    }
  };

  if (chargement) return <Layout titre="Client"><LoadingSpinner /></Layout>;

  return (
    <Layout titre={estModification ? "Modifier le client" : "Nouveau client"}>
      <Box maxWidth={700} mx="auto">
        <Card elevation={0} sx={{ border: "1px solid #e0e0e0", borderRadius: 2 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              {estModification ? "Modifier les informations" : "Informations du client"}
            </Typography>

            <form onSubmit={handleSoumettre}>
              <Grid container spacing={2}>
                {/* Nom */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Nom / Raison sociale *"
                    value={formulaire.nom}
                    onChange={handleChamp("nom")}
                    fullWidth
                    size="small"
                    error={Boolean(erreurs.nom)}
                    helperText={erreurs.nom}
                  />
                </Grid>

                {/* Email */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Email *"
                    type="email"
                    value={formulaire.email}
                    onChange={handleChamp("email")}
                    fullWidth
                    size="small"
                    error={Boolean(erreurs.email)}
                    helperText={erreurs.email}
                  />
                </Grid>

                {/* Téléphone */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Téléphone *"
                    value={formulaire.telephone}
                    onChange={handleChamp("telephone")}
                    fullWidth
                    size="small"
                    error={Boolean(erreurs.telephone)}
                    helperText={erreurs.telephone}
                  />
                </Grid>

                {/* ICE */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="ICE (Identifiant commun d'entreprise)"
                    value={formulaire.ice}
                    onChange={handleChamp("ice")}
                    fullWidth
                    size="small"
                  />
                </Grid>

                {/* RC */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="RC (Registre de commerce)"
                    value={formulaire.rc}
                    onChange={handleChamp("rc")}
                    fullWidth
                    size="small"
                  />
                </Grid>

                {/* Adresse */}
                <Grid item xs={12}>
                  <TextField
                    label="Adresse"
                    value={formulaire.adresse}
                    onChange={handleChamp("adresse")}
                    fullWidth
                    size="small"
                    multiline
                    rows={2}
                  />
                </Grid>
              </Grid>

              {/* Boutons */}
              <Box display="flex" gap={2} mt={3} justifyContent="flex-end">
                <Button
                  startIcon={<ArrowBackIcon />}
                  onClick={() => navigate("/clients")}
                  color="inherit"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                >
                  {estModification ? "Enregistrer les modifications" : "Ajouter le client"}
                </Button>
              </Box>
            </form>
          </CardContent>
        </Card>
      </Box>
    </Layout>
  );
};

export default ClientFormPage;
