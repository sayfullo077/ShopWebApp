import type { OrderResult, Store } from '../lib/api'
import { formatPrice } from '../lib/format'

interface Props {
  store: Store
  order: OrderResult
  onBack: () => void
}

export default function Success({ store, order, onBack }: Props) {
  return (
    <div>
      <div className="scr-top">
        <span className="scr-title">{store.name}</span>
      </div>
      <div className="scr-body">
        <div className="success">
          <div className="success-badge">✓</div>
          <h2>Buyurtmangiz qabul qilindi!</h2>
          <p>
            Buyurtma <b style={{ color: 'var(--blue)' }}>#{order.id}</b>. Sotuvchi tez
            orada siz bilan bog'lanadi.
          </p>
          <div className="summary" style={{ width: '100%' }}>
            <div className="summary-row">
              <span>Holat</span>
              <span style={{ color: 'var(--blue)', fontWeight: 600 }}>Tasdiq kutilmoqda</span>
            </div>
            <div className="summary-total">
              <span>Summa</span>
              <span>{formatPrice(order.total, store.currency)}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="bottombar">
        <button
          className="bigbtn"
          style={{ background: '#eef1f6', color: 'var(--mut)', boxShadow: 'none' }}
          onClick={onBack}
        >
          Do'konga qaytish
        </button>
      </div>
    </div>
  )
}
