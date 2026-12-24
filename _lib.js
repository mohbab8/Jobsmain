// أدوات مشتركة. الملفات التي تبدأ بـ _ لا تصبح روابط في Vercel
function env(name) {
  const v = process.env[name];
  if (!v) throw fail(500, 'المتغير ' + name + ' غير موجود في Vercel');
  return v.trim();
}
function fail(status, message) {
  return Object.assign(new Error(message), { status });
}
async function db(path, { method = 'GET', body, prefer } = {}) {
  const key = env('SUPABASE_SERVICE_KEY');
  const headers = { apikey: key, 'Content-Type': 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key;
  if (prefer) headers.Prefer = prefer;
  const r = await fetch(env('SUPABASE_URL').replace(/\/$/, '') + '/rest/v1/' + path,
    { method, headers, body: body && JSON.stringify(body) });
  const text = await r.text();
  if (!r.ok) throw fail(r.status === 409 ? 409 : 500, 'خطأ في قاعدة البيانات: ' + text);
  return text ? JSON.parse(text) : null;
}
// التحقق من هوية المستخدم من خوادم Pi، ولا نثق بما يرسله المتصفح
async function piUser(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) throw fail(401, 'سجّل الدخول عبر Pi أولاً');
  const r = await fetch('https://api.minepi.com/v2/me', { headers: { Authorization: auth } });
  if (!r.ok) throw fail(401, 'انتهت الجلسة، سجّل الدخول من جديد');
  const u = await r.json();
  return { uid: u.uid, username: u.username };
}
function isAdmin(user) {
  const a = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  return !!a && user.username.toLowerCase() === a;
}
function handler(fn) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      res.status(200).json(await fn(req));
    } catch (e) {
      console.error(e.message);
      res.status(e.status || 500).json({ error: e.status ? e.message : 'حدث خطأ في الخادم' });
    }
  };
}
module.exports = { env, fail, db, piUser, isAdmin, handler };
