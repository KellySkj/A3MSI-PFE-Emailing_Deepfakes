import csv
from .database import get_connection, DATA_DIR
_UNSET = object()


def import_services():
    """Importe les services présents dans le fichier AD."""

    with get_connection() as conn:
        with open(DATA_DIR / "fake_ad_export.csv", "r", encoding="utf-8-sig", newline="") as file:
            reader = csv.DictReader(file)

            for row in reader:
                service_name = row["service"].strip()

                if not service_name:
                    continue

                conn.execute("""
                    INSERT INTO services (nom)
                    VALUES (?)
                    ON CONFLICT(nom) DO NOTHING
                """, (service_name,))

        result = conn.execute("SELECT COUNT(*) FROM services")
        print(f"Nombre de services : {result.fetchone()[0]}")


def get_service_id(service_name):
    """Retourne l'identifiant d'un service à partir de son nom."""

    with get_connection() as conn:
        result = conn.execute("""
            SELECT id FROM services
            WHERE nom = ?
        """, (service_name,)).fetchone()

        return result["id"] if result else None


def get_all_services():
    """Retourne la liste de tous les services."""

    with get_connection() as conn:
        services = conn.execute("""
            SELECT *
            FROM services
            ORDER BY nom
        """).fetchall()

        return [dict(service) for service in services]


def get_service_by_id(service_id):
    """Retourne les informations d'un service précis."""

    with get_connection() as conn:
        service = conn.execute("""
            SELECT *
            FROM services
            WHERE id = ?
        """, (service_id,)).fetchone()

        return dict(service) if service else None


def update_service_context(
    service_id,
    description=_UNSET,
    logiciels=_UNSET,
    projets=_UNSET,
    contexte=_UNSET
):
    updates = {}

    if description is not _UNSET:
        updates["description"] = description

    if logiciels is not _UNSET:
        updates["logiciels"] = logiciels

    if projets is not _UNSET:
        updates["projets"] = projets

    if contexte is not _UNSET:
        updates["contexte"] = contexte

    if not updates:
        return

    columns = ", ".join(f"{column} = ?" for column in updates)

    values = list(updates.values())
    values.extend([service_id])

    with get_connection() as conn:
        conn.execute(
            f"""
            UPDATE services
            SET {columns}, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            values
        )


if __name__ == "__main__":
    from .database import create_database

    create_database()
    import_services()

    print("\n--- LISTE DES SERVICES ---")
    for service in get_all_services():
        print(service)
