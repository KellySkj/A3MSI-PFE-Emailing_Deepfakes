# penser à run 'npm install better-sqlite3' à la racine

import sqlite3
from pathlib import Path
from contextlib import contextmanager


# Chemin de la base de données
DATA_DIR = Path(__file__).resolve().parent
DB_PATH = DATA_DIR / "test_pfe.db"


@contextmanager
def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")

    try:
        with conn:
            yield conn
    finally:
        conn.close()


def create_database():

    with get_connection() as conn:

        # les services
        conn.execute("""
            CREATE TABLE IF NOT EXISTS services (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nom TEXT NOT NULL UNIQUE,
                description TEXT,
                logiciels TEXT,
                projets TEXT,
                contexte TEXT,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # les employes
        conn.execute("""
            CREATE TABLE IF NOT EXISTS employees (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                object_id TEXT NOT NULL UNIQUE,
                prenom TEXT NOT NULL,
                nom TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                service_id INTEGER NOT NULL,
                poste TEXT,
                manager_object_id TEXT,
                actif INTEGER NOT NULL DEFAULT 1
                    CHECK (actif IN (0, 1)),

                FOREIGN KEY (service_id)
                    REFERENCES services(id)
                    ON DELETE RESTRICT
            )
        """)

        # les campagnes
        conn.execute("""
            CREATE TABLE IF NOT EXISTS campaigns (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                service_id INTEGER NOT NULL,
                titre TEXT NOT NULL,

                service_nom_snapshot TEXT NOT NULL,
                service_context_snapshot TEXT NOT NULL DEFAULT '{}',

                scenario_json TEXT,
                email_subject TEXT,
                email_html TEXT,
                email_text TEXT,

                status TEXT NOT NULL DEFAULT 'draft'
                    CHECK (status IN (
                        'draft', 'ready', 'sending', 'sent', 'failed'
                    )),

                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                sent_at TEXT,

                FOREIGN KEY (service_id)
                    REFERENCES services(id)
                    ON DELETE RESTRICT
            )
        """)

        # les liens campagnes / employés
        conn.execute("""
            CREATE TABLE IF NOT EXISTS campaign_recipients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                campaign_id INTEGER NOT NULL,
                employee_id INTEGER NOT NULL,

                tracking_token TEXT NOT NULL UNIQUE,
                email_snapshot TEXT NOT NULL,

                email_status TEXT NOT NULL DEFAULT 'pending'
                    CHECK (email_status IN (
                        'pending', 'sent', 'failed'
                    )),

                sent_at TEXT,

                FOREIGN KEY (campaign_id)
                    REFERENCES campaigns(id)
                    ON DELETE CASCADE,

                FOREIGN KEY (employee_id)
                    REFERENCES employees(id)
                    ON DELETE RESTRICT,

                UNIQUE (campaign_id, employee_id)
            )
        """)

        # le tracking pour les mails
        conn.execute("""
            CREATE TABLE IF NOT EXISTS tracking_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                recipient_id INTEGER NOT NULL,

                event_type TEXT NOT NULL
                    CHECK (event_type IN (
                        'click', 'form_started', 'form_completed'
                    )),

                event_count INTEGER NOT NULL DEFAULT 0
                    CHECK (event_count >= 0),

                first_event_at TEXT,
                last_event_at TEXT,

                FOREIGN KEY (recipient_id)
                    REFERENCES campaign_recipients(id)
                    ON DELETE CASCADE,

                UNIQUE (recipient_id, event_type)
            )
        """)

        # Index pour accélérer les recherches fréquentes
        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_employees_service
            ON employees(service_id)
        """)

        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_campaigns_service
            ON campaigns(service_id)
        """)

        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_recipients_campaign
            ON campaign_recipients(campaign_id)
        """)

        print("Base de données créée avec succès.")


def inspect_database():

    with get_connection() as conn:

        tables = conn.execute("""
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
            AND name NOT LIKE 'sqlite_%'
        """).fetchall()

        for table in tables:
            print(f"\n--- {table['name']} ---")

            columns = conn.execute(
                f"PRAGMA table_info({table['name']})"
            ).fetchall()

            for column in columns:
                print(
                    f"{column['name']} : {column['type']}"
                )


if __name__ == "__main__":
    create_database()
    inspect_database()
