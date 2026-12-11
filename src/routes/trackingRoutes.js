// Suivi des clics : route publique appelée quand un destinataire clique
// sur le lien d'un e-mail de simulation (GET /t/:token)

import express from "express";
import {recordClick} from "../gemini/geminiClient.js";

const router = express.Router();

// Format des jetons générés par secrets.token_urlsafe(32)
const TOKEN_FORMAT = /^[A-Za-z0-9_-]{20,128}$/;

router.get("/:token", async (req, res) => {
    const {token} = req.params;
    let content = null;

    // Les requêtes HEAD (souvent des robots d'analyse) ne comptent pas comme un clic
    if (req.method === "GET" && TOKEN_FORMAT.test(token)) {
        try {
            content = await recordClick(token);
        } catch (error) {
            // On affiche quand même la page : le collaborateur ne doit pas voir d'erreur
            console.error("Erreur d'enregistrement du clic :", error);
        }
    }

    res.set({
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "Referrer-Policy": "no-referrer"
    });

    // Même page si le jeton est inconnu : on ne révèle rien
    res.type("html").send(renderLandingPage(content));
});


// Échappe le texte venant de la base avant de l'insérer dans le HTML
function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function renderLandingPage(content) {
    const indices = content?.indices_suspects ?? [];
    const explication = content?.explication_pedagogique ?? "";

    const indicesSection = indices.length > 0 ? `
        <section>
            <h2>Les indices qui auraient pu vous alerter</h2>
            <ul>${indices.map((indice) => `<li>${escapeHtml(indice)}</li>`).join("")}</ul>
        </section>` : "";

    const explicationSection = explication ? `
        <section>
            <h2>Pourquoi ce message était suspect</h2>
            <p>${escapeHtml(explication)}</p>
        </section>` : "";

    return `<!doctype html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Exercice de sensibilisation</title>
    <style>
        body { margin: 0; background: #f7f5f2; color: #1c1917;
               font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; line-height: 1.6; }
        main { max-width: 640px; margin: 0 auto; padding: 56px 24px; }
        .eyebrow { font-size: 12px; letter-spacing: .16em; text-transform: uppercase; color: #a33b41; margin: 0 0 12px; }
        h1 { font-family: Georgia, "Times New Roman", serif; font-weight: 500; font-size: 32px; line-height: 1.25; margin: 0 0 20px; }
        h2 { font-size: 16px; margin: 0 0 8px; }
        section { background: #fff; border: 1px solid #e7e5e4; border-radius: 12px; padding: 20px 24px; margin-top: 20px; }
        ul { margin: 0; padding-left: 20px; }
        li + li { margin-top: 6px; }
        p { margin: 0; }
        .lead { color: #44403c; }
        footer { margin-top: 32px; font-size: 13px; color: #78716c; }
    </style>
</head>
<body>
<main>
    <p class="eyebrow">Exercice de sensibilisation</p>
    <h1>Ce message était une simulation d’hameçonnage</h1>
    <p class="lead">
        Pas d’inquiétude : cet e-mail faisait partie d’un exercice organisé par votre entreprise
        pour apprendre à repérer les tentatives d’hameçonnage (phishing). Rien n’a été installé
        sur votre poste. Seul votre clic a été enregistré, afin de mesurer les résultats de l’exercice.
    </p>
    ${indicesSection}
    ${explicationSection}
    <section>
        <h2>Les bons réflexes</h2>
        <ul>
            <li>Vérifier l’adresse réelle de l’expéditeur avant d’agir.</li>
            <li>Se méfier des demandes inhabituelles, même lorsqu’elles semblent légitimes.</li>
            <li>Survoler un lien avant de cliquer pour voir où il mène.</li>
            <li>En cas de doute, signaler le message à votre service informatique.</li>
        </ul>
    </section>
    <footer>Vous pouvez fermer cette page.</footer>
</main>
</body>
</html>`;
}

export default router;
