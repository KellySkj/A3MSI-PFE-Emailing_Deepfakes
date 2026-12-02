import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom'

import MainLayout from './components/layout/MainLayout'
import Dashboard from './pages/Dashboard'
import Placeholder from './pages/Placeholder'
import Campaigns from './pages/Campaigns'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route element={<MainLayout />}>

          <Route index element={<Dashboard />} />

          <Route path="campaigns"
            element={<Campaigns />} />

          <Route path="analytics"
            element={<Placeholder title="Analyses & KPI" />} />

          <Route path="users"
            element={<Placeholder title="Collaborateurs" />} />

          <Route path="training"
            element={<Placeholder title="Sensibilisation" />} />

          <Route path="reports"
            element={<Placeholder title="Rapports" />} />

          <Route path="ai"
            element={<Placeholder title="Assistant IA" />} />

          <Route path="settings"
            element={<Placeholder title="Configuration" />} />

          <Route path="*"
            element={<Placeholder title="Page introuvable" />} />

        </Route>

      </Routes>
    </BrowserRouter>
  )
}