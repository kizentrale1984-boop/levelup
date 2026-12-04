import type { GroupId } from '../domain/types'

export const GROUP_META: Record<GroupId, { label: string; short: string; icon: string; hint: string }> = {
  morning: { label: 'Morgens', short: 'Morgen', icon: 'sunrise', hint: 'Start in den Tag' },
  day: { label: 'Tagsüber', short: 'Tag', icon: 'sun', hint: 'Dranbleiben' },
  evening: { label: 'Abends', short: 'Abend', icon: 'moon', hint: 'Sauber abschließen' },
}
