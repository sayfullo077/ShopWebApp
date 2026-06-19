import type { Store } from '../lib/api'
import { formatPrice } from '../lib/format'
import PrimaryButton from '../components/PrimaryButton'

interface Props {
  store: Store
  cart: Record<number, number>
  setQty: (productId: number, qty: number) => void
  total: number
  onBack: () => void
  onCheckout: () => void
}

export default function Cart({ store, cart, setQty, total, onBack, onCheckout }: Props) {
  const lines = store.products.filter((p) => (cart[p.id] ?? 0) > 0)
  const deliveryFee = store.delivery_fee

  return (
    <div>
      <div className="scr-top">
        <span className="scr-back" onClick={onBack}>‹</span>
        <span className="scr-title">Savat</span>
      </div>
      <div className="scr-body">
        {lines.map((p) => (
          <div className="row-card" key={p.id}>
            <div className="row-thumb">🌷</div>
            <div style={{ flex: 1 }}>
              <div className="row-name">{p.name}</div>
              <div className="row-price">{formatPrice(p.price, store.currency)}</div>
            </div>
            <div className="stepper">
              <button onClick={() => setQty(p.id, (cart[p.id] ?? 0) - 1)}>−</button>
              <span>{cart[p.id]}</span>
              <button onClick={() => setQty(p.id, (cart[p.id] ?? 0) + 1)}>+</button>
            </div>
          </div>
        ))}

        <div className="summary">
          <div className="summary-row">
            <span>Mahsulotlar</span>
            <span>{formatPrice(total, store.currency)}</span>
          </div>
          <div className="summary-row">
            <span>Yetkazib berish</span>
            <span>{formatPrice(deliveryFee, store.currency)}</span>
          </div>
          <div className="summary-total">
            <span>Jami</span>
            <span>{formatPrice(total + deliveryFee, store.currency)}</span>
          </div>
        </div>
      </div>

      <PrimaryButton
        text={`Rasmiylashtirish · ${formatPrice(total + deliveryFee, store.currency)}`}
        onClick={onCheckout}
      />
    </div>
  )
}
