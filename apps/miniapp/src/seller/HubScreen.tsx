import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import {
  Package, Tags, ShoppingBag, SlidersHorizontal, CreditCard, ShieldCheck,
  Send, Hand, Settings, Crown, Newspaper, LifeBuoy, ChevronRight,
  Plus, Store as StoreIcon, Eye, Pencil, Link2, Circle,
} from 'lucide-react'
import { updateStore, type AdminStore } from '../lib/sellerApi'
import BackButton from '../components/BackButton'
import Dashboard from './Dashboard'
import CategoryList from './CategoryList'

interface Props {
  stores: AdminStore[]
  onAddStore: () => void
  onGoPremium: () => void
  onChanged: () => void
}

export default function HubScreen({ stores, onAddStore, onGoPremium, onChanged }: Props) {
  const [selected, setSelected] = useState<AdminStore | null>(null)

  if (selected) {
    const fresh = stores.find((s) => s.id === selected.id) ?? selected
    return (
      <HubStoreMenu
        store={fresh}
        onBack={() => setSelected(null)}
        onGoPremium={onGoPremium}
        onChanged={onChanged}
      />
    )
  }

  return (
    <div className="tab-page">
      <div className="pg-head">
        <h1><StoreIcon size={22} /> Shop</h1>
        <p>Do'konlaringizni boshqaring</p>
      </div>
      <div className="pg-body">
        {stores.length === 0 ? (
          <div className="card2">
            <div className="empty-cta">
              <StoreIcon size={40} color="var(--mut)" />
              <p>Sizda hali do'kon yo'q.<br />Birinchisini yarating!</p>
            </div>
          </div>
        ) : (
          <div className="card2">
            {stores.map((s) => (
              <div className="set-row" key={s.id} onClick={() => setSelected(s)}>
                <div className="set-ic" style={{ background: 'linear-gradient(135deg, var(--blue-2), var(--blue))', color: '#fff', fontWeight: 700 }}>
                  {s.name.charAt(0)}
                </div>
                <div className="t">
                  <div style={{ fontWeight: 500 }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--mut)' }}>
                    {s.products.length} mahsulot · {s.status === 'active' ? 'Faol' : s.status}
                  </div>
                </div>
                <ChevronRight size={18} className="chev" />
              </div>
            ))}
          </div>
        )}
        <div className="pg-action" style={{ padding: '4px 0 0' }}>
          <button className="bigbtn" onClick={onAddStore}>
            <Plus size={18} style={{ verticalAlign: -4 }} /> Do'kon qo'shish
          </button>
        </div>
      </div>
    </div>
  )
}

type MenuView = 'menu' | 'settings' | 'categories' | 'products' | { soon: string }

function MenuRow({ Icon, label, value, onClick }: { Icon: typeof Package; label: string; value?: string; onClick: () => void }) {
  return (
    <div className="set-row" onClick={onClick}>
      <div className="set-ic"><Icon size={17} color="var(--blue)" /></div>
      <div className="t">{label}</div>
      {value && <div className="v">{value}</div>}
      <ChevronRight size={16} className="chev" />
    </div>
  )
}

function HubStoreMenu({ store, onBack, onGoPremium, onChanged }: {
  store: AdminStore
  onBack: () => void
  onGoPremium: () => void
  onChanged: () => void
}) {
  const [view, setView] = useState<MenuView>('menu')

  if (view === 'settings') {
    return <StoreSettingsForm store={store} onBack={() => setView('menu')} onChanged={onChanged} />
  }
  if (view === 'categories') {
    return <CategoryList onBack={() => setView('menu')} onChanged={onChanged} />
  }
  if (view === 'products') {
    return <Dashboard store={store} onBack={() => setView('menu')} onChanged={onChanged} />
  }
  if (typeof view === 'object') {
    return <ComingSoon title={view.soon} onBack={() => setView('menu')} />
  }

  const soon = (title: string) => () => setView({ soon: title })

  return (
    <div className="tab-page">
      <div className="sel-topbar">
        <BackButton onClick={() => { if (view !== 'menu') { setView('menu') } else { onBack() } }} />
      </div>

      <div className="pg-body">
        <div className="card2" style={{ padding: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="set-ic" style={{ width: 46, height: 46, background: 'linear-gradient(135deg, var(--blue-2), var(--blue))', color: '#fff', fontWeight: 700, fontSize: 18 }}>
              {store.name.charAt(0)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{store.name}</div>
              <div style={{ fontSize: 12, color: 'var(--mut)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Link2 size={13} /> t.me/{store.slug}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <button className="shead-btn" onClick={() => window.open(`${location.origin}/?store=${store.slug}`, '_blank')}>
              <Eye size={16} /> Ko'rish
            </button>
            <button className="shead-btn" onClick={() => setView('settings')}>
              <Pencil size={16} /> Tahrirlash
            </button>
          </div>
        </div>

        <div className="card2">
          <MenuRow Icon={Tags} label="Kategoriyalar" onClick={() => setView('categories')} />
          <MenuRow Icon={Package} label="Mahsulotlar" value={`${store.products.length} ta`} onClick={() => setView('products')} />
        </div>

        <div className="card2">
          <MenuRow Icon={ShoppingBag} label="Buyurtmalar" onClick={soon('Buyurtmalar')} />
          <MenuRow Icon={SlidersHorizontal} label="Buyurtma sozlamalari" onClick={soon('Buyurtma sozlamalari')} />
          <MenuRow Icon={CreditCard} label="To'lov tizimi" onClick={soon("To'lov tizimi")} />
        </div>

        <div className="card2">
          <MenuRow Icon={ShieldCheck} label="Moderatsiya" onClick={soon('Moderatsiya')} />
          <MenuRow Icon={Send} label="Xabar yuborish" onClick={soon('Xabar yuborish')} />
          <MenuRow Icon={Hand} label="Salomlashish xabari" onClick={soon('Salomlashish xabari')} />
        </div>

        <div className="card2">
          <MenuRow Icon={Settings} label="Do'kon sozlamalari" onClick={() => setView('settings')} />
          <MenuRow Icon={Crown} label="Obuna" value="Bepul" onClick={onGoPremium} />
        </div>

        <div className="card2">
          <MenuRow Icon={Newspaper} label="Yangiliklar" onClick={soon('Yangiliklar')} />
          <MenuRow Icon={LifeBuoy} label="Yordam" onClick={soon('Yordam')} />
        </div>
      </div>
    </div>
  )
}

function ComingSoon({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="tab-page">
      <div className="sel-topbar">
        <BackButton onClick={onBack} />
      </div>
      <div className="empty-cta" style={{ paddingTop: 60 }}>
        <h2 className="sel-h2" style={{ margin: '0 0 16px' }}>{title}</h2>
        <Settings size={40} color="var(--mut)" />
        <p>Bu bo'lim tez orada qo'shiladi.</p>
      </div>
    </div>
  )
}

function StoreSettingsForm({ store, onBack, onChanged }: { store: AdminStore; onBack: () => void; onChanged: () => void }) {
  const [name, setName] = useState(store.name)
  const [feeSom, setFeeSom] = useState('')

  const mutation = useMutation({
    mutationFn: () =>
      updateStore({
        name: name.trim() || undefined,
        delivery_fee: feeSom ? Math.round(parseFloat(feeSom) * 100) : undefined,
      }),
    onSuccess: onChanged,
  })

  return (
    <div className="tab-page">
      <div className="sel-topbar">
        <BackButton onClick={onBack} />
      </div>
      <div className="pg-body">
        <h2 className="sel-h2" style={{ marginTop: 0 }}>Do'kon sozlamalari</h2>
        <div className="card2">
          <div className="set-row">
            <div className="set-ic"><Link2 size={17} color="var(--blue)" /></div>
            <div className="t">Havola</div>
            <div className="v">t.me/{store.slug}</div>
          </div>
          <div className="set-row">
            <div className="set-ic"><Circle size={17} fill={store.status === 'active' ? '#31a24c' : '#f5a623'} color="transparent" /></div>
            <div className="t">Holat</div>
            <div className="v">{store.status === 'active' ? 'Faol' : store.status}</div>
          </div>
        </div>
        <div className="field">
          <label>Do'kon nomi</label>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label>Yetkazib berish haqi (so'm)</label>
          <input value={feeSom} onChange={(e) => setFeeSom(e.target.value)} placeholder="15000" inputMode="numeric" />
        </div>
        {mutation.isSuccess && <div style={{ color: '#31a24c', fontSize: 13 }}>Saqlandi ✓</div>}
      </div>
      <div className="pg-action">
        <button className="bigbtn" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
          {mutation.isPending ? 'Saqlanmoqda…' : 'Saqlash'}
        </button>
      </div>
    </div>
  )
}
