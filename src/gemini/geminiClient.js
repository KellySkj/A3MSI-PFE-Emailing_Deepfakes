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


// Récupérer les statistiques d'une campagne
export async function getCampaignStats(id) {
    const response = await fetch(`${PYTHON_API_URL}/campaigns/${id}/stats`);

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Erreur API Python (${response.status}) : ${error}`);
    }

    return await response.json();
}
