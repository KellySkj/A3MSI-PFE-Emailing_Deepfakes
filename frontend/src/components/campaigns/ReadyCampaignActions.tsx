import { useState } from 'react'
import { Eye, Loader2 } from 'lucide-react'

import Button from '../ui/Button'
import EmailPreview from './EmailPreview'
import SendCampaign from './SendCampaign'
import { backendError, getCampaignDetail } from '../../services/campaignService'
import type { Campaign, CampaignDetail } from '../../types/campaign'

/** Dans la fiche d'une campagne « Prête » : aperçu du mail puis envoi. */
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

      <div className="flex justify-end">
        <SendCampaign campaignId={campaign.id} recipients={campaign.recipients} onSent={onSent} />
      </div>
    </div>
  )
}
