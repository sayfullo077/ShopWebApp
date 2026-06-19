import { useState, useRef } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Camera, Check, AlertCircle } from 'lucide-react'
import { createStore, fetchCategories, type AdminStore } from '../lib/sellerApi'
import PrimaryButton from '../components/PrimaryButton'
import BackButton from '../components/BackButton'

// Validatsiya functions
const validatePhone = (phone: string): boolean => {
  if (!phone.trim()) return false
  const cleaned = phone.replace(/\D/g, '')
  return cleaned.length === 12 && cleaned.startsWith('998')
}

const validateName = (name: string): boolean => name.trim().length >= 2

const validateDescription = (desc: string): boolean => desc.length <= 500

// Kategoriyalarga emoji
const CATEGORY_ICONS: Record<string, string> = {
  flowers: '🌸',
  food: '🍕',
  clothing: '👕',
  shoes: '👞',
  electronics: '📱',
  beauty: '💄',
  home: '🏠',
  kids: '👶',
  accessories: '👜',
  jewelry: '💎',
  sport: '⚽',
  books: '📚',
  health: '💊',
  auto: '🚗',
  furniture: '🪑',
  pets: '🐕',
  handmade: '🎨',
  digital: '💻',
  service: '🔧',
  generic: '📦',
}

interface Props {
  onCreated: (store: AdminStore) => void
  onBack?: () => void
}

/** Tanlangan rasmni 256px gacha kichraytirib, yengil JPEG data-URL qaytaradi. */
function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const max = 256
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('canvas yo\'q'))
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = reject
      img.src = reader.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function Onboarding({ onCreated, onBack }: Props) {
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })

  const [logo, setLogo] = useState('')
  const [name, setName] = useState('')
  const [categoryKey, setCategoryKey] = useState('')
  const [support, setSupport] = useState('')
  const [referral, setReferral] = useState('')
  const [description, setDescription] = useState('')
  const [sheet, setSheet] = useState<null | 'category'>(null)

  const fileRef = useRef<HTMLInputElement>(null)

  const onPickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setLogo(await resizeImage(file))
    e.target.value = ''
  }

  // Validatsiya errors
  const errors: Record<string, string> = {}
  if (name.trim() && !validateName(name)) errors.name = 'Kamida 2 ta harf'
  if (support.trim() && !validatePhone(support)) errors.support = '+998 XX XXX XX XX formatida kiriting'
  if (!categoryKey) errors.category = 'Kategoriya tanlash majburi'
  if (description && !validateDescription(description)) errors.description = 'Max 500 ta harf'

  const canCreate = validateName(name) && !!categoryKey && !support.trim() || (support.trim() && validatePhone(support))

  const mutation = useMutation({
    mutationFn: () =>
      createStore({
        name: name.trim(),
        business_model: 'offline',
        category_key: categoryKey,
        description: description.trim(),
        support_phone: support.trim(),
        referral: referral.trim(),
        logo,
      }),
    onSuccess: onCreated,
  })

  const categoryName = categories.find((c) => c.key === categoryKey)?.name_uz ?? ''

  const sheetData =
    sheet === 'category'
      ? { title: 'Nima sotasiz?', items: categories.map((c) => ({ key: c.key, label: c.name_uz, icon: CATEGORY_ICONS[c.key] || '📦' })), current: categoryKey, pick: setCategoryKey }
      : null

  return (
    <div>
      {onBack && (
        <div className="sel-topbar">
          <BackButton onClick={onBack} />
        </div>
      )}

      <div className="scr-body" style={{ paddingTop: 6 }}>
        <h2 className="sel-h2">Do'kon yaratamiz</h2>

        {/* Rasm — ixtiyoriy */}
        <div className="sel-photo">
          <button
            type="button"
            className="sel-photo-btn"
            onClick={() => fileRef.current?.click()}
          >
            {logo ? <img src={logo} alt="logo" /> : <Camera size={26} />}
            <span className="sel-photo-cam"><Camera size={14} /></span>
          </button>
          <span className="sel-photo-hint">Do'kon rasmi (ixtiyoriy)</span>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={onPickImage}
          />
        </div>

        <div className="field">
          <label>Do'kon nomi</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Masalan: Gulzor"
            className={errors.name ? 'error' : ''}
          />
          {errors.name && <div className="field-error"><AlertCircle size={14} /> {errors.name}</div>}
        </div>

        <div className="field">
          <label>Nima sotasiz?</label>
          <button type="button" className="sel-picker" onClick={() => setSheet('category')}>
            <span className={categoryName ? '' : 'ph'}>{categoryName || 'Tanlang'}</span>
          </button>
          {errors.category && <div className="field-error"><AlertCircle size={14} /> {errors.category}</div>}
        </div>

        <div className="field">
          <label>Support raqami</label>
          <input
            type="tel"
            value={support}
            onChange={(e) => setSupport(e.target.value)}
            placeholder="+998 90 123 45 67"
            className={errors.support ? 'error' : ''}
          />
          {errors.support && <div className="field-error"><AlertCircle size={14} /> {errors.support}</div>}
          <div className="field-hint">Ixtiyoriy. Mijozlar shu raqamga aloqa qiladi</div>
        </div>

        <div className="field">
          <label>Referal havola</label>
          <input
            value={referral}
            onChange={(e) => setReferral(e.target.value)}
            placeholder="masalan: gulzor"
          />
          <div className="field-hint">Ixtiyoriy. Bot start bo'lganda mijozni shu do'konga yo'naltiramiz.</div>
        </div>

        <div className="field">
          <label>Tavsif ({description.length}/500)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Do'koningiz haqida qisqacha…"
            className={errors.description ? 'error' : ''}
          />
          {errors.description && <div className="field-error"><AlertCircle size={14} /> {errors.description}</div>}
        </div>

        {mutation.isError && (
          <div className="err" style={{ marginBottom: 16 }}>{(mutation.error as Error).message}</div>
        )}
      </div>

      {/* Kategoriya tanlash modali */}
      {sheetData && (
        <div className="sheet-overlay" onClick={() => setSheet(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-grip" />
            <div className="sheet-title">{sheetData.title}</div>
            <div className="sheet-list">
              {sheetData.items.map((it) => (
                <div
                  key={it.key}
                  className={`sheet-item ${sheetData.current === it.key ? 'on' : ''}`}
                  onClick={() => {
                    sheetData.pick(it.key)
                    setSheet(null)
                  }}
                >
                  {it.icon && <div style={{ fontSize: 28, marginBottom: 4 }}>{it.icon}</div>}
                  <span>{it.label}</span>
                  {sheetData.current === it.key && <Check size={16} style={{ position: 'absolute', top: 6, right: 6 }} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <PrimaryButton
        text="Do'konni yaratish"
        disabled={!canCreate}
        busy={mutation.isPending}
        onClick={() => mutation.mutate()}
      />
    </div>
  )
}
