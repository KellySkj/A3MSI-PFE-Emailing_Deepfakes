import { useState, type ReactNode } from 'react'
import { Building2, Send, CalendarRange, Sparkles, Save, Loader2, RotateCcw, FlaskConical, Palette, Network } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import AppearancePanel from '../components/settings/AppearancePanel'
import ServiceContextPanel from '../components/settings/ServiceContextPanel'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { useAsync } from '../hooks/useAsync'
import { getSettings, saveSettings } from '../services/settingsService'
import type { AppSettings } from '../types/settings'

const tabs = [
  { id: 'apparence', label: 'Apparence', icon: Palette },
  { id: 'services', label: 'Contexte des services', icon: Network },
  { id: 'organisation', label: 'Organisation', icon: Building2 },
  { id: 'envoi', label: 'Envoi des e-mails', icon: Send },
  { id: 'campagnes', label: 'Campagnes', icon: CalendarRange },
  { id: 'ia', label: 'Intelligence artificielle', icon: Sparkles },
] as const

type TabId = (typeof tabs)[number]['id']

/** Onglets qui s'enregistrent eux-mêmes (pas de bouton Enregistrer global). */
const selfSavingTabs: TabId[] = ['apparence', 'services']
const isTabId = (value: string | null): value is TabId => tabs.some((t) => t.id === value)

const inputClass = `w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface
  outline-none focus:border-stone-400`

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid sm:grid-cols-3 gap-2 sm:gap-6 py-5 border-b border-stone-100 last:border-0">
      <div>
        <span className="text-sm font-medium">{label}</span>
        {hint && <p className="text-xs text-stone-500 mt-1">{hint}</p>}
      </div>
      <div className="sm:col-span-2">{children}</div>
    </label>
  )
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-stone-900' : 'bg-stone-200'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full shadow transition-transform
        ${checked ? 'translate-x-5 bg-stone-50' : 'bg-surface ring-1 ring-stone-300'}`} />
    </button>
  )
}

export default function Settings() {
  const { data, loading } = useAsync(getSettings)
  if (loading || !data) return <PageSkeleton />
  return <SettingsForm initial={data} />
}

function SettingsForm({ initial }: { initial: AppSettings }) {
  const [settings, setSettings] = useState<AppSettings>(initial)
  const [saved, setSaved] = useState<AppSettings>(initial)
  // L'onglet peut être ouvert directement : /settings?tab=services&service=Comptabilite
  const [params] = useSearchParams()
  const [tab, setTab] = useState<TabId>(isTabId(params.get('tab')) ? (params.get('tab') as TabId) : 'apparence')
  const [saving, setSaving] = useState(false)
  const notify = useToast()

  const dirty = JSON.stringify(settings) !== JSON.stringify(saved)

  // Met à jour un champ d'une section
  function update<S extends keyof AppSettings, K extends keyof AppSettings[S]>(section: S, key: K, value: AppSettings[S][K]) {
    setSettings((s) => ({ ...s, [section]: { ...s[section], [key]: value } }))
  }

  async function handleSave() {
    setSaving(true)
    setSaved(await saveSettings(settings))
    setSaving(false)
    notify('Paramètres enregistrés')
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Outils"
        title="Configuration"
        description="Paramètres de l’organisation, de l’envoi des simulations et de la génération par IA."
        actions={!selfSavingTabs.includes(tab) && (
          <>
            <Button variant="ghost" disabled={!dirty || saving} onClick={() => setSettings(saved)}>
              <RotateCcw size={16} /> Annuler
            </Button>
            <Button disabled={!dirty || saving} onClick={handleSave}>
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Enregistrer
            </Button>
          </>
        )}
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
        <nav className="bg-surface border border-stone-200 rounded-xl p-2 flex lg:flex-col gap-1 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm whitespace-nowrap transition-colors
                ${tab === id ? 'bg-stone-100 text-stone-900 font-medium' : 'text-stone-600 hover:bg-stone-50'}`}
            >
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>

        <Card
          className="lg:col-span-3"
          title={tabs.find((t) => t.id === tab)?.label}
          description={tab === 'apparence' ? 'Préférence personnelle, appliquée immédiatement et mémorisée sur cet appareil.' : undefined}
        >
          {tab === 'apparence' && <AppearancePanel />}

          {tab === 'services' && <ServiceContextPanel initialService={params.get('service') ?? undefined} />}

          {tab === 'organisation' && (
            <>
              <Field label="Nom de l’organisation">
                <input className={inputClass} value={settings.organisation.nom}
                  onChange={(e) => update('organisation', 'nom', e.target.value)} />
              </Field>
              <Field label="Domaine de messagerie" hint="Utilisé pour vérifier les adresses importées.">
                <input className={inputClass} value={settings.organisation.domaine}
                  onChange={(e) => update('organisation', 'domaine', e.target.value)} />
              </Field>
              <Field label="Contact sécurité" hint="Adresse de signalement affichée aux collaborateurs.">
                <input type="email" className={inputClass} value={settings.organisation.contactSecurite}
                  onChange={(e) => update('organisation', 'contactSecurite', e.target.value)} />
              </Field>
            </>
          )}

          {tab === 'envoi' && (
            <>
              {settings.envoi.modeTest && (
                <div className="mb-2 pl-4 py-1 border-l-2 border-brand-300 text-stone-600 text-sm flex gap-3">
                  <FlaskConical size={18} className="shrink-0 mt-0.5" />
                  Mode test actif : tous les e-mails sont redirigés vers l’adresse de test (variable TEST_EMAIL du backend).
                </div>
              )}
              <Field label="Mode test" hint="Redirige tous les envois vers une seule adresse.">
                <Toggle checked={settings.envoi.modeTest} onChange={(v) => update('envoi', 'modeTest', v)} />
              </Field>
              <Field label="Adresse de test">
                <input type="email" className={inputClass} value={settings.envoi.emailTest}
                  disabled={!settings.envoi.modeTest}
                  onChange={(e) => update('envoi', 'emailTest', e.target.value)} />
              </Field>
              <Field label="Adresse d’expédition" hint="Configurée côté SMTP (nodemailer).">
                <input type="email" className={inputClass} value={settings.envoi.expediteur}
                  onChange={(e) => update('envoi', 'expediteur', e.target.value)} />
              </Field>
              <Field label="Limite d’envoi" hint="Nombre maximal d’e-mails par heure.">
                <input type="number" min={1} className={`${inputClass} max-w-40`} value={settings.envoi.limiteParHeure}
                  onChange={(e) => update('envoi', 'limiteParHeure', Number(e.target.value))} />
              </Field>
            </>
          )}

          {tab === 'campagnes' && (
            <>
              <Field label="Durée par défaut" hint="En jours.">
                <input type="number" min={1} max={30} className={`${inputClass} max-w-40`}
                  value={settings.campagnes.dureeParDefautJours}
                  onChange={(e) => update('campagnes', 'dureeParDefautJours', Number(e.target.value))} />
              </Field>
              <Field label="Page de sensibilisation" hint="Affichée au collaborateur après un clic.">
                <Toggle checked={settings.campagnes.pageAtterrissage}
                  onChange={(v) => update('campagnes', 'pageAtterrissage', v)} />
              </Field>
              <Field label="Formation automatique" hint="Assigne un module après un clic sur une simulation.">
                <Toggle checked={settings.campagnes.formationAutomatique}
                  onChange={(v) => update('campagnes', 'formationAutomatique', v)} />
              </Field>
            </>
          )}

          {tab === 'ia' && (
            <>
              <Field label="Modèle" hint="Modèle Gemini utilisé pour la génération.">
                <select className={inputClass} value={settings.ia.modele}
                  onChange={(e) => update('ia', 'modele', e.target.value)}>
                  {['gemini-2.5-flash', 'gemini-2.5-pro'].map((m) => <option key={m}>{m}</option>)}
                </select>
              </Field>
              <Field label="Difficulté par défaut">
                <select className={inputClass} value={settings.ia.difficulteParDefaut}
                  onChange={(e) => update('ia', 'difficulteParDefaut', e.target.value)}>
                  {['Facile', 'Intermédiaire', 'Avancée', 'Très avancée'].map((d) => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Validation manuelle" hint="Un administrateur doit valider chaque scénario avant envoi.">
                <Toggle checked={settings.ia.validationManuelle} onChange={(v) => update('ia', 'validationManuelle', v)} />
              </Field>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
