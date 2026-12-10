const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const { uploadImage } = require('../services/uploadService');

exports.uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please select an image file to upload.', 400);
  }
  const folder = req.body.folder || 'landing';
  const url = await uploadImage(req.file, folder);

  res.status(200).json({
    success: true,
    url,
  });
});
