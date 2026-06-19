import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  createProduct,
  updateProduct,
  fetchCustomCategories,
  type AdminProduct,
  type ProductInput,
} from '../lib/sellerApi'
import BackButton from '../components/BackButton'

interface Props {
  product: AdminProduct | null
  onSaved: () => void
  onCancel: () => void
}

const somToMinor = (s: string) => Math.round(parseFloat(s.replace(/\s/g, '')) * 100)
const minorToSom = (m: number | null) => (m == null ? '' : String(Math.round(m / 100)))

export default function ProductForm({ product, onSaved, onCancel }: Props) {
  const { data: categories = [] } = useQuery({
    queryKey: ['customCategories'],
    queryFn: fetchCustomCategories,
  })

  const [name, setName] = useState(product?.name ?? '')
  const [priceSom, setPriceSom] = useState(minorToSom(product?.price ?? null))
  const [compareSom, setCompareSom] = useState(minorToSom(product?.compare_at_price ?? null))
  const [stock, setStock] = useState(product?.stock != null ? String(product.stock) : '')
  const [pinned, setPinned] = useState(product?.is_pinned ?? false)
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [showCategoryPicker, setShowCategoryPicker] = useState(false)

  const mutation = useMutation({
    mutationFn: () => {
      const input: ProductInput = {
        name: name.trim(),
        price: somToMinor(priceSom),
        compare_at_price: compareSom ? somToMinor(compareSom) : null,
        stock: stock ? parseInt(stock, 10) : null,
        type: 'physical',
        is_pinned: pinned,
        custom_category_id: categoryId,
      }
      return product ? updateProduct(product.id, input) : createProduct(input)
    },
    onSuccess: onSaved,
  })

  const valid = name.trim().length >= 2 && priceSom && somToMinor(priceSom) > 0
  const selectedCategory = categories.find(c => c.id === categoryId)

  return (
    <div>
      <div className="sel-topbar">
        <BackButton onClick={onCancel} />
      </div>

      <div className="scr-body" style={{ paddingBottom: 0, display: 'flex', flexDirection: 'column' }}>
        <h2 className="sel-h2" style={{ marginTop: 0 }}>{product ? 'Tahrirlash' : 'Yangi mahsulot'}</h2>

        <div className="field">
          <label>Nomi</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Masalan: Qizil atirgul, Choy, Somsa..." />
        </div>

        <div className="field">
          <label>Kategoriya</label>
          <button
            type="button"
            onClick={() => setShowCategoryPicker(true)}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid var(--line)',
              borderRadius: 8,
              fontSize: 14,
              background: 'var(--card)',
              color: selectedCategory ? 'var(--text)' : 'var(--mut)',
              cursor: 'pointer',
              textAlign: 'left',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span>{selectedCategory?.name || 'Kategoriya tanlang'}</span>
            <span>▼</span>
          </button>
        </div>

        <div className="field">
          <label>Narxi (so'm)</label>
          <input value={priceSom} onChange={(e) => setPriceSom(e.target.value)} placeholder="Masalan: 120000" inputMode="numeric" />
        </div>

        <div className="field">
          <label>Eski narx — chegirma uchun (ixtiyoriy)</label>
          <input value={compareSom} onChange={(e) => setCompareSom(e.target.value)} placeholder="Masalan: 150000" inputMode="numeric" />
        </div>

        <div className="field">
          <label>Ombor soni (ixtiyoriy)</label>
          <input value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Masalan: 20" inputMode="numeric" />
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'var(--ink)', marginBottom: 8 }}>
          <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
          Tepaga chiqarish (featured)
        </label>

        {mutation.isError && <div className="err">{(mutation.error as Error).message}</div>}

        <div className="pg-action" style={{ padding: '16px 12px 12px 12px', display: 'flex', justifyContent: 'center', marginTop: 12, marginBottom: 0, background: 'var(--bg)', borderTop: '1px solid var(--line)', position: 'sticky', bottom: 0, zIndex: 10 }}>
          <button
            onClick={() => mutation.mutate()}
            disabled={!valid || mutation.isPending}
            style={{ width: '65%', maxWidth: 280, padding: '12px 24px', background: valid ? '#fff' : '#f5f5f5', color: valid ? 'var(--blue)' : '#ccc', border: 'none', borderRadius: 6, cursor: valid ? 'pointer' : 'not-allowed', fontWeight: 500, fontSize: 15, boxShadow: valid ? '0 2px 4px rgba(0,0,0,0.08)' : 'none', transition: 'all 0.2s' }}
          >
            {mutation.isPending ? 'Saqlanyapti…' : 'Saqlash'}
          </button>
        </div>
      </div>

      {/* Kategoriya picker modal */}
      {showCategoryPicker && (
        <div className="modal-overlay modal-overlay-center" onClick={() => !mutation.isPending && setShowCategoryPicker(false)}>
          <div className="modal-card modal-card-edit" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '60vh', overflow: 'auto' }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Kategoriya tanlang</h3>
            {categories.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--mut)' }}>
                Kategoriya yo'q. Avval kategoriya qo'shing.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setCategoryId(c.id)
                      setShowCategoryPicker(false)
                    }}
                    style={{
                      padding: '12px 14px',
                      textAlign: 'left',
                      background: categoryId === c.id ? 'var(--blue)' : 'var(--card)',
                      color: categoryId === c.id ? '#fff' : 'var(--text)',
                      border: categoryId === c.id ? '1px solid var(--blue)' : '1px solid var(--line)',
                      borderRadius: 8,
                      cursor: 'pointer',
                      fontSize: 14,
                      fontWeight: categoryId === c.id ? 600 : 400,
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {categoryId === c.id ? '✓ ' : ''}{c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
