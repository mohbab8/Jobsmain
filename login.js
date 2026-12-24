const { db, piUser, isAdmin, handler, fail } = require('./_lib');

module.exports = handler(async (req) => {
  if (req.method !== 'POST') throw fail(405, 'طريقة غير مسموحة');
  const user = await piUser(req);
  await db('jobs_users?on_conflict=uid', {
    method: 'POST', prefer: 'resolution=merge-duplicates',
    body: { ...user, updated_at: new Date().toISOString() },
  });
  return { ...user, isAdmin: isAdmin(user) };
});
