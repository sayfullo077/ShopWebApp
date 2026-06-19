import { useState } from 'react'
import { MoreVertical, Sun, Moon, User, Share2 } from 'lucide-react'
import { getThemeMode, toggleTheme, type ThemeMode } from '../lib/theme'

interface Props {
  onProfile: () => void
}

export default function KebabMenu({ onProfile }: Props) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<ThemeMode>(getThemeMode())

  return (
    <>
      <button className="kebab" onClick={() => setOpen((o) => !o)} aria-label="Menyu">
        <MoreVertical size={20} />
      </button>

      {open && (
        <>
          <div className="kebab-backdrop" onClick={() => setOpen(false)} />
          <div className="kebab-menu">
            <button onClick={() => setMode(toggleTheme())}>
              {mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              {mode === 'dark' ? "Yorug' rejim" : 'Tungi rejim'}
            </button>
            <button
              onClick={() => {
                onProfile()
                setOpen(false)
              }}
            >
              <User size={18} />
              Profil
            </button>
            <button onClick={() => setOpen(false)}>
              <Share2 size={18} />
              Ulashish
            </button>
          </div>
        </>
      )}
    </>
  )
}
