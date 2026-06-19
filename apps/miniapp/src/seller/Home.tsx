import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Wallet, TrendingUp } from 'lucide-react'
import { fetchLeaderboard, type LbRow } from '../lib/sellerApi'
import { formatPrice } from '../lib/format'
import { useCountUp } from '../lib/useCountUp'
import '../home.css'

interface Props {
  onAddStore: () => void
}

function Podium({ row, place }: { row: LbRow; place: 1 | 2 | 3 }) {
  return (
    <div className={`hm-pod ${place === 1 ? 'first' : ''}`}>
      <div className="hm-av">
        {row.name.charAt(0)}
        <span className="hm-rank">{place}</span>
      </div>
      <div className="hm-nm">{row.name}</div>
      <div className="hm-sl">★ {formatPrice(row.sales, 'UZS')}</div>
    </div>
  )
}

export default function Home({ onAddStore }: Props) {
  const { data } = useQuery({
    queryKey: ['leaderboard', 'all'],
    queryFn: () => fetchLeaderboard('all'),
  })

  const top = data?.top ?? []
  const podium = top.slice(0, 3)
  const rest = top.slice(3)
  const me = data?.me
  const meRow = rest.find((r) => r.is_me)

  // Animatsiyali count-up: balans (so'mda) va reyting o'rni
  const balanceAnim = useCountUp(Math.round((me?.sales ?? 0) / 100))
  const rankAnim = useCountUp(me?.rank ?? 0)

  // O'z qatori ekranda ko'rinsa — qadalgan qatorni yashiramiz (takrorlamaslik).
  const meRowRef = useRef<HTMLDivElement>(null)
  const [meVisible, setMeVisible] = useState(false)
  useEffect(() => {
    const el = meRowRef.current
    if (!el) {
      setMeVisible(false)
      return
    }
    const root = el.closest('.device-vp') as Element | null
    const io = new IntersectionObserver(([e]) => setMeVisible(e.isIntersecting), {
      root,
      threshold: 0.6,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [meRow?.slug, top.length])

  const showMeBar = !!me?.rank && !meVisible

  return (
    <div>
      {podium.length >= 3 && (
        <div className="hm-podium">
          <Podium row={podium[1]} place={2} />
          <Podium row={podium[0]} place={1} />
          <Podium row={podium[2]} place={3} />
        </div>
      )}

      {/* Ikkita blok: Balans va Reyting — nozik harakatli animatsiyalar bilan */}
      <div className="hm-stats2">
        <div className="hm-block accent">
          <span className="hm-block-ic bob"><Wallet size={20} /></span>
          <div className="n">{Math.round(balanceAnim).toLocaleString('ru-RU')}</div>
          <div className="l">Balansingiz</div>
        </div>
        <div className="hm-block">
          <span className="hm-block-ic pulse"><TrendingUp size={20} /></span>
          <div className="n">{me?.rank ? `#${Math.round(rankAnim)}` : '0'}</div>
          <div className="l">Reytingingiz</div>
        </div>
      </div>

      <div className="hm-actions">
        <button className="hm-btn primary" onClick={onAddStore}>＋ Do'kon qo'shish</button>
      </div>

      <div className="hm-list" style={{ paddingBottom: showMeBar ? 124 : 88 }}>
        <div className="hm-list-card">
          {rest.map((row) => (
            <div
              ref={row.is_me ? meRowRef : undefined}
              className={`hm-row ${row.is_me ? 'me' : ''}`}
              key={row.slug}
            >
              <div className="pos">{row.rank}</div>
              <div className="ava">{row.name.charAt(0)}</div>
              <div className="nm" style={{ flex: 1 }}>{row.name}</div>
              <div className="amt">{formatPrice(row.sales, 'UZS')}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Ekran ostiga qadalgan "siz" qatori */}
      {showMeBar && me && (
        <div className="hm-mebar">
          <div className="pos">{me.rank}</div>
          <div className="ava">{(meRow?.name ?? 'S').charAt(0)}</div>
          <div className="nm" style={{ flex: 1 }}>
            {meRow?.name ?? "Do'koningiz"} <span style={{ color: 'var(--blue)' }}>(siz)</span>
          </div>
          <div className="amt">{formatPrice(me.sales, 'UZS')}</div>
        </div>
      )}
    </div>
  )
}
