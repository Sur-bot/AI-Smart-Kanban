export interface MenuItem {
  id: string;
  label: string; // Translation key (e.g. SIDEBAR.TASKS_PROJECTS)
  icon: string; // Google Material Icon name
  route?: string; // Router path if navigable
  badge?: number;
  hasSubMenu?: boolean;
  isActive?: boolean;
  children?: MenuItem[];
  requiredPermission?: string;
  action?: 'manage-members' | 'open-copilot';
}

export const BITRIX_SIDEBAR_MENU: MenuItem[] = [
  {
    id: 'tasks-projects',
    label: 'SIDEBAR.TASKS_PROJECTS',
    icon: 'check_box',
    route: '/kanban',
    isActive: true,
  },
  {
    id: 'collaboration',
    label: 'SIDEBAR.COLLABORATION',
    icon: 'hub',
    hasSubMenu: true,
    children: [
      {
        id: 'manage-members',
        label: 'SIDEBAR.MANAGE_MEMBERS',
        icon: 'manage_accounts',
        action: 'manage-members',
        requiredPermission: 'member.invite',
      },
      {
        id: 'copilot',
        label: 'SIDEBAR.COPILOT',
        icon: 'auto_awesome',
        action: 'open-copilot',
      },
    ],
  },
];
