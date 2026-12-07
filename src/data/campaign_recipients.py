import secrets

from .database import get_connection


def add_recipients_to_campaign(campaign_id):
    """Ajoute les employés actifs du service aux destinataires de la campagne."""

    with get_connection() as conn:
        # On récupère le service concerné par la campagne
        campaign = conn.execute("""
            SELECT service_id
            FROM campaigns
            WHERE id = ?
        """, (campaign_id,)).fetchone()

        if campaign is None:
            raise ValueError(f"Campagne introuvable : {campaign_id}")

        # On récupère les employés actifs de ce service
        employees = conn.execute("""
            SELECT id, email
            FROM employees
            WHERE service_id = ? AND actif = 1
        """, (campaign["service_id"],)).fetchall()

        added_count = 0

        for employee in employees:
            token = secrets.token_urlsafe(32)

            result = conn.execute("""
                INSERT INTO campaign_recipients (
                    campaign_id, employee_id, tracking_token, email_snapshot
                )
                VALUES (?, ?, ?, ?)
                ON CONFLICT(campaign_id, employee_id) DO NOTHING
            """, (
                campaign_id,
                employee["id"],
                token,
                employee["email"]
            ))

            added_count += result.rowcount

        return added_count


def get_recipients_by_campaign(campaign_id):
    """Récupère les destinataires d'une campagne."""

    with get_connection() as conn:
        recipients = conn.execute("""
            SELECT
                cr.id,
                cr.campaign_id,
                cr.employee_id,
                cr.tracking_token,
                cr.email_snapshot,
                cr.email_status,
                cr.sent_at,
                e.prenom,
                e.nom,
                e.poste
            FROM campaign_recipients cr
            JOIN employees e ON cr.employee_id = e.id
            WHERE cr.campaign_id = ?
            ORDER BY e.nom
        """, (campaign_id,)).fetchall()

        return [dict(recipient) for recipient in recipients]


def update_recipient_status(recipient_id, status):
    """Met à jour le statut d'envoi d'un destinataire."""

    allowed_statuses = {"pending", "sent", "failed"}

    if status not in allowed_statuses:
        raise ValueError(f"Statut invalide : {status}")

    with get_connection() as conn:
        result = conn.execute("""
            UPDATE campaign_recipients
            SET email_status = ?,
                sent_at = CASE
                    WHEN ? = 'sent' THEN COALESCE(sent_at, CURRENT_TIMESTAMP)
                    ELSE sent_at
                END
            WHERE id = ?
        """, (status, status, recipient_id))

        return result.rowcount > 0
