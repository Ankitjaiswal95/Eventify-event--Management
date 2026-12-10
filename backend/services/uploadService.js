const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

const ensureUploadsDir = () => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
};

const uploadToCloudinary = (buffer, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `eventify/${folder}`,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
};

const saveLocally = async (file, folder) => {
  ensureUploadsDir();
  const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
  const safeFolder = folder.replace(/[^a-z0-9-_]/gi, '');
  const filename = `${safeFolder}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  const targetPath = path.join(UPLOADS_DIR, filename);
  await fs.promises.writeFile(targetPath, file.buffer);
  return `/uploads/${filename}`;
};

const uploadImage = async (file, folder = 'general') => {
  if (!file || !file.buffer) return '';

  if (isCloudinaryConfigured()) {
    return uploadToCloudinary(file.buffer, folder);
  }
  return saveLocally(file, folder);
};

module.exports = {
  uploadImage,
};
