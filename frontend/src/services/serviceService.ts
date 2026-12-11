import { api } from './api'

/** Contexte métier d'un service : transmis à Gemini pour adapter le scénario. */
export interface ServiceContext {
  name: string
  employees: number
  /** Postes présents dans le service (déduits de l'annuaire, non modifiables ici) */
  positions: string[]
  description: string
  software: string
  projects: string
  context: string
}

/** Champs modifiables depuis la console. */
export type ServiceContextFields = Pick<ServiceContext, 'description' | 'software' | 'projects' | 'context'>

interface ServiceContextDTO {
  service: string
  nombre_employes: number
  postes: string[]
  description: string | null
  logiciels: string | null
  projets: string | null
  contexte: string | null
}

function toContext(dto: ServiceContextDTO): ServiceContext {
  return {
    name: dto.service,
    employees: dto.nombre_employes,
    positions: dto.postes ?? [],
    description: dto.description ?? '',
    software: dto.logiciels ?? '',
    projects: dto.projets ?? '',
    context: dto.contexte ?? '',
  }
}

/** GET /services/:service */
export async function getServiceContext(name: string): Promise<ServiceContext> {
  const { data } = await api.get<{ contexte: ServiceContextDTO }>(`/services/${encodeURIComponent(name)}`)
  return toContext(data.contexte)
}

/** PATCH /services/:service : n'envoie que les champs modifiés (texte vide → effacé). */
export async function updateServiceContext(
  name: string,
  changes: Partial<ServiceContextFields>,
): Promise<ServiceContext> {
  const clean = (v: string | undefined) => (v === undefined ? undefined : v.trim() || null)
  const body = Object.fromEntries(
    Object.entries({
      description: clean(changes.description),
      logiciels: clean(changes.software),
      projets: clean(changes.projects),
      contexte: clean(changes.context),
    }).filter(([, v]) => v !== undefined),
  )
  const { data } = await api.patch<{ contexte: ServiceContextDTO }>(`/services/${encodeURIComponent(name)}`, body)
  return toContext(data.contexte)
}
