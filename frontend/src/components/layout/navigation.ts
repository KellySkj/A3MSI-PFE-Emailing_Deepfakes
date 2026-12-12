import {
  LayoutDashboard,
  Mail,
  ChartNoAxesCombined,
  Users,
  GraduationCap,
  FileText,
  Settings,
  Sparkles,
  BookMarked,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  name: string
  path: string
  icon: LucideIcon
  section: 'Pilotage' | 'Organisation' | 'Outils'
}

export const navigation: NavItem[] = [
  { name: 'Vue d’ensemble', path: '/', icon: LayoutDashboard, section: 'Pilotage' },
  { name: 'Campagnes', path: '/campaigns', icon: Mail, section: 'Pilotage' },
  { name: 'Analyses & KPI', path: '/analytics', icon: ChartNoAxesCombined, section: 'Pilotage' },
  { name: 'Collaborateurs', path: '/users', icon: Users, section: 'Organisation' },
  { name: 'Sensibilisation', path: '/training', icon: GraduationCap, section: 'Organisation' },
  { name: 'Rapports', path: '/reports', icon: FileText, section: 'Organisation' },
  { name: 'Assistant IA', path: '/ai', icon: Sparkles, section: 'Outils' },
  { name: 'Bibliothèque', path: '/library', icon: BookMarked, section: 'Outils' },
  { name: 'Configuration', path: '/settings', icon: Settings, section: 'Outils' },
]

export const sections = ['Pilotage', 'Organisation', 'Outils'] as const
