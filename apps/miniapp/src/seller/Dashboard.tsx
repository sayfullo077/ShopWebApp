import { useState, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { deleteProduct, type AdminProduct, type AdminStore } from '../lib/sellerApi'
import { formatPrice } from '../lib/format'
import BackButton from '../components/BackButton'
import ProductForm from './ProductForm'
import { List, Grid, Search } from 'lucide-react'
import { useCountUp } from '../lib/useCountUp'

interface Props {
  store: AdminStore
  onChanged: () => void
  onBack?: () => void
}

export default function Dashboard({ store, onChanged, onBack }: Props) {
  // null = ro'yxat; {product} = forma (product null bo'lsa — yangi)
  const [editing, setEditing] = useState<{ product: AdminProduct | null } | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [q, setQ] = useState('')

  const del = useMutation({
    mutationFn: (id: number) => deleteProduct(id),
    onSuccess: onChanged,
  })

  const filtered = useMemo(() => {
    if (!q) return store.products
    return store.products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
  }, [store.products, q])

  const countAnim = useCountUp(store.products.length)

  if (editing) {
    return (
      <ProductForm
        product={editing.product}
        onCancel={() => setEditing(null)}
        onSaved={() => {
          setEditing(null)
          onChanged()
        }}
      />
    )
  }

  const logo = ((store as unknown) as { settings?: { logo?: string } }).settings?.logo ?? null

  return (
    <div>
      {/* Fixed small back button near kebab (left) */}
      {onBack && (
        <div className="hdr-back-fixed">
          <BackButton onClick={onBack} tone="light" />
        </div>
      )}

      <div className="sel-dash-head">
        <div className="sel-dash-row">
        <div className="sel-dash-logo anim" style={{ width: 56, height: 56, borderRadius: 28, fontSize: 20 }}>
          {logo ? <img src={logo} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /> : store.name.charAt(0)}
        </div>
        <div style={{ flex: 1, paddingLeft: 10 }}>
          <div style={{ fontSize: 18, fontWeight: 400 }}>{store.name}</div>
        </div>
        </div>
        <div style={{ marginTop: 10, fontSize: 13, color: 'var(--mut)' }}>Mahsulotlar: {Math.round(countAnim)}</div>
      </div>

      <div className="three-blocks">
        <div className="card-white block search-input-block">
          <input className="block-input" placeholder="Mahsulot qidirish" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="card-white search-btn-standalone" onClick={() => console.log('search')} title="Qidiruv"><Search size={18} /></button>
        <div className="card-white toggle-block">
          <div className="view-toggle">
            <button className={viewMode === 'list' ? 'on' : ''} onClick={() => setViewMode('list')} title="Ro'yxat"><List size={14} /></button>
            <button className={viewMode === 'grid' ? 'on' : ''} onClick={() => setViewMode('grid')} title="Gallery"><Grid size={14} /></button>
          </div>
        </div>
      </div>

      <div className="scr-body">
        {filtered.length === 0 ? (
          <div className="sel-empty">Mahsulot topilmadi.</div>
        ) : viewMode === 'list' ? (
          <div className="card-white" style={{ padding: 8 }}>
            {filtered.map((p) => (
              <div className="row-card" key={p.id}>
                <div className="row-thumb">📦</div>
                <div style={{ flex: 1 }}>
                  <div className="row-name">
                    {p.is_pinned && <span style={{ color: 'var(--gold)' }}>★ </span>}
                    {p.name}
                  </div>
                  <div className="row-price">{formatPrice(p.price, 'UZS')}</div>
                </div>
                <div className="sel-actions">
                  <button className="sel-icon-btn" onClick={() => setEditing({ product: p })}>✎</button>
                  <button
                    className="sel-icon-btn danger"
                    onClick={() => del.mutate(p.id)}
                    disabled={del.isPending}
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card-white grid">
            {filtered.map((p) => (
              <div key={p.id} className="grid-item">
                <div className="grid-thumb">📦</div>
                <div style={{ padding: '8px' }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ color: 'var(--mut)', marginTop: 6 }}>{formatPrice(p.price, 'UZS')}</div>
                </div>
                <div style={{ padding: 8 }}>
                  <button className="sel-icon-btn" onClick={() => setEditing({ product: p })}>✎</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="fab" aria-label="Yangi mahsulot" onClick={() => setEditing({ product: null })}>＋</button>
    </div>
  )
}
