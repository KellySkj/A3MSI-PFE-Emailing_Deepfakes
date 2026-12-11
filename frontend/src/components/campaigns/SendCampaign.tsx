import { useState } from 'react'
import { Loader2, Send } from 'lucide-react'

import Button from '../ui/Button'
import { useToast } from '../ui/Toast'
import { backendError, sendCampaign } from '../../services/campaignService'
import type { SendResult } from '../../types/campaign'

/**
 * Bouton d'envoi en deux temps : un premier clic demande confirmation,
 * le second déclenche l'envoi réel (POST /campaigns/:id/send).
 */
export default function SendCampaign({
  campaignId,
  recipients,
  onSent,
}: {
  campaignId: number
  recipients: number
  onSent?: (result: SendResult) => void
}) {
  const [step, setStep] = useState<'idle' | 'confirm' | 'sending'>('idle')
  const [error, setError] = useState<string | null>(null)
  const notify = useToast()

  async function send() {
    setStep('sending')
    setError(null)
    try {
      const result = await sendCampaign(campaignId)
      notify(
        result.failed > 0
          ? `${result.sent} e-mail(s) envoyé(s), ${result.failed} échec(s)`
          : `${result.sent} e-mail(s) envoyé(s)${result.testEmail ? ` vers ${result.testEmail}` : ''}`,
        result.failed > 0 ? 'info' : 'success',
      )
      onSent?.(result)
    } catch (e) {
      setError(backendError(e, 'L’envoi a échoué. Vérifiez le terminal Express.'))
    } finally {
      setStep('idle')
    }
  }

  if (step === 'confirm') {
    return (
      <div className="w-full rounded-lg border border-stone-200 bg-stone-50 p-4 space-y-3">
        <p className="text-sm text-stone-700">
          Envoyer cette campagne à <strong>{recipients} destinataire(s)</strong> ? L’envoi est définitif.
        </p>
        <p className="text-xs text-stone-500">
          Mode test : le serveur redirige tous les e-mails vers l’adresse configurée dans <code>TEST_EMAIL</code>.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setStep('idle')}>Annuler</Button>
          <Button onClick={send}><Send size={16} /> Confirmer l’envoi</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Button onClick={() => setStep('confirm')} disabled={step === 'sending' || recipients === 0}>
        {step === 'sending' ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        {step === 'sending' ? 'Envoi en cours…' : `Envoyer à ${recipients} destinataire(s)`}
      </Button>
      {error && <p className="text-sm text-brand-700">{error}</p>}
    </div>
  )
}
