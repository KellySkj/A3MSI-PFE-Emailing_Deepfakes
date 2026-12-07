import json

from src.data.services import get_service_id
from src.data.campaigns import (
    create_campaign,
    get_campaign_by_id,
    get_all_campaigns,
    update_campaign_content,
    update_campaign_status
)

# 1. Récupération du service Informatique
service_id = get_service_id("Informatique")

# 2. Création d'une campagne
campaign_id = create_campaign(
    service_id=service_id,
    titre="Test de sensibilisation informatique",
    scenario_json={
        "theme": "Mise à jour des outils informatiques",
        "type": "simulation"
    }
)

print("Campagne créée :", campaign_id)

# 3. Ajout du contenu de l'email
update_campaign_content(
    campaign_id,
    scenario_json={
        "theme": "Mise à jour des outils informatiques",
        "type": "simulation"
    },
    email_subject="Information concernant vos outils",
    email_html="<h1>Bonjour</h1><p>Ceci est un test.</p>",
    email_text="Bonjour, ceci est un test."
)

# 4. Passage au statut ready
update_campaign_status(campaign_id, "ready")

# 5. Récupération de la campagne
campaign = get_campaign_by_id(campaign_id)

print("\n--- CAMPAGNE CRÉÉE ---")
print("Titre :", campaign["titre"])
print("Service :", campaign["service_nom_snapshot"])
print("Statut :", campaign["status"])
print("Objet :", campaign["email_subject"])

print("\n--- CONTEXTE CONSERVÉ ---")
print(json.loads(campaign["service_context_snapshot"]))

print("\n--- TOUTES LES CAMPAGNES ---")
for item in get_all_campaigns():
    print(item["id"], item["titre"], item["status"])
