import json

from .database import get_connection


def record_tracking_event(tracking_token, event_type):
    """Enregistre un événement pour un destinataire."""

    allowed_events = {"click", "form_started", "form_completed"}

    if event_type not in allowed_events:
        raise ValueError(f"Type d'événement invalide : {event_type}")

    with get_connection() as conn:
        recipient = conn.execute("""
            SELECT id
            FROM campaign_recipients
            WHERE tracking_token = ?
        """, (tracking_token,)).fetchone()

        if recipient is None:
            raise ValueError("Destinataire introuvable.")

        recipient_id = recipient["id"]

        conn.execute("""
            INSERT INTO tracking_events (
                recipient_id,
                event_type,
                event_count,
                first_event_at,
                last_event_at
            )
            VALUES (?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)

            ON CONFLICT(recipient_id, event_type)
            DO UPDATE SET
                event_count = event_count + 1,
                last_event_at = CURRENT_TIMESTAMP
        """, (recipient_id, event_type))


def get_recipient_events(recipient_id):
    """Récupère les événements d'un destinataire."""

    with get_connection() as conn:
        events = conn.execute("""
            SELECT *
            FROM tracking_events
            WHERE recipient_id = ?
            ORDER BY first_event_at
        """, (recipient_id,)).fetchall()

        return [dict(event) for event in events]


def get_campaign_tracking_stats(campaign_id):
    """Calcule les statistiques de suivi d'une campagne."""

    with get_connection() as conn:
        stats = conn.execute("""
            SELECT
                COUNT(DISTINCT cr.id) AS total_recipients,

                COUNT(DISTINCT CASE
                    WHEN cr.email_status = 'sent' THEN cr.id
                END) AS sent_count,

                COUNT(DISTINCT CASE
                    WHEN te.event_type = 'click' THEN cr.id
                END) AS unique_clicks,

                COALESCE(SUM(CASE
                    WHEN te.event_type = 'click' THEN te.event_count
                    ELSE 0
                END), 0) AS total_clicks,

                COUNT(DISTINCT CASE
                    WHEN te.event_type = 'form_started' THEN cr.id
                END) AS forms_started,

                COUNT(DISTINCT CASE
                    WHEN te.event_type = 'form_completed' THEN cr.id
                END) AS forms_completed

            FROM campaign_recipients cr
            LEFT JOIN tracking_events te
                ON cr.id = te.recipient_id
            WHERE cr.campaign_id = ?
        """, (campaign_id,)).fetchone()

        return dict(stats)


def get_landing_content(tracking_token):
    """Retourne le contenu pédagogique de la campagne liée à un jeton.

    Renvoie None si le jeton ne correspond à aucun destinataire.
    """

    with get_connection() as conn:
        row = conn.execute("""
            SELECT campaigns.titre, campaigns.scenario_json
            FROM campaign_recipients
            JOIN campaigns ON campaigns.id = campaign_recipients.campaign_id
            WHERE campaign_recipients.tracking_token = ?
        """, (tracking_token,)).fetchone()

    if row is None:
        return None

    scenario = json.loads(row["scenario_json"]) if row["scenario_json"] else {}

    return {
        "titre": row["titre"],
        "indices_suspects": scenario.get("indices_suspects", []),
        "explication_pedagogique": scenario.get("explication_pedagogique", ""),
    }


def get_campaigns_overview():
    """Liste les campagnes avec leurs chiffres clés (pour la console).

    Le contenu des e-mails n'est pas renvoyé : uniquement ce qu'affiche la liste.
    """

    with get_connection() as conn:
        rows = conn.execute("""
            SELECT
                campaigns.id,
                campaigns.titre,
                campaigns.service_nom_snapshot AS service,
                campaigns.status,
                campaigns.created_at,
                COALESCE(campaigns.sent_at, MAX(cr.sent_at)) AS sent_at,

                COUNT(DISTINCT cr.id) AS total_recipients,

                COUNT(DISTINCT CASE
                    WHEN cr.email_status = 'sent' THEN cr.id
                END) AS sent_count,

                COUNT(DISTINCT CASE
                    WHEN te.event_type = 'click' THEN cr.id
                END) AS unique_clicks,

                COALESCE(SUM(CASE
                    WHEN te.event_type = 'click' THEN te.event_count
                END), 0) AS total_clicks

            FROM campaigns
            LEFT JOIN campaign_recipients cr
                ON cr.campaign_id = campaigns.id
            LEFT JOIN tracking_events te
                ON te.recipient_id = cr.id
            GROUP BY campaigns.id
            ORDER BY campaigns.created_at DESC, campaigns.id DESC
        """).fetchall()

        return [dict(row) for row in rows]


def get_employees_overview():
    """Liste les employés avec leurs résultats aux simulations (pour la console).

    - campaigns_received : campagnes reçues (e-mail réellement envoyé)
    - clicked_campaigns  : campagnes où l'employé a cliqué au moins une fois
    - total_clicks       : nombre total de clics
    - last_activity      : dernier envoi reçu ou dernier clic
    """

    with get_connection() as conn:
        rows = conn.execute("""
            SELECT
                employees.object_id,
                employees.prenom,
                employees.nom,
                employees.email,
                services.nom AS service,
                employees.poste,
                employees.actif,

                COUNT(DISTINCT CASE
                    WHEN cr.email_status = 'sent' THEN cr.id
                END) AS campaigns_received,

                COUNT(DISTINCT CASE
                    WHEN te.event_type = 'click' THEN cr.id
                END) AS clicked_campaigns,

                COALESCE(SUM(CASE
                    WHEN te.event_type = 'click' THEN te.event_count
                END), 0) AS total_clicks,

                MAX(cr.sent_at) AS last_sent_at,
                MAX(te.last_event_at) AS last_event_at

            FROM employees
            JOIN services ON services.id = employees.service_id
            LEFT JOIN campaign_recipients cr
                ON cr.employee_id = employees.id
            LEFT JOIN tracking_events te
                ON te.recipient_id = cr.id
            GROUP BY employees.id
            ORDER BY services.nom, employees.nom, employees.prenom
        """).fetchall()

    employees = []
    for row in rows:
        employee = dict(row)
        dates = [d for d in (employee.pop("last_sent_at"), employee.pop("last_event_at")) if d]
        employee["last_activity"] = max(dates) if dates else None
        employee["actif"] = bool(employee["actif"])
        employees.append(employee)

    return employees

