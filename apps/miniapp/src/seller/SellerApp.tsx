import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { devLogin, fetchMe, fetchStores, type AdminStore } from '../lib/sellerApi'
import { getToken } from '../lib/auth'
import TabBar, { type Tab } from '../components/TabBar'
import KebabMenu from '../components/KebabMenu'
import Home from './Home'
import Onboarding from './Onboarding'
import Dashboard from './Dashboard'
import HubScreen from './HubScreen'
import PremiumScreen from './PremiumScreen'
import InfoScreen from './InfoScreen'
import '../storefront.css'
import '../screens.css'
import '../seller.css'
import '../home.css'
import '../shell.css'

type Overlay = { kind: 'onboarding' } | { kind: 'dashboard'; store: AdminStore } | null

export default function SellerApp() {
  const [ready, setReady] = useState(!!getToken())
  const [tab, setTab] = useState<Tab>('top')
  const [overlay, setOverlay] = useState<Overlay>(null)

  useEffect(() => {
    if (getToken()) return
    devLogin().then((ok) => setReady(ok))
  }, [])

  const storesQ = useQuery({ queryKey: ['stores'], queryFn: fetchStores, enabled: ready })
  const meQ = useQuery({ queryKey: ['me'], queryFn: fetchMe, enabled: ready })

  const refetchAll = () => {
    storesQ.refetch()
    meQ.refetch()
  }

  if (!ready) return <div className="sf-center">Yuklanmoqda…</div>

  const stores = storesQ.data ?? []
  const me = meQ.data ?? null

  // --- Overlay (TabBar ustida to'liq ekran) ---
  if (overlay?.kind === 'onboarding') {
    return (
      <Onboarding
        onBack={() => setOverlay(null)}
        onCreated={(store) => {
          refetchAll()
          setOverlay({ kind: 'dashboard', store })
        }}
      />
    )
  }
  if (overlay?.kind === 'dashboard') {
    // Refetch'dan keyin yangi ma'lumotni ishlatamiz (mahsulot soni yangilanadi).
    const fresh = stores.find((s) => s.id === overlay.store.id) ?? overlay.store
    return (
      <Dashboard
        store={fresh}
        onBack={() => {
          setOverlay(null)
          refetchAll()
        }}
        onChanged={refetchAll}
      />
    )
  }

  // --- Tab kontenti ---
  return (
    <>
      <KebabMenu onProfile={() => setTab('info')} />

      {tab === 'top' && (
        <div className="tab-page">
          <Home onAddStore={() => setOverlay({ kind: 'onboarding' })} />
        </div>
      )}
      {tab === 'hub' && (
        <HubScreen
          stores={stores}
          onAddStore={() => setOverlay({ kind: 'onboarding' })}
          onGoPremium={() => setTab('premium')}
          onChanged={refetchAll}
        />
      )}
      {tab === 'premium' && <PremiumScreen me={me} onChanged={refetchAll} />}
      {tab === 'info' && <InfoScreen me={me} />}

      <TabBar active={tab} onChange={setTab} />
    </>
  )
}
