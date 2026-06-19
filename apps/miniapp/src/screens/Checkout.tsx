import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { createOrder, type OrderResult, type Store } from '../lib/api'
import { formatPrice } from '../lib/format'
import PrimaryButton from '../components/PrimaryButton'

interface Props {
  store: Store
  cart: Record<number, number>
  total: number
  onBack: () => void
  onSuccess: (order: OrderResult) => void
}

export default function Checkout({ store, cart, total, onBack, onSuccess }: Props) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery')

  const mutation = useMutation({
    mutationFn: () =>
      createOrder(store.slug, {
        items: Object.entries(cart)
          .filter(([, qty]) => qty > 0)
          .map(([id, qty]) => ({ product_id: Number(id), qty })),
        fulfillment,
        customer_name: name,
        customer_phone: phone,
        address,
      }),
    onSuccess,
  })

  const canSubmit = name.trim() && phone.trim() && (fulfillment === 'pickup' || address.trim())

  return (
    <div>
      <div className="scr-top">
        <span className="scr-back" onClick={onBack}>‹</span>
        <span className="scr-title">Rasmiylashtirish</span>
      </div>
      <div className="scr-body">
        <div className="field">
          <label>Yetkazish turi</label>
          <div className="seg">
            <button
              className={fulfillment === 'delivery' ? 'on' : ''}
              onClick={() => setFulfillment('delivery')}
            >
              Yetkazib berish
            </button>
            <button
              className={fulfillment === 'pickup' ? 'on' : ''}
              onClick={() => setFulfillment('pickup')}
            >
              Olib ketish
            </button>
          </div>
        </div>

        <div className="field">
          <label>Ismingiz</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Dilnoza" />
        </div>
        <div className="field">
          <label>Telefon</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+998 90 123 45 67"
            inputMode="tel"
          />
        </div>
        {fulfillment === 'delivery' && (
          <div className="field">
            <label>Manzil</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Chilonzor 9, 45-uy"
            />
          </div>
        )}

        {mutation.isError && (
          <div className="err">{(mutation.error as Error).message}</div>
        )}
      </div>

      <PrimaryButton
        text={`To'lash · ${formatPrice(total, store.currency)}`}
        disabled={!canSubmit}
        busy={mutation.isPending}
        onClick={() => mutation.mutate()}
      />
    </div>
  )
}
