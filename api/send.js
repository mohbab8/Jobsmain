// إرسال Pi من محفظة التطبيق إلى مستخدم. للمدير فقط
const crypto = require('crypto');
const { env, db, piUser, isAdmin, handler, fail } = require('./_lib');

const same = (a, b) => {
  const h = (s) => crypto.createHash('sha256').update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};

async function finish(pi, p) {
  const id = p.identifier;
  const txid = (p.transaction && p.transaction.txid) || (await pi.submitPayment(id));
  await db(`jobs_rewards?payment_id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: { txid } });
  await pi.completePayment(id, txid);
  return txid;
}

module.exports = handler(async (req) => {
  if (req.method !== 'POST') throw fail(405, 'طريقة غير مسموحة');
  const user = await piUser(req);
  const { adminKey, username, amount } = req.body || {};
  if (!isAdmin(user) || !same(adminKey || '', env('ADMIN_KEY'))) throw fail(403, 'غير مسموح');
  const value = Number(amount);
  const max = Number(process.env.MAX_SEND || 1);
  if (!(value > 0 && value <= max)) throw fail(400, `المبلغ يجب أن يكون بين 0 و ${max}`);
  const name = String(username || '').trim().replace(/^@/, '');
  if (!/^[\w.-]{2,50}$/.test(name)) throw fail(400, 'اسم المستخدم غير صحيح');
  // ilike مع تعطيل رمز _ حتى يكون التطابق تاماً
  const found = await db(`jobs_users?select=uid&username=ilike.${encodeURIComponent(name.replace(/_/g, '\\_'))}`);
  if (found.length !== 1) throw fail(404, 'هذا المستخدم لم يسجّل الدخول في التطبيق');

  // قفل يمنع إرسالين في نفس اللحظة
  try {
    await db('jobs_lock', { method: 'POST', body: { id: 1 } });
  } catch (e) {
    if (e.status === 409) throw fail(409, 'هناك عملية إرسال جارية. إن استمر هذا احذف صف jobs_lock');
    throw e;
  }
  try {
    const PiNetwork = require('pi-backend').default;
    const pi = new PiNetwork(env('PI_API_KEY'), env('PI_WALLET_SEED'));
    const pending = await pi.getIncompleteServerPayments();
    const list = Array.isArray(pending) ? pending : pending.incomplete_server_payments || [];
    if (list.length) {
      await finish(pi, list[0]);
      return { message: 'أُكملت دفعة سابقة معلّقة. لم يُرسل المبلغ الجديد، أعد المحاولة إن لزم.' };
    }
    const id = await pi.createPayment({
      amount: value, memo: 'Jobs reward', metadata: { app: 'jobs' }, uid: found[0].uid,
    });
    await db('jobs_rewards', { method: 'POST', body: { payment_id: id, uid: found[0].uid, amount: value } });
    const txid = await finish(pi, { identifier: id });
    return { message: 'تم الإرسال. txid: ' + txid };
  } finally {
    await db('jobs_lock?id=eq.1', { method: 'DELETE' });
  }
});
