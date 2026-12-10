import { useState } from 'react'
import {
  GraduationCap,
  PlayCircle,
  ListChecks,
  MousePointer2,
  FileText,
  Clock,
  Users,
  Award,
  Target,
  Send,
  BookOpen,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge, { type BadgeTone } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import ProgressBar from '../components/ui/ProgressBar'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import KpiCard from '../components/dashboard/KpiCard'
import { useAsync } from '../hooks/useAsync'
import { getTrainings } from '../services/trainingService'
import { percent } from '../lib/format'
import type { TrainingFormat, TrainingModule } from '../types/training'

const formatIcon: Record<TrainingFormat, typeof PlayCircle> = {
  'Vidéo': PlayCircle,
  'Quiz': ListChecks,
  'Module interactif': MousePointer2,
  'Fiche réflexe': FileText,
}

const topicTone: Record<TrainingModule['topic'], BadgeTone> = {
  Phishing: 'neutral',
  Deepfake: 'neutral',
  'Mots de passe': 'neutral',
  'Ingénierie sociale': 'neutral',
}

const topics = ['Tous', 'Phishing', 'Deepfake', 'Ingénierie sociale', 'Mots de passe'] as const

export default function Training() {
  const { data: modules, loading } = useAsync(getTrainings)
  const [topic, setTopic] = useState<(typeof topics)[number]>('Tous')
  const [assigning, setAssigning] = useState<TrainingModule | null>(null)
  const [target, setTarget] = useState('Profils à risque élevé')
  const notify = useToast()

  if (loading || !modules) return <PageSkeleton />

  const filtered = modules.filter((m) => topic === 'Tous' || m.topic === topic)
  const totalAssigned = modules.reduce((t, m) => t + m.assigned, 0)
  const totalCompleted = modules.reduce((t, m) => t + m.completed, 0)
  const avgScore = Math.round(modules.reduce((t, m) => t + m.averageScore, 0) / modules.length)
  const mandatory = modules.filter((m) => m.mandatory)
  const mandatoryRate = percent(
    mandatory.reduce((t, m) => t + m.completed, 0),
    mandatory.reduce((t, m) => t + m.assigned, 0),
  )

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Organisation"
        title="Sensibilisation"
        description="Catalogue de formations proposées aux collaborateurs après une simulation ou de manière planifiée."
        actions={<Button onClick={() => notify('Création de module : disponible prochainement', 'info')}>
          <BookOpen size={17} /> Nouveau module
        </Button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <KpiCard title="Modules disponibles" value={String(modules.length)} icon={GraduationCap}
          description={`${mandatory.length} obligatoires`} />
        <KpiCard title="Taux de complétion" value={`${percent(totalCompleted, totalAssigned).toFixed(0)} %`}
          icon={Target} description={`${totalCompleted} / ${totalAssigned} assignations`} />
        <KpiCard title="Modules obligatoires" value={`${mandatoryRate.toFixed(0)} %`} icon={Award}
          description="de complétion" />
        <KpiCard title="Score moyen aux quiz" value={`${avgScore} / 100`} icon={ListChecks}
          trend="+6 pts" direction="up" description="vs trimestre précédent" />
      </div>

      <div className="flex gap-2 flex-wrap" role="group" aria-label="Filtrer par thème">
        {topics.map((t) => (
          <button
            key={t}
            onClick={() => setTopic(t)}
            aria-pressed={topic === t}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors
              ${topic === t
                ? 'bg-stone-900 text-stone-50 border-stone-900'
                : 'bg-surface text-stone-600 border-stone-200 hover:border-stone-300'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((m) => {
          const Icon = formatIcon[m.format]
          const rate = percent(m.completed, m.assigned)
          return (
            <Card key={m.id} className="flex flex-col hover:border-stone-300 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="w-11 h-11 rounded-lg border border-stone-200 text-stone-500 flex items-center justify-center">
                  <Icon size={22} />
                </div>
                <div className="flex gap-1.5 flex-wrap justify-end">
                  {m.mandatory && <Badge tone="accent">Obligatoire</Badge>}
                  <Badge tone={topicTone[m.topic]}>{m.topic}</Badge>
                </div>
              </div>

              <h3 className="font-semibold mt-4">{m.title}</h3>
              <p className="text-sm text-stone-500 mt-1.5 flex-1">{m.description}</p>

              <div className="flex items-center gap-4 text-xs text-stone-500 mt-4">
                <span className="flex items-center gap-1"><Clock size={14} /> {m.durationMin} min</span>
                <span className="flex items-center gap-1"><Icon size={14} /> {m.format}</span>
                <span className="flex items-center gap-1"><Award size={14} /> {m.averageScore}/100</span>
              </div>

              <div className="mt-4">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-stone-500 flex items-center gap-1">
                    <Users size={13} /> {m.completed} / {m.assigned} terminés
                  </span>
                  <strong>{rate.toFixed(0)} %</strong>
                </div>
                <ProgressBar
                  value={rate}
                  size="sm"
                  color={rate >= 50 ? 'bg-stone-800' : 'bg-brand-500'}
                />
              </div>

              <div className="flex gap-2 mt-5 pt-4 border-t border-stone-100">
                <Button variant="ghost" className="flex-1"
                  onClick={() => notify('Aperçu du module : disponible prochainement', 'info')}>
                  Aperçu
                </Button>
                <Button variant="secondary" className="flex-1" onClick={() => setAssigning(m)}>
                  <Send size={15} /> Assigner
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      <Modal
        open={!!assigning}
        onClose={() => setAssigning(null)}
        size="md"
        eyebrow="Assigner une formation"
        title={assigning?.title ?? ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssigning(null)}>Annuler</Button>
            <Button
              onClick={() => {
                notify(`« ${assigning?.title} » assigné à : ${target}`)
                setAssigning(null)
              }}
            >
              <Send size={15} /> Envoyer l’invitation
            </Button>
          </>
        }
      >
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium mb-3">Destinataires</legend>
          {['Profils à risque élevé', 'Collaborateurs ayant cliqué lors de la dernière campagne',
            'Service Finance', 'Tous les collaborateurs'].map((opt) => (
            <label
              key={opt}
              className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer text-sm transition-colors
                ${target === opt ? 'border-stone-900' : 'border-stone-200 hover:bg-stone-50'}`}
            >
              <input type="radio" name="target" checked={target === opt} onChange={() => setTarget(opt)}
                className="accent-stone-900" />
              {opt}
            </label>
          ))}
        </fieldset>
      </Modal>
    </div>
  )
}
