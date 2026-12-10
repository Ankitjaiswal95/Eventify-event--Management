const crypto = require('crypto');

const toSlugBase = (text = '') => {
  return (
    text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'event'
  );
};

const generateUniqueSlug = async (EventModel, title, excludeEventId = null) => {
  const base = toSlugBase(title);
  let candidate = base;
  let attempt = 0;

  while (true) {
    const query = { slug: candidate };
    if (excludeEventId) {
      query._id = { $ne: excludeEventId };
    }
    const exists = await EventModel.exists(query);
    if (!exists) return candidate;

    attempt += 1;
    const suffix = crypto.randomBytes(2).toString('hex');
    candidate = `${base}-${suffix}`;
    if (attempt > 10) {
      return `${base}-${Date.now().toString(36)}`;
    }
  }
};

module.exports = { toSlugBase, generateUniqueSlug };
