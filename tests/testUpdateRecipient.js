import {getCampaignRecipients, updateCampaignRecipientStatus} from "../src/gemini/geminiClient.js";

const campaignId = 2;
const recipientId = 14;

try {
    // Modifier le statut via Node.js
    const result = await updateCampaignRecipientStatus(
        campaignId,
        recipientId,
        "sent"
    );

    console.log("Réponse FastAPI :", result);

    // Vérifier le statut dans la base
    const recipients = await getCampaignRecipients(campaignId);
    const recipient = recipients.recipients.find(
        r => r.id === recipientId
    );
    console.log("Statut récupéré :", recipient.email_status);

    // Remettre le statut initial
    await updateCampaignRecipientStatus(
        campaignId,
        recipientId,
        "pending"
    );

    console.log("Statut remis à pending.");

} catch (error) {
    console.error("Erreur pendant le test :", error);
}