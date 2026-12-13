import express from 'express';
import fs from 'fs';
import crypto from 'crypto';

const FILE = new URL('./db.json', import.meta.url);
const load = () => JSON.parse(fs.readFileSync(FILE, 'utf8'));
const save = (d) => fs.writeFileSync(FILE, JSON.stringify(d, null, 2));
const hash = (pw, salt = crypto.randomBytes(16).toString('hex')) =>
  `${salt}:${crypto.scryptSync(pw, salt, 32).toString('hex')}`;
const verify = (pw, h) => hash(pw, h.split(':')[0]) === h;
const pub = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone });
const open = (d, u) => { const token = crypto.randomUUID(); d.sessions.push({ token, userId: u.id }); save(d); return { token, user: pub(u) }; };

const auth = (req, res, next) => {
  const d = load();
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  const s = d.sessions.find((x) => x.token === t);
  const u = s && d.users.find((x) => x.id === s.userId);
  if (!u) return res.status(401).json({ error: 'Sesi berakhir, silakan masuk lagi.' });
  req.db = d; req.user = u; req.token = t; next();
};

const app = express();
app.use(express.json());

app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password || password.length < 6)
    return res.status(400).json({ error: 'Nama, email, dan kata sandi (min. 6 karakter) wajib diisi.' });
  const d = load();
  if (d.users.some((u) => u.email.toLowerCase() === email.toLowerCase()))
    return res.status(409).json({ error: 'Email sudah terdaftar. Silakan masuk.' });
  const u = { id: crypto.randomUUID(), name, email, phone: phone || '', password: hash(password) };
  d.users.push(u);
  res.json(open(d, u));
});

app.post('/api/auth/login', (req, res) => {
  const d = load();
  const u = d.users.find((x) => x.email.toLowerCase() === (req.body.email || '').toLowerCase());
  if (!u || !verify(req.body.password || '', u.password))
    return res.status(401).json({ error: 'Email atau kata sandi salah.' });
  res.json(open(d, u));
});

app.post('/api/auth/logout', auth, (req, res) => {
  req.db.sessions = req.db.sessions.filter((s) => s.token !== req.token);
  save(req.db); res.json({ ok: true });
});

app.get('/api/catalog', (_req, res) => {
  const { categories, products, banners, offers, outlets } = load();
  res.json({ categories, products, banners, offers, outlets });
});

app.get('/api/me', auth, (req, res) => res.json(pub(req.user)));

app.put('/api/me', auth, (req, res) => {
  const { name, phone } = req.body;
  if (!name) return res.status(400).json({ error: 'Nama tidak boleh kosong.' });
  req.user.name = name; req.user.phone = phone || '';
  save(req.db); res.json(pub(req.user));
});

app.put('/api/me/password', auth, (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!verify(oldPassword || '', req.user.password)) return res.status(400).json({ error: 'Kata sandi lama salah.' });
  if (!newPassword || newPassword.length < 6) return res.status(400).json({ error: 'Kata sandi baru minimal 6 karakter.' });
  req.user.password = hash(newPassword);
  save(req.db); res.json({ ok: true });
});

app.get('/api/orders', auth, (req, res) =>
  res.json(req.db.orders.filter((o) => o.userId === req.user.id).reverse()));

app.post('/api/orders', auth, (req, res) => {
  const { items, outletId, pickupTime } = req.body;
  const d = req.db;
  const outlet = d.outlets.find((o) => o.id === outletId);
  if (!outlet || !items?.length) return res.status(400).json({ error: 'Pilih outlet dan minimal satu menu.' });
  const lines = items.map((i) => {
    const p = d.products.find((x) => x.id === i.productId);
    return p && { productId: p.id, name: p.name, price: p.price, qty: Math.max(1, i.qty | 0) };
  });
  if (lines.includes(undefined)) return res.status(400).json({ error: 'Ada menu yang tidak ditemukan.' });
  const order = {
    id: crypto.randomUUID(),
    code: 'FW-' + Math.floor(1000 + Math.random() * 9000),
    userId: req.user.id, outletId, outletName: outlet.name, pickupTime,
    items: lines, total: lines.reduce((s, l) => s + l.price * l.qty, 0),
    status: 'diproses', createdAt: new Date().toISOString(),
  };
  d.orders.push(order); save(d); res.json(order);
});

app.listen(4000, () => console.log('API FreshWich di http://localhost:4000'));
