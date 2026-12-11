import express from "express";
import {verifyMailer} from "./config/mailer.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import campaignRoutes from "./routes/campaignRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";
import trackingRoutes from "./routes/trackingRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";

// Création de l'application Express
const app = express();

// Port du serveur
const PORT = 3000;

// Permet de lire les données JSON reçues
app.use(express.json());

// Autorise la console React (Vite) à appeler l'API depuis le navigateur.
// FRONTEND_URL peut contenir plusieurs adresses séparées par des virgules.
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim());

app.use((req, res, next) => {
    const origin = req.headers.origin;

    if (origin && allowedOrigins.includes(origin)) {
        res.set({
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
            "Vary": "Origin"
        });
    }

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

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
app.use("/employees", employeeRoutes);
app.use("/t", trackingRoutes); // lien de suivi des e-mails (public)


verifyMailer().then(() => console.log('Connexion SMTP réussie')).catch((error) => console.log('Erreur SMTP :', error));


// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});
