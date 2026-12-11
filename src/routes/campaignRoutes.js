// gère les campagnes

import express from "express";
import {
    createCampaign,
    generateCampaign,
    getCampaignById,
    getCampaignRecipients,
    getCampaigns,
    getCampaignStats,
    getCampaignsOverview,
    updateCampaignRecipientStatus,
    updateCampaignStatus
} from "../gemini/geminiClient.js";
import {sendMail} from "../email/emailService.js";

const router = express.Router();

// Repère du lien de suivi inséré par Gemini ({{LIEN}}, toléré aussi en {LIEN})
const LINK_PLACEHOLDER = /\{\{?\s*LIEN\s*\}?\}/i;
const LINK_PLACEHOLDER_ALL = new RegExp(LINK_PLACEHOLDER.source, "gi");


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

// Générer une campagne complète pour un service
router.post("/generate", async (req, res) => {
    try {
        const {service} = req.body;

        // Vérifier que le service a été fourni
        if (!service) {
            return res.status(400).json({
                error: "Le service est obligatoire."
            });
        }

        // Demander à FastAPI de générer la campagne
        const campaign = await generateCampaign(service);

        // Retourner le résultat au front-end
        res.status(201).json(campaign);

    } catch (error) {
        console.error("Erreur de génération de la campagne :", error);

        res.status(500).json({
            error: "Impossible de générer la campagne.",
            details: error.message
        });
    }
});

// Résumé des campagnes avec leurs chiffres (utilisé par la console)
router.get("/overview", async (req, res) => {
    try {
        // Chiffres en direct : pas de mise en cache par le navigateur
        res.set("Cache-Control", "no-store");
        res.json(await getCampaignsOverview());

    } catch (error) {
        console.error("Erreur de récupération du résumé des campagnes :", error);
        res.status(500).json({
            error: "Impossible de récupérer les campagnes"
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


// Envoyer une campagne à tous ses destinataires
router.post("/:id/send", async (req, res) => {
    const campaignId = Number(req.params.id);
    const testEmail = process.env.TEST_EMAIL;
    const trackingBaseUrl = (process.env.TRACKING_BASE_URL || "http://localhost:3000").replace(/\/+$/, "");

    try {
        // 1. Vérifier que la campagne existe
        const campaign = await getCampaignById(campaignId);

        if (!campaign) {
            return res.status(404).json({
                error: "Campagne introuvable"
            });
        }

        // 2. Vérifier que la campagne est prête
        if (campaign.status !== "ready") {
            return res.status(400).json({
                error: "La campagne doit être au statut ready pour être envoyée."
            });
        }

        // 3. Vérifier que le contenu des emails existe
        if (!campaign.email_subject || !campaign.email_html || !campaign.email_text) {
            return res.status(400).json({
                error: "Le contenu de la campagne est incomplet."
            });
        }

        // 3 bis. Vérifier que le mail contient le repère du lien de suivi
        if (!LINK_PLACEHOLDER.test(campaign.email_html)) {
            return res.status(400).json({
                error: "La campagne ne contient pas de lien de suivi ({{LIEN}}). Générez une nouvelle campagne."
            });
        }

        // 4. Vérifier l'adresse personnelle de test
        if (!testEmail) {
            return res.status(500).json({
                error: "La variable TEST_EMAIL est absente."
            });
        }

        // 5. Récupérer les destinataires
        const recipientsData = await getCampaignRecipients(campaignId);
        const recipients = recipientsData.recipients;

        if (!recipients || recipients.length === 0) {
            return res.status(400).json({
                error: "Aucun destinataire pour cette campagne."
            });
        }

        // 6. Passer la campagne en cours d'envoi
        await updateCampaignStatus(campaignId, "sending");

        let sentCount = 0;
        let failedCount = 0;

        // 7. Traiter chaque destinataire
        for (const recipient of recipients) {
            //for (const recipient of recipients.slice(0, 1)) {
            // Ne traiter que les destinataires en attente
            if (recipient.email_status !== "pending") {
                continue;
            }

            try {
                const email = recipient.email_snapshot;

                if (!email) {
                    throw new Error("Adresse email manquante.");
                }
                const prenom = recipient.prenom;

                // Lien de suivi propre à ce destinataire
                const trackingLink = `${trackingBaseUrl}/t/${recipient.tracking_token}`;

                // Personnaliser les contenus (prénom + lien de suivi)
                const personalize = (content) =>
                    content
                        .replace(/\{\{?PRENOM\}?\}/gi, () => prenom)
                        .replace(LINK_PLACEHOLDER_ALL, () => trackingLink);

                const subject = personalize(campaign.email_subject);
                const html = personalize(campaign.email_html);
                const text = personalize(campaign.email_text);

                // Envoyer uniquement à l'adresse personnelle de test
                await sendMail(testEmail, subject, text, html);

                // Enregistrer le succès
                await updateCampaignRecipientStatus(
                    campaignId,
                    recipient.id,
                    "sent"
                );

                sentCount++;

            } catch (error) {
                console.error(
                    `Erreur pour le destinataire ${recipient.id} :`,
                    error
                );

                // Enregistrer l'échec et continuer
                await updateCampaignRecipientStatus(
                    campaignId,
                    recipient.id,
                    "failed"
                );

                failedCount++;
            }
        }

        // 8. Mettre à jour le statut global
        const pendingCount = recipients.length - sentCount - failedCount;

        const finalStatus =
            pendingCount > 0 ? "ready" :
                failedCount > 0 ? "failed" :
                    "sent";

        await updateCampaignStatus(campaignId, finalStatus);

        // 9. Retourner le bilan
        return res.json({
            message: "Traitement de la campagne terminé",
            campaign_id: campaignId,
            status: finalStatus,
            sent_count: sentCount,
            failed_count: failedCount,
            total_recipients: recipients.length,
            test_email: testEmail,
            pending_count: pendingCount,
        });

    } catch (error) {
        console.error("Erreur pendant l'envoi de la campagne :", error);

        // En cas d'erreur globale, signaler l'échec
        try {
            await updateCampaignStatus(campaignId, "failed");
        } catch (statusError) {
            console.error("Impossible de mettre à jour le statut :", statusError);
        }

        return res.status(500).json({
            error: "Une erreur est survenue pendant l'envoi de la campagne."
        });
    }
});


export default router;
