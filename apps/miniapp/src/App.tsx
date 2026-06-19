import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchStore, type OrderResult, type Product } from './lib/api'
import { formatPrice } from './lib/format'
import Cart from './screens/Cart'
import Checkout from './screens/Checkout'
import Success from './screens/Success'
import './storefront.css'
import './screens.css'

type Screen = 'store' | 'cart' | 'checkout' | 'success'

function discountPercent(p: Product): number | null {
  if (!p.compare_at_price || p.compare_at_price <= p.price) return null
  return Math.round((1 - p.price / p.compare_at_price) * 100)
}

export default function App({ slug = 'gulzor' }: { slug?: string }) {
  const { data: store, isLoading, isError } = useQuery({
    queryKey: ['store', slug],
    queryFn: () => fetchStore(slug),
  })

  const [screen, setScreen] = useState<Screen>('store')
  const [cart, setCart] = useState<Record<number, number>>({})
  const [order, setOrder] = useState<OrderResult | null>(null)

  const setQty = (productId: number, qty: number) => {
    setCart((c) => {
      const next = { ...c }
      if (qty <= 0) delete next[productId]
      else next[productId] = qty
      return next
    })
  }

  const total = useMemo(() => {
    if (!store) return 0
    return store.products.reduce((sum, p) => sum + (cart[p.id] ?? 0) * p.price, 0)
  }, [cart, store])
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0)

  if (isLoading) return <div className="sf-center">Yuklanmoqda…</div>
  if (isError || !store) return <div className="sf-center">Do'kon topilmadi</div>

  if (screen === 'cart') {
    return (
      <Cart
        store={store}
        cart={cart}
        setQty={setQty}
        total={total}
        onBack={() => setScreen('store')}
        onCheckout={() => setScreen('checkout')}
      />
    )
  }

  if (screen === 'checkout') {
    return (
      <Checkout
        store={store}
        cart={cart}
        total={total + store.delivery_fee}
        onBack={() => setScreen('cart')}
        onSuccess={(o) => {
          setOrder(o)
          setCart({})
          setScreen('success')
        }}
      />
    )
  }

  if (screen === 'success' && order) {
    return <Success store={store} order={order} onBack={() => setScreen('store')} />
  }

  // --- Do'kon vitrinasi ---
  return (
    <div>
      <header className="sf-header">
        <div className="sf-store">
          <div className="sf-logo">{store.name.charAt(0)}</div>
          <div style={{ flex: 1 }}>
            <div className="sf-name">{store.name}</div>
            <div className="sf-sub">{store.category ?? "Do'kon"} · ochiq</div>
          </div>
        </div>
      </header>

      <div className="sf-body">
        <div className="sf-search">Qidirish…</div>

        <div className="sf-grid">
          {store.products.map((p) => {
            const off = discountPercent(p)
            return (
              <div
                className="sf-card"
                key={p.id}
                onClick={() => setQty(p.id, (cart[p.id] ?? 0) + 1)}
              >
                <div className="sf-img">
                  🌷
                  {p.is_pinned && <span className="sf-pin">★</span>}
                  {off && <span className="sf-badge">−{off}%</span>}
                </div>
                <div className="sf-info">
                  <div className="sf-pname">{p.name}</div>
                  <div className="sf-prices">
                    <span className="sf-price">{formatPrice(p.price, store.currency)}</span>
                    {p.compare_at_price && (
                      <span className="sf-old">
                        {formatPrice(p.compare_at_price, store.currency)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {cartCount > 0 && (
        <div className="sf-cartbar">
          <button className="sf-cartbtn" onClick={() => setScreen('cart')}>
            Savat · {cartCount} ta · {formatPrice(total, store.currency)}
          </button>
        </div>
      )}
    </div>
  )
}
