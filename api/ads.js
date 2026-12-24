const { db, piUser, isAdmin, handler, fail } = require('./_lib');

const clean = (v, max) => String(v ?? '').trim().slice(0, max);

module.exports = handler(async (req) => {
  if (req.method === 'GET') {
    return db('jobs_ads?select=id,username,type,title,company,location,description,price,contact,created_at&order=created_at.desc&limit=200');
  }
  const user = await piUser(req);
  if (req.method === 'POST') {
    const b = req.body || {};
    const ad = {
      uid: user.uid, username: user.username,
      type: b.type === 'seeker' ? 'seeker' : 'job',
      title: clean(b.title, 100), company: clean(b.company, 100),
      location: clean(b.location, 100), description: clean(b.description, 2000),
      contact: clean(b.contact, 100), price: Number(b.price),
    };
    if (!ad.title || !ad.description || !ad.contact) throw fail(400, 'أكمل الحقول المطلوبة');
    if (b.price === '' || !Number.isFinite(ad.price) || ad.price < 0 || ad.price > 1e9) throw fail(400, 'السعر غير صحيح');
    const since = new Date(Date.now() - 86400000).toISOString();
    const recent = await db(`jobs_ads?select=id&uid=eq.${encodeURIComponent(user.uid)}&created_at=gte.${since}`);
    if (recent.length >= 10) throw fail(429, 'الحد الأقصى 10 إعلانات في اليوم');
    await db('jobs_ads', { method: 'POST', body: ad });
    return { ok: true };
  }
  if (req.method === 'DELETE') {
    const id = Number(req.query.id);
    if (!Number.isSafeInteger(id)) throw fail(400, 'رقم غير صحيح');
    const own = isAdmin(user) ? '' : `&uid=eq.${encodeURIComponent(user.uid)}`;
    const gone = await db(`jobs_ads?id=eq.${id}${own}`, { method: 'DELETE', prefer: 'return=representation' });
    if (!gone.length) throw fail(403, 'لا يمكنك حذف هذا الإعلان');
    return { ok: true };
  }
  throw fail(405, 'طريقة غير مسموحة');
});
