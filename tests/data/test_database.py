from src.data.database import get_connection

with get_connection() as conn:

    print("\n--- TABLES DE LA BASE ---")
    tables = conn.execute("""
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%'
        ORDER BY name
    """).fetchall()

    for table in tables:
        print(table["name"])

    print("\n--- NOMBRE D'ENREGISTREMENTS ---")
    for table in [
        "services",
        "employees",
        "campaigns",
        "campaign_recipients",
        "tracking_events"
    ]:
        result = conn.execute(
            f"SELECT COUNT(*) AS total FROM {table}"
        ).fetchone()
        print(f"{table} : {result['total']}")

    print("\n--- VÉRIFICATION DES CLÉS ÉTRANGÈRES ---")
    errors = conn.execute("PRAGMA foreign_key_check").fetchall()

    if errors:
        for error in errors:
            print(dict(error))
    else:
        print("Aucune erreur de clé étrangère.")

    print("\n--- VÉRIFICATION DES DESTINATAIRES ---")
    mismatches = conn.execute("""
        SELECT
            cr.id,
            e.prenom,
            e.nom,
            c.id AS campaign_id,
            s.nom AS campaign_service,
            se.nom AS employee_service
        FROM campaign_recipients cr
        JOIN employees e ON cr.employee_id = e.id
        JOIN campaigns c ON cr.campaign_id = c.id
        JOIN services s ON c.service_id = s.id
        JOIN services se ON e.service_id = se.id
        WHERE c.service_id != e.service_id
    """).fetchall()

    if mismatches:
        print("Attention : certains destinataires ne correspondent pas au service de leur campagne.")
        for mismatch in mismatches:
            print(dict(mismatch))
    else:
        print("Tous les destinataires appartiennent au service de leur campagne.")

    print("\n--- RÉPARTITION DES EMPLOYÉS ---")
    results = conn.execute("""
        SELECT s.nom, COUNT(e.id) AS total
        FROM services s
        LEFT JOIN employees e
            ON s.id = e.service_id AND e.actif = 1
        GROUP BY s.id
        ORDER BY s.nom
    """).fetchall()

    for result in results:
        print(f"{result['nom']} : {result['total']}")
