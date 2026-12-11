import { useState } from 'react'
import { Eye, EyeOff, Mail } from 'lucide-react'

import Card from '../ui/Card'
import type { CampaignDetail } from '../../types/campaign'

/**
 * Aperçu du mail tel que le recevra un destinataire.
 * Le HTML généré par Gemini est affiché dans une iframe isolée (sandbox) :
 * aucun script ne peut s'exécuter et le lien n'est pas cliquable.
 */
export default function EmailPreview({
  campaign,
  previewName = 'Camille',
}: {
  campaign: CampaignDetail
  previewName?: string
}) {
  const [showHints, setShowHints] = useState(true)

  const personalize = (content: string) =>
    content
      .replace(/\{\{?PRENOM\}?\}/gi, previewName)
      .replace(/\{\{?\s*LIEN\s*\}?\}/gi, '#lien-de-suivi')

  return (
    <div className="space-y-5">
      <Card flush>
        <div className="flex items-center justify-between gap-3 px-5 py-3 bg-stone-50 border-b border-stone-200">
          <p className="text-xs text-stone-500">Aperçu tel que reçu par {previewName}</p>
          {campaign.hints.length > 0 && (
            <button
              onClick={() => setShowHints(!showHints)}
              className="flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
            >
              {showHints ? <EyeOff size={14} /> : <Eye size={14} />}
              {showHints ? 'Masquer' : 'Afficher'} les indices
            </button>
          )}
        </div>

        <div className="px-6 pt-5 pb-4 border-b border-stone-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 shrink-0">
            <Mail size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-stone-400">Objet</p>
            <h3 className="font-semibold truncate">{personalize(campaign.subject)}</h3>
          </div>
        </div>

        {campaign.html ? (
          <iframe
            title="Aperçu de l’e-mail"
            sandbox=""
            srcDoc={personalize(campaign.html)}
            className="w-full h-[440px] bg-white"
          />
        ) : (
          <p className="p-6 text-sm text-stone-700 whitespace-pre-line leading-relaxed">
            {personalize(campaign.text)}
          </p>
        )}
      </Card>

      {showHints && campaign.hints.length > 0 && (
        <Card title="Indices à repérer" description="Affichés au collaborateur s’il clique sur le lien">
          <ol className="space-y-2.5">
            {campaign.hints.map((hint, i) => (
              <li key={hint} className="flex gap-3 text-sm">
                <span className="w-6 h-6 rounded-full border border-stone-300 text-stone-600 text-xs font-medium
                  flex items-center justify-center shrink-0">{i + 1}</span>
                {hint}
              </li>
            ))}
          </ol>
          {campaign.explanation && (
            <p className="mt-5 pt-4 border-t border-stone-100 text-sm text-stone-600 leading-relaxed">
              {campaign.explanation}
            </p>
          )}
        </Card>
      )}
    </div>
  )
}
