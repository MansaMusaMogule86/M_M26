import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  BadgeCheck,
  Bot,
  Boxes,
  Brain,
  Building2,
  ChartColumn,
  Command,
  Crown,
  FileSearch,
  FolderKanban,
  Globe,
  HeartPulse,
  Plug,
  Rocket,
  Scale,
  Settings,
  Swords,
  Target,
  Workflow,
} from 'lucide-react';

/**
 * Navigation contract for the Obsidian Command Core shell.
 *
 * - `primaryNav` is the main 12-item structure rendered always-expanded.
 * - `specialistNav` holds the legacy deep-dive routes; rendered collapsed by default.
 * - `navigation` combines both for the sidebar.
 *
 * Routes under `primaryNav` that do not exist yet are intentional: later page
 * workstreams create them. Every `specialistNav` route exists today and must
 * remain reachable.
 */

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
  /** Render the group behind an expandable toggle. */
  collapsible?: boolean;
  /** Initial expanded state for collapsible groups. */
  defaultOpen?: boolean;
}

export const primaryNav: NavItem[] = [
  { label: 'Command', href: '/command', icon: Command },
  { label: 'Empire', href: '/empire', icon: Globe },
  { label: 'Projects', href: '/empire/projects', icon: FolderKanban },
  { label: 'Moguls', href: '/moguls', icon: Crown },
  { label: 'Agents', href: '/agents', icon: Bot },
  { label: 'Workflows', href: '/workflows', icon: Workflow },
  { label: 'Memory', href: '/memory', icon: Brain },
  { label: 'Approvals', href: '/approvals', icon: BadgeCheck },
  { label: 'Integrations', href: '/integrations', icon: Plug },
  { label: 'Analytics', href: '/analytics', icon: ChartColumn },
  { label: 'Governance', href: '/governance', icon: Scale },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export const specialistNav: NavGroup = {
  label: 'Specialist',
  collapsible: true,
  defaultOpen: false,
  items: [
    { label: 'Company Twin', href: '/command/company-twin', icon: Building2 },
    { label: 'Project Twins', href: '/command/project-twins', icon: Boxes },
    { label: 'War Room', href: '/command/war-room', icon: Swords },
    { label: 'Rivals', href: '/command/rivals', icon: Target },
    { label: 'Expansion', href: '/command/expansion', icon: Rocket },
    { label: 'Stability', href: '/command/stability', icon: Activity },
    { label: 'Pulse', href: '/command/pulse', icon: HeartPulse },
    { label: 'Audit', href: '/command/audit', icon: FileSearch },
  ],
};

export const navigation: NavGroup[] = [{ label: 'Core', items: primaryNav }, specialistNav];
