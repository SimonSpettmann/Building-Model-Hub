const express = require('express');

const fileController = require('../controllers/FileController');
const uploadMiddleware = require('../middleware/storageMiddleware');
const jwtMiddleware = require('../middleware/jwtMiddleware');

const router = express.Router();
router.use(jwtMiddleware);

router.post('/', uploadMiddleware.single('file'), fileController.upload);
router.get('/:id', fileController.getMetadata);
router.get('/download/:id', fileController.download);
router.delete('/:id', fileController.delete);

module.exports = router;
