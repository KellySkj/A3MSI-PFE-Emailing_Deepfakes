from src.data.database import get_connection
from src.data.tracking import (
    record_tracking_event,
    get_recipient_events,
    get_campaign_tracking_stats
)

campaign_id = 1

# Récupération du token d'un destinataire de la campagne
with get_connection() as conn:
    recipient = conn.execute("""
        SELECT id, tracking_token
        FROM campaign_recipients
        WHERE campaign_id = ?
        LIMIT 1
    """, (campaign_id,)).fetchone()

if recipient is None:
    raise ValueError("Aucun destinataire trouvé.")

recipient_id = recipient["id"]
token = recipient["tracking_token"]

# Simulation de plusieurs interactions
record_tracking_event(token, "click")
record_tracking_event(token, "click")
record_tracking_event(token, "form_started")
record_tracking_event(token, "form_completed")

print("\n--- ÉVÉNEMENTS DU DESTINATAIRE ---")
for event in get_recipient_events(recipient_id):
    print(event)

print("\n--- STATISTIQUES DE LA CAMPAGNE ---")
print(get_campaign_tracking_stats(campaign_id))
