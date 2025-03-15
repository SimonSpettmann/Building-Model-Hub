const passkeyService = require('../../services/passkeyService');
const User = require('../../models/UserModel');
const UserValidator = require('../../utils/User/Validator');

module.exports.registerStart = async (req, res) => {
    try {
        const email = req.body.username;

        if (!UserValidator.isValidEmail(email)) {
            return res.status(400).json({ error: "Invalid email" });
        }

        try {
            await User.getUser(email);
            return res.status(400).json({ error: "User already exists" });
        } catch (error) {
            if (error.message !== "User not found") {
                return res.status(500).json({ error: "An unexpected error occurred" });
            }
        }

        const user = new User(email);
        await user.create();

        const challenge = passkeyService.generateChallenge();
        const challengeBase64 = passkeyService.convertChallenge(challenge);

        user.setExpectedChallenge(challengeBase64);
        await user.update();

        const publicKeyCredentialCreationOptions =
            passkeyService.getPublicKeyCredentialCreationOptions(
                challenge, email
            );

        res.status(200).json(publicKeyCredentialCreationOptions);
    } catch (error) {
        res.status(500).json({ error: "Registration failed", details: error.message });
    }
};

module.exports.registerFinish = async (req, res) => {
    try {
        const email = req.body.username;
        const response = req.body.data;

        if (!UserValidator.isValidEmail(email)) {
            return res.status(400).json({ error: "Invalid email" });
        }

        let user;

        try {
            user = await User.getUser(email);
        } catch (error) {
            if (error.message === "Multiple users found with the same email") {
                return res.status(500).json({ error: "An unexpected error occurred" });
            }
            return res.status(404).json({ error: error.message });
        }

        const expectedChallenge = user.getExpectedChallenge();

        let verification;

        try {
            verification = await passkeyService.verifyRegistrationResponse(
                response, expectedChallenge
            );
        } catch (error) {
            return res.status(400).json({ error: "Verification failed", details: error.message });
        }

        const { verified, registrationInfo } = verification;

        if (verified) {
            user.clearExpectedChallenge();
            user.setRegistrationInfo(registrationInfo);
            await user.update();

            return res.status(200).send(true);
        }

        return res.status(400).json({ error: "Verification unsuccessful" });
    } catch (error) {
        return res.status(500).json({ error: "Internal server error", details: error.message });
    }
};
