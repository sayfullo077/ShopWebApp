import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Plus, Search } from 'lucide-react'
import { fetchCustomCategories, createCustomCategory, updateCustomCategory, deleteCustomCategory } from '../lib/sellerApi'
import BackButton from '../components/BackButton'

// Xato obyekti string yoki Error bo'lishi mumkin — ko'rsatish uchun matnga aylantiramiz
function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message || 'Xato'
  if (typeof err === 'string') return err || 'Xato'
  return 'Xato'
}

function CategoryList({ onBack, onChanged }: { onBack: () => void; onChanged: () => void }) {
  const { data: categories = [], refetch } = useQuery({ 
    queryKey: ['customCategories'], 
    queryFn: fetchCustomCategories 
  })
  
  const [q, setQ] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const filtered = categories.filter(c => c.name.toLowerCase().includes(q.toLowerCase()))

  const createMutation = useMutation({
    mutationFn: () => {
      if (!newName.trim()) return Promise.reject('Nomi bo\'sh bo\'lmasa')
      return createCustomCategory(newName.trim())
    },
    onSuccess: () => {
      setNewName('')
      setShowAddModal(false)
      setError('')
      refetch()
      onChanged()
    },
    onError: (err: unknown) => {
      setError(errorMessage(err))
    }
  })

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!editName.trim()) return Promise.reject('Nomi bo\'sh bo\'lmasa')
      if (!editingId) return Promise.reject('ID yo\'q')
      return updateCustomCategory(editingId, editName.trim())
    },
    onSuccess: () => {
      setEditingId(null)
      setEditName('')
      setError('')
      refetch()
      onChanged()
    },
    onError: (err: unknown) => {
      setError(errorMessage(err))
    }
  })

  const deleteMutation = useMutation({
    mutationFn: () => {
      if (!deleteConfirmId) return Promise.reject('ID yo\'q')
      return deleteCustomCategory(deleteConfirmId)
    },
    onSuccess: () => {
      setDeleteConfirmId(null)
      refetch()
      onChanged()
    },
    onError: (err: unknown) => {
      setError(errorMessage(err))
    }
  })

  return (
    <div className="tab-page">
      {onBack && (
        <div className="hdr-back-fixed">
          <BackButton onClick={onBack} tone="light" />
        </div>
      )}

      <div className="sel-dash-head">
        <div style={{ fontSize: 18, fontWeight: 400 }}>Kategoriyalar</div>
        <div style={{ marginTop: 8, fontSize: 13, color: 'var(--mut)' }}>Jami: {categories.length} ta</div>
      </div>

      <div className="three-blocks">
        <div className="card-white search-input-block">
          <input className="block-input" placeholder="Kategoriya qidirish" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="card-white search-btn-standalone" title="Qidiruv"><Search size={18} /></button>
      </div>

      <div className="scr-body">
        {filtered.length === 0 ? (
          <div className="sel-empty">
            {categories.length === 0 ? 'Kategoriya yo\'q. Birinchisini qo\'shing!' : 'Topilmadi'}
          </div>
        ) : (
          <div className="card-white" style={{ padding: 8 }}>
            {filtered.map((c) => (
              <div key={c.id} className="row-card">
                <div className="row-thumb" style={{ background: 'var(--thumb)' }}>📁</div>
                <div style={{ flex: 1 }}>
                  <div className="row-name">{c.name}</div>
                </div>
                <div className="sel-actions">
                  <button className="sel-icon-btn" onClick={() => {
                    setEditingId(c.id)
                    setEditName(c.name)
                  }}>✎</button>
                  <button className="sel-icon-btn danger" onClick={() => setDeleteConfirmId(c.id)}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="fab" aria-label="Yangi kategoriya" onClick={() => {
        setNewName('')
        setShowAddModal(true)
      }}>
        <Plus size={20} />
      </button>

      {/* Yangi kategoriya modal */}
      {showAddModal && (
        <div className="modal-overlay modal-overlay-center" onClick={() => !createMutation.isPending && setShowAddModal(false)}>
          <div className="modal-card modal-card-edit" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Kategoriya qo'shish</h3>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Kategoriya nomi"
              style={{ width: '100%', padding: '10px', border: '1px solid var(--line)', borderRadius: 8, marginBottom: 12, fontSize: 14 }}
              onKeyDown={(e) => e.key === 'Enter' && createMutation.mutate()}
            />
            {error && <div style={{ color: '#e64646', fontSize: 12, marginBottom: 8 }}>{error}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => createMutation.mutate()}
                disabled={createMutation.isPending || !newName.trim()}
                style={{ flex: 1, padding: '8px 12px', background: 'var(--blue)', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 500 }}
              >
                {createMutation.isPending ? 'Qo\'shilyapti…' : 'Qo\'shish'}
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                disabled={createMutation.isPending}
                style={{ flex: 1, padding: '8px 12px', background: 'var(--card)', color: 'var(--text)', border: '1px solid var(--line)', borderRadius: 8, cursor: 'pointer' }}
              >
                Bekor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tahrirlash modal */}
      {editingId !== null && (
        <div className="modal-overlay modal-overlay-center" onClick={() => !updateMutation.isPending && setEditingId(null)}>
          <div className="modal-card modal-card-edit" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Kategoriya tahrirlash</h3>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Kategoriya nomi"
              style={{ width: '100%', padding: '10px', border: '1px solid var(--line)', borderRadius: 8, marginBottom: 12, fontSize: 14 }}
              onKeyDown={(e) => e.key === 'Enter' && updateMutation.mutate()}
            />
            {error && <div style={{ color: '#e64646', fontSize: 12, marginBottom: 8 }}>{error}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => updateMutation.mutate()}
                disabled={updateMutation.isPending || !editName.trim()}
                style={{ flex: 1, padding: '8px 12px', background: 'var(--blue)', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 500 }}
              >
                {updateMutation.isPending ? 'Saqlanyapti…' : 'Saqlash'}
              </button>
              <button
                onClick={() => setEditingId(null)}
                disabled={updateMutation.isPending}
                style={{ flex: 1, padding: '8px 12px', background: 'var(--card)', color: 'var(--text)', border: '1px solid var(--line)', borderRadius: 8, cursor: 'pointer' }}
              >
                Bekor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {deleteConfirmId !== null && (
        <div className="modal-overlay modal-overlay-center" onClick={() => !deleteMutation.isPending && setDeleteConfirmId(null)}>
          <div className="modal-card modal-card-confirm" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, textAlign: 'center' }}>Haqiqatan o'chirmoqchisiz?</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => deleteMutation.mutate()}
                disabled={deleteMutation.isPending}
                style={{ flex: 1, padding: '8px 12px', background: 'var(--card)', color: '#e64646', border: '1px solid #e64646', borderRadius: 8, cursor: 'pointer', fontWeight: 500 }}
              >
                Ha
              </button>
              <button
                onClick={() => setDeleteConfirmId(null)}
                disabled={deleteMutation.isPending}
                style={{ flex: 1, padding: '8px 12px', background: 'var(--card)', color: 'var(--text)', border: '1px solid var(--line)', borderRadius: 8, cursor: 'pointer' }}
              >
                Yo'q
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CategoryList
