import { useState } from 'react'
import { CalendarClock, Eye, Loader2, X } from 'lucide-react'

import Button from '../ui/Button'
import EmailPreview from './EmailPreview'
import SendCampaign from './SendCampaign'
import { useToast } from '../ui/Toast'
import { backendError, getCampaignDetail, scheduleCampaign } from '../../services/campaignService'
import type { Campaign, CampaignDetail } from '../../types/campaign'

/** Maintenant, au format attendu par <input type="datetime-local"> (heure locale). */
function localNowInput() {
  const now = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000)
  return now.toISOString().slice(0, 16)
}

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })

/** Dans la fiche d'une campagne « Prête » ou « Programmée » : aperçu, programmation, envoi. */
export default function ReadyCampaignActions({
  campaign,
  onSent,
}: {
  campaign: Campaign
  onSent: () => void
}) {
  const [detail, setDetail] = useState<CampaignDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [when, setWhen] = useState('')
  const [scheduling, setScheduling] = useState(false)
  const notify = useToast()

  async function loadPreview() {
    setLoading(true)
    setError(null)
    try {
      setDetail(await getCampaignDetail(campaign.id))
    } catch (e) {
      setError(backendError(e, 'Impossible de charger l’aperçu.'))
    } finally {
      setLoading(false)
    }
  }

  async function schedule(scheduledAt: string | null) {
    setScheduling(true)
    setError(null)
    try {
      await scheduleCampaign(campaign.id, scheduledAt)
      notify(scheduledAt ? 'Envoi programmé' : 'Programmation annulée')
      onSent()
    } catch (e) {
      setError(backendError(e, 'Impossible de programmer la campagne.'))
    } finally {
      setScheduling(false)
    }
  }

  return (
    <div className="mt-7 pt-6 border-t border-stone-100 space-y-5">
      {detail ? (
        <EmailPreview campaign={detail} />
      ) : (
        <Button variant="secondary" onClick={loadPreview} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Eye size={16} />}
          Voir le mail avant l’envoi
        </Button>
      )}
      {error && <p className="text-sm text-brand-700">{error}</p>}

      {/* Programmation */}
      <div className="bg-stone-50 rounded-lg p-4">
        {campaign.scheduledAt ? (
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-sm text-stone-700 flex items-center gap-2">
              <CalendarClock size={16} className="text-petrol" />
              Programmée pour le <strong>{formatDateTime(campaign.scheduledAt)}</strong>
            </p>
            <Button variant="ghost" onClick={() => schedule(null)} disabled={scheduling}>
              {scheduling ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
              Annuler la programmation
            </Button>
          </div>
        ) : (
          <div className="flex items-end gap-3 flex-wrap">
            <label className="flex-1 min-w-[200px]">
              <span className="text-sm font-medium flex items-center gap-2">
                <CalendarClock size={16} /> Programmer l’envoi
              </span>
              <input
                type="datetime-local"
                value={when}
                min={localNowInput()}
                onChange={(e) => setWhen(e.target.value)}
                className="mt-2 w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface
                  outline-none focus:border-stone-400"
              />
            </label>
            <Button
              variant="secondary"
              disabled={scheduling || !when}
              onClick={() => schedule(new Date(when).toISOString())}
            >
              {scheduling ? <Loader2 size={16} className="animate-spin" /> : <CalendarClock size={16} />}
              Programmer
            </Button>
          </div>
        )}
      </div>

      {/* Envoi immédiat */}
      <div className="flex items-center justify-end gap-3">
        <span className="text-xs text-stone-400">ou</span>
        <SendCampaign campaignId={campaign.id} recipients={campaign.recipients} onSent={onSent} />
      </div>
    </div>
  )
}
