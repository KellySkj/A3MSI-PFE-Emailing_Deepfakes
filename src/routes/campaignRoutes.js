// gère les campagnes

import express from "express";
import {createCampaign, getCampaignById, getCampaigns, getCampaignStats} from "../gemini/geminiClient.js";

const router = express.Router();


// Récupérer toutes les campagnes
router.get("/", async (req, res) => {
    try {
        const campaigns = await getCampaigns();
        res.json(campaigns);

    } catch (error) {
        console.error("Erreur de récupération des campagnes :", error);
        res.status(500).json({
            error: "Impossible de récupérer les campagnes"
        });
    }
});


// Créer une campagne
router.post("/", async (req, res) => {
    try {
        const campaign = await createCampaign(req.body);
        res.status(201).json(campaign);

    } catch (error) {
        console.error("Erreur de création de la campagne :", error);
        res.status(500).json({
            error: "Impossible de créer la campagne"
        });
    }
});


// Récupérer une campagne et son aperçu
router.get("/:id", async (req, res) => {
    try {
        const campaign = await getCampaignById(req.params.id);
        res.json(campaign);

    } catch (error) {
        console.error("Erreur de récupération de la campagne :", error);
        res.status(500).json({
            error: "Impossible de récupérer la campagne"
        });
    }
});


// Récupérer les statistiques d'une campagne
router.get("/:id/stats", async (req, res) => {
    try {
        const stats = await getCampaignStats(req.params.id);
        res.json(stats);

    } catch (error) {
        console.error("Erreur de récupération des statistiques :", error);
        res.status(500).json({
            error: "Impossible de récupérer les statistiques"
        });
    }
});

export default router;
