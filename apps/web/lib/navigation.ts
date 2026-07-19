export const navigation = [
  {
    label: 'Command',
    items: [
      ['Mission Control', '/command'],
      ['Portfolio Universe', '/command/portfolio'],
      ['Company Twin', '/command/company-twin'],
      ['Project Twins', '/command/project-twins'],
      ['Moguls Council', '/command/council'],
      ['Strategy War Room', '/command/war-room'],
      ['Rival Intelligence', '/command/rivals'],
      ['Empire Expansion', '/command/expansion'],
      ['Stability', '/command/stability'],
      ['Empire Pulse', '/command/pulse'],
      ['Mansa Command Audit', '/command/audit'],
    ],
  },
  {
    label: 'Build',
    items: [
      ['Projects', '/build/projects'],
      ['Moguls Foundry', '/build/foundry'],
    ],
  },
  {
    label: 'Workforce',
    items: [
      ['Agents', '/workforce/agents'],
      ['Model Fabric', '/workforce/models'],
    ],
  },
  {
    label: 'Business',
    items: [
      ['Revenue', '/revenue'],
      ['Knowledge Vault', '/knowledge'],
      ['Governance', '/governance'],
    ],
  },
] as const;
