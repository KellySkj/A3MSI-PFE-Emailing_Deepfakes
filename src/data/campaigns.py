import json
import secrets #pour les tokens de suivi

from .database import get_connection
from .services import get_service_by_id


def create_campaign(
    service_id,
    titre,
    scenario_json=None,
    email_subject=None,
    email_html=None,
    email_text=None
):
    """Crée une campagne en conservant une copie du contexte du service."""

    # Vérification de l'existence du service
    service = get_service_by_id(service_id)

    if service is None:
        raise ValueError(f"Service introuvable : {service_id}")

    # Création d'une copie du contexte au moment de la campagne
    service_context = {
        "description": service["description"],
        "logiciels": service["logiciels"],
        "projets": service["projets"],
        "contexte": service["contexte"]
    }

    context_snapshot = json.dumps(
        service_context,
        ensure_ascii=False
    )

    # Conversion du scénario en JSON si nécessaire
    if isinstance(scenario_json, dict):
        scenario_json = json.dumps(
            scenario_json,
            ensure_ascii=False
        )

    with get_connection() as conn:
        result = conn.execute("""
            INSERT INTO campaigns (
                service_id,
                titre,
                service_nom_snapshot,
                service_context_snapshot,
                scenario_json,
                email_subject,
                email_html,
                email_text
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            service_id,
            titre,
            service["nom"],
            context_snapshot,
            scenario_json,
            email_subject,
            email_html,
            email_text
        ))

        return result.lastrowid


def get_campaign_by_id(campaign_id):
    """Récupère une campagne à partir de son identifiant."""

    with get_connection() as conn:
        campaign = conn.execute("""
            SELECT
                campaigns.*,
                services.nom AS service_nom_actuel
            FROM campaigns
            JOIN services ON campaigns.service_id = services.id
            WHERE campaigns.id = ?
        """, (campaign_id,)).fetchone()

        return dict(campaign) if campaign else None


def get_all_campaigns():
    """Récupère toutes les campagnes."""

    with get_connection() as conn:
        campaigns = conn.execute("""
            SELECT
                campaigns.*,
                services.nom AS service_nom_actuel
            FROM campaigns
            JOIN services ON campaigns.service_id = services.id
            ORDER BY campaigns.created_at DESC
        """).fetchall()

        return [dict(campaign) for campaign in campaigns]


def update_campaign_content(
    campaign_id,
    scenario_json=None,
    email_subject=None,
    email_html=None,
    email_text=None
):
    """Met à jour le scénario et le contenu de l'email."""

    if isinstance(scenario_json, dict):
        scenario_json = json.dumps(
            scenario_json,
            ensure_ascii=False
        )

    with get_connection() as conn:
        result = conn.execute("""
            UPDATE campaigns
            SET scenario_json = ?,
                email_subject = ?,
                email_html = ?,
                email_text = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        """, (
            scenario_json,
            email_subject,
            email_html,
            email_text,
            campaign_id
        ))

        return result.rowcount > 0


def update_campaign_status(campaign_id, status):
    """Met à jour le statut d'une campagne."""

    allowed_statuses = {
        "draft", "ready", "sending", "sent", "failed"
    }

    if status not in allowed_statuses:
        raise ValueError(f"Statut invalide : {status}")

    with get_connection() as conn:
        result = conn.execute("""
            UPDATE campaigns
            SET status = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        """, (status, campaign_id))

        return result.rowcount > 0

# Création des destinataires
def create_campaign_recipients(campaign_id):
    """Associe les employés actifs du service à une campagne."""

    with get_connection() as conn:

        # Récupération du service associé à la campagne
        campaign = conn.execute("""
            SELECT service_id
            FROM campaigns
            WHERE id = ?
        """, (campaign_id,)).fetchone()

        if campaign is None:
            raise ValueError(f"Campagne introuvable : {campaign_id}")

        # Récupération des employés actifs du service
        employees = conn.execute("""
            SELECT id, email
            FROM employees
            WHERE service_id = ?
            AND actif = 1
        """, (campaign["service_id"],)).fetchall()

        created_count = 0

        # Création d'un destinataire par employé
        for employee in employees:

            tracking_token = secrets.token_urlsafe(32)

            result = conn.execute("""
                INSERT OR IGNORE INTO campaign_recipients (
                    campaign_id,
                    employee_id,
                    tracking_token,
                    email_snapshot,
                    email_status
                )
                VALUES (?, ?, ?, ?, 'pending')
            """, (
                campaign_id,
                employee["id"],
                tracking_token,
                employee["email"]
            ))

            created_count += result.rowcount

        return created_count

# Récupération des destinataires depuis Node pour gérer les envois
def get_campaign_recipients(campaign_id):
    """Récupère les destinataires d'une campagne."""

    with get_connection() as conn:

        recipients = conn.execute("""
            SELECT
                campaign_recipients.*,
                employees.prenom,
                employees.nom
            FROM campaign_recipients
            JOIN employees
                ON campaign_recipients.employee_id = employees.id
            WHERE campaign_recipients.campaign_id = ?
            ORDER BY employees.nom
        """, (campaign_id,)).fetchall()

        return [dict(recipient) for recipient in recipients]


def update_campaign_recipient_status(campaign_id, recipient_id, status):
    """Met à jour le statut d'un destinataire d'une campagne."""

    allowed_statuses = {"pending", "sent", "failed"}

    if status not in allowed_statuses:
        raise ValueError(f"Statut destinataire invalide : {status}")

    with get_connection() as conn:
        result = conn.execute("""
            UPDATE campaign_recipients
            SET email_status = ?,
                sent_at = CASE
                    WHEN ? = 'sent' THEN CURRENT_TIMESTAMP
                    ELSE NULL
                END
            WHERE id = ? AND campaign_id = ?
        """, (status, status, recipient_id, campaign_id))

        return result.rowcount > 0

if __name__ == "__main__":
    print("--- CAMPAGNES EXISTANTES ---")

    for campaign in get_all_campaigns():
        print(
            campaign["id"],
            campaign["titre"],
            campaign["service_nom_snapshot"],
            campaign["status"]
        )
