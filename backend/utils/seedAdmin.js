const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const ensureDefaultAdmin = async () => {
  const configuredEmail = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Platform Admin';

  if (!configuredEmail || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured before seeding the default admin.');
  }

  const email = configuredEmail.toLowerCase();
  const existing = await Admin.findOne({ email });
  if (!existing) {
    await Admin.create({ name, email, password, role: 'admin' });
    console.log(`Default admin created: ${email}`);
  }
};

if (require.main === module) {
  dotenv.config();
  mongoose
    .connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventify')
    .then(async () => {
      await ensureDefaultAdmin();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Failed to seed admin:', err);
      process.exit(1);
    });
}

module.exports = { ensureDefaultAdmin };
