import type { Me } from '../lib/sellerApi'

export default function InfoScreen({ me }: { me: Me | null }) {
  return (
    <div className="tab-page">
      <div className="pg-head">
        <h1>ℹ️ Info</h1>
        <p>AddStore — Telegram ichida do'kon yaratish platformasi</p>
      </div>

      <div className="pg-body">
        <div className="card2">
          <div className="set-row">
            <div
              className="set-ic"
              style={{
                background: 'linear-gradient(135deg, var(--blue-2), var(--blue))',
                color: '#fff',
                fontWeight: 700,
              }}
            >
              {(me?.name ?? 'U').charAt(0).toUpperCase()}
            </div>
            <div className="t">
              <div style={{ fontWeight: 500 }}>{me?.name ?? 'Foydalanuvchi'}</div>
              <div style={{ fontSize: 12, color: 'var(--mut)' }}>
                {me?.is_premium ? '⭐ Premium' : 'Bepul tarif'}
              </div>
            </div>
            {me?.telegram_id && <div className="v">ID: {me.telegram_id}</div>}
          </div>
        </div>

        <div className="card2">
          <div className="set-row">
            <div className="set-ic">🌐</div>
            <div className="t">Til</div>
            <div className="v">O'zbekcha</div>
            <span className="chev">›</span>
          </div>
          <div className="set-row">
            <div className="set-ic">💬</div>
            <div className="t">Yordam va qo'llab-quvvatlash</div>
            <span className="chev">›</span>
          </div>
          <div className="set-row">
            <div className="set-ic">📄</div>
            <div className="t">Foydalanish shartlari</div>
            <span className="chev">›</span>
          </div>
          <div className="set-row">
            <div className="set-ic">🛡</div>
            <div className="t">Taqiqlangan mahsulotlar</div>
            <span className="chev">›</span>
          </div>
        </div>

        <div className="card2">
          <div className="set-row">
            <div className="set-ic">📦</div>
            <div className="t">Versiya</div>
            <div className="v">0.1.0</div>
          </div>
        </div>

        <p style={{ fontSize: 12, color: 'var(--mut)', textAlign: 'center', padding: '8px 20px' }}>
          AddStore — har bir tadbirkor o'z bozorini onlayn qila olishi uchun.
        </p>
      </div>
    </div>
  )
}
