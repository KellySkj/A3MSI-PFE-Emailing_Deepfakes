# reçoit le contexte et appelle l'API Gemini

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Any

from .gemini_service import generate_scenario, LINK_PLACEHOLDER, GeminiUnavailableError
from ..data.employees import get_service_contexts, get_employees_by_service
from ..data.services import get_service_id, update_service_context
from ..data.campaigns import (
    get_all_campaigns,
    get_campaign_by_id,
    create_campaign,
    create_campaign_recipients,
    get_campaign_recipients,
    update_campaign_recipient_status,
    update_campaign_status
)
from ..data.tracking import (
    get_campaign_tracking_stats,
    get_landing_content,
    get_campaigns_overview,
    get_employees_overview,
    record_tracking_event
)
from ..data.init_db import initialize_database

app = FastAPI()


# Gemini saturé : on renvoie une erreur 503 claire au lieu d'une erreur 500
@app.exception_handler(GeminiUnavailableError)
def gemini_unavailable_handler(request: Request, error: GeminiUnavailableError):
    print("Gemini indisponible :", error)
    return JSONResponse(
        status_code=503,
        content={"detail": "Gemini est temporairement saturé. Réessayez dans quelques minutes."}
    )

# Initialisation automatique de la base de données
@app.on_event("startup")
def startup_event():
    print("Initialisation de la base de données...")
    initialize_database()
    print("Base de données prête !")


class GenerationRequest(BaseModel):
    contexte: dict[str, Any]


class ServiceUpdateRequest(BaseModel):
    description: str | None = None
    logiciels: str | None = None
    projets: str | None = None
    contexte: str | None = None


class CampaignCreateRequest(BaseModel):
    service: str
    titre: str
    scenario_json: dict[str, Any] | None = None
    email_subject: str | None = None
    email_html: str | None = None
    email_text: str | None = None


class RecipientStatusUpdateRequest(BaseModel):
    status: str


class CampaignStatusUpdateRequest(BaseModel):
    status: str


class CampaignGenerationRequest(BaseModel):
    service: str

# --- Concernant les services ---

@app.get("/employees")
def list_employees():
    """Employés avec leurs résultats aux simulations, pour la console."""

    return get_employees_overview()


@app.get("/services")
def list_services():
    """Liste des services, avec le nombre d'employés actifs et l'état du contexte."""

    contexts = get_service_contexts()

    return [
        {
            "nom": context["service"],
            "nombre_employes": context["nombre_employes"],
            # Gemini a besoin d'au moins une description du service
            "contexte_renseigne": any(
                context.get(champ)
                for champ in ("description", "logiciels", "projets", "contexte")
            ),
        }
        for context in contexts.values()
    ]


@app.get("/services/{service}")
def get_service(service: str):
    try:
        contexts = get_service_contexts()
        employees = get_employees_by_service()

        if service not in contexts:
            raise HTTPException(
                status_code=404,
                detail="Service introuvable"
            )

        return {
            "contexte": contexts[service],
            # Un service peut n'avoir aucun employé actif
            "employes": employees.get(service, [])
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Erreur de récupération du service :", error)
        raise HTTPException(
            status_code=500,
            detail="Impossible de récupérer le service"
        )


@app.patch("/services/{service}")
def update_service(service: str, request: ServiceUpdateRequest):
    try:
        # 1. Vérifier que le service existe
        service_id = get_service_id(service)

        if service_id is None:
            raise HTTPException(
                status_code=404,
                detail="Service introuvable"
            )

        # 2. Récupérer uniquement les champs transmis
        updates = request.model_dump(
            exclude_unset=True
        )

        if not updates:
            raise HTTPException(
                status_code=400,
                detail="Aucune information à modifier"
            )

        # 3. Mettre à jour la base SQLite
        update_service_context(service_id, **updates)

        # 4. Retourner les informations actualisées
        contexts = get_service_contexts()

        return {
            "message": "Service mis à jour avec succès",
            "contexte": contexts[service]
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Erreur de modification du service :", error)

        raise HTTPException(
            status_code=500,
            detail="Impossible de modifier le service"
        )


# --- Concernant la génération de mails ---

@app.post("/generate")
def generate(request: GenerationRequest):
    try:
        resultat = generate_scenario(request.contexte)

        # On transmet juste le scénario
        return resultat["scenario"]

    except Exception as error:
        print("Erreur de génération :", error)
        raise HTTPException(
            status_code=500,
            detail="Erreur lors de la génération du scénario"
        )


# --- Concernant les campagnes ---

def generate_scenario_with_link(context, attempts=2):
    """Génère un scénario et vérifie qu'il contient le repère du lien.

    Gemini ne respecte pas toujours la consigne : on relance la génération
    si le repère {{LIEN}} est absent de la version HTML.
    """

    for _ in range(attempts):
        resultat = generate_scenario(context)
        scenario = resultat["scenario"]

        if LINK_PLACEHOLDER in scenario["html_email"]:
            # Filet de sécurité pour la version texte
            if LINK_PLACEHOLDER not in scenario["corps_email"]:
                scenario["corps_email"] += "\n\n" + LINK_PLACEHOLDER
            return resultat

    raise HTTPException(
        status_code=502,
        detail=f"Le scénario généré ne contient pas le lien {LINK_PLACEHOLDER}. Relancez la génération."
    )


@app.post("/campaigns/generate")
def generate_campaign_endpoint(request: CampaignGenerationRequest):

    # 1. Récupération du contexte du service
    contexts = get_service_contexts()
    context = contexts.get(request.service)

    if not context:
        raise HTTPException(
            status_code=404,
            detail="Service introuvable"
        )

    # 2. Vérification des employés actifs
    employees_by_service = get_employees_by_service()
    employees = employees_by_service.get(request.service, [])

    if not employees:
        raise HTTPException(
            status_code=400,
            detail="Aucun employé actif dans ce service"
        )

    # 3. Génération du scénario par Gemini (avec vérification du lien)
    resultat = generate_scenario_with_link(context)
    scenario = resultat["scenario"]

    # 4. Récupération de l'identifiant du service
    service_id = get_service_id(request.service)

    # 5. Création de la campagne en base
    campaign_id = create_campaign(
        service_id=service_id,
        titre=scenario["titre"],
        scenario_json=scenario,
        email_subject=scenario["objet_email"],
        email_html=scenario["html_email"],
        email_text=scenario["corps_email"]
    )

    # 6. Création des destinataires
    create_campaign_recipients(campaign_id)

    # 7. La campagne est prête pour prévisualisation
    update_campaign_status(campaign_id, "ready")

    # 8. Récupération des données enregistrées
    campaign = get_campaign_by_id(campaign_id)
    recipients = get_campaign_recipients(campaign_id)

    return {
        "message": "Campagne générée avec succès",
        "campaign": campaign,
        "recipients": recipients,
        "generation_time": resultat["duree"]
    }

@app.post("/campaigns")
def create_new_campaign(request: CampaignCreateRequest):
    try:
        # 1. Récupérer l'identifiant du service
        service_id = get_service_id(request.service)

        if service_id is None:
            raise HTTPException(
                status_code=404,
                detail="Service introuvable"
            )

        # 2. Créer la campagne dans SQLite
        campaign_id = create_campaign(
            service_id=service_id,
            titre=request.titre,
            scenario_json=request.scenario_json,
            email_subject=request.email_subject,
            email_html=request.email_html,
            email_text=request.email_text
        )

        # 3. Récupérer la campagne créée
        return get_campaign_by_id(campaign_id)

    except HTTPException:
        raise

    except Exception as error:
        print("Erreur de création de la campagne :", error)
        raise HTTPException(
            status_code=500,
            detail="Impossible de créer la campagne"
        )


@app.get("/campaigns")
def get_campaigns():
    try:
        return get_all_campaigns()
    except Exception as error:
        print("Erreur de récupération des campagnes :", error)
        raise HTTPException(
            status_code=500,
            detail="Impossible de récupérer les campagnes"
        )


@app.get("/campaigns/overview")
def campaigns_overview():
    """Résumé des campagnes avec envois et clics, pour la console."""

    return get_campaigns_overview()


@app.get("/campaigns/{campaign_id}")
def get_campaign(campaign_id: int):
    try:
        campaign = get_campaign_by_id(campaign_id)

        if campaign is None:
            raise HTTPException(
                status_code=404,
                detail="Campagne introuvable"
            )

        return campaign

    except HTTPException:
        raise
    except Exception as error:
        print("Erreur de récupération de la campagne :", error)
        raise HTTPException(
            status_code=500,
            detail="Impossible de récupérer la campagne"
        )

@app.get("/campaigns/{campaign_id}/recipients")
def get_recipients(campaign_id: int):
    try:
        # 1. Vérifier que la campagne existe
        campaign = get_campaign_by_id(campaign_id)

        if campaign is None:
            raise HTTPException(
                status_code=404,
                detail="Campagne introuvable"
            )

        # 2. Récupérer ses destinataires
        recipients = get_campaign_recipients(campaign_id)

        return {
            "campaign_id": campaign_id,
            "total": len(recipients),
            "recipients": recipients
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Erreur de récupération des destinataires :", error)

        raise HTTPException(
            status_code=500,
            detail="Impossible de récupérer les destinataires"
        )

@app.patch("/campaigns/{campaign_id}/recipients/{recipient_id}")
def update_recipient_status(
    campaign_id: int,
    recipient_id: int,
    request: RecipientStatusUpdateRequest
):
    try:
        # Vérifier que la campagne existe
        campaign = get_campaign_by_id(campaign_id)

        if campaign is None:
            raise HTTPException(
                status_code=404,
                detail="Campagne introuvable"
            )

        # Mettre à jour le statut du destinataire
        updated = update_campaign_recipient_status(
            campaign_id,
            recipient_id,
            request.status
        )

        if not updated:
            raise HTTPException(
                status_code=404,
                detail="Destinataire introuvable dans cette campagne"
            )

        return {
            "message": "Statut du destinataire mis à jour",
            "campaign_id": campaign_id,
            "recipient_id": recipient_id,
            "status": request.status
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except HTTPException:
        raise

    except Exception as error:
        print("Erreur de mise à jour du destinataire :", error)
        raise HTTPException(
            status_code=500,
            detail="Impossible de mettre à jour le destinataire"
        )

@app.patch("/campaigns/{campaign_id}/status")
def update_status(
    campaign_id: int,
    request: CampaignStatusUpdateRequest
):
    try:
        # Vérifier que la campagne existe
        campaign = get_campaign_by_id(campaign_id)

        if campaign is None:
            raise HTTPException(
                status_code=404,
                detail="Campagne introuvable"
            )

        # Mettre à jour son statut
        updated = update_campaign_status(
            campaign_id,
            request.status
        )

        if not updated:
            raise HTTPException(
                status_code=404,
                detail="Campagne introuvable"
            )

        return {
            "message": "Statut de la campagne mis à jour",
            "campaign_id": campaign_id,
            "status": request.status
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except HTTPException:
        raise

    except Exception as error:
        print("Erreur de mise à jour de la campagne :", error)
        raise HTTPException(
            status_code=500,
            detail="Impossible de mettre à jour la campagne"
        )

@app.get("/campaigns/{campaign_id}/stats")
def get_campaign_stats(campaign_id: int):
    try:
        campaign = get_campaign_by_id(campaign_id)

        if campaign is None:
            raise HTTPException(
                status_code=404,
                detail="Campagne introuvable"
            )

        return get_campaign_tracking_stats(campaign_id)

    except HTTPException:
        raise
    except Exception as error:
        print("Erreur de récupération des statistiques :", error)
        raise HTTPException(
            status_code=500,
            detail="Impossible de récupérer les statistiques"
        )


# --- Concernant le suivi des clics ---

@app.post("/tracking/{tracking_token}/click")
def track_click(tracking_token: str):
    """Enregistre le clic d'un destinataire et renvoie le contenu pédagogique."""

    landing = get_landing_content(tracking_token)

    if landing is None:
        raise HTTPException(
            status_code=404,
            detail="Lien de suivi inconnu"
        )

    record_tracking_event(tracking_token, "click")

    return landing
