import { RotateCw, ServerCrash } from 'lucide-react'

import Card from './Card'
import Button from './Button'
import EmptyState from './EmptyState'

/** Affiché quand une page n'arrive pas à charger ses données depuis le backend. */
export default function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card>
      <EmptyState
        icon={ServerCrash}
        title="Impossible de charger les données"
        description="Le serveur ne répond pas. Vérifiez qu’Express (port 3000) et FastAPI (port 8001) sont bien lancés."
        action={
          <Button variant="secondary" onClick={onRetry}>
            <RotateCw size={16} /> Réessayer
          </Button>
        }
      />
    </Card>
  )
}
