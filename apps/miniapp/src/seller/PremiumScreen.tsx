import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { togglePremium, type Me } from '../lib/sellerApi'

interface Props {
  me: Me | null
  onChanged: () => void
}

const PLANS = [
  { key: 'month', per: '1 oy', price: '49 000', old: '', mo: '49 000', off: '' },
  { key: 'quarter', per: '3 oy', price: '129 000', old: '147 000', mo: '43 000', off: '-12%' },
  { key: 'year', per: '1 yil', price: '399 000', old: '588 000', mo: '33 000', off: '-32%' },
]

const FEATURES = [
  '🤖 AI yordamchi — mahsulot tavsifi va rasm',
  '🏪 Cheksiz do\'kon ochish',
  '📦 Cheksiz mahsulot va kategoriya',
  '📊 Moliyaviy statistika va hisobotlar',
  '⚡ Ustuvor qo\'llab-quvvatlash',
]

export default function PremiumScreen({ me, onChanged }: Props) {
  const [selected, setSelected] = useState('year')
  const mutation = useMutation({ mutationFn: togglePremium, onSuccess: onChanged })

  if (me?.is_premium) {
    return (
      <div className="tab-page">
        <div className="prem-hero">
          <div className="star">⭐</div>
          <h1>Premium faol</h1>
        </div>
        <div className="prem-badge">
          <div style={{ fontSize: 16, fontWeight: 600 }}>Barcha imkoniyatlar ochiq 🎉</div>
          <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>
            Cheksiz do'kon, mahsulot, AI va statistika
          </div>
        </div>
        <div style={{ padding: '4px 4px 80px' }}>
          {FEATURES.map((f) => (
            <div className="feat" key={f}>
              <span className="fi">✓</span>
              {f}
            </div>
          ))}
        </div>
        <div className="pg-action">
          <button className="bigbtn" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
            Premiumni o'chirish (dev)
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="tab-page">
      <div className="prem-hero">
        <div className="star">⭐</div>
        <h1>Premium</h1>
      </div>

      <div className="limit-card">
        <div className="lh">Hozir — bepul tarif:</div>
        <div className="limit-row"><span>Do'konlar</span><span>{me?.store_count ?? 0} / {me?.store_limit || 1}</span></div>
        <div className="limit-row"><span>Mahsulotlar</span><span>{me?.product_count ?? 0} / {me?.product_limit || 20}</span></div>
        <div className="limit-row"><span>Kategoriyalar</span><span>{me?.category_limit || 5} gacha</span></div>
      </div>

      <div className="plans">
        {PLANS.map((p) => (
          <div
            key={p.key}
            className={`plan ${selected === p.key ? 'best' : ''}`}
            onClick={() => setSelected(p.key)}
          >
            {p.off && <span className="off">{p.off}</span>}
            <div className="per">{p.per}</div>
            <div className="pr">{p.price}</div>
            {p.old && <div className="old">{p.old}</div>}
            <div style={{ fontSize: 11, color: 'var(--mut)', marginTop: 4 }}>{p.mo}/oy</div>
          </div>
        ))}
      </div>

      <div style={{ padding: '8px 4px 80px' }}>
        <div style={{ fontSize: 13, color: 'var(--mut)', padding: '0 14px 6px' }}>
          Premium bilan:
        </div>
        {FEATURES.map((f) => (
          <div className="feat" key={f}>
            <span className="fi">✓</span>
            {f}
          </div>
        ))}
      </div>

      <div className="pg-action">
        <button className="bigbtn" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
          {mutation.isPending
            ? 'Yuborilmoqda…'
            : `Obuna bo'lish · ${PLANS.find((p) => p.key === selected)?.price} so'm`}
        </button>
      </div>
    </div>
  )
}
