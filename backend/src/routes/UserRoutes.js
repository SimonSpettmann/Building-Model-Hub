const express = require('express');

const RegisterController = require('../controllers/User/RegisterController');
const LoginController = require('../controllers/User/LoginController');
const LogoutController = require('../controllers/User/LogoutController');

const jwtMiddleware = require('../middleware/jwtMiddleware');

const router = express.Router();

router.post('/register/start', RegisterController.registerStart);
router.post('/register/finish', RegisterController.registerFinish);

router.post('/login/start', LoginController.loginStart);
router.post('/login/finish', LoginController.loginFinish);

router.post('/logout', jwtMiddleware, LogoutController.logout);

// Validate requests by routing through jwtMiddleware
router.get('/validate', jwtMiddleware, async (req, res) => {
    // Request has passed jwtMiddleware, confirm
    return res.status(200).send();
});

module.exports = router;
