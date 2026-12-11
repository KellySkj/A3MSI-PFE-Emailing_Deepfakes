// Intermédiaire entre backend Node et API FastAPI

const PYTHON_API_URL = "http://127.0.0.1:8001";

// Demande à Python de générer un scénario avec Gemini
export async function generateScenario(contexte) {
    const response = await fetch(`${PYTHON_API_URL}/generate`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({contexte})
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    const scenario = await response.json();

    return scenario;
}

// Liste des services (nom, nombre d'employés, contexte renseigné ou non)
export async function getServices() {
    const response = await fetch(`${PYTHON_API_URL}/services`);

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    return await response.json();
}

// Demande à Python les informations d'un service depuis SQLite via FastAPI
export async function getServiceData(service) {
    const response = await fetch(
        `${PYTHON_API_URL}/services/${encodeURIComponent(service)}`
    );

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    return await response.json();
}

// Transmission des champs à modifier à FastAPI
export async function updateServiceContext(service, updates) {
    const response = await fetch(
        `http://127.0.0.1:8001/services/${encodeURIComponent(service)}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updates)
        }
    );

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Impossible de modifier le service");
    }

    return await response.json();
}


// Récupérer toutes les campagnes
export async function getCampaigns() {
    const response = await fetch(`${PYTHON_API_URL}/campaigns`);

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    return await response.json();
}


// Récupérer une campagne par son identifiant
export async function getCampaignById(id) {
    const response = await fetch(`${PYTHON_API_URL}/campaigns/${id}`);

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    return await response.json();
}


// Créer une campagne
export async function createCampaign(data) {
    const response = await fetch(`${PYTHON_API_URL}/campaigns`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    return await response.json();
}

// Demander à FastAPI de générer et enregistrer une campagne complète
export async function generateCampaign(service) {
    const response = await fetch(`${PYTHON_API_URL}/campaigns/generate`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({service})
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(
            `Erreur API Python (${response.status}) : ${error}`
        );
    }

    return await response.json();
}


// Récupérer les statistiques d'une campagne
export async function getCampaignStats(id) {
    const response = await fetch(`${PYTHON_API_URL}/campaigns/${id}/stats`);

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    return await response.json();
}

// Récupération des destinataires d'une campagne
export async function getCampaignRecipients(id) {
    const response = await fetch(
        `${PYTHON_API_URL}/campaigns/${id}/recipients`
    );

    if (!response.ok) {
        throw new Error(
            `Erreur lors de la récupération des destinataires : ${response.status}`
        );
    }

    return await response.json();
}

export async function updateCampaignRecipientStatus(campaignId, recipientId, status) {
    const response = await fetch(
        `${PYTHON_API_URL}/campaigns/${campaignId}/recipients/${recipientId}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({status})
        }
    );

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "Erreur lors de la mise à jour du destinataire");
    }

    return await response.json();
}

export async function updateCampaignStatus(campaignId, status) {
    const response = await fetch(
        `${PYTHON_API_URL}/campaigns/${campaignId}/status`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({status})
        }
    );

    if (!response.ok) {
        const error = await response.json();
        throw new Error(
            error.detail || "Erreur lors de la mise à jour de la campagne"
        );
    }

    return await response.json();
}

// Enregistrer le clic d'un destinataire et récupérer le contenu pédagogique
// Retourne null si le jeton est inconnu
export async function recordClick(token) {
    const response = await fetch(
        `${PYTHON_API_URL}/tracking/${encodeURIComponent(token)}/click`,
        {method: "POST"}
    );

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    return await response.json();
}


// Résumé des campagnes (chiffres clés) pour la console
export async function getCampaignsOverview() {
    const response = await fetch(`${PYTHON_API_URL}/campaigns/overview`);

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    return await response.json();
}


// Employés avec leurs résultats aux simulations
export async function getEmployeesOverview() {
    const response = await fetch(`${PYTHON_API_URL}/employees`);

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    return await response.json();
}

