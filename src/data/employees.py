import csv
from .database import get_connection, DATA_DIR, create_database
from .services import get_service_id, import_services


def import_employees():
    """Importe les employés depuis le fichier AD."""

    with get_connection() as conn:

        # Récupération des services déjà enregistrés
        services = conn.execute("""
            SELECT id, nom FROM services
        """).fetchall()

        # Création d'un dictionnaire nom du service -> identifiant
        service_ids = {
            service["nom"]: service["id"]
            for service in services
        }

        with open(DATA_DIR / "test_ad.csv",
                  "r", encoding="utf-8-sig", newline="") as file:

            reader = csv.DictReader(file)

            for row in reader:
                service_name = row["service"].strip()
                service_id = service_ids.get(service_name)

                if service_id is None:
                    print(f"Service introuvable : {service_name}")
                    continue

                actif_value = (row.get("actif") or "").strip().lower()
                actif = 1 if actif_value == "true" else 0

                conn.execute("""
                    INSERT INTO employees (
                        object_id, prenom, nom, email,
                        service_id, poste, manager_object_id, actif
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(object_id) DO NOTHING
                """, (
                    row["object_id"],
                    row["prenom"],
                    row["nom"],
                    row["email"],
                    service_id,
                    row["poste"] or None,
                    row["manager_object_id"] or None,
                    actif
                ))

        result = conn.execute("SELECT COUNT(*) FROM employees")
        print(f"Nombre d'employés : {result.fetchone()[0]}")



def count_employees():
    with get_connection() as conn:
        result = conn.execute("SELECT COUNT(*) FROM employees")
        return result.fetchone()[0]


def get_employee_groups():
    with get_connection() as conn:
        groups = conn.execute("""
            SELECT services.nom AS service, COUNT(*) AS employee_count
            FROM employees
            JOIN services ON employees.service_id = services.id
            WHERE employees.actif = 1
            GROUP BY services.id, services.nom
            ORDER BY services.nom
        """).fetchall()

        return [dict(group) for group in groups]


def get_employees_by_service():
    with get_connection() as conn:
        employees = conn.execute("""
            SELECT
                employees.id,
                employees.object_id,
                employees.prenom,
                employees.email,
                services.nom AS service,
                employees.poste
            FROM employees
            JOIN services ON employees.service_id = services.id
            WHERE employees.actif = 1
            ORDER BY services.nom, employees.nom
        """).fetchall()

        groups = {}

        for employee in employees:
            service = employee["service"]

            if service not in groups:
                groups[service] = []

            groups[service].append(dict(employee))

        return groups


def get_service_contexts():
    with get_connection() as conn:

        services = conn.execute("""
            SELECT id, nom, description, logiciels, projets, contexte
            FROM services
            ORDER BY nom
        """).fetchall()

        contexts = {}

        for service in services:
            contexts[service["nom"]] = {
                "service": service["nom"],
                "nombre_employes": 0,
                "postes": set(),
                "description": service["description"],
                "logiciels": service["logiciels"],
                "projets": service["projets"],
                "contexte": service["contexte"]
            }

        employees = conn.execute("""
            SELECT services.nom AS service, employees.poste
            FROM employees
            JOIN services ON employees.service_id = services.id
            WHERE employees.actif = 1
        """).fetchall()

        for employee in employees:
            service = employee["service"]
            poste = employee["poste"]

            contexts[service]["nombre_employes"] += 1

            if poste:
                contexts[service]["postes"].add(poste)

        for context in contexts.values():
            context["postes"] = sorted(context["postes"])

        return contexts


if __name__ == "__main__":
    from .database import create_database
    create_database()
    import_services()
    import_employees()
    print(f"Nombre d'employés : {count_employees()}")
    for group in get_employee_groups():
            print(group)

    groups = get_employees_by_service()
    for service, employees in groups.items():
        print(f"\n{service} : {len(employees)} employés")
        for employee in employees:
            print(f" - {employee['prenom']} ({employee['poste']})")

    print("\n--- CONTEXTES POUR GEMINI ---")
    contexts = get_service_contexts()
    for service, context in contexts.items():
        print(context)