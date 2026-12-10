from src.data.campaign_recipients import (
    add_recipients_to_campaign,
    get_recipients_by_campaign,
    update_recipient_status
)

campaign_id = 1

# Ajout des employés de la campagne
added = add_recipients_to_campaign(campaign_id)
print(f"Destinataires ajoutés : {added}")

# Récupération des destinataires
recipients = get_recipients_by_campaign(campaign_id)

print("\n--- DESTINATAIRES ---")
for recipient in recipients:
    print(
        recipient["prenom"],
        recipient["nom"],
        recipient["email_snapshot"],
        recipient["email_status"]
    )

# Test de mise à jour du statut
if recipients:
    recipient_id = recipients[0]["id"]
    update_recipient_status(recipient_id, "sent")

    print("\n--- APRÈS MISE À JOUR ---")
    print(get_recipients_by_campaign(campaign_id)[0])
