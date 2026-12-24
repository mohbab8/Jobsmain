// دفعات المستخدم إلى التطبيق (دعم التطبيق)
const { env, handler, fail } = require('./_lib');

module.exports = handler(async (req) => {
  if (req.method !== 'POST') throw fail(405, 'طريقة غير مسموحة');
  const { action, paymentId, txid } = req.body || {};
  if (!/^[\w-]{5,100}$/.test(paymentId || '')) throw fail(400, 'رقم دفعة غير صحيح');
  if (!['approve', 'complete'].includes(action)) throw fail(400, 'طلب غير صحيح');
  if (action === 'complete' && !/^\w{10,100}$/.test(txid || '')) throw fail(400, 'txid غير صحيح');
  const r = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/${action}`, {
    method: 'POST',
    headers: { Authorization: 'Key ' + env('PI_API_KEY'), 'Content-Type': 'application/json' },
    body: JSON.stringify(action === 'complete' ? { txid } : {}),
  });
  if (!r.ok) throw fail(502, 'رفضت Pi العملية: ' + (await r.text()).slice(0, 200));
  return { ok: true };
});
