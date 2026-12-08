from .database import create_database
from .services import import_services
from .employees import import_employees


def initialize_database():
    """Initialise la structure et importe les données."""

    print("\n========== INITIALISATION DE LA BASE ==========")

    print("\n1. Création des tables")
    create_database()

    print("\n2. Import des services")
    import_services()

    print("\n3. Import des employés")
    import_employees()

    print("\n========== INITIALISATION TERMINÉE ==========")


if __name__ == "__main__":
    initialize_database()
