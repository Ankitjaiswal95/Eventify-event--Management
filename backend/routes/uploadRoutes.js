const express = require('express');
const uploadController = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/image', protect, upload.single('image'), uploadController.uploadSingleImage);

module.exports = router;
