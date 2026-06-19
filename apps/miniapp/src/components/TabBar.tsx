import { Trophy, Store, Crown, Info } from 'lucide-react'

export type Tab = 'top' | 'hub' | 'premium' | 'info'

const TABS: { key: Tab; Icon: typeof Trophy; label: string }[] = [
  { key: 'top', Icon: Trophy, label: 'Top' },
  { key: 'hub', Icon: Store, label: 'Shop' },
  { key: 'premium', Icon: Crown, label: 'Premium' },
  { key: 'info', Icon: Info, label: 'Info' },
]

interface Props {
  active: Tab
  onChange: (tab: Tab) => void
}

export default function TabBar({ active, onChange }: Props) {
  return (
    <div className="tabbar">
      {TABS.map(({ key, Icon, label }) => (
        <button
          key={key}
          className={active === key ? 'on' : ''}
          onClick={() => onChange(key)}
        >
          <Icon className="ic" size={22} strokeWidth={active === key ? 2.4 : 2} />
          {label}
        </button>
      ))}
    </div>
  )
}
