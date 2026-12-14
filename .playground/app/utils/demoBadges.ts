// 데모: GBadge 대응표 (앱에서는 utils 등 한 곳에 두고 여러 화면에서 같이 씀)
export const roleBadges = defineBadgeMap({
  owner: { label: 'demo.badge.role.owner', color: 'warning', icon: 'i-lucide-crown', title: 'demo.badge.role.ownerTitle' },
  admin: { label: 'demo.badge.role.admin', color: 'info', icon: 'i-lucide-shield' },
  member: { label: 'demo.badge.role.member' }
})

export const statusBadges = defineBadgeMap({
  running: { label: 'demo.badge.status.running', color: 'primary', icon: 'i-lucide-loader' },
  done: { label: 'demo.badge.status.done', color: 'success', icon: 'i-lucide-circle-check' },
  failed: { label: 'demo.badge.status.failed', color: 'error', icon: 'i-lucide-circle-x', variant: 'solid' }
})
