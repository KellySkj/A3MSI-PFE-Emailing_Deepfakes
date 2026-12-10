from src.data.services import (
    get_all_services,
    get_service_by_id,
    update_service_context
)

# 1. Récupération des services
services = get_all_services()
print("--- SERVICES ---")
for service in services:
    print(service["id"], service["nom"])

# 2. Récupération du service Informatique
service = next(
    (s for s in services if s["nom"] == "Informatique"),
    None
)

if service:
    service_id = service["id"]

    # 3. Modification de son contexte
    updated = update_service_context(
        service_id,
        description="Gestion du système d'information",
        logiciels="Jira, Microsoft 365, GLPI",
        projets="Migration de l'infrastructure",
        contexte="Renouvellement du parc informatique"
    )

    print("\nModification effectuée :", updated)

    # 4. Vérification
    print("\n--- SERVICE MODIFIÉ ---")
    print(get_service_by_id(service_id))
