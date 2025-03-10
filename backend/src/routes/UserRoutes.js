const express = require('express');

const RegisterController = require('../controllers/User/RegisterController');
const LoginController = require('../controllers/User/LoginController');

const router = express.Router();

router.post('/register/start', RegisterController.registerStart);
router.post('/register/finish', RegisterController.registerFinish);

router.post('/login/start', LoginController.loginStart);
router.post('/login/finish', LoginController.loginFinish);

module.exports = router;
