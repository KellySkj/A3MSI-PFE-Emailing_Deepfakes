// Consultation des employés (annuaire importé) et de leurs résultats

import express from "express";
import {getEmployeesOverview} from "../gemini/geminiClient.js";

const router = express.Router();

// Liste des employés avec leurs résultats aux simulations
router.get("/", async (req, res) => {
    try {
        res.set("Cache-Control", "no-store");
        res.json(await getEmployeesOverview());

    } catch (error) {
        console.error("Erreur de récupération des employés :", error);
        res.status(500).json({
            error: "Impossible de récupérer les employés"
        });
    }
});

export default router;
