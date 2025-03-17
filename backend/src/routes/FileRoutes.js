const express = require('express');

const fileController = require('../controllers/FileController');
const uploadMiddleware = require('../middleware/storageMiddleware');

const router = express.Router();

router.post('/', uploadMiddleware.single('file'), fileController.upload);
router.get('/:id', fileController.getMetadata);
router.get('/download/:id', fileController.download);
router.delete('/:id', fileController.delete);

module.exports = router;
