import express from "express";
import {verifyMailer} from "./config/mailer.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import campaignRoutes from "./routes/campaignRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";

// Création de l'application Express
const app = express();

// Port du serveur
const PORT = 3000;

// Permet de lire les données JSON reçues
app.use(express.json());

// vérification de l'API
app.get("/health", (req, res) => {
    res.json({
        "status": "ok",
        "message": "API is running"
    })
})

// Routes
app.use("/services", serviceRoutes);
app.use("/campaigns", campaignRoutes);
app.use("/emails", emailRoutes);


verifyMailer().then(() => console.log('Connexion SMTP réussie')).catch((error) => console.log('Erreur SMTP :', error));


// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});
