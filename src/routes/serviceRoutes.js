// consultation et modification de services

import express from "express";
import {getServiceData, getServices, updateServiceContext} from "../gemini/geminiClient.js";

const router = express.Router();

// Liste des services (utilisée par la console pour choisir la cible)
router.get("/", async (req, res) => {
    try {
        res.json(await getServices());

    } catch (error) {
        console.error("Erreur de récupération des services :", error);

        res.status(500).json({
            error: "Impossible de récupérer les services"
        });
    }
});

// Récupération des données d'un service avec GET
router.get("/:service", async (req, res) => {
    try {
        const data = await getServiceData(req.params.service);

        res.json(data);

    } catch (error) {
        console.error("Erreur de récupération du service :", error);

        res.status(500).json({
            error: "Impossible de récupérer les données du service"
        });
    }
});

// Pour modifier le contexte d'un service (PATCH)
router.patch("/:service", async (req, res) => {
    try {
        const updates = req.body;

        if (!updates || Object.keys(updates).length === 0) {
            return res.status(400).json({
                error: "Aucune information à modifier"
            });
        }

        const result = await updateServiceContext(
            req.params.service,
            updates
        );

        res.json(result);

    } catch (error) {
        console.error("Erreur de modification du service :", error);

        res.status(500).json({
            error: "Impossible de modifier le service"
        });
    }
});


export default router;
