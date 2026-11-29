import express from "express";
import {sendMail} from "./email/emailService.js";
import {verifyMailer} from "./config/mailer.js";
import {generateScenario, getServiceData} from "./gemini/geminiClient.js";

// Création de l'application Express
const app = express();

// Port du serveur
const PORT = 3000;

// Permet de lire les données JSON reçues
app.use(express.json());

app.get("/health", (req, res) => {
    res.json({
        "status": "ok",
        "message": "API is running"
    })
})


// Génération d'un scénario à partir des données AD
app.post("/emails/generate", async (req, res) => {
    try {
        // 1. Récupérer le service demandé
        const {service} = req.body;

        if (!service) {
            return res.status(400).json({
                error: "Le service est obligatoire"
            });
        }

        // 2. Récupérer les données depuis SQLite via Python
        const data = await getServiceData(service);

        // 3. Envoyer uniquement le contexte professionnel à Gemini
        const contexteGemini = {
            ...data.contexte,
            difficulte: "Très avancée",
            objectif: "Évaluer la capacité à identifier une demande professionnelle inhabituelle"
        };

        const scenario = await generateScenario(contexteGemini);

        // 4. Fonction de personnalisation
        const personnaliser = (contenu, prenom) => {
            return contenu
                .replaceAll("{{PRENOM}}", prenom)
                .replaceAll("{PRENOM}", prenom);
        };

        // 5. Personnaliser le scénario pour chaque employé
        const emailsPersonnalises = data.employes.map(employe => ({
            prenom: employe.prenom,
            email: employe.email,
            objet: scenario.objet_email,
            texte: personnaliser(scenario.corps_email, employe.prenom),
            html: personnaliser(scenario.html_email, employe.prenom)
        }));

        // 6. Retourner les résultats
        res.json({
            message: "Scénarios personnalisés avec succès",
            service: data.contexte.service,
            nombreDestinataires: emailsPersonnalises.length,
            emails: emailsPersonnalises
        });

    } catch (error) {
        console.error("Erreur de génération :", error);

        res.status(500).json({
            error: "Impossible de générer le scénario"
        });
    }
});

const testEmail = process.env.TEST_EMAIL;
if (!testEmail) {
    throw new Error("TEST_EMAIL n'est pas configuré");
}


// Envoi de mails générés et personnalisés à partir de la bdd
app.post("/emails/generate-and-send", async (req, res) => {
    try {
        const {service} = req.body;

        if (!service) {
            return res.status(400).json({
                error: "Le service est obligatoire"
            });
        }

        // 1. Récupérer les employés et le contexte depuis SQLite
        const data = await getServiceData(service);

        // 2. Préparer le contexte pour Gemini
        const contexteGemini = {
            ...data.contexte,
            difficulte: "Très avancée",
            objectif: "Évaluer la capacité à identifier une demande professionnelle inhabituelle"
        };

        // 3. Générer le scénario
        const scenario = await generateScenario(contexteGemini);

        // 4. Personnaliser et envoyer un mail à chaque employé
        const personnaliser = (contenu, prenom) => {
            return contenu
                .replaceAll("{{PRENOM}}", prenom)
                .replaceAll("{PRENOM}", prenom);
        };

        const resultats = [];

        // on prend un employe différent à chaque tour et on personnalise tout
        //for (const employe of data.employes) {
        // pour les tests
        for (const employe of data.employes.slice(0, 1)) {
            const texte = personnaliser(
                scenario.corps_email,
                employe.prenom
            );

            const html = personnaliser(
                scenario.html_email,
                employe.prenom
            );

            // on await pour attendre que le premier mail soit envoyé avant de passer au suivant
            const info = await sendMail(
                //pour les tests
                testEmail,
                //employe.email,
                scenario.objet_email,
                texte,
                html
            );

            resultats.push({
                prenom: employe.prenom,
                //email: employe.email,
                //pour les tests
                email: testEmail,
                messageId: info.messageId,
                statut: "envoyé"
            });
        }

        res.json({
            message: "Emails envoyés avec succès",
            mode: "test",
            service: data.contexte.service,
            nombreDestinataires: resultats.length,
            resultats,
            scenario
        });

    } catch (error) {
        console.error("Erreur lors de l'envoi :", error);

        res.status(500).json({
            error: "Impossible de générer et envoyer le mail"
        });
    }
});


// Récupération des données d'un service
app.get("/services/:service", async (req, res) => {
    try {
        const data = await getServiceData(req.params.service);

        res.json(data);

    } catch (error) {
        console.error("Erreur de récupération :", error);

        res.status(500).json({
            error: "Impossible de récupérer les données du service"
        });
    }
});


// envoi de mails à partir de données reçues
app.post("/emails/send", async (req, res) => {
    try {
        const info = await sendMail(
            req.body.to,
            req.body.subject,
            req.body.content
        );

        res.json({
            message: "Email envoyé avec succès",
            messageId: info.messageId,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({error: "Erreur lors de l'envoi"});
    }
});


verifyMailer().then(() => console.log('Connexion SMTP réussie')).catch((error) => console.log('Erreur SMTP :', error));


// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
});
