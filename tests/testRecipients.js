import {getCampaignRecipients} from "../src/gemini/geminiClient.js";

const result = await getCampaignRecipients(2);

console.log("Nombre de destinataires :", result.total);
console.log("Liste des destinataires :");

result.recipients.forEach(recipient => {
    console.log(
        recipient.prenom,
        recipient.nom,
        recipient.email_status
    );
});