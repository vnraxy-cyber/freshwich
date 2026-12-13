import React, { useEffect, useState } from 'react';
import {
  Menu as MenuIcon, Search, SlidersHorizontal, Bell, ShoppingBag, Heart, Plus, Minus, Star,
  Home as HomeIcon, LayoutGrid, Tag, User, ArrowRight, LogOut, KeyRound, ChevronLeft, Check,
} from 'lucide-react';
import { api, getToken, setToken, rp } from './api.js';

/* ---------- kecil-kecil ---------- */
function Img({ src, alt, className }) {
  const [bad, setBad] = useState(false);
  return bad
    ? <div className={'img-fallback ' + (className || '')}>{alt?.[0]}</div>
    : <img className={className} src={src} alt={alt} loading="lazy" onError={() => setBad(true)} />;
}
const Logo = () => <div className="logo">Fresh<span>Wich</span></div>;

function Field({ label, ...p }) {
  return <label className="field"><span>{label}</span><input {...p} /></label>;
}

/* ---------- Splash ---------- */
function Splash() {
  return (
    <div className="splash">
      <Logo />
      <p>Makan segar. Hidup segar.</p>
      <div className="loader"><i /></div>
    </div>
  );
}

function LoadError({ message, onRetry }) {
  return (
    <div className="splash load-error" role="alert">
      <Logo />
      <h1>Belum bisa memuat FreshWich</h1>
      <p>{message}</p>
      <button className="btn" onClick={onRetry}>Coba lagi</button>
    </div>
  );
}

/* ---------- Login / Daftar ---------- */
function Auth({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const r = await api(`/auth/${mode === 'login' ? 'login' : 'register'}`, { method: 'POST', body: f });
      setToken(r.token); onAuth(r.user);
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  }
  return (
    <div className="auth">
      <Logo />
      <h1>{mode === 'login' ? 'Masuk ke akunmu' : 'Buat akun baru'}</h1>
      <form onSubmit={submit}>
        {mode === 'register' && <>
          <Field label="Nama lengkap" value={f.name} onChange={set('name')} required />
          <Field label="Nomor HP" type="tel" value={f.phone} onChange={set('phone')} />
        </>}
        <Field label="Email" type="email" value={f.email} onChange={set('email')} required />
        <Field label="Kata sandi" type="password" value={f.password} onChange={set('password')} minLength={6} required />
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Memproses…' : mode === 'login' ? 'Masuk' : 'Daftar'}</button>
      </form>
      <button className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }}>
        {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
      </button>
    </div>
  );
}

/* ---------- Kartu produk ---------- */
function ProductCard({ p, fav, onFav, onAdd, wide }) {
  const cls = { 'Terlaris': 'b-green', 'Populer': 'b-yellow', 'Rendah kalori': 'b-green' }[p.badge];
  return (
    <article className={'card' + (wide ? ' wide' : '')}>
      <div className="card-top">
        {p.badge && <span className={'badge ' + cls}>{p.badge}</span>}
        <button className="icon-btn plain" aria-label="Favorit" onClick={() => onFav(p.id)}>
          <Heart size={20} fill={fav ? '#d93636' : 'none'} color={fav ? '#d93636' : '#555'} />
        </button>
      </div>
      <Img className="card-img" src={p.image} alt={p.name} />
      <h3>{p.name}</h3>
      <p className="desc">{p.description}</p>
      <div className="rate"><Star size={14} fill="#f5b301" color="#f5b301" /> {p.rating} ({p.reviews}+)</div>
      <div className="card-bottom">
        <strong>{rp(p.price)}</strong>
        <button className="add" aria-label={'Tambah ' + p.name} onClick={() => onAdd(p.id)}><Plus size={20} /></button>
      </div>
    </article>
  );
}

/* ---------- Beranda ---------- */
function Home({ cat, ctx }) {
  const { catalog, q, setQ, go, favs, toggleFav, add, cartCount } = ctx;
  const [slide, setSlide] = useState(0);
  const [sel, setSel] = useState('all');
  const [byRating, setByRating] = useState(false);
  useEffect(() => { const t = setInterval(() => setSlide((s) => (s + 1) % catalog.banners.length), 4500); return () => clearInterval(t); }, [catalog]);
  const b = catalog.banners[slide];
  let list = catalog.products.filter((p) => p.category === 'subs' || sel !== 'all').filter((p) => sel === 'all' || p.category === sel);
  if (byRating) list = [...list].sort((a, c) => c.rating - a.rating);
  const offer = catalog.offers[0];

  return (
    <div className="screen home-screen">
      <header className="top">
        <div className="greet"><small>Halo, pecinta sandwich! 👋</small><Logo /></div>
        <button className="icon-btn" aria-label="Penawaran" onClick={() => go('offers')}><Bell size={22} /><em>{catalog.offers.length}</em></button>
        <button className="icon-btn" aria-label="Pesanan" onClick={() => go('order')}><ShoppingBag size={22} />{cartCount > 0 && <em>{cartCount}</em>}</button>
      </header>
      <div className="search">
        <Search size={20} />
        <input placeholder="Cari sandwich favoritmu…" value={q} onChange={(e) => { setQ(e.target.value); e.target.value && go('menu'); }} />
        <button className={'icon-btn small' + (byRating ? ' on' : '')} aria-label="Urutkan rating" onClick={() => setByRating(!byRating)}><SlidersHorizontal size={20} /></button>
      </div>

      <section className="banner" style={{ backgroundImage: `linear-gradient(90deg,#0b5a2b 35%,rgba(11,90,43,.2)),url(${b.image})` }}>
        <span className="tag">{b.tag}</span>
        <h2>{b.title}<br /><b>{b.accent}</b></h2>
        <p>{b.text}</p>
        <button className="cta" onClick={() => go('menu')}>Pesan sekarang <ArrowRight size={18} /></button>
        <div className="dots">{catalog.banners.map((x, i) => <i key={x.id} className={i === slide ? 'on' : ''} />)}</div>
      </section>

      <nav className="cats" aria-label="Kategori">
        {catalog.categories.map((c) => (
          <button key={c.id} className={sel === c.id ? 'on' : ''} onClick={() => setSel(c.id)}>
            <Img src={c.image} alt={c.label} /><span>{c.label}</span>
          </button>
        ))}
      </nav>

      <div className="row-head"><h2>{sel === 'all' ? 'Sandwich Populer' : catalog.categories.find((c) => c.id === sel).label}</h2><button className="link" onClick={() => go('menu')}>Lihat semua <ArrowRight size={16} /></button></div>
      <div className="hscroll">
        {list.map((p) => <ProductCard key={p.id} p={p} fav={favs.includes(p.id)} onFav={toggleFav} onAdd={add} />)}
      </div>

      <button className="promo" onClick={() => go('offers')}>
        <div><small>Penawaran eksklusif</small><strong>{offer.title}</strong><span>{offer.text}</span></div>
        <Img src={offer.image} alt={offer.title} className="promo-img" />
        <div className="off"><b>{offer.discount}%</b>OFF</div>
      </button>
    </div>
  );
}

/* ---------- Menu ---------- */
function MenuPage({ ctx }) {
  const { catalog, q, setQ, favs, toggleFav, add } = ctx;
  const [sel, setSel] = useState('all');
  const list = catalog.products.filter((p) => (sel === 'all' || p.category === sel) && p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="screen">
      <h1 className="title">Menu</h1>
      <div className="search"><Search size={20} /><input placeholder="Cari menu…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="chips">{catalog.categories.map((c) => <button key={c.id} className={sel === c.id ? 'on' : ''} onClick={() => setSel(c.id)}>{c.label}</button>)}</div>
      {list.length === 0 && <p className="empty">Tidak ada menu yang cocok. Coba kata kunci lain.</p>}
      <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} wide fav={favs.includes(p.id)} onFav={toggleFav} onAdd={add} />)}</div>
    </div>
  );
}

/* ---------- Penawaran ---------- */
function Offers({ ctx }) {
  return (
    <div className="screen">
      <h1 className="title">Penawaran</h1>
      {ctx.catalog.offers.map((o) => (
        <article className="offer" key={o.id}>
          <Img src={o.image} alt={o.title} />
          <div><h3>{o.title}</h3><p>{o.text}</p></div>
          {o.discount > 0 && <span className="off sm"><b>{o.discount}%</b>OFF</span>}
        </article>
      ))}
    </div>
  );
}

/* ---------- Pesanan (ambil di outlet) ---------- */
function Order({ ctx }) {
  const { catalog, cart, setCart, add } = ctx;
  const [outlet, setOutlet] = useState(catalog.outlets[0].id);
  const [time, setTime] = useState('Secepatnya');
  const [done, setDone] = useState(null);
  const [err, setErr] = useState('');
  const lines = Object.entries(cart).map(([id, qty]) => ({ p: catalog.products.find((x) => x.id === id), qty }));
  const total = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const dec = (id) => setCart((c) => { const n = { ...c, [id]: c[id] - 1 }; if (n[id] <= 0) delete n[id]; return n; });

  async function place() {
    setErr('');
    try {
      const o = await api('/orders', { method: 'POST', body: { outletId: outlet, pickupTime: time, items: lines.map((l) => ({ productId: l.p.id, qty: l.qty })) } });
      setCart({}); setDone(o);
    } catch (x) { setErr(x.message); }
  }
  if (done) return (
    <div className="screen center">
      <div className="ok"><Check size={36} /></div>
      <h1 className="title">Pesanan diterima</h1>
      <p>Kode pesanan <b>{done.code}</b></p>
      <p>Ambil di {done.outletName} · {done.pickupTime}</p>
      <button className="btn" onClick={() => setDone(null)}>Selesai</button>
    </div>
  );
  return (
    <div className="screen">
      <h1 className="title">Pesananmu</h1>
      {lines.length === 0 ? <p className="empty">Belum ada pesanan. Pilih menu dulu di beranda.</p> : <>
        {lines.map(({ p, qty }) => (
          <div className="line" key={p.id}>
            <Img src={p.image} alt={p.name} />
            <div><b>{p.name}</b><small>{rp(p.price)}</small></div>
            <div className="qty"><button aria-label="Kurangi" onClick={() => dec(p.id)}><Minus size={16} /></button>{qty}<button aria-label="Tambah" onClick={() => add(p.id)}><Plus size={16} /></button></div>
          </div>
        ))}
        <label className="field"><span>Outlet pengambilan</span>
          <select value={outlet} onChange={(e) => setOutlet(e.target.value)}>{catalog.outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
        </label>
        <label className="field"><span>Waktu ambil</span>
          <select value={time} onChange={(e) => setTime(e.target.value)}>{['Secepatnya', '15 menit lagi', '30 menit lagi', '1 jam lagi'].map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        <p className="note">Pesanan hanya bisa diambil di outlet (pickup).</p>
        <div className="total"><span>Total</span><strong>{rp(total)}</strong></div>
        {err && <p className="error">{err}</p>}
        <button className="btn" onClick={place}>Pesan & ambil di outlet</button>
      </>}
    </div>
  );
}

/* ---------- Profil ---------- */
function Profile({ ctx }) {
  const { user, setUser, logout, go } = ctx;
  const [view, setView] = useState('main');
  const [f, setF] = useState({ name: user.name, phone: user.phone });
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '' });
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const [orders, setOrders] = useState([]);
  useEffect(() => { api('/orders').then(setOrders).catch(() => {}); }, [view]);
  const run = async (fn, ok) => { setErr(''); setMsg(''); try { await fn(); setMsg(ok); } catch (x) { setErr(x.message); } };

  if (view !== 'main') return (
    <div className="screen">
      <button className="link back" onClick={() => { setView('main'); setMsg(''); setErr(''); }}><ChevronLeft size={18} /> Kembali</button>
      {view === 'edit' && <form onSubmit={(e) => { e.preventDefault(); run(async () => setUser(await api('/me', { method: 'PUT', body: f })), 'Profil disimpan.'); }}>
        <h1 className="title">Ubah profil</h1>
        <Field label="Nama lengkap" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
        <Field label="Nomor HP" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        <Field label="Email" value={user.email} disabled />
        <button className="btn">Simpan profil</button>
      </form>}
      {view === 'pw' && <form onSubmit={(e) => { e.preventDefault(); run(async () => { await api('/me/password', { method: 'PUT', body: pw }); setPw({ oldPassword: '', newPassword: '' }); }, 'Kata sandi diubah.'); }}>
        <h1 className="title">Ubah kata sandi</h1>
        <Field label="Kata sandi lama" type="password" value={pw.oldPassword} onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })} required />
        <Field label="Kata sandi baru" type="password" minLength={6} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
        <button className="btn">Ubah kata sandi</button>
      </form>}
      {msg && <p className="okmsg">{msg}</p>}{err && <p className="error">{err}</p>}
    </div>
  );
  return (
    <div className="screen">
      <div className="me"><div className="avatar">{user.name[0]}</div><div><h1>{user.name}</h1><small>{user.email}</small></div></div>
      <button className="menu-row" onClick={() => setView('edit')}><User size={20} />Ubah profil<ArrowRight size={16} /></button>
      <button className="menu-row" onClick={() => setView('pw')}><KeyRound size={20} />Ubah kata sandi<ArrowRight size={16} /></button>
      <button className="menu-row" onClick={logout}><LogOut size={20} />Keluar<ArrowRight size={16} /></button>
      <div className="history-head"><h2 className="sub">Riwayat pesanan</h2>{orders.length > 0 && <span>{orders.length} pesanan</span>}</div>
      {orders.length === 0 && <div className="empty-history"><div className="empty-history-icon"><ShoppingBag size={24} /></div><b>Belum ada pesanan</b><p>Pesanan yang kamu buat akan muncul di sini.</p><button className="history-cta" onClick={() => go('menu')}>Lihat menu <ArrowRight size={16} /></button></div>}
      {orders.map((o) => <div className="hist" key={o.id}><b>{o.code}</b><span>{o.outletName} · {o.pickupTime}</span><span>{rp(o.total)} · {o.status}</span></div>)}
    </div>
  );
}

/* ---------- Root ---------- */
export default function App() {
  const [boot, setBoot] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [user, setUser] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [tab, go] = useState('home');
  const [cart, setCart] = useState({});
  const [q, setQ] = useState('');
  const [favs, setFavs] = useState(() => JSON.parse(localStorage.getItem('fw_favs') || '[]'));

  async function loadApp() {
    setBoot(true); setCatalogError('');
    const min = new Promise((r) => setTimeout(r, 700));
    try {
      const [data] = await Promise.all([
        api('/catalog'),
        getToken() ? api('/me').then(setUser).catch(() => setToken(null)) : Promise.resolve(null),
        min,
      ]);
      setCatalog(data);
    } catch (e) {
      setCatalogError('Koneksi ke server gagal. Pastikan server FreshWich berjalan, lalu coba lagi.');
    } finally { setBoot(false); }
  }
  useEffect(() => { loadApp(); }, []);
  useEffect(() => localStorage.setItem('fw_favs', JSON.stringify(favs)), [favs]);

  if (boot) return <Splash />;
  if (catalogError || !catalog) return <LoadError message={catalogError || 'Data aplikasi belum tersedia.'} onRetry={loadApp} />;
  if (!user) return <Auth onAuth={setUser} />;

  const ctx = {
    catalog, user, setUser, q, setQ, go, cart, setCart, favs,
    cartCount: Object.values(cart).reduce((a, b) => a + b, 0),
    toggleFav: (id) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    add: (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 })),
    logout: async () => { await api('/auth/logout', { method: 'POST' }).catch(() => {}); setToken(null); setUser(null); setCart({}); go('home'); },
  };
  const tabs = [['home', HomeIcon, 'Beranda'], ['menu', LayoutGrid, 'Menu'], ['order', ShoppingBag, 'Pesan'], ['offers', Tag, 'Promo'], ['profile', User, 'Profil']];
  return (
    <div className="app">
      {tab === 'home' && <Home ctx={ctx} />}
      {tab === 'menu' && <MenuPage ctx={ctx} />}
      {tab === 'order' && <Order ctx={ctx} />}
      {tab === 'offers' && <Offers ctx={ctx} />}
      {tab === 'profile' && <Profile ctx={ctx} />}
      <nav className="bottom" aria-label="Navigasi utama">
        {tabs.map(([id, Icon, label]) => (
          <button key={id} className={(tab === id ? 'on ' : '') + (id === 'order' ? 'mid' : '')} onClick={() => go(id)} aria-label={label}>
            <span className="ico"><Icon size={id === 'order' ? 26 : 24} />{id === 'order' && ctx.cartCount > 0 && <em>{ctx.cartCount}</em>}</span>
            <small>{label}</small>
          </button>
        ))}
      </nav>
    </div>
  );
}
