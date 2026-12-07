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
